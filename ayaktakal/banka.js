// ==== AYAKTA KAL - BANKA: kredi kartı, krediler, faiz, kredi notu ====
'use strict';

const BANKS=[
  {id:'yildiz',name:'Yıldız Bankası',m:1.0,limitF:2.0,minScore:1100,color:'#22789E',note:'Dengeli'},
  {id:'kervan',name:'Kervan Bank',m:1.08,limitF:1.5,minScore:850,color:'#C9741F',note:'Kolay onay, faizi yüksek'},
  {id:'bogazici',name:'Boğaziçi Finans',m:0.93,limitF:2.6,minScore:1350,color:'#5B3F94',note:'Seçici, faizi düşük'},
  {id:'mavi',name:'Mavi Katılım',m:0.98,limitF:1.8,minScore:1000,color:'#23784A',note:'Faiz yerine "kâr payı" der'},
];
const bankById=id=>BANKS.find(b=>b.id===id)||{id:'devlet',name:'Devlet',m:1,color:'#1F1A2E'};
const LOAN_TYPES={
  ihtiyac:{name:'İhtiyaç kredisi',terms:[12,24,36]},
  tasit:{name:'Taşıt kredisi',terms:[12,24,36,48]},
  konut:{name:'Konut kredisi',terms:[60,120,180]},
  cezaevi:{name:'Cezaevi iaşe ve barınma borcu',terms:[12]},
};
const TAKSIT=[[1,0],[3,0],[6,0],[9,0.04],[12,0.08]]; // [taksit, vade farkı]

// ---------- temel ----------
function initBank(s){
  if(s.score==null) s.score=1050;
  if(!s.cards) s.cards=[];
  if(!s.loans) s.loans=[];
  if(s.policy==null) s.policy=clamp(s.yearlyInf*rnd(0.95,1.2)+0.03,0.12,1.1);
  if(s.lateKmh==null) s.lateKmh=0;
}
function scoreLabel(x){return x>=1700?'Çok iyi':x>=1500?'İyi':x>=1100?'Az riskli':x>=700?'Orta riskli':'Çok riskli';}
function addScore(s,x){s.score=clamp(Math.round(s.score+x),0,1900);}

// aylık faiz oranları
function rate(s,kind,bank){
  const p=s.policy, m=(bank?bankById(bank).m:1);
  switch(kind){
    case 'kmh': return (p+0.15)/12;
    case 'kart': return Math.min((p+0.08)/12,0.055)*m;
    case 'ihtiyac': return (p*1.15+0.04)/12*m;
    case 'tasit': return (p*1.05+0.03)/12*m;
    case 'konut': return (p*0.95+0.02)/12*m;
    case 'cezaevi': return 0;
  }
  return 0.03;
}
const annuity=(P,r,n)=>r===0?P/n:P*r/(1-Math.pow(1+r,-n));
const fmtRate=r=>'%'+(r*100).toLocaleString('tr-TR',{maximumFractionDigits:2});

// bankanın gelir saydığı aylık gelir (kayıt dışı gelir sayılmaz)
function officialIncome(s){return incomeEstimate(s).total;}
// Bankanın tahmini gelir modeli: bordro + hesap hareketleri + varlık getirisi
const DTI=0.5;
function liquidAssets(s){const p=portfolio(s);return Math.max(0,s.money)+p.coin+p.stock+p.metal;}
function loanDebt(s){return s.loans.reduce((a,l)=>a+(l.bal||0),0);}
function bankIncome(s){
  const official=officialIncome(s);
  const h=s.incHist||[]; const tot=h.reduce((a,b)=>a+b,0)+(s.monthIn||0); const flow=tot>0?tot/Math.max(6,h.length)*0.75:0;
  const p=portfolio(s); const liquid=Math.max(0,s.money)+p.coin+p.stock+p.metal;
  let idle=0; for(const x of s.houses) if(x.mode==='bos') idle+=houseValue(s,x);
  const asset=liquid*0.004+idle*0.0025;
  const base=Math.max(official,flow);
  return {official,flow,asset,total:base+asset};
}
function loanPayments(s){return s.loans.reduce((a,l)=>a+(l.left>0?l.monthly:0),0);}

