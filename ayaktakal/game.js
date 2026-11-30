// ==== AYAKTA KAL - SİMÜLASYON MOTORU ====
'use strict';
const SAVE_KEY = 'ayaktakal_save_v1';
// sıfır atma sonrası gösterim birimi (iç hesaplar eski birimde kalır)
var DENOM = 1;

const rnd = (a,b)=>a+Math.random()*(b-a);
const rint = (a,b)=>Math.floor(rnd(a,b+1));
const chance = p=>Math.random()<p;
const pick = a=>a[Math.floor(Math.random()*a.length)];
const clamp = (x,a,b)=>Math.max(a,Math.min(b,x));
function gauss(){let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}

function fmt(n){
  n/=DENOM; const neg = n<0; n = Math.abs(n); let s;
  if(n>=1e9) s=(n/1e9).toLocaleString('tr-TR',{maximumFractionDigits:2})+' Mr';
  else if(n>=1e6) s=(n/1e6).toLocaleString('tr-TR',{maximumFractionDigits:2})+' Mn';
  else s=Math.round(n).toLocaleString('tr-TR');
  return (neg?'-':'')+'₺'+s;
}
function fmtPrice(p){
  if(p/DENOM>=1e6) return fmt(p);
  p/=DENOM;
  if(p>=100) return '₺'+Math.round(p).toLocaleString('tr-TR');
  if(p>=1) return '₺'+p.toLocaleString('tr-TR',{minimumFractionDigits:2,maximumFractionDigits:2});
  return '₺'+p.toLocaleString('tr-TR',{maximumSignificantDigits:4});
}
const pct = x=>(x>=0?'+':'')+(x*100).toLocaleString('tr-TR',{maximumFractionDigits:1})+'%';

// ---------- İŞLER / KURSLAR / AKTİVİTELER / SUÇLAR ----------
const JOBS = [
  {id:'garson',name:'Garson',base:22000,req:{},tips:true},
  {id:'kasiyer',name:'Market Kasiyeri',base:23000,req:{}},
  {id:'cagri',name:'Çağrı Merkezi',base:25000,req:{},happy:-0.5},
  {id:'kurye',name:'Moto Kurye',base:27000,req:{},hp:-0.6},
  {id:'insaat',name:'İnşaat İşçisi',base:30000,req:{},hp:-1},
  {id:'emlak',name:'Emlak Danışmanı',base:26000,req:{exp:6},bonus:true},
  {id:'asistan',name:'Ofis Asistanı',base:31000,req:{rep:55}},
  {id:'satis',name:'Satış Temsilcisi',base:34000,req:{exp:12}},
  {id:'memur',name:'Devlet Memuru',base:45000,req:{skill:'kpss',clean:true}},
  {id:'muhasebe',name:'Muhasebeci',base:48000,req:{exp:24,skill:'muhasebe'}},
  {id:'yazilim',name:'Yazılımcı',base:72000,req:{skill:'yazilim'}},
  {id:'mudur',name:'Şube Müdürü',base:115000,req:{exp:60,rep:70}},
  {id:'pilot',name:'Pilot',base:210000,req:{skill:'pilot',clean:true}},
];
const COURSES = [
  {id:'muhasebe',name:'Muhasebe Kursu',cost:35000,base:0.5,wait:3,verb:'Bitirme sınavına gir'},
  {id:'yazilim',name:'Yazılım Bootcamp',cost:60000,base:0.35,wait:6,verb:'Bitirme projesini teslim et'},
  {id:'kpss',name:'KPSS',cost:4000,base:0.06,wait:24,verb:'Sınava gir'},
  {id:'pilot',name:'Pilotaj Eğitimi',cost:2500000,base:0.55,wait:12,verb:'Uçuş sınavına gir'},
];
const ACTIVITIES = [
  {id:'ekis',icon:'hammer',name:'Hafta sonu ek iş',cost:0,run:s=>{const g=rnd(5000,11000)*s.pi;s.money+=g;s.health-=3;s.happy-=2;return `Ek işten ${fmt(g)} kazandın. Belin ağrıyor.`;}},
  {id:'spor',icon:'dumbbell',name:'Spor salonu',cost:2500,run:s=>{s.health+=5;s.happy+=2;return 'Spor yaptın, aynada kendini beğendin.';}},
  {id:'doktor',icon:'stethoscope',name:'Check-up',cost:4000,run:s=>{s.health+=10;return 'Doktor "biraz stresten" dedi. Sağlık arttı.';}},
  {id:'arkadas',icon:'beer',name:'Arkadaşlarla çık',cost:3500,run:s=>{s.happy+=8;return 'Güzel bir akşam geçirdin.';}},
  {id:'tatil',icon:'plane',name:'Tatile git',cost:30000,run:s=>{s.happy+=22;s.health+=3;return 'Her şey dahil tatil! Dönüşte kredi kartı ekstresi seni bekliyor.';}},
  {id:'hayir',icon:'hand-heart',name:'Hayır işi',cost:5000,run:s=>{s.rep+=6;s.happy+=3;return 'Mahallede adın iyiye çıktı.';}},
  {id:'piyango',icon:'ticket',name:'Piyango bileti',cost:600,run:s=>{
    if(chance(1/1500)){const w=40000000*s.pi;s.money+=w;s.happy+=40;return `BÜYÜK İKRAMİYE! ${fmt(w)} kazandın!`;}
    if(chance(0.04)){const w=600*s.pi*rint(5,30);s.money+=w;return `Amorti üstü! ${fmt(w)} kazandın.`;}
    return 'Bilet boş çıktı. "Bir dahakine" dedin.';}},
];
const CRIMES = [
  {id:'yankesici',icon:'hand-coins',name:'Yankesicilik (otobüste)',min:1500,max:6000,risk:0.12,jail:[3,8]},
  {id:'kapkac',icon:'wallet',name:'Kapkaç',min:2500,max:10000,risk:0.18,jail:[4,10]},
  {id:'dolandir',icon:'phone',name:'Telefon dolandırıcılığı',min:15000,max:90000,risk:0.2,jail:[12,36]},
  {id:'kacak',icon:'package',name:'Kaçak sigara ticareti',capital:30000,mult:[1.5,2.5],risk:0.15,jail:[10,24]},
  {id:'oto',icon:'car-front',name:'Oto hırsızlığı',min:80000,max:250000,risk:0.3,jail:[24,60]},
];

// ---------- YARDIMCILAR ----------
const age = s=>Math.floor(s.ageMonths/12);
const dateStr = s=>MONTHS[s.month%12]+' '+(START_YEAR+Math.floor(s.month/12));
const jobById = id=>JOBS.find(j=>j.id===id);
function log(s,t,k='info'){s.log.unshift({m:s.month,t,k});if(s.log.length>100)s.log.pop();}
function clampStats(s){s.health=clamp(s.health,0,100);s.happy=clamp(s.happy,0,100);s.rep=clamp(s.rep,0,100);}
const salary = s=>{const j=jobById(s.job);return j?j.base*s.salaryIdx*(1+Math.min(s.jobMonths,120)/240):0;};
const busy = s=>s.jail>0||s.army>0;

function houseValue(s,h){return DISTRICTS[h.d][2]*s.dIdx[h.d]*h.m2*h.factor*(1-h.dmg);}
function houseName(h){return `${DISTRICTS[h.d][1]}/${DISTRICTS[h.d][0]} ${h.rooms}`;}
function carNewPrice(s,mid){return CARS[mid].price*s.pi*s.otvIdx;}
function carValue(s,c){const yrs=(s.month-c.bought)/12;return carNewPrice(s,c.mid)*0.9*Math.max(0.35,Math.pow(0.9,yrs))*(1-c.dmg*0.5);}
const carName = mid=>CARS[mid].brand+' '+CARS[mid].model;
const marketRent = s=>13000*s.pi*rnd(0.85,1.25);

