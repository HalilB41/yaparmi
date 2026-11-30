// ==== AYAKTA KAL - ÖZEL HAYAT ====
// Aile, aşk, evlilik, boşanma, çocuklar.
'use strict';

const MOTHER_NAMES=['Fatma','Ayşe','Emine','Hatice','Zeynep','Sevgi','Nurten','Gülay','Hülya','Sema'];
const FATHER_NAMES=['Mehmet','Mustafa','Ahmet','Ali','Hüseyin','Hasan','İbrahim','Osman','Recep','Yusuf'];
const MALE_NAMES=['Can','Mert','Burak','Kaan','Onur','Emre','Berk','Arda','Kerem','Barış','Tolga','Serkan','Oğuz','Umut','Eren','Cem'];
const FEMALE_NAMES=['Elif','Zeynep','Ece','Ceren','Aslı','Derya','Selin','Merve','Buse','İrem','Gizem','Damla','Pınar','Ebru','Sude','Nil'];
const BABY_M=['Alparslan','Yusuf Eymen','Miraç','Aras','Kuzey','Çınar','Göktuğ','Atlas','Mete','Poyraz'];
const BABY_F=['Zeynep','Asel','Defne','Elif','Eylül','Azra','Nehir','Duru','Lina','Ada'];
const DATE_JOBS=[['Öğretmen',1],['Hemşire',1.05],['Bankacı',1.3],['Kuaför',0.9],['Mühendis',1.6],['Barista',0.75],['Avukat',1.7],['Sosyal medya fenomeni',1.2],['Polis',1.2],['Doktor',2.2],['İşsiz',0],['Esnaf',1.1],['Yazılımcı',1.9],['Garson',0.8]];
const TRAITS={
  'Romantik':{decay:1.2,desc:'İlgi bekler'},
  'Kıskanç':{decay:1.5,desc:'Telefonuna bakar'},
  'Hesabını bilen':{decay:1,desc:'Para konusunda titiz',inc:1.3},
  'Gezgin':{decay:1.3,desc:'Tatil sever'},
  'Ailesine düşkün':{decay:0.9,desc:'Kayınvaliden hep sizde'},
  'Sakin':{decay:0.7,desc:'Kolay geçinilir'},
  'Hırslı':{decay:1.1,desc:'Kariyer odaklı',inc:1.5},
};

// ---------- yardımcılar ----------
const alive = s=>s.people.filter(p=>p.alive!==false);
const spouse = s=>s.people.find(p=>p.role==='es');
const lover = s=>s.people.find(p=>p.role==='es'||p.role==='sevgili');
const kids = s=>s.people.filter(p=>p.role==='cocuk');
const parents = s=>s.people.filter(p=>(p.role==='anne'||p.role==='baba')&&p.alive);
const pAge = p=>Math.floor(p.ageM/12);
function relLabel(r){return r>=80?'Çok iyi':r>=60?'İyi':r>=40?'Normal':r>=20?'Gergin':'Kopuk';}
function roleLabel(s,p){
  if(p.role==='anne') return 'Annen'; if(p.role==='baba') return 'Baban';
  if(p.role==='kardes') return p.ageM>s.ageMonths?(p.g==='e'?'Abin':'Ablan'):'Kardeşin';
  if(p.role==='sevgili') return 'Sevgilin'; if(p.role==='es') return 'Eşin';
  if(p.role==='cocuk') return p.g==='e'?'Oğlun':'Kızın';
  return '';
}
function addRel(p,x){p.rel=clamp(p.rel+x,0,100);}
function newPerson(s,o){return Object.assign({id:s.nextId++,alive:true,rel:70,ageM:20*12},o);}