// ---------- kredi kartı ----------
function cardUsed(c){return c.bal+c.inst.reduce((a,i)=>a+i.per*i.left,0);}
function cardAvail(c){return Math.max(0,c.limit-cardUsed(c));}
function cardDue(c){return c.bal+c.inst.reduce((a,i)=>a+(i.left>0?i.per:0),0);}

function applyCard(s,bankId){
  if(s.jail>0) return R(false,'Cezaevinden kart başvurusu yapılamıyor.');
  const b=bankById(bankId);
  if(s.cards.some(c=>c.bank===bankId)) return R(false,'Bu bankadan zaten kartın var.');
  if(s.score>900) addScore(s,-3);
  let inc=bankIncome(s).total, beyan=false;
  if(inc<=0){
    // gerçekte olduğu gibi: gelir beyanıyla da kart çıkabiliyor
    if(s.score<850||!chance(0.6)) return R(false,`${b.name}: "Düzenli geliriniz görünmüyor." Başvuru reddedildi.`);
    inc=22000*s.salaryIdx; beyan=true;
  }
  if(!beyan&&s.job&&s.jobMonths<3&&inc<=salary(s)+1) return R(false,`${b.name}: "En az 3 aydır aynı işte çalışıyor olmalısınız."`);
  if(s.score<b.minScore-(s.record?0:50)) return R(false,`${b.name}: Kredi notun yetersiz (${s.score}). Başvuru reddedildi.`);
  if(s.record&&chance(0.5)) return R(false,`${b.name}: "Sistemsel bir sorun" yüzünden başvuru reddedildi. (Sabıkan görünüyor.)`);
  // limit şansa bağlı: çoğu zaman gelirin 1-3 katı, nadiren 50 katına kadar
  const r=Math.random(), mult=r<0.55?rnd(1,3):r<0.82?rnd(3,8):r<0.96?rnd(8,20):rnd(20,50);
  const limit=Math.max(1000,Math.round(inc*mult*b.limitF/2*clamp(s.score/1300,0.6,1.3)/1000)*1000);
  s.cards.push({id:s.nextId++,bank:bankId,limit,bal:0,inst:[],mode:'tam',late:0,opened:s.month,raised:s.month});
  log(s,mult>=15?`${b.name} kartın onaylandı ve limit ${fmt(limit)} geldi! Bankada biri bir sıfır fazla mı yazdı?`:`${b.name} kredi kartın onaylandı! Limit ${fmt(limit)}.`,'good');
  return R(true,`Kart onaylandı. Limitin ${fmt(limit)}.`);
}
function cardCharge(s,cardId,amount,n,label,noVade){
  const c=s.cards.find(x=>x.id===cardId); if(!c) return R(false,'Kart bulunamadı.');
  if(c.blocked) return R(false,'Kartın bloke. Önce borcunu öde.');
  const t=TAKSIT.find(x=>x[0]===n)||TAKSIT[0];
  const total=amount*(1+(noVade?0:t[1]));
  if(total>cardAvail(c)) return R(false,`Kart limitin yetmiyor. Kullanılabilir: ${fmt(cardAvail(c))}.`);
  if(n<=1) c.bal+=total; else c.inst.push({name:label,per:total/n,left:n});
  return R(true,n<=1?`${fmt(total)} kartından çekildi.`:`${n} taksit, ayda ${fmt(total/n)}.`);
}
function cardPayNow(s,cardId,amt){
  const c=s.cards.find(x=>x.id===cardId); if(!c) return R(false,'Kart yok.');
  amt=Math.min(amt,c.bal,Math.max(0,s.money)); if(amt<=0) return R(false,'Ödenecek dönem borcu ya da bakiye yok.');
  s.money-=amt; c.bal-=amt; if(c.bal<1) c.bal=0; if(c.blocked&&c.bal===0) c.blocked=false;
  return R(true,`${fmt(amt)} kart borcu ödendi.`);
}
function cardClose(s,cardId){
  const c=s.cards.find(x=>x.id===cardId); if(!c) return R(false,'Kart yok.');
  if(cardUsed(c)>1) return R(false,'Kartı kapatmak için tüm borç ve taksitler bitmeli.');
  s.cards=s.cards.filter(x=>x!==c); return R(true,`${bankById(c.bank).name} kartı kapatıldı.`);
}