function portfolio(s){
  let coin=0,stock=0;
  for(const c of s.coins) coin+=(s.coinHold[c.id]||0)*c.price;
  for(const k of s.stocks) stock+=(s.stockHold[k.id]||0)*k.price;
  let house=0; for(const h of s.houses) house+=houseValue(s,h);
  let car=0; for(const c of s.cars) car+=carValue(s,c);
  const metal=s.metals?metalValue(s):0;
  return {coin,stock,house,car,metal};
}
function netWorth(s){const p=portfolio(s);return s.money+p.coin+p.stock+p.house+p.car+p.metal;}

function expenses(s){
  const it=[]; const pi=s.pi;
  if(s.army>0) it.push(['Harçlık',2000*pi]);
  else if(s.jail>0){}
  else{
    let liv=9000*pi; if(spouse(s)) liv*=1.6;
    if(s.evGenci) it.push(['Mutfak & yaşam (annen bakıyor)',0]); else {it.push(['Mutfak & yaşam',liv*lifeFoodMul(s)*zamIdx(s,'gida')]); lifeExpenses(s,it);}
    {const b=itemBills(s); if(b) it.push(['Klima elektriği',b]);}
    if(s.housing!=='aile'&&s.housing!=='kulube') it.push([s.housing==='ev'?'Aidat & faturalar':'Faturalar',2500*pi*zamIdx(s,'enerji')]);
    if(s.pet) it.push(['Kedi maması',1200*pi]);
    privateExpenses(s,it);
    genisExpenses(s,it);
  }
  if(s.housing==='kira') it.push(['Kira',s.myRent]);
  if(typeof mgrExpenses==='function') mgrExpenses(s,it);
  let carc=0; for(const c of s.cars) carc+=2500*pi*zamIdx(s,'yakit')+carValue(s,c)*0.0012;
  if(carc) it.push(['Araba (yakıt, sigorta, bakım)',carc]);
  return {items:it,total:it.reduce((a,b)=>a+b[1],0)};
}
function incomeEstimate(s){
  const it=[];
  if(!busy(s)&&s.job) it.push(['Maaş ('+jobById(s.job).name+')',salary(s)]);
  {const sp=spouse(s); if(sp&&sp.income) it.push([`Eşinin maaşı (${sp.name})`,sp.income*s.salaryIdx]);}
  let r=0; for(const h of s.houses) if(h.mode==='kirada'&&h.tstat==='iyi') r+=h.rent;
  if(r) it.push(['Kira gelirleri',r]);
  return {items:it,total:it.reduce((a,b)=>a+b[1],0)};
}

// ---------- YENİ OYUN ----------
function newGame(name,gender){
  const s = {
    v:3, name:name||'Oyuncu', gender:gender==='k'?'k':'e', month:0, ageMonths:18*12,
    money:15000, health:90, happy:65, rep:50,
    pi:1, yearlyInf:rnd(0.2,0.27), lastMi:0, salaryIdx:1, otvIdx:1,
    housing:'aile', myRent:0, myRentStart:0,
    job:null, jobMonths:0, exp:0, skills:{}, record:0, crimeExp:0, jail:0, army:0, armyDone:false,
    pet:false, people:[], pregnancy:0, candidates:[],
    actionsLeft:4, debtMonths:0, returns:[],
    coins: COIN_DEFS.map((c,i)=>({id:'c'+i,name:c[0],sym:c[1],price:c[2],vol:c[3],stable:c[3]===0,trend:0,dead:false,hist:[c[2]],ch:0})),
    newCoinIdx:0, coinHold:{}, coinCost:{},
    stocks: STOCK_DEFS.map((k,i)=>({id:'s'+i,name:k[0],sym:k[1],price:k[2],vol:k[3],type:k[4],mu:k[5],crash:k[6],hist:[k[2]],ch:0,manip:false})),
    stockHold:{}, stockCost:{},
    dIdx: DISTRICTS.map(()=>1),
    houses:[], listings:[], cars:[], nextId:1,
    log:[], event:null, dead:false, deathReason:'', nwHist:[15000], lastSum:null,
  };
  initPrivate(s); initBank(s); initRoom(s); initAll(s);
  log(s,`${s.name} 18 yaşına bastı. Cebinde ${fmt(s.money)} var, ailesiyle yaşıyor. Hayat başlıyor!`,'good');
  log(s,'İpucu: Önce "İş" sekmesinden bir işe başvur. Paranı nakitte tutarsan enflasyon onu eritir.','info');
  return s;
}

function initAll(s){genisInit(s);initLife(s);initJustice(s);initGang(s);initMetals(s);initPolitics(s);initMap(s);ensureMarket(s,s.mapCity);}
function genListings(s){
  s.listings=[];
  for(let i=0;i<7;i++){
    const d = i<2 ? rint(DISTRICTS.length-6,DISTRICTS.length-1) : rint(0,DISTRICTS.length-1);
    const m2 = rint(60,185);
    const rooms = m2<75?'1+1':m2<105?'2+1':m2<150?'3+1':'4+1';
    const ageY = rint(0,35);
    s.listings.push({id:s.nextId++,d,m2,rooms,age:ageY,factor:rnd(0.85,1.15)*(1-ageY*0.006),dmg:0});
  }
}

// ---------- AYLIK TUR ----------
function nextMonth(s){
  if(s.dead||s.event) return null;
  DENOM=s.denom||1;
  const sum={inc:0,exp:0};
  s.month++; s.ageMonths++;

  if(s.month%12===0){
    politicsYear(s);
    s.yearlyInf=clamp(s.yearlyInf+(s.infAnchor-s.yearlyInf)*0.5+rnd(-0.05,0.05),0.05,0.6);
    log(s,`${START_YEAR+s.month/12} yılına girdik! Bu yılki enflasyon beklentisi %${Math.round(s.yearlyInf*100)}.`,'info');
    let tax=0; for(const h of s.houses) tax+=houseValue(s,h)*0.002;
    if(tax>0){s.money-=tax;sum.exp+=tax;log(s,`Emlak vergisi ödendi: ${fmt(tax)}`,'bad');}
  }
  const mi=(Math.pow(1+s.yearlyInf,1/12)-1)*rnd(0.6,1.4);
  s.pi*=1+mi; s.lastMi=mi;
  if(s.month%6===0){
    const old=s.salaryIdx; s.salaryIdx=Math.max(s.salaryIdx,s.pi*rnd(0.82,0.98));
    log(s,`Maaşlara %${Math.round((s.salaryIdx/old-1)*100)} zam geldi. Fiyatlar ise zaten çoktan artmıştı.`,'info');
  }
  if(chance(0.02)){const o=rnd(1.1,1.25);s.otvIdx*=o;log(s,`Arabalarda ÖTV düzenlemesi! Sıfır araç fiyatları %${Math.round((o-1)*100)} arttı. İkinci el de peşinden gitti.`,'info');}

  updateCoins(s,mi); updateStocks(s,mi); updateMetals(s,mi); updateHouses(s,mi,sum);

  // gelir
  if(s.jail>0){prisonTick(s,sum); if(!(s.trial&&s.trial.tutuklu)){s.jail--; if(!s.jail) prisonRelease(s);}}
  else if(s.army>0){s.army--; if(!s.army) log(s,'Tezkereni aldın! Hayata kaldığın yerden devam.','good');}
  else if(s.job){
    const j=jobById(s.job), sal=salary(s);
    s.money+=sal; sum.inc+=sal; s.jobMonths++; s.exp++;
    if(j.hp) s.health+=j.hp; if(j.happy) s.happy+=j.happy;
    if(j.tips){const t=rnd(1500,5000)*s.pi;s.money+=t;sum.inc+=t;}
    if(j.bonus&&chance(0.25)){const b=rnd(20000,90000)*s.pi;s.money+=b;sum.inc+=b;log(s,`Bir ev sattırdın, komisyon geldi: ${fmt(b)}`,'good');}
  }
  {const sp=spouse(s); if(sp&&sp.income){const p=sp.income*s.salaryIdx;s.money+=p;sum.inc+=p;}}
  courtTick(s); illegalTick(s,sum); gangTick(s,sum); genisTick(s,sum);
  s.returns=s.returns.filter(r=>{if(r.at<=s.month){s.money+=r.a;sum.inc+=r.a;log(s,`Borç verdiğin ${fmt(r.a)} geri geldi! Mucizeler gerçekmiş.`,'good');return false;}return true;});

  // giderler
  const ex=expenses(s); s.money-=ex.total; sum.exp+=ex.total;
  for(const c of s.cars){
    c.km+=rint(800,2500);
    if(chance(0.012)){const d=rnd(0.1,0.4);c.dmg=Math.min(0.9,c.dmg+d);const cost=carNewPrice(s,c.mid)*d*0.06;s.money-=cost;sum.exp+=cost;s.happy-=6;
      log(s,`${carName(c.mid)} ile kaza yaptın! Hasar kaydı işlendi, cebinden ${fmt(cost)} çıktı.`,'bad');}
  }

  bankTick(s,sum);
  // borç
  if(s.money<0){
    const kr=rate(s,'kmh'), intr=-s.money*kr; s.money-=intr; sum.exp+=intr; s.happy-=3; s.debtMonths++; if(s.debtMonths>2) addScore(s,-6);
    if(s.debtMonths===1) log(s,`Hesap eksiye düştü! Kredili mevduat faizi işliyor (aylık ${fmtRate(kr)}).`,'bad');
    if(s.debtMonths>=4&&s.money<-30000*s.pi) icra(s);
  } else s.debtMonths=0;

  // sağlık & mutluluk
  const a=age(s);
  if(a>=40) s.health-=0.15; if(a>=55) s.health-=0.25; if(a>=70) s.health-=0.4;
  {const cap=a<30?95:a<45?88:a<60?78:65; if(s.health<cap&&!(s.jail>0)&&s.happy>=25) s.health+=(cap-s.health)*0.05;}
  if(s.happy<20) s.health-=0.6;
  if(s.housing==='aile'&&a>=23&&!s.evGenci) s.happy-=0.3;
  s.happy+=(55-s.happy)*0.05;
  privateTick(s,sum);
  roomTick(s);
  clampStats(s);

  if(s.health<=0) die(s,'Sağlığın tükendi. Stres, kötü beslenme ve hayatın yükü...');
  else if(a>=68&&chance((a-65)*0.0015)) die(s,'Uzun bir hayatın ardından huzur içinde göçtün.');

  achTick(s);
  s.actionsLeft=4-yksLoad(s);
  refreshMarkets(s);
  if(!s.dead) maybeEvent(s);
  s.lastSum=sum;
  (s.incHist=s.incHist||[]).push(sum.inc+(s.monthIn||0)); s.monthIn=0; if(s.incHist.length>12) s.incHist.shift();
  s.nwHist.push(Math.round(netWorth(s))); if(s.nwHist.length>1200) s.nwHist.shift();
  return sum;
}