function initPrivate(s){
  s.people=[];
  const pk=l=>pick(l.filter(n=>n!==s.name));
  s.people.push(newPerson(s,{role:'anne',name:pk(MOTHER_NAMES),ageM:rint(43,50)*12,rel:rint(65,85),health:rint(70,95)}));
  s.people.push(newPerson(s,{role:'baba',name:pk(FATHER_NAMES),ageM:rint(46,55)*12,rel:rint(55,80),health:rint(60,90)}));
  const n=pick([0,1,1,2]);
  for(let i=0;i<n;i++){const g=chance(0.5)?'e':'k';s.people.push(newPerson(s,{role:'kardes',g,name:pk(g==='e'?MALE_NAMES:FEMALE_NAMES),ageM:rint(11,28)*12,rel:rint(50,85)}));}
  s.pregnancy=0; genCandidates(s);
}
function migratePrivate(s){
  if(!s.gender) s.gender='e';
  if(s.people&&s.candidates&&s.candidates.some(c=>c.g===s.gender)) genCandidates(s);
  if(s.v>=2) return;
  const oldP=s.partner, wasMarried=s.married, base=s.partnerBase;
  s.nextId=s.nextId||1000; initPrivate(s);
  if(oldP) s.people.push(newPerson(s,{role:wasMarried?'es':'sevgili',name:oldP,ageM:s.ageMonths+rint(-24,24),rel:65,since:s.partnerSince||s.month,trait:pick(Object.keys(TRAITS)),job:'Öğretmen',income:wasMarried?(base||25000):0}));
  delete s.partner; delete s.married; delete s.partnerBase; delete s.partnerSince;
  s.v=2;
}

function genCandidates(s){
  s.candidates=[];
  const a=age(s);
  for(let i=0;i<3;i++){
    const g=s.gender==='k'?'e':'k', j=pick(DATE_JOBS);
    s.candidates.push({cid:s.nextId++,g,name:pick(g==='e'?MALE_NAMES:FEMALE_NAMES),age:Math.max(18,a+rint(-4,5)),job:j[0],jm:j[1],trait:pick(Object.keys(TRAITS))});
  }
}

function privateExpenses(s,it){
  let c=0;
  for(const k of kids(s)){const y=pAge(k); if(y<6) c+=6000; else if(y<18) c+=9000+(k.privateSchool?25000:0); else if(y<23) c+=12000;}
  if(c) it.push(['Çocuk masrafları',c*s.pi]);
}

// ---------- aylık işleyiş ----------
function privateTick(s,sum){
  for(const p of s.people){ if(p.alive) p.ageM++; }
  // ebeveynler
  for(const p of parents(s)){
    const y=pAge(p);
    if(y>=58) p.health-=rnd(0,1.1); if(y>=72) p.health-=rnd(0,1.5);
    if(p.health<=0||(y>=78&&chance((y-75)*0.002))) parentDies(s,p);
  }
  // ilişki erimesi
  for(const p of alive(s)){
    let d={anne:0.5,baba:0.5,kardes:0.6,sevgili:2.2,es:1.3,cocuk:pAge(p)<18?0.7:0.5}[p.role]||0;
    if(p.trait&&TRAITS[p.trait]) d*=TRAITS[p.trait].decay;
    addRel(p,-d);
    if((p.role==='anne'||p.role==='baba'||p.role==='kardes')&&p.rel<25) p.rel=Math.min(25,p.rel+d);
  }
  // ayrılık
  const lv=lover(s);
  if(lv&&lv.rel<=8){
    if(lv.role==='sevgili'){s.people=s.people.filter(x=>x!==lv);s.happy-=15;log(s,`${lv.name} seninle ayrıldı. "İlgisizsin" dedi, eşyalarını istedi.`,'bad');}
    else if(!s.event) triggerEvent(s,'bosanma_iste');
  }
  // hamilelik
  if(s.pregnancy>0){
    s.pregnancy++;
    if(s.pregnancy>=10){
      const g=chance(0.5)?'e':'k', name=pick(g==='e'?BABY_M:BABY_F), c=25000*s.pi;
      s.money-=c; sum.exp+=c; s.pregnancy=0; s.happy+=20; s.rep+=3;
      s.people.push(newPerson(s,{role:'cocuk',g,name,ageM:0,rel:92}));
      log(s,`Bebeğin dünyaya geldi! Adını ${name} koydunuz. Doğum masrafı ${fmt(c)}.`,'good');
      const sp=spouse(s); if(sp) addRel(sp,15);
    }
  }
  for(const k of kids(s)) if(k.ageM===18*12) log(s,`${k.name} 18 yaşına bastı! Üniversite masrafları başlıyor.`,'info');
  // mutluluğa etkisi
  const close=alive(s).filter(p=>p.role!=='kardes');
  if(close.length){const avg=close.reduce((a,p)=>a+p.rel,0)/close.length; s.happy+=(avg-50)*0.015;}
  if(!lover(s)&&age(s)>=27) s.happy-=0.2;
  if(!lover(s)) genCandidates(s);
}