// ---------- krediler ----------
function loanLimits(s,type,price){
  // taşıt/konut: azami kredi oranı (kurgusal düzenleme)
  if(type==='tasit'){const p=price/(s.pi*s.otvIdx);return p<=1400000?0.7:p<=2500000?0.5:p<=5000000?0.3:0;}
  if(type==='konut'){const p=price/s.pi;return p<=4000000?0.8:p<=9000000?0.6:0.4;}
  return 1;
}
function quoteLoan(s,type,bankId,amount,term){
  const r=rate(s,type,bankId); return {r,monthly:annuity(amount,r,term),total:annuity(amount,r,term)*term};
}
function loanCheck(s,type,bankId,amount,term){
  const b=bankById(bankId);
  if(s.jail>0) return 'Cezaevinden kredi başvurusu yapılamıyor.';
  if(!(amount>0)) return 'Geçerli bir tutar gir.';
  const inc=bankIncome(s).total;
  if(inc<=0&&amount>liquidAssets(s)*0.7) return `${b.name}: "Gelirin görünmüyor." Hesabında düzenli para hareketi ya da varlık yok.`;
  const minS=b.minScore-(type==='ihtiyac'?0:100);
  if(s.score<minS) return `${b.name}: Kredi notun yetersiz (${s.score}, en az ${minS}).`;
  const q=quoteLoan(s,type,bankId,amount,term);
  if(s.job&&s.jobMonths<3&&inc<=salary(s)*1.05) return `${b.name}: "En az 3 aydır aynı işte çalışıyor olmalısınız."`;
  // hesabında yeterli varlık varsa banka onu teminat sayar: likit varlığın %70'ine kadar gelir şartı aranmaz
  const secured=Math.max(0,liquidAssets(s)*0.7-loanDebt(s));
  if(amount<=secured) return null;
  const room=Math.max(0,inc*DTI-loanPayments(s));
  if(q.monthly>room) return `${b.name}: Tahmini gelirin ${fmt(inc)}. Bu gelirle krediye en fazla ayda ${fmt(room)} taksit ayırabilirsin, bu kredinin taksiti ${fmt(q.monthly)}. Daha uzun vade ya da daha düşük tutar dene.`;
  if(type==='ihtiyac'&&amount>inc*8) return `${b.name}: İhtiyaç kredisi en fazla gelirinin 8 katı, yani ${fmt(inc*8)} olabilir.`;
  return null;
}
function makeLoan(s,type,bankId,amount,term,lien,name){
  const r=rate(s,type,bankId), m=annuity(amount,r,term);
  const L={id:s.nextId++,type,bank:bankId,name:name||LOAN_TYPES[type].name,principal:amount,rate:r,monthly:m,left:term,term,bal:amount,lien:lien||null,late:0};
  s.loans.push(L); return L;
}
function applyLoan(s,bankId,amount,term){
  amount=Number(amount); term=Number(term);
  addScore(s,-10);
  const e=loanCheck(s,'ihtiyac',bankId,amount,term); if(e) return R(false,e);
  const L=makeLoan(s,'ihtiyac',bankId,amount,term);
  s.money+=amount;
  log(s,`İhtiyaç kredisi çektin (${bankById(bankId).name}): ${fmt(amount)}. ${term} ay boyunca ayda ${fmt(L.monthly)}.`,'info');
  return R(true,`Kredi hesabına yattı: ${fmt(amount)}. Taksit ${fmt(L.monthly)} / ay.`);
}
function payOffLoan(s,loanId){
  const L=s.loans.find(x=>x.id===loanId); if(!L) return R(false,'Kredi yok.');
  const fee=L.type==='cezaevi'?0:L.bal*0.02, tot=L.bal+fee;
  if(s.money<tot) return R(false,`Kapatmak için ${fmt(tot)} lazım (erken kapama ücreti dahil).`);
  s.money-=tot; s.loans=s.loans.filter(x=>x!==L); addScore(s,15);
  log(s,`${L.name} erken kapatıldı: ${fmt(tot)}.`,'good');
  return R(true,'Kredi kapatıldı. Rahatladın.');
}
// rehinli/ipotekli mal satılınca kalan borç kapanır
function settleLien(s,kind,id){
  const L=s.loans.find(x=>x.lien&&x.lien.kind===kind&&x.lien.id===id); if(!L) return 0;
  s.money-=L.bal; s.loans=s.loans.filter(x=>x!==L);
  log(s,`Satıştan ${L.name.toLowerCase()} için kalan ${fmt(L.bal)} borç kapatıldı.`,'info');
  return L.bal;
}
const hasLien=(s,kind,id)=>s.loans.some(x=>x.lien&&x.lien.kind===kind&&x.lien.id===id);