// eski kayıtlarda ödemeyen kiracı davası uzun kalmışsa icra süresine indir
function migrateHouses(s){
  for(const c of s.coins||[])if(c.sym==='BYB'&&c.dead&&age(s)<50){c.dead=false;c.price=Math.max(c.price,12*s.pi);c.base=c.price;}
  // Bayburt Coin artık ₺0,00000069'dan başlıyor: eski kayıtta fiyatı ölçekle, elindeki adet artsın, değerin aynı kalsın
  for(const c of s.coins||[])if(c.sym==='BYB'&&!c.repriced){c.repriced=1;const f=0.00000069/(c.hist&&c.hist[0]||12);if(f<1){c.price*=f;c.hist=c.hist.map(x=>x*f);if(s.coinHold&&s.coinHold[c.id])s.coinHold[c.id]/=f;}}
  if(!s.scoreFix){s.scoreFix=1;if(s.score!=null&&s.score<1000&&!(s.loans||[]).some(L=>L.late)&&!(s.cards||[]).some(c=>c.late)&&s.money>=0)s.score=1050;}
  if(!s.infFix){s.infFix=1;if(s.yearlyInf>0.28)s.yearlyInf=rnd(0.22,0.27);if(s.infAnchor>0.26)s.infAnchor=0.24;}
  // önceki sürümde Bayburt mirası yanlışlıkla son ile (Düzce) yazılıyordu
  const bay=DISTRICTS.findIndex(x=>x[0]==='Bayburt');
  for(const h of s.houses){if(h.buyPrice===0&&h.factor===0.8&&h.age===30&&h.rooms==='3+1'&&DISTRICTS[h.d]&&DISTRICTS[h.d][0]==='Düzce'){h.d=bay;if(!s.fixedMiras){s.fixedMiras=1;log(s,'Bayburt\'taki miras evin haritada yanlışlıkla Düzce\'de görünüyordu, düzeltildi.','info');}}}for(const h of s.houses){if(h.dava>7&&h.tstat==='odemiyor'){h.dava=rint(3,7);h.davaType='icra';}}}
function die(s,reason){s.dead=true;s.deathReason=reason;log(s,''+reason,'bad');}

function icra(s){
  log(s,'İCRA GELDİ! Borçların yüzünden mallarına el konuyor.','bad'); s.rep-=10; addScore(s,-250);
  const seized=[]; const m0=s.money;
  if(s.metals) for(const m of s.metals){const q=s.metalHold[m.id]||0;if(q>0){s.money+=q*metalSellPrice(m);s.metalHold[m.id]=0;s.metalCost[m.id]=0;seized.push(m.name);}}
  for(const c of s.coins){const q=s.coinHold[c.id]||0;if(q>0){s.money+=q*c.price;s.coinHold[c.id]=0;s.coinCost[c.id]=0;}}
  for(const k of s.stocks){const q=s.stockHold[k.id]||0;if(q>0){s.money+=q*k.price;s.stockHold[k.id]=0;s.stockCost[k.id]=0;}}
  if(s.money>m0&&!seized.length) seized.push('kripto ve hisselerin');
  while(s.money<0&&s.cars.length){const c=s.cars.pop();const v=carValue(s,c)*0.7;s.money+=v;settleLien(s,'car',c.id);seized.push(`${carName(c.mid)} (${fmt(v)})`);log(s,`${carName(c.mid)} icradan ${fmt(v)} karşılığında satıldı.`,'bad');}
  // oturduğun ev haczedilmez, önce diğer evler gider
  while(s.money<0){const h=[...s.houses].reverse().find(x=>x.mode!=='oturuyor');if(!h)break;s.houses=s.houses.filter(x=>x!==h);const v=houseValue(s,h)*0.7;s.money+=v;settleLien(s,'house',h.id);seized.push(`${houseName(h)} evin (${fmt(v)})`);log(s,`${houseName(h)} evin icradan ${fmt(v)} karşılığında satıldı.`,'bad');}
  s.debtMonths=0;
  if(!s.event&&seized.length) s.event={id:'icra_bilgi',p:{items:seized,left:s.money}};
}