function parentDies(s,p){
  p.alive=false; p.health=0; s.happy-=25;
  log(s,`${roleLabel(s,p)} ${p.name}, ${pAge(p)} yaşında hayatını kaybetti. Başın sağ olsun.`,'bad');
  if(!parents(s).length){
    const m=rnd(50000,300000)*s.pi; s.money+=m;
    const d=rint(0,DISTRICTS.length-1);
    const h={id:s.nextId++,d,m2:rint(95,140),rooms:'3+1',age:rint(20,40),factor:0.85,dmg:0,buyPrice:0,mode:s.housing==='aile'?'oturuyor':'bos',rent:0,rentStart:0,tenant:null,tstat:'',unpaid:0,dava:0,wontLeave:false};
    s.houses.push(h); if(s.housing==='aile') s.housing='ev';
    log(s,`Ailenden sana ${DISTRICTS[d][1]}, ${DISTRICTS[d][0]}'daki baba evi ve ${fmt(m)} miras kaldı.`,'info');
  }
}

// ---------- aksiyonlar ----------
const P_ACTS={
  anne:[['ziyaret','Ziyaret et',1000,'house'],['para','Para gönder',5000,'hand-coins'],['borc','Borç iste',0,'wallet']],
  baba:[['ziyaret','Ziyaret et',1000,'house'],['para','Para gönder',5000,'hand-coins'],['borc','Borç iste',0,'wallet']],
  kardes:[['ziyaret','Buluş',1500,'beer'],['para','Para gönder',4000,'hand-coins']],
  sevgili:[['yemek','Yemeğe çıkar',0,'utensils'],['aktivite','Birlikte bir şey yap',0,'ticket'],['hediye','Hediye al',0,'gift'],['teklif','Evlenme teklif et',60000,'gem'],['ayril','Ayrıl',0,'heart-crack']],
  es:[['yemek','Yemeğe çıkar',0,'utensils'],['aktivite','Birlikte bir şey yap',0,'ticket'],['hediye','Hediye al',0,'gift'],['tatil','Tatil planla',0,'plane'],['cocuk','Çocuk sahibi olmaya çalış',0,'baby'],['bosan','Boşan',0,'heart-crack']],
  cocuk:[['vakit','Vakit geçir',0,'smile'],['gez','Gezmeye götür',0,'map-pin'],['hediye','Oyuncak/hediye al',3500,'gift'],['okul','Özel okula yaz',0,'graduation-cap']],
};
function personActs(s,p){
  if(!p.alive) return [];
  let a=P_ACTS[p.role]||[];
  if(p.role==='cocuk'){const y=pAge(p); a=a.filter(x=>(x[0]!=='okul'||(y>=6&&y<18&&!p.privateSchool))&&(x[0]!=='gez'||(y>=3&&y<16)));}
  if(p.role==='es'&&(s.pregnancy>0||kids(s).length>=6)) a=a.filter(x=>x[0]!=='cocuk');
  return a;
}
function personAct(s,id,act){
  const p=s.people.find(x=>x.id===id); if(!p||!p.alive) return R(false,'Kişi bulunamadı.');
  const def=(P_ACTS[p.role]||[]).find(x=>x[0]===act); if(!def) return R(false,'?');
  const free=['ayril','bosan','okul'].includes(act);
  if(!free){const e=useAction(s); if(e) return R(false,e);}
  else if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  const menu={yemek:'yemek',aktivite:'aktivite',tatil:'tatil',gez:'cocuk',hediye:p.role==='cocuk'?null:'hediye'}[act];
  if(menu){s.actionsLeft--;openOuting(s,p,menu);return R(true,'');}
  const cost=def[2]*s.pi; if(cost>s.money) return R(false,`Bunun için ${fmt(cost)} lazım.`);
  const sp=()=>{s.money-=cost;if(!free)s.actionsLeft--;};
  let m='';
  switch(act){
    case 'ziyaret': sp(); addRel(p,12); s.happy+=3; m=p.role==='kardes'?`${p.name} ile buluştunuz, eski günleri andınız.`:`${roleLabel(s,p)} seni görünce çok sevindi. Dönüşte bir poşet yemek verdi.`; break;
    case 'para': sp(); addRel(p,10); s.rep+=2; m=`${roleLabel(s,p)} ${p.name} için ${fmt(cost)} gönderdin.`; break;
    case 'borc': sp();
      if(p.rel>=50&&chance(0.7)){const g=rnd(10000,40000)*s.pi;s.money+=g;addRel(p,-8);m=`${roleLabel(s,p)} ${fmt(g)} verdi. "Geri verme, ama bir daha da isteme" dedi.`;}
      else {addRel(p,-4);m=`${roleLabel(s,p)} "Biz de zor durumdayız evladım" dedi.`;} break;
    case 'yemek': case 'aksam': sp(); addRel(p,10); s.happy+=4; m=pick(['Güzel bir akşamdı.','Sahilde yürüdünüz, uzun uzun konuştunuz.','Restoran pahalıydı ama değdi.']); break;
    case 'hediye':
      sp(); addRel(p,p.role==='cocuk'?10:16); s.happy+=2;
      m=p.role==='cocuk'?`${p.name} hediyesine bayıldı.`:`${p.name} hediyeyi çok sevdi.`; break;
    case 'tatil': sp(); addRel(p,22); s.happy+=15; s.health+=3; m='Birlikte harika bir tatil yaptınız.'; break;
    case 'vakit': sp(); addRel(p,12); s.happy+=5; m=pAge(p)<3?`${p.name} ile oynadın, kucağında uyudu.`:pAge(p)<13?`${p.name} ile parka gittiniz.`:`${p.name} ile uzun uzun konuştunuz. Seni dinledi, şaşırtıcı.`; break;
    case 'okul': p.privateSchool=true; addRel(p,5); m=`${p.name} özel okula yazıldı. Aylık ${fmt(25000*s.pi)} ek masraf.`; break;
    case 'teklif': {
      sp(); const months=s.month-(p.since||0);
      if(p.rel<55||months<6){addRel(p,-15);m=`${p.name} "Bu çok erken" dedi. Ortam gerildi. Yüzük parası da gitti.`;break;}
      if(chance(p.rel/100)){s.event={id:'dugun_secim',p:{a:400000*s.pi,n:30000*s.pi,pid:p.id}};m=`${p.name} "Evet!" dedi! Şimdi düğün planı zamanı.`;}
      else {addRel(p,-20);m=`${p.name} "Biraz düşünmem lazım" dedi. Yüzüğü almadı.`;} break; }
    case 'ayril': s.people=s.people.filter(x=>x!==p); s.happy-=8; m=`${p.name} ile ayrıldın.`; break;
    case 'bosan': return divorce(s,p,false);
    case 'cocuk': sp();
      if(chance(0.4)){s.pregnancy=1;addRel(p,8);m='Müjde! Bebek yolda. 9 ay sonra aile büyüyor.';}
      else m='Bu ay olmadı. Belki gelecek ay.'; break;
  }
  clampStats(s); log(s,m,'info'); return R(true,m);
}
function divorce(s,p,court){
  const share=Math.max(0,s.money)*(court?0.5:0.35)+(court?50000*s.pi:15000*s.pi);
  s.money-=share; s.people=s.people.filter(x=>x!==p); s.happy-=25; s.pregnancy=0;
  const m=`${p.name} ile boşandınız. Mal paylaşımı ve avukat masrafı ${fmt(share)}.${kids(s).length?' Çocuklar hafta sonları sende.':''}`;
  log(s,m,'bad'); return R(false,m);
}
function askOut(s,cid){
  const c=s.candidates.find(x=>x.cid===cid); if(!c) return R(false,'Bu kişi artık yok.');
  if(lover(s)) return R(false,'Zaten bir ilişkin var.');
  const e=useAction(s); if(e) return R(false,e);
  const cost=2500*s.pi; if(cost>s.money) return R(false,`Buluşma için ${fmt(cost)} lazım.`);
  s.money-=cost; s.actionsLeft--;
  let p=0.18+s.rep/400+s.happy/400; p+=outfitFx(s,'date');
  if(s.cars.length) p+=0.08; if(s.houses.length) p+=0.08; if(netWorth(s)>800000*s.pi) p+=0.08; if(s.record) p-=0.1;
  p-=Math.abs(c.age-age(s))*0.015;
  s.candidates=s.candidates.filter(x=>x!==c);
  if(chance(p)){
    s.people.push(newPerson(s,{role:'sevgili',g:c.g,name:c.name,ageM:c.age*12,rel:62,since:s.month,trait:c.trait,job:c.job,jm:c.jm}));
    s.happy+=12; const m=`${c.name} ile buluştunuz ve her şey çok iyi geçti. Artık sevgilisiniz!`; log(s,m,'good'); return R(true,m);
  }
  const m=pick([`${c.name} buluşmaya gelmedi.`,`${c.name} "Seni arkadaş olarak görüyorum" dedi.`,`${c.name} ile hiç konu bulamadınız.`,`${c.name} hesabı sana bıraktı ve bir daha yazmadı.`]);
  s.happy-=3; return R(false,m);
}