// krediyle satın alma
function buyWithLoan(s,kind,refId,bankId,downPct,term){
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  downPct=Number(downPct); term=Number(term);
  let price, label;
  if(kind==='konut'){const f=findListing(s,refId); const L=f&&f.k==='sale'?f.L:null; if(!L) return R(false,'İlan kalkmış.'); price=houseValue(s,L)*1.04; label=`${DISTRICTS[L.d][1]} konut kredisi`;}
  else {price=carNewPrice(s,refId); label=`${carName(refId)} taşıt kredisi`;}
  const maxLtv=loanLimits(s,kind==='konut'?'konut':'tasit',price);
  if(maxLtv<=0) return R(false,'Bu fiyattaki araçlara kredi kullandırılmıyor.');
  if(1-downPct>maxLtv+1e-9) return R(false,`En fazla %${Math.round(maxLtv*100)} kredi çekilebilir.`);
  const down=price*downPct, amt=price-down;
  if(down>s.money) return R(false,`Peşinat için ${fmt(down)} lazım.`);
  addScore(s,-10);
  const e=loanCheck(s,kind==='konut'?'konut':'tasit',bankId,amt,term); if(e) return R(false,e);
  s.money-=down;
  let newId;
  if(kind==='konut'){
    const L=takeListing(s,refId);
    const h={...L,bought:s.month,buyPrice:price,mode:'bos',rent:0,rentStart:0,tenant:null,tstat:'',unpaid:0,dava:0,wontLeave:false};
    s.houses.push(h); newId=h.id; s.rep+=5; s.happy+=10;
  } else {
    const c={id:s.nextId++,mid:refId,bought:s.month,km:0,dmg:0}; s.cars.push(c); newId=c.id;
    const t=CAR_TIERS[CARS[refId].tier]; s.rep+=t.rep; s.happy+=8+t.rep;
  }
  const Ln=makeLoan(s,kind==='konut'?'konut':'tasit',bankId,amt,term,{kind:kind==='konut'?'house':'car',id:newId},label);
  clampStats(s);
  log(s,`${label}: peşinat ${fmt(down)}, ${term} ay boyunca ayda ${fmt(Ln.monthly)}.`,'good');
  return R(true,kind==='konut'?'Ev senin! Tapuda bankanın ipoteği var.':'Araba senin! Ruhsatta bankanın rehni var.');
}

// ---------- kart limit incelemesi ----------
// Ödemelerini aksatmadığın sürece limit düşmez. Gecikme yaparsan banka limiti indirir.
function reviewCards(s,allowRaise){
  for(const c of s.cards){
    if(c.opened==null){c.opened=s.month;c.raised=s.month;}
    const b=bankById(c.bank);
    if(c.late>=2&&c.limit>cardUsed(c)+1){
      const old=c.limit; c.limit=Math.round(cardUsed(c)/1000)*1000;
      log(s,`${b.name}: Ödemelerini aksattığın için kart limitin ${fmt(old)} seviyesinden ${fmt(c.limit)} seviyesine indirildi.`,'bad');
    } else if(allowRaise&&c.late===0&&!c.blocked&&s.month-(c.raised||0)>=6&&chance(0.4)){
      const f=chance(0.06)?rnd(2,4):rnd(1.1,1.5), nl=Math.round(c.limit*f/1000)*1000;
      if(nl>c.limit){log(s,`${b.name}: Düzenli ödemelerin için kart limitin ${fmt(c.limit)} seviyesinden ${fmt(nl)} seviyesine çıkarıldı.`,'good');c.limit=nl;c.raised=s.month;}
    }
  }
}
// önceki sürüm gelir yüzünden limit düşürdüyse geri ver
function restoreLimits(s){
  if(s.limitRestored) return; s.limitRestored=true;
  const parse=t=>{const m=t.match(/₺([\d.,]+)( Mn| Mr)?/);if(!m)return 0;let v=parseFloat(m[1].replace(/\./g,'').replace(',','.'));if(m[2]===' Mn')v*=1e6;if(m[2]===' Mr')v*=1e9;return v;};
  for(const l of s.log){
    for(const c of s.cards){const n=bankById(c.bank).name+':';
      if(!l.t.startsWith(n)) continue;
      let old=0;
      if(l.t.includes('kart limitin sıfırlandı')) old=parse(l.t.split('sıfırlandı.')[1]||'');
      else if(l.t.includes('Gelirin düştüğü için kart limitin')) old=parse(l.t.split('limitin')[1]);
      if(old>c.limit){c.limit=old;log(s,`${bankById(c.bank).name}: Kart limitin ${fmt(old)} olarak geri verildi.`,'good');}
    }
  }
}