// ---------- PİYASALAR ----------
function updateCoins(s,mi){
  let mkt=0;
  if(chance(0.025)){mkt=Math.log(rnd(0.4,0.7));log(s,'Kripto piyasası çöktü! Borsalar "geçici bakımda".','bad');}
  else if(chance(0.03)){mkt=Math.log(rnd(1.3,1.9));log(s,'Boğa sezonu! Taksici bile coin tavsiye ediyor.','good');}
  for(const c of s.coins){
    const prev=c.price;
    if(c.dead){c.ch=0;continue;}
    if(c.sym==='BYB'&&age(s)<50){
      // Bayburt Coin: 50 yaşına kadar her yıl enflasyonun 2 katı kazandırır
      if(!c.base)c.base=c.price;
      // her ay mutlaka yükselir; ortalamada yıllık enflasyonun 2 katı
      c.price*=Math.pow(1+2*s.yearlyInf,rnd(0.4,1.6)/12);
      // 35 yaşına girdiği ay bir kere 100 kat
      if(!c.boom35&&age(s)>=35&&age(s)<36){c.boom35=true;c.price*=100;
        log(s,'BAYBURT COIN 100 KAT YAPTI! Bayburt\'ta dev bir yatırım açıklandı, coin bir gecede uçtu.','good');
        pushEvent(s,{id:'byb_100x',p:{id:c.id,k:100}});}
      // 40 yaşına girdiği ay bir kere 1000 kat
      if(!c.boom40&&age(s)>=40&&age(s)<41){c.boom40=true;c.price*=1000;
        log(s,'BAYBURT COIN 1000 KAT YAPTI! Bayburt Havalimanı\'nın uluslararası hub olacağı açıklandı.','good');
        pushEvent(s,{id:'byb_100x',p:{id:c.id,k:1000}});}
      c.trend=0;c.ch=c.price/prev-1;c.hist.push(c.price);if(c.hist.length>240)c.hist.shift();
      continue;
    }
    if(c.sym==='AYR'&&!c.ayrDone){
      // Ayran Stable: 39'a kadar sabit, 39'da %99 çöker, 40'a kadar sakin sakin oynar, 40'ta 10.000 kat
      const a=age(s);
      if(a<39) c.price*=1+mi;
      else if(!c.ayrCrash){c.ayrCrash=true;c.depeg=true;c.price*=0.01;
        log(s,'Ayran Stable sabitliğini kaybetti! Bir gecede %99 eridi. Kurucular "ayran döküldü" dedi.','bad');
        pushEvent(s,{id:'ayr_cokus',p:{id:c.id}});}
      else if(a<40) c.price*=clamp(1+gauss()*0.12,0.6,1.4);
      else {c.ayrDone=true;c.price*=10000;c.stable=false;c.vol=0.22;c.depeg=false;c.trend=0;
        log(s,'AYRAN STABLE 10.000 KAT YAPTI! Dev bir süt holdingi tüm Ayran Stable\'ları satın aldı.','good');
        pushEvent(s,{id:'byb_100x',p:{id:c.id,k:10000}});}
      c.price=Math.max(c.price,1e-8); c.ch=c.price/prev-1; c.hist.push(c.price); if(c.hist.length>240) c.hist.shift();
      continue;
    }
    if(c.stable){
      if(!c.depeg&&chance(0.006)){c.depeg=true;const m=rnd(0.2,0.5);c.price*=m;log(s,`"Sabit" coin ${c.name} sabitliğini kaybetti! %${Math.round((1-m)*100)} eridi.`,'bad');}
      else c.price*=(1+mi)*(c.depeg?Math.exp(gauss()*0.2):1);
    } else {
      c.trend=c.trend*0.7+gauss()*c.vol*0.12;
      c.price*=Math.exp(c.trend+gauss()*c.vol-c.vol*c.vol/2+Math.log(1+mi)+mkt);
      if(c.vol>=0.3&&chance(0.012)){const m=rnd(2,6);c.price*=m;
        log(s,`${pick(['Ünlü bir futbolcu','Bir dizi oyuncusu','Bir milyarder','Mahallenin kahvecisi','Bir rapçi'])} ${c.name} hakkında paylaşım yaptı! ${c.sym} ${m.toFixed(1)} katına çıktı.`,'good');}
      else if(c.tip&&chance(c.rug)){c.price*=rnd(0.001,0.01);c.dead=true;
        log(s,`${c.name} (${c.sym}) kurucusu "bakımdayız" yazıp kayıplara karıştı. Coin çöktü!`,'bad');}
      else if(c.vol>=0.45&&chance(0.007)){c.price*=rnd(0.002,0.02);c.dead=true;
        log(s,`${c.name} (${c.sym}) kurucuları ortadan kayboldu. Coin çöktü!`,'bad');}
    }
    c.price=Math.max(c.price,1e-8);
    c.ch=c.price/prev-1; c.hist.push(c.price); if(c.hist.length>240) c.hist.shift();
  }
  if(s.newCoinIdx<NEW_COIN_NAMES.length&&chance(0.04)){
    const [n,sym]=NEW_COIN_NAMES[s.newCoinIdx++]; const p=rnd(0.01,5)*s.pi;
    s.coins.push({id:'n'+s.newCoinIdx,name:n,sym,price:p,vol:rnd(0.5,0.9),stable:false,trend:rnd(0,0.2),dead:false,hist:[p],ch:0,isNew:true});
    log(s,`Yeni coin listelendi: ${n} (${sym}). "Bir sonraki Kara Altın bu" diyorlar.`,'info');
  }
}

function updateStocks(s,mi){
  let mkt=0;
  if(chance(0.03)){mkt=Math.log(rnd(1.1,1.25));log(s,'Borsa rekor kırdı! Yabancı yatırımcı geldi (söylentiye göre).','good');}
  for(const k of s.stocks){
    const prev=k.price;
    if(k.manip){k.price*=rnd(0.3,0.55);k.manip=false;log(s,`${k.name} (${k.sym}) için manipülasyon soruşturması açıldı! Hisse taban taban düştü.`,'bad');}
    else{
      k.price*=Math.exp(Math.log(1+mi)*0.95+k.mu+gauss()*k.vol-k.vol*k.vol/2+(k.type==='fon'?mkt*0.5:mkt));
      if(k.type==='hisse'&&chance(0.012)){const m=rnd(1.6,2.8);k.price*=m;
        log(s,`${k.name} tavan serisine bağladı! (${m.toFixed(1)} kat) Telegram grupları coştu.`,'good'); if(chance(0.5)) k.manip=true;}
      if(k.type==='fon'&&chance(k.crash)){const m=rnd(0.35,0.7);k.price*=m;
        log(s,`${k.name} bir ayda %${Math.round((1-m)*100)} eridi! Yönetici "piyasa koşulları" dedi.`,'bad');}
    }
    k.ch=k.price/prev-1; k.hist.push(k.price); if(k.hist.length>240) k.hist.shift();
  }
}

function updateHouses(s,mi,sum){
  for(let i=0;i<DISTRICTS.length;i++) s.dIdx[i]*=1+mi*rnd(0.7,1.35)+gauss()*0.008;
  quakeTick(s,sum);
  for(const h of s.houses){
    if(chance(0.015)){const c=rnd(5000,30000)*s.pi;s.money-=c;sum.exp+=c;
      log(s,`${houseName(h)}: ${pick(['Kombi patladı','Çatı akıtıyor','Su borusu patladı','Alt kat rutubet şikayeti yaptı','Asansör bozuldu, pay istendi'])}. Masraf ${fmt(c)}.`,'bad');}
    if(h.mode!=='kirada') continue;
    if(h.dava>0){h.dava--;
      if(h.dava===0){const rec=h.unpaid*0.4;s.money+=rec;sum.inc+=rec;
        log(s,`${houseName(h)}: davayı kazandın, kiracı tahliye edildi!${rec>0?' Alacağının '+fmt(rec)+' kadarı tahsil edildi.':''}`,'good');
        Object.assign(h,{mode:'bos',tenant:null,tstat:'',unpaid:0,wontLeave:false});continue;}
    }
    const months=s.month-h.rentStart;
    if(months>0&&months%12===0&&h.tstat==='iyi'){const inc=rnd(1.1,1.25);h.rent*=inc;
      log(s,`${houseName(h)}: kira %${Math.round((inc-1)*100)} artırıldı. Enflasyon %${Math.round(s.yearlyInf*100)} ama yasal sınır bu...`,'info');}
    if(chance(h.tstat==='odemiyor'?0.05:0.008)&&!h.dava){
      log(s,h.tstat==='odemiyor'?`${houseName(h)}: ${h.tenant} bir gece eşyalarını toplayıp kaçtı. ${fmt(h.unpaid)} alacağın da gitti, ama ev boş.`:`${houseName(h)}: ${h.tenant} başka şehre taşındı, evi boşalttı.`,h.tstat==='odemiyor'?'bad':'info');
      Object.assign(h,{mode:'bos',tenant:null,tstat:'',unpaid:0,wontLeave:false});continue;}
    if(h.tstat==='odemiyor'){
      h.unpaid+=h.rent;
      if(chance(0.07)){s.money+=h.unpaid;sum.inc+=h.unpaid;log(s,`${h.tenant} birikmiş kirayı ödedi: ${fmt(h.unpaid)}`,'good');h.unpaid=0;h.tstat='iyi';}
    } else {
      s.money+=h.rent; sum.inc+=h.rent;
      if(chance(h.vetted?0.012:0.025)){h.tstat='odemiyor';log(s,`${houseName(h)}: kiracın ${h.tenant} kirayı ödemeyi bıraktı. "Maaşlar yatmadı abi" diyor.`,'bad');}
    }
  }
}