// ---------- olay kartları ----------
addEvents([
  {id:'dugun_secim',forced:true,text:(s,p)=>`Düğün kararı! Büyük düğün ${fmt(p.a)}, sade nikah ${fmt(p.n)}. Takılar masrafın bir kısmını çıkarabilir.`,
    ch:[{t:'Büyük düğün yap',ok:(s,p)=>s.money>=p.a,f:(s,p)=>marry(s,p,true)},
        {t:'Sade nikah kıy',ok:(s,p)=>s.money>=p.n,f:(s,p)=>marry(s,p,false)},
        {t:'Şimdilik nişanlı kalalım',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);if(x)addRel(x,-5);return 'Nişanlı kalmaya karar verdiniz. Aileler pek memnun değil.';}}]},
  {id:'bosanma_iste',forced:true,text:s=>`${spouse(s).name} artık mutlu olmadığını, boşanmak istediğini söylüyor.`,
    ch:[{t:'Anlaşmalı boşan',f:s=>divorce(s,spouse(s),false).msg},
        {t:'Barışmaya çalış',f:s=>{const sp=spouse(s);if(chance(0.35)){sp.rel=40;return 'Uzun bir konuşmadan sonra bir şans daha vermeye karar verdiniz.';}return divorce(s,sp,true).msg+' Mahkemelik oldunuz.';}}]},
  {id:'kahvalti',w:2,cond:s=>parents(s).length>0,text:s=>`${roleLabel(s,parents(s)[0])} pazar kahvaltısına çağırıyor. "Sigara böreği de yaptım" diyor.`,
    ch:[{t:'Git',f:s=>{parents(s).forEach(p=>addRel(p,8));s.happy+=3;return 'Karnın doydu, gönlün de.';}},
        {t:'"İşim var anne"',f:s=>{parents(s).forEach(p=>addRel(p,-6));return 'Telefonda sesi bozuldu.';}}]},
  {id:'ebeveyn_hasta',w:1.5,cond:s=>parents(s).some(p=>pAge(p)>=55),init:s=>{const p=pick(parents(s).filter(p=>pAge(p)>=55));return {pid:p.id,a:rnd(40000,120000)*s.pi};},
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return `${roleLabel(s,x)} ${x.name} hastaneye kaldırıldı. Özel hastanede ameliyat ${fmt(p.a)}, devlette sıra 2 ay sonra.`;},
    ch:[{t:'Özel hastaneye yatır',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);s.money-=p.a;x.health=Math.min(100,x.health+30);addRel(x,15);return 'Ameliyat başarılı geçti. Çok şükür.';}},
        {t:'Devlet hastanesini bekle',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);x.health-=15;addRel(x,-3);return 'Beklemek zor oldu, sağlığı biraz kötüleşti.';}}]},
  {id:'kayinvalide',w:1.5,cond:s=>!!spouse(s),text:s=>`Eşin ${spouse(s).name}, annesinin bir aylığına yanınıza taşınmasını istiyor.`,
    ch:[{t:'Kabul et',f:s=>{addRel(spouse(s),12);s.happy-=10;return 'Kayınvaliden geldi. Mutfak artık onun.';}},
        {t:'Reddet',f:s=>{addRel(spouse(s),-15);return 'Eşin üç gün seninle konuşmadı.';}}]},
  {id:'kiskanc',w:2,cond:s=>lover(s)&&lover(s).trait==='Kıskanç',text:s=>`${lover(s).name} telefonunu karıştırmış, "Bu Ayşegül kim?" diye soruyor. (Ayşegül muhasebeci.)`,
    ch:[{t:'Sakince açıkla',f:s=>{addRel(lover(s),-3);return 'İkna oldu. Galiba.';}},
        {t:'Kavga et',f:s=>{addRel(lover(s),-15);s.happy-=5;return 'Kapılar çarpıldı.';}}]},
  {id:'eski',w:1.5,cond:s=>!!lover(s),text:()=>'Eski sevgilin gece 2\'de "naber, uyudun mu" yazdı.',
    ch:[{t:'Cevap ver',f:s=>{if(chance(0.35)){addRel(lover(s),-35);s.happy-=8;return `${lover(s).name} mesajları gördü. Ortalık savaş alanı.`;}s.happy+=2;return 'Biraz yazıştınız. Kimse görmedi.';}},
        {t:'Engelle',f:s=>{addRel(lover(s),3);return 'Doğru karar.';}}]},
  {id:'yildonumu',w:1,cond:s=>!!spouse(s),init:s=>({a:6000*s.pi}),text:(s,p)=>`Bugün evlilik yıl dönümünüz. Sürpriz bir akşam ${fmt(p.a)} tutar.`,
    ch:[{t:'Sürpriz yap',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{s.money-=p.a;addRel(spouse(s),12);return 'Eşin çok duygulandı.';}},
        {t:'Unuttun...',f:s=>{addRel(spouse(s),-14);return 'Eşin hatırlattı. Hem de nasıl.';}}]},
  {id:'cocuk_telefon',w:1.5,cond:s=>kids(s).some(k=>pAge(k)>=9&&pAge(k)<18),init:s=>{const k=pick(kids(s).filter(k=>pAge(k)>=9&&pAge(k)<18));return {kid:k.id,a:45000*s.pi};},
    text:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);return `${k.name} yeni telefon istiyor. "Sınıfta bir tek benimki eski!" Fiyatı ${fmt(p.a)}.`;},
    ch:[{t:'Al',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);s.money-=p.a;addRel(k,15);return `${k.name} sevinçten havalara uçtu.`;}},
        {t:'"Benim zamanımda..."',f:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);addRel(k,-10);return `${k.name} odasına kapandı.`;}}]},
  {id:'karne',w:1.5,cond:s=>kids(s).some(k=>pAge(k)>=7&&pAge(k)<18),init:s=>{const k=pick(kids(s).filter(k=>pAge(k)>=7&&pAge(k)<18));return {kid:k.id,good:chance(k.privateSchool?0.7:0.5),a:5000*s.pi};},
    text:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);return p.good?`Karne günü! ${k.name} takdir belgesi aldı.`:`Karne günü. ${k.name} matematikten zayıf getirdi.`;},
    ch:[{t:'Hediye al',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);s.money-=p.a;addRel(k,10);return 'Hediye mutlu etti.';}},
        {t:'Konuş',f:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);addRel(k,p.good?3:-4);return p.good?'Gururlandığını söyledin.':'Dershane konusu açıldı.';}}]},
  {id:'kardes_dugun',w:1,cond:s=>s.people.some(p=>p.role==='kardes'&&pAge(p)>=23&&!p.married),init:s=>{const k=pick(s.people.filter(p=>p.role==='kardes'&&pAge(p)>=23&&!p.married));return {kid:k.id,a:80000*s.pi};},
    text:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);return `${roleLabel(s,k)} ${k.name} evleniyor! Masraflara ${fmt(p.a)} katkı bekliyorlar.`;},
    ch:[{t:'Katkı yap',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);s.money-=p.a;k.married=true;addRel(k,18);s.rep+=4;return 'Düğünde en önde halay çektin.';}},
        {t:'Sadece takı tak',f:(s,p)=>{const k=s.people.find(q=>q.id===p.kid);k.married=true;s.money-=6000*s.pi;addRel(k,-10);return 'Bir çeyrek taktın. Fark edildi.';}}]},
]);

function marry(s,p,big){
  const x=s.people.find(q=>q.id===p.pid); if(!x) return 'Partnerin bulunamadı.';
  const cost=big?p.a:p.n; s.money-=cost;
  x.role='es'; x.since=s.month; addRel(x,20);
  x.income=x.jm?rnd(18000,30000)*x.jm*((TRAITS[x.trait]||{}).inc||1):0;
  s.happy+=big?25:15; s.rep+=big?10:4;
  if(big){const t=cost*rnd(0.3,0.8);s.money+=t;return `Muhteşem bir düğün oldu! Takılardan ${fmt(t)} çıktı. Artık evlisiniz.`;}
  return 'Sade ama güzel bir nikah. Artık evlisiniz.';
}