// ---------- aylık işleyiş ----------
function bankTick(s,sum){
  if(s.month%12===0){
    const old=s.policy; s.policy=clamp(s.yearlyInf*rnd(0.9,1.25)+0.02,0.1,1.1);
    log(s,`Merkez bankası politika faizini %${Math.round(old*100)} seviyesinden %${Math.round(s.policy*100)} seviyesine ${s.policy>old?'yükseltti':'indirdi'}.`,'info');
  }
  // kredi notu: gecikme yoksa zamanla toparlanır (Findeks gibi)
  if(s.money>=0&&!s.loans.some(L=>L.late)&&!s.cards.some(c=>c.late)&&s.score<1450) addScore(s,Math.max(3,(1450-s.score)*0.03));
  // krediler
  for(const L of [...s.loans]){
    if(L.left<=0&&L.bal<=1){s.loans=s.loans.filter(x=>x!==L);continue;}
    const due=Math.min(L.monthly,L.bal*(1+L.rate));
    const pay=Math.min(due,Math.max(0,s.money));
    s.money-=pay; sum.exp+=pay;
    L.bal=L.bal*(1+L.rate)-pay; L.left=Math.max(0,L.left-1);
    if(pay<due-1){
      L.late++; addScore(s,-60); L.bal+=(due-pay)*0.03;
      log(s,`${L.name} taksiti ödenemedi! Gecikme faizi işliyor, kredi notun düştü.`,'bad');
      if(L.left===0) L.left=1;
      if(L.late>=3){log(s,`${bankById(L.bank).name} yasal takip başlattı.`,'bad');icra(s);L.late=0;}
    } else {L.late=0; addScore(s,4);}
    if(L.left===0||L.bal<=1){
      if(L.bal>1){L.left=1;L.monthly=L.bal*(1+L.rate);}
      else {s.loans=s.loans.filter(x=>x!==L); log(s,`${L.name} bitti! Son taksit ödendi.`,'good'); addScore(s,20);}
    }
  }
  // kartlar
  reviewCards(s,true);
  for(const c of s.cards){
    const due=cardDue(c);
    c.inst.forEach(i=>i.left--); c.inst=c.inst.filter(i=>i.left>0);
    if(due<1){c.bal=0;continue;}
    const min=due*0.25, target=c.mode==='tam'?due:min;
    const pay=Math.min(target,Math.max(0,s.money));
    s.money-=pay; sum.exp+=pay;
    const rest=due-pay;
    c.bal=rest>1?rest*(1+rate(s,'kart',c.bank)):0;
    if(pay<min-1){
      c.late++; addScore(s,-45); c.bal+=250*s.pi;
      log(s,`${bankById(c.bank).name} kartının asgari ödemesi yapılamadı! Gecikme faizi ve ücret eklendi.`,'bad');
      if(c.late>=3&&!c.blocked){c.blocked=true;log(s,`${bankById(c.bank).name} kartını bloke etti.`,'bad');}
    } else {c.late=0; addScore(s,c.mode==='tam'?5:1);}
  }
}

// bütçe ekranı için tahmini banka ödemeleri
function bankEstimate(s){
  const it=[];
  const lp=loanPayments(s); if(lp) it.push(['Kredi taksitleri',lp]);
  let cd=0; for(const c of s.cards){const d=cardDue(c); cd+=c.mode==='tam'?d:d*0.25;}
  if(cd>1) it.push(['Kredi kartı ödemesi',cd]);
  return it;
}