// ---------- OYUNCU AKSİYONLARI ----------
const R = (ok,msg)=>({ok,msg});

function trade(s,kind,id,side,tl){
  const list = kind==='coin'?s.coins:kind==='metal'?s.metals:s.stocks, hold = kind==='coin'?s.coinHold:kind==='metal'?s.metalHold:s.stockHold, cost = kind==='coin'?s.coinCost:kind==='metal'?s.metalCost:s.stockCost;
  const bp=a=>a.spread?a.price*(1+a.spread):a.price, sp=a=>a.spread?a.price*(1-a.spread):a.price;
  const a=list.find(x=>x.id===id); if(!a) return R(false,'Bulunamadı');
  if(busy(s)) return R(false,'Şu an işlem yapamazsın.');
  if(a.dead) return R(false,'Bu coin çöktü, işlem yapılamıyor.');
  tl=Number(tl); if(!(tl>0)) return R(false,'Geçerli bir tutar gir.');
  if(side==='buy'){
    if(tl>s.money+0.5) return R(false,'Bakiyen yetersiz.');
    tl=Math.min(tl,s.money); s.money-=tl; hold[id]=(hold[id]||0)+tl/bp(a); cost[id]=(cost[id]||0)+tl;
    return R(true,`${fmt(tl)} değerinde ${a.sym} aldın.`);
  } else {
    const q=hold[id]||0; if(q<=0) return R(false,'Elinde yok.');
    const sq=Math.min(q,tl/sp(a)); const frac=sq/q;
    s.money+=sq*sp(a); hold[id]=q-sq; cost[id]=(cost[id]||0)*(1-frac);
    if(hold[id]<1e-12){hold[id]=0;cost[id]=0;}
    return R(true,`${fmt(sq*sp(a))} değerinde ${a.sym} sattın.`);
  }
}

function useAction(s){if(busy(s)) return 'Şu an bunu yapamazsın.'; if(s.actionsLeft<=0) return 'Bu ayki hakkın bitti. Ayı bitir.'; return null;}

function doActivity(s,id){
  const a=ACTIVITIES.find(x=>x.id===id); const e=useAction(s); if(e) return R(false,e);
  const c=a.cost*s.pi; if(c>s.money) return R(false,'Paran yetmiyor.');
  s.money-=c; s.actionsLeft--; const m=a.run(s); clampStats(s); log(s,m,'info'); return R(true,m);
}
function jobReqMissing(s,j){
  const m=[];
  if(j.req.exp&&s.exp<j.req.exp) m.push(`${j.req.exp} ay deneyim`);
  if(j.req.rep&&s.rep<j.req.rep) m.push(`${j.req.rep} itibar`);
  if(j.req.skill&&!s.skills[j.req.skill]) m.push(COURSES.find(c=>c.id===j.req.skill).name.replace(' Sınavına Gir',''));
  if(j.req.deg&&!j.req.deg.some(d=>s.degrees&&s.degrees[d])) m.push(j.req.deg.map(d=>deptById(d).name).join(' / ')+' mezuniyeti');
  if(j.req.clean&&s.record>0) m.push('temiz sicil');
  return m;
}
function applyJob(s,id){
  const j=jobById(id); const e=useAction(s); if(e) return R(false,e);
  if(s.job===id) return R(false,'Zaten bu işte çalışıyorsun.');
  const miss=jobReqMissing(s,j); if(miss.length) return R(false,'Gereken: '+miss.join(', '));
  s.actionsLeft--;
  let p=0.35+s.rep/200; if(s.record>0) p*=0.5; if(!j.req.exp&&!j.req.skill) p+=0.2; p+=outfitFx(s,'job');
  if(chance(p)){startJob(s,id);log(s,`${j.name} olarak işe başladın!`,'good');return R(true,`Tebrikler! ${j.name} olarak işe alındın.`);}
  const m=pick(['"Sizi ararız" dediler. Aramadılar.','Mülakat kötü geçti.','Torpilli biri alındı.','"Fazla nitelikli" buldular.']);
  return R(false,m);
}
function startJob(s,id){
  if(s.gang){log(s,`${gangJobById(s.gang.job).name} dağıldı.`,'info');s.gang=null;}
  if(s.ijob) stopIllegal(s);
  if(s.evGenci){s.evGenci=false;log(s,'İşe girince ev gençliğin bitti.','info');}
  s.job=id; s.jobMonths=0;
}
function quitJob(s){if(!s.job) return R(false,'İşin yok.');const n=jobById(s.job).name;s.job=null;s.jobMonths=0;log(s,`${n} işinden istifa ettin.`,'info');return R(true,'İstifa ettin.');}
// Başarı: temel şans + çalıştığın ay sayısı + mutluluk ve sağlık. Sınav sonrası bekleme süresi var (KPSS 2 yılda bir).
function examChance(s,c){
  const st=(s.study&&s.study[c.id])||0;
  return clamp(c.base+Math.min(st,9)*0.05+(s.happy-50)/500+(s.health-50)/600,0.03,0.92);
}
function examWait(s,id){return Math.max(0,((s.examNext&&s.examNext[id])||0)-s.month);}
function studyFor(s,id){
  const c=COURSES.find(x=>x.id===id); const e=useAction(s); if(e) return R(false,e);
  if(s.skills[id]) return R(false,'Bunu zaten tamamladın.');
  if(!s.study) s.study={};
  if((s.study[id]||0)>=9) return R(false,'Daha fazla çalışmanın faydası yok, sınava hazırsın.');
  s.actionsLeft--; s.study[id]=(s.study[id]||0)+1; s.happy-=1; clampStats(s);
  return R(true,`${c.name} için çalıştın. Başarı şansın %${Math.round(examChance(s,c)*100)} oldu.`);
}
function takeCourse(s,id){
  const c=COURSES.find(x=>x.id===id); const e=useAction(s); if(e) return R(false,e);
  if(s.skills[id]) return R(false,'Bunu zaten tamamladın.');
  const w=examWait(s,id); if(w>0) return R(false,`Bir sonraki sınav ${w} ay sonra.`);
  const cost=c.cost*s.pi; if(cost>s.money) return R(false,'Paran yetmiyor.');
  if(!s.study) s.study={}; if(!s.examNext) s.examNext={};
  const p=examChance(s,c);
  s.money-=cost; s.actionsLeft--; s.examNext[id]=s.month+c.wait;
  if(chance(p)){s.skills[id]=true;log(s,`${c.name}: başarılı oldun!`,'good');return R(true,`${c.name} başarılı! Yeni işlere başvurabilirsin.`);}
  s.study[id]=Math.floor((s.study[id]||0)/2);
  log(s,`${c.name}: başarısız oldun. ${c.wait} ay sonra tekrar deneyebilirsin.`,'bad');
  return R(false,`Başarısız oldun. Bir sonraki deneme ${c.wait} ay sonra.`);
}
function doCrime(s,id){
  const c=CRIMES.find(x=>x.id===id); const e=useAction(s); if(e) return R(false,e);
  let capital=0;
  if(c.capital){capital=c.capital*s.pi;if(capital>s.money) return R(false,`Sermaye lazım: ${fmt(capital)}`);s.money-=capital;}
  if(c.define){const k=c.cost*s.pi;if(k>s.money) return R(false,`Kazı masrafı için ${fmt(k)} lazım.`);s.money-=k;}
  s.actionsLeft--;
  const risk=crimeRisk(s,c.risk);
  if(chance(risk)) return R(false,arrest(s,c.id,c.min?(c.min+c.max)/2*s.pi:capital*2||100000*s.pi,`${c.name} sırasında polis bastı!`));
  s.crimeExp++; addHeat(s,(LAW[c.id]||{}).heat||8);
  if(c.define){const r=Math.random();let g=0,m;
    if(r<0.1){g=rnd(500000,3000000)*s.pi;m=`Define bulundu! Bizans sikkeleri çıktı. Karaborsada ${fmt(g)} ettiler.`;}
    else if(r<0.4){g=rnd(30000,120000)*s.pi;m=`Birkaç eski obje buldun. ${fmt(g)} ettiler.`;}
    else m='Bütün gece kazdın, bir paslı çivi buldun.';
    s.money+=g; s.rep-=1; clampStats(s); log(s,m,g?'good':'info'); return R(!!g,m);}
  const g=c.capital?capital*rnd(c.mult[0],c.mult[1]):rnd(c.min,c.max)*s.pi;
  s.money+=g; s.rep-=2; s.happy-=1; clampStats(s);
  const m=`${c.name}: ${fmt(g)} kazandın. Kimse görmedi... şimdilik.`;
  log(s,m,'info'); return R(true,m);
}

// Ev
function buyHouse(s,lid){
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  const f=findListing(s,lid); const L=f&&f.k==='sale'?f.L:null; if(!L) return R(false,'İlan kalkmış.');
  const price=houseValue(s,L)*1.04; if(price>s.money) return R(false,`Paran yetmiyor (${fmt(price)} gerekli, tapu & komisyon dahil).`);
  s.money-=price; takeListing(s,lid);
  const h={...L,bought:s.month,buyPrice:price,mode:'bos',rent:0,rentStart:0,tenant:null,tstat:'',unpaid:0,dava:0,wontLeave:false};
  s.houses.push(h); s.rep+=5; s.happy+=10; clampStats(s);
  log(s,`${houseName(h)} evini ${fmt(price)}'ye satın aldın! Tapu senin.`,'good');
  return R(true,'Ev senin! Kiraya verebilir ya da içine taşınabilirsin.');
}
function houseAct(s,hid,act){
  const h=s.houses.find(x=>x.id===hid); if(!h) return R(false,'Ev bulunamadı.');
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  const pi=s.pi;
  switch(act){
    case 'rent':{
      if(h.mode!=='bos') return R(false,'Ev boş değil.');
      h.mode='kirada'; h.rent=houseValue(s,h)*rnd(0.0032,0.0042); h.rentStart=s.month; h.tenant=pick(TENANT_NAMES); h.tstat='iyi'; h.unpaid=0; h.wontLeave=false;
      log(s,`${houseName(h)} evini ${h.tenant}'e aylık ${fmt(h.rent)}'ye kiraladın.`,'good');
      return R(true,`Kiracı bulundu: ${h.tenant}. Aylık ${fmt(h.rent)}.`);
    }
    case 'evict':{
      if(h.mode!=='kirada') return R(false,'Evde kiracı yok.');
      if(h.dava>0) return R(false,'Zaten dava sürüyor.');
      if(h.wontLeave) return R(false,'Kiracı çıkmıyor, dava açman lazım.');
      if(h.tstat==='iyi'&&chance(0.35)){Object.assign(h,{mode:'bos',tenant:null,tstat:'',unpaid:0});log(s,`${houseName(h)}: kiracı sorunsuz çıktı. Şanslısın!`,'good');return R(true,'Kiracı evi boşalttı!');}
      h.wontLeave=true; log(s,`${h.tenant}: "Ben bu evden çıkmam, nereye gideyim bu fiyatlarla?"`,'bad');
      return R(false,'Kiracı çıkmayı reddetti! Dava açabilirsin.');
    }
    case 'sue':{
      if(h.mode!=='kirada') return R(false,'Kiracı yok.');
      if(h.dava>0) return R(false,'Dava zaten sürüyor.');
      if(h.tstat!=='odemiyor'&&!h.wontLeave) return R(false,'Dava için bir sebep yok. Önce çıkmasını iste.');
      const c=15000*pi; if(c>s.money) return R(false,`Avukat ücreti: ${fmt(c)}. Paran yetmiyor.`);
      s.money-=c; h.dava=h.tstat==='odemiyor'?rint(3,7):rint(8,18); h.davaType=h.tstat==='odemiyor'?'icra':'dava';
      const how=h.davaType==='icra'?'İcra yoluyla tahliye takibi başlattın':'Tahliye davası açtın';
      log(s,`${houseName(h)}: ${how}. Avukat: ${fmt(c)}. Tahmini süre: ${h.dava} ay.`,'info');
      return R(true,`${how}. Tahmini süre ${h.dava} ay. Bu sürede kiracı evde kalır.`);
    }
    case 'buyout':{
      if(h.mode!=='kirada') return R(false,'Kiracı yok.');
      const c=h.rent*rint(3,5); if(c>s.money) return R(false,`Kiracı çıkmak için ${fmt(c)} istiyor. Paran yetmiyor.`);
      if(!chance(0.75)){h.buyoutTried=s.month;log(s,`${h.tenant} parayı az buldu: "Bu parayla ev mi bulunur?"`,'bad');return R(false,`${h.tenant} teklifi reddetti. Gelecek ay tekrar deneyebilirsin.`);}
      s.money-=c; log(s,`Kiracıya (${h.tenant}) ${fmt(c)} verip evden çıkmasını sağladın. Ev artık boş.`,'info');
      Object.assign(h,{mode:'bos',tenant:null,tstat:'',unpaid:0,dava:0,wontLeave:false});
      return R(true,`Anlaştınız. ${fmt(c)} verdin, ev boşaldı. Hemen yeniden kiraya verebilirsin.`);
    }
    case 'movein':{
      if(h.mode!=='bos') return R(false,'Ev boş değil.');
      for(const o of s.houses) if(o.mode==='oturuyor') o.mode='bos';
      h.mode='oturuyor'; s.housing='ev'; s.myRent=0; s.happy+=15; clampStats(s);
      log(s,`${houseName(h)} evine taşındın. Artık kira yok!`,'good'); return R(true,'Kendi evine taşındın!');
    }
    case 'sell':{
      const v=houseValue(s,h)*(h.mode==='kirada'?0.85:0.97);
      if(h.mode==='oturuyor'){s.housing='aile';s.happy-=10;}
      s.money+=v; s.houses=s.houses.filter(x=>x!==h); settleLien(s,'house',h.id); clampStats(s);
      log(s,`${houseName(h)} evini ${fmt(v)}'ye sattın.${h.mode==='kirada'?' (Kiracılı ev, alıcı pazarlık yaptı)':''}`,'good');
      return R(true,`Ev ${fmt(v)}'ye satıldı.${h.mode==='oturuyor'?' Ailenin yanına döndün.':''}`);
    }
  }
  return R(false,'?');
}
function moveHousing(s,to){
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  if(to==='kira'){
    const r=marketRent(s); const dep=r*2;
    if(s.money<dep) return R(false,`Depozito + ilk kira için ${fmt(dep)} lazım.`);
    s.money-=dep-r; s.housing='kira'; s.evGenci=false; s.myRent=r; s.myRentStart=s.month; s.happy+=15; clampStats(s);
    log(s,`Kendi kiralık evine çıktın! Aylık kira ${fmt(r)}.`,'good'); return R(true,'Artık bağımsızsın!');
  }
  if(to==='aile'){if(!s.people.some(p=>(p.role==='anne'||p.role==='baba')&&p.alive)) return R(false,'Dönebileceğin bir aile evi kalmadı.');s.housing='aile';s.myRent=0;s.happy-=12;clampStats(s);log(s,'Ailenin yanına geri döndün. Annen sevindi, sen pek değil.','info');return R(true,'Ailenin yanına döndün.');}
}

// Araba
function buyCar(s,mid){
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  const p=carNewPrice(s,mid); if(p>s.money) return R(false,'Paran yetmiyor.');
  s.money-=p; s.cars.push({id:s.nextId++,mid,bought:s.month,km:0,dmg:0});
  const t=CAR_TIERS[CARS[mid].tier]; s.rep+=t.rep; s.happy+=8+t.rep; clampStats(s);
  log(s,`Sıfır ${carName(mid)} aldın! ${fmt(p)}. Mahalle seni konuşuyor.`,'good');
  return R(true,`${carName(mid)} senin! Hayırlı olsun.`);
}
function sellCar(s,cid){
  const c=s.cars.find(x=>x.id===cid); if(!c) return R(false,'Araba yok.');
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  const v=carValue(s,c)*0.97; s.money+=v; s.cars=s.cars.filter(x=>x!==c); settleLien(s,'car',c.id);
  log(s,`${carName(c.mid)} arabanı ${fmt(v)}'ye sattın.`,'info');
  return R(true,`${fmt(v)}'ye satıldı.`);
}

// ---------- OLAY KARTLARI ----------
const EVENTS = [
  {id:'akraba',w:3,cond:s=>s.money>30000*s.pi,
    init:s=>({a:Math.round(s.money*rnd(0.08,0.2)/100)*100,who:pick(['Dayın','Amcan','Kuzenin','Eniştenin kardeşi','Halanın oğlu'])}),
    text:(s,p)=>`${p.who} acil ${fmt(p.a)} borç istiyor. "Ay sonu kesin veririm" diyor.`,
    ch:[{t:'Ver',f:(s,p)=>{s.money-=p.a;s.rep+=4;if(chance(0.35))s.returns.push({a:p.a,at:s.month+rint(3,14)});return 'Parayı verdin. Bir daha görür müsün, bilinmez.';}},
        {t:'Bahane bul',f:(s,p)=>{s.rep-=5;s.happy-=2;return 'Ailede hakkında dedikodu dönüyor.';}}]},
  {id:'dugun',w:3,cond:s=>true,init:s=>({a:6000*s.pi,who:pick(['Kuzeninin','Mahalleden bir arkadaşının','İş arkadaşının','Lise arkadaşının'])}),
    text:(s,p)=>`${p.who} düğününe davetlisin. Takı takmak ${fmt(p.a)} tutar.`,
    ch:[{t:'Takı tak',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{s.money-=p.a;s.rep+=4;s.happy+=3;return 'Halay çektin, takını taktın.';}},
        {t:'Gitme',f:(s,p)=>{s.rep-=5;return '"Gelmedi" dediler.';}}]},
  {id:'coinarkadas',w:2,cond:s=>s.money>15000*s.pi,init:s=>({a:10000*s.pi,n:pick(['MoonKebap','SafeLahmacun','ElonÇay','100xMantı'])}),
    text:(s,p)=>`Arkadaşın yeni çıkan "${p.n}" coinine girmeni istiyor: "Kardeşim kesin 10x, içeriden bilgi!" ${fmt(p.a)} yatırman lazım.`,
    ch:[{t:'Yatır',f:(s,p)=>{s.money-=p.a;if(chance(0.25)){const g=p.a*rnd(3,8);s.money+=g;s.happy+=10;return `İnanılmaz! ${p.n} uçtu, ${fmt(g)} çektin!`;}s.happy-=6;return `${p.n} 2 gün sonra sıfırlandı. Arkadaşın telefonu açmıyor.`;}},
        {t:'Pas geç',f:()=>'"Sen bilirsin" dedi, biraz bozuldu.'}]},
  {id:'ceza',w:2,cond:s=>s.cars.length>0,init:s=>({a:4500*s.pi}),
    text:(s,p)=>`Radara yakalandın! Hız cezası: ${fmt(p.a)}.`,
    ch:[{t:'Öde',f:(s,p)=>{s.money-=p.a;return 'Cezayı ödedin. %25 indirimden yararlanamadın bile.';}},
        {t:'İtiraz et',f:(s,p)=>{if(chance(0.3))return 'İtirazın kabul edildi! Ceza iptal.';s.money-=p.a*1.5;return `İtiraz reddedildi, masraflarla ${fmt(p.a*1.5)} ödedin.`;}}]},
  {id:'kedi',w:1,cond:s=>!s.pet,text:()=>'Kapının önünde titreyen bir yavru kedi buldun. Sana bakıyor...',
    ch:[{t:'Sahiplen',f:s=>{s.pet=true;s.happy+=12;return 'Adını "Pamuk" koydun. Artık evin patronu o.';}},
        {t:'Mama verip bırak',f:s=>{s.happy+=2;return 'Mamasını yedi ve gitti.';}}]},
  {id:'dolandirici',w:2,cond:s=>s.money>10000*s.pi,
    text:()=>'Telefon: "Merhaba, savcılıktan arıyoruz. Hesabınız terör soruşturmasında. Paranızı güvenli hesaba aktarın."',
    ch:[{t:'Söyleneni yap',f:s=>{const l=s.money*0.6;s.money-=l;s.happy-=15;return `${fmt(l)} kaptırdın... Savcılık telefonla para istemez.`;}},
        {t:'Yüzüne kapat',f:s=>{s.happy+=1;return 'Aferin! Savcılık telefonla para istemez.';}}]},
  {id:'bayram',w:2,cond:s=>age(s)>=21,init:s=>({a:3000*s.pi}),text:(s,p)=>`Bayram geldi! Yeğenler el öpmeye sıraya girdi. Harçlık ${fmt(p.a)} tutar.`,
    ch:[{t:'Harçlık dağıt',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{s.money-=p.a;s.rep+=3;s.happy+=4;return 'Çocuklar sevindi, sen de.';}},
        {t:'"Bozuk yok"',f:s=>{s.rep-=3;return 'Yeğenler arkandan konuşuyor.';}}]},
  {id:'isteklif',w:2,cond:s=>!s.job||salary(s)<40000*s.salaryIdx,text:()=>'Eski bir arkadaşın kendi şirketinde satış temsilciliği teklif ediyor. Deneyim şartı aramıyor.',
    ch:[{t:'Kabul et',sub:s=>s.gang?'Çeteni dağıtman gerekecek':(s.ijob?'Yan işini bırakman gerekecek':''),f:s=>{if(s.gang||s.ijob){s.event={id:'isteklif_onay',p:{}};return null;}startJob(s,'satis');return 'Satış Temsilcisi olarak başladın!';}},
        {t:'Reddet',f:()=>'Teşekkür edip reddettin.'}]},
  {id:'isteklif_onay',forced:true,text:s=>s.gang?`Emin misin? Düz işe geçersen ${gangJobById(s.gang.job).name} dağılacak. Mekâna, elemanlara ve maaşlara harcadığın para boşa gidecek.`:`Emin misin? ${ijobById(s.ijob).name} işini bırakacaksın.`,
    ch:[{t:'Evet, düz işe geçiyorum',f:s=>{startJob(s,'satis');return 'Satış Temsilcisi olarak başladın. Eski hayatın geride kaldı.';}},
        {t:'Hayır, kalıyorum',f:()=>'Teklifi reddettin.'}]},
  {id:'zam',w:1.2,cond:()=>true,init:s=>{
      const all=[['Akaryakıta','yakit'],['Köprü ve otoyol geçişlerine','yakit'],['Elektriğe','enerji'],['Doğalgaza','enerji'],['Ekmeğe','gida'],['Süt ve peynire','gida'],['Sigaraya','sigara']];
      const L=all.filter(x=>x[1]!=='sigara'||lifeOpt(s,'sigara')[0]!=='yok'||chance(0.3));
      const [x,k]=pick(L); const before=expenses(s).total; const m=rnd(1.08,1.22);
      s.zam=s.zam||{}; s.zam[k]=(s.zam[k]||1)*m; const after=expenses(s).total;
      return {x,k,pct:Math.round((m-1)*100),d:after-before};},
    text:(s,p)=>`Son dakika: ${p.x} %${p.pct} zam geldi! ${p.d>1?`Senin aylık bütçene etkisi: <b>${fmt(p.d)}</b> daha fazla masraf.`:'Neyse ki bu seni pek etkilemiyor.'}`,
    ch:[{t:'Ne yapalım...',f:s=>{s.happy-=2;return null;}},
        {t:'Sigarayı bırakıyorum',ok:(s,p)=>p.k==='sigara'&&lifeOpt(s,'sigara')[0]!=='yok',no:'Zaten içmiyorsun',f:s=>{s.life.sigara='yok';s.happy-=4;return 'Son paketi çöpe attın. İlk hafta herkese saldırdın ama ciğerlerin teşekkür ediyor.';}},
        {t:'Arabayı daha az kullan',ok:(s,p)=>p.k==='yakit'&&s.cars.length>0,no:'Arabası olanlar için',f:s=>{s.zam.yakit=1+(s.zam.yakit-1)*0.5;s.happy-=1;return 'Toplu taşımaya döndün. Metrobüste ayakta, ama cebin rahat.';}},
        {t:'Tutumlu ol',ok:(s,p)=>p.k==='enerji'||p.k==='gida',no:'Bu zamda işe yaramaz',f:(s,p)=>{s.zam[p.k]=1+(s.zam[p.k]-1)*0.5;s.happy-=2;return p.k==='enerji'?'Kombiyi 19 dereceye çektin, evde montla oturuyorsun.':'Pazarın son saatlerine gidiyorsun, indirimli ürün avcısı oldun.';}}]},
  {id:'miras',w:0.4,cond:s=>true,text:()=>'Hiç tanımadığın uzak bir akraban vefat etti ve sana Bayburt\'ta bir ev bıraktı!',
    ch:[{t:'Mirası kabul et',f:s=>{const h={id:s.nextId++,d:DISTRICTS.findIndex(x=>x[0]==='Bayburt'),m2:rint(90,140),rooms:'3+1',age:30,factor:0.8,dmg:0,buyPrice:0,mode:'bos',rent:0,rentStart:0,tenant:null,tstat:'',unpaid:0,dava:0,wontLeave:false};s.houses.push(h);s.happy+=10;return 'Bayburt\'ta artık bir evin var! Mülk sekmesine bak.';}},
        {t:'Reddet (borcu olabilir)',f:()=>'Mirası reddettin. Sonra borcu olmadığını öğrendin...'}]},
  {id:'guru',w:1.5,cond:s=>s.money>8000*s.pi,init:s=>({a:5000*s.pi}),text:(s,p)=>`Instagram'daki "kripto gurusu" VIP sinyal grubuna davet ediyor. Üyelik ${fmt(p.a)}.`,
    ch:[{t:'Katıl',f:(s,p)=>{s.money-=p.a;s.happy-=3;return 'Grup bir hafta sonra kapandı. Guru Dubai\'ye taşınmış.';}},
        {t:'Engelle',f:()=>'Akıllıca.'}]},
  {id:'apartman',w:1,cond:s=>s.housing!=='aile',text:()=>'Apartman toplantısı! Kimse yönetici olmak istemiyor, herkes sana bakıyor.',
    ch:[{t:'Yönetici ol',f:s=>{s.rep+=6;s.happy-=6;return 'Artık aidat toplayan kişi sensin. Herkes sana kızgın.';}},
        {t:'Tuvalete kaç',f:()=>'Döndüğünde başkası seçilmişti.'}]},
  {id:'grip',w:1.5,cond:()=>true,init:s=>({a:2500*s.pi}),text:(s,p)=>`Fena grip oldun. Özel hastane ${fmt(p.a)}, devlet hastanesinde sıra 3 hafta sonra.`,
    ch:[{t:'Özel hastane',f:(s,p)=>{s.money-=p.a;s.health-=2;return 'İlaçları yazdılar, çabuk iyileştin.';}},
        {t:'Evde nane-limon',f:s=>{s.health-=9;return 'İki hafta yattın.';}}]},
  // ---- zorunlu olaylar ----
  {id:'asker',forced:true,init:s=>({a:280000*s.pi}),text:(s,p)=>`Askerlik vaktin geldi! Bedelli askerlik ${fmt(p.a)}. Ya da 6 ay vatani görev.`,
    ch:[{t:'Bedelli öde',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{s.money-=p.a;s.armyDone=true;return 'Bedelliyi ödedin, 21 günlük eğitimle işin bitti.';}},
        {t:'Askere git (6 ay)',f:s=>{s.army=6;s.armyDone=true;const had=s.job;s.job=null;s.jobMonths=0;s.health+=5;return `Asker yolu gözüktü! 6 ay yoksun.${had?' İşinden ayrılmak zorunda kaldın.':''}`;}}]},
  {id:'evsahibi',forced:true,init:s=>({r:rnd(1.4,1.9),m:marketRent(s)}),
    text:(s,p)=>`Ev sahibin kirayı %${Math.round((p.r-1)*100)} artırmak istiyor (yeni kira ${fmt(s.myRent*p.r)}). "Yeğenim yerleşecek yoksa" diyor.`,
    ch:[{t:'Kabul et',f:(s,p)=>{s.myRent*=p.r;s.happy-=4;return `Yeni kiran ${fmt(s.myRent)}.`;}},
        {t:'Pazarlık et',f:(s,p)=>{if(chance(0.5)){s.myRent*=1+(p.r-1)/2;return `Ortada buluştunuz. Yeni kira ${fmt(s.myRent)}.`;}const mv=20000*s.pi;s.money-=mv;s.myRent=p.m;s.myRentStart=s.month;s.happy-=8;return `Anlaşamadınız, taşınmak zorunda kaldın. Nakliye ${fmt(mv)}, yeni kira ${fmt(p.m)}.`;}},
        {t:'Taşın',f:(s,p)=>{const mv=20000*s.pi;s.money-=mv;s.myRent=p.m;s.myRentStart=s.month;s.happy-=5;return `Yeni eve taşındın. Nakliye ${fmt(mv)}, yeni kira ${fmt(p.m)}.`;}}]},
];
EVENTS.push({id:'icra_bilgi',forced:true,text:(s,p)=>`İcra memurları geldi. Borcunu kapatmak için şunlar satıldı: ${p.items.join(', ')}. Elinde kalan: ${fmt(p.left)}.`,ch:[{t:'Anladım',f:()=>null}]});
const EV = Object.fromEntries(EVENTS.map(e=>[e.id,e]));
function addEvents(list){for(const e of list){EVENTS.push(e);EV[e.id]=e;}}

// aynı ay birden fazla önemli olay olursa sıraya girer
function pushEvent(s,ev){if(!s.event) s.event=ev; else (s.evQueue=s.evQueue||[]).push(ev);}
function triggerEvent(s,id){const e=EV[id];s.event={id,p:e.init?e.init(s):{}};}
function maybeEvent(s){
  if(s.event) return;
  if(s.evQueue&&s.evQueue.length){s.event=s.evQueue.shift();return;}
  if(courtMaybeEvent(s)) return;
  if(genisMaybeEvent(s)) return;
  if(electionDue(s)){triggerEvent(s,'secim');return;}
  if(s.jail>0){prisonMaybeEvent(s);return;}
  if(busy(s)) return;
  if(s.gender!=='k'&&!s.armyDone&&age(s)>=20){triggerEvent(s,'asker');return;}
  if(s.housing==='kira'&&s.month-s.myRentStart>=12&&(s.month-s.myRentStart)%12===0){triggerEvent(s,'evsahibi');return;}
  if(!chance(0.38)) return;
  const pool=EVENTS.filter(e=>!e.forced&&!e.prison&&e.cond(s));
  let tot=pool.reduce((a,e)=>a+e.w,0), r=Math.random()*tot;
  for(const e of pool){r-=e.w;if(r<=0){triggerEvent(s,e.id);return;}}
}
function resolveEvent(s,i){
  if(!s.event) return null;
  const e=EV[s.event.id], p=s.event.p, c=e.ch[i];
  if(c.ok&&!c.ok(s,p)) return 'Buna paran yetmiyor.';
  const ev=s.event; const msg=c.f(s,p); if(s.event===ev) s.event=null; clampStats(s);
  if(msg) log(s,msg,'info');
  return msg;
}

if(typeof module!=='undefined') module.exports={newGame,nextMonth,netWorth,trade,doActivity,applyJob,doCrime,buyHouse,houseAct,buyCar,sellCar,resolveEvent,takeCourse,moveHousing,EV};
