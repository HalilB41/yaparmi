// ==== AYAKTA KAL - ÇETE MESLEKLERİ: ekibe katıl / ekip kur ====
'use strict';

const GANG_JOBS=[
  {id:'otocete',name:'Oto hırsızlığı çetesi',premium:false,loot:[120000,400000],risk:0.07,minCrew:2,heat:12,icon:'car-front',desc:'Lüks araçları çalıp parça parça satarsınız.'},
  {id:'tir',name:'Tır soygunu ekibi',premium:true,loot:[300000,1200000],risk:0.08,minCrew:3,heat:16,icon:'truck',desc:'Otoyolda tırları durdurup yükünü boşaltırsınız.'},
  {id:'kuyumcu',name:'Kuyumcu soygunu ekibi',premium:true,loot:[600000,2500000],risk:0.11,minCrew:3,heat:25,icon:'gem',desc:'Çarşıdaki kuyumculara planlı baskın yaparsınız.'},
  {id:'liman',name:'Liman kaçakçılığı şebekesi',premium:true,loot:[800000,3500000],risk:0.06,minCrew:4,heat:14,icon:'warehouse',desc:'Konteynerlerle kaçak mal sokup depolarda satarsınız.'},
];
const PREMIUM_PRICE='₺49,99';
const gangJobById=id=>GANG_JOBS.find(j=>j.id===id);
const HQ=[
  {name:'Kiralık depo',cap:4,rent:15000,cost:0},
  {name:'Sanayide oto dükkânı',cap:6,rent:35000,cost:800000},
  {name:'Lojistik deposu',cap:9,rent:70000,cost:3000000},
  {name:'Şehir dışında çiftlik evi',cap:12,rent:120000,cost:9000000},
];
const BOSSES=['Kel Mahmut','Dayı Rıza','Sarı Kemal','Topal Necdet','Kara Ferit','Hacı Abi'];
const NICKS=['Çakal','Sessiz','Şimşek','Deli','Usta','Kuzgun','Tilki','Kafa','Kör','Paşa','Bıçkın','Cin'];
const OPS={kucuk:{name:'Küçük iş',loot:0.45,risk:0.6,crew:-1,heat:0.6},orta:{name:'Orta iş',loot:1,risk:1,crew:0,heat:1},buyuk:{name:'Büyük vurgun',loot:2.6,risk:1.5,crew:2,heat:1.6}};
const opNeed=(j,size)=>Math.max(1,j.minCrew+OPS[size].crew);

function initGang(s){if(s.gang===undefined)s.gang=null;if(!s.unlocked)s.unlocked={};if(!s.gangCands)s.gangCands=[];}
function unlockPremium(s,id){s.unlocked[id]=true;log(s,`${gangJobById(id).name} kilidi açıldı.`,'good');return R(true,'Kilit açıldı.');}
// Şimdilik satın alma yok: tüm çete meslekleri herkese açık. Satın alma gelince PAID=true yap.
const PAID=false;
const isUnlocked=(s,j)=>!PAID||!j.premium||s.unlocked[j.id];

function joinGangCareer(s,id,mode){
  if(busy(s)) return R(false,'Şu an olmaz.');
  const j=gangJobById(id); if(!isUnlocked(s,j)) return R(false,'Bu meslek kilitli.');
  if(s.trial) return R(false,'Yargılanırken çeteye girmek akıl kârı değil.');
  if(mode==='reis'&&s.money<50000*s.pi) return R(false,`Ekip kurmak için en az ${fmt(50000*s.pi)} sermaye lazım.`);
  if(s.job){log(s,`${jobById(s.job).name} işinden ayrıldın.`,'info');s.job=null;s.jobMonths=0;}
  if(s.ijob) stopIllegal(s);
  s.evGenci=false;
  s.gang={job:id,mode,boss:pick(BOSSES),rank:1,ops:0,wins:0,crew:[],hq:0,opMonth:-1,unpaid:0};
  if(mode==='reis') genGangCands(s);
  const m=mode==='reis'?`${j.name} kurdun. İlk mekânın: ${HQ[0].name}. Şimdi eleman bul.`:`${s.gang.boss} ekibine katıldın (${j.name}). Önce güven kazanman lazım.`;
  log(s,m,'info'); return R(true,m);
}
function leaveGang(s){
  if(!s.gang) return R(false,'Çetede değilsin.');
  const j=gangJobById(s.gang.job); s.gang=null;
  log(s,`${j.name} işini bıraktın.`,'info'); return R(true,'Çeteden ayrıldın.');
}
function gangCollapse(s,msg){if(!s.gang)return;log(s,msg,'bad');s.gang=null;}
function becomeBoss(s){
  const g=s.gang; if(!g||g.mode!=='uye') return R(false,'?');
  if(g.rank<3) return R(false,'Kendi ekibini kurmak için en az 3. kademeye çıkmalısın.');
  g.mode='reis'; g.crew=[]; g.hq=0; genGangCands(s);
  log(s,`${g.boss} ekibinden ayrılıp kendi ekibini kurdun.`,'info'); return R(true,'Artık reis sensin.');
}

// ---------- eleman ----------
function genGangCands(s){
  s.gangCands=[];
  for(let i=0;i<3;i++){const skill=rint(2,9);s.gangCands.push({cid:s.nextId++,name:pick(NICKS)+' '+pick(MALE_NAMES),skill,loyal:rint(45,85),salary:Math.round((18000+skill*7000)*s.pi*rnd(0.85,1.2)/1000)*1000});}
}
function hireMember(s,cid){
  const g=s.gang; if(!g||g.mode!=='reis') return R(false,'?');
  if(g.crew.length>=HQ[g.hq].cap) return R(false,`${HQ[g.hq].name} en fazla ${HQ[g.hq].cap} kişi alıyor. Mekânı büyüt.`);
  const c=s.gangCands.find(x=>x.cid===cid); if(!c) return R(false,'Aday gitmiş.');
  s.gangCands=s.gangCands.filter(x=>x!==c);
  g.crew.push({id:c.cid,name:c.name,skill:c.skill,loyal:c.loyal,salary:c.salary,since:s.month});
  return R(true,`${c.name} ekibe katıldı. Aylık ${fmt(c.salary)}.`);
}
function fireMember(s,id){
  const g=s.gang; const c=g&&g.crew.find(x=>x.id===id); if(!c) return R(false,'?');
  g.crew=g.crew.filter(x=>x!==c);
  if(c.loyal<40&&chance(0.3)){log(s,`${c.name} kovulunca polise gitti!`,'bad');addHeat(s,30);}
  return R(true,`${c.name} ekipten çıkarıldı.`);
}
function bonusMember(s,id){
  const g=s.gang; const c=g&&g.crew.find(x=>x.id===id); if(!c) return R(false,'?');
  const b=c.salary*0.5; if(s.money<b) return R(false,'Paran yetmiyor.');
  s.money-=b; c.loyal=Math.min(100,c.loyal+15); return R(true,`${c.name} primi aldı, sadakati arttı.`);
}
function upgradeHQ(s){
  const g=s.gang; if(!g||g.mode!=='reis'||g.hq>=HQ.length-1) return R(false,'Daha büyük mekân yok.');
  const n=HQ[g.hq+1], c=n.cost*s.pi; if(s.money<c) return R(false,`${n.name} için ${fmt(c)} lazım.`);
  s.money-=c; g.hq++; log(s,`Ekip yeni mekâna taşındı: ${n.name}.`,'good'); return R(true,`${n.name} artık sizin.`);
}
function crewStats(g){
  if(!g.crew.length) return {n:0,skill:0};
  return {n:g.crew.length,skill:g.crew.reduce((a,c)=>a+c.skill,0)/g.crew.length};
}
function opChance(s,size){
  const g=s.gang, j=gangJobById(g.job), o=OPS[size];
  if(g.mode==='uye') return clamp(0.75-(s.heat||0)/250,0.3,0.9);
  const cs=crewStats(g); if(cs.n<opNeed(j,size)) return 0;
  return clamp(0.48+(cs.skill-5)*0.07+g.hq*0.05+(cs.n-opNeed(j,size))*0.03-(s.heat||0)/200-(size==='buyuk'?0.1:0)+(typeof secChanceAdd==='function'?secChanceAdd(s):0),0.12,0.95);
}

// ---------- operasyon ----------
function runOp(s,size){
  const g=s.gang; if(!g) return R(false,'?');
  const e=useAction(s); if(e) return R(false,e);
  if(g.opMonth===s.month) return R(false,'Bu ay zaten bir iş yaptınız. Ortalık sakinleşsin.');
  const j=gangJobById(g.job), o=OPS[size||'orta'];
  if(g.mode==='reis'&&crewStats(g).n<opNeed(j,size||'orta')) return R(false,`Bu iş için en az ${opNeed(j,size||'orta')} eleman lazım.`);
  s.actionsLeft--; g.opMonth=s.month; g.ops++;
  const p=opChance(s,size||'orta');
  const sm=g.mode==='reis'&&typeof secRiskMul==='function'?secRiskMul(s):1, gun=g.mode==='reis'&&typeof hasSec==='function'&&hasSec(s,'silah');
  const bossRisk=crimeRisk(s,j.risk*o.risk*(g.mode==='reis'?Math.max(0.5,1-g.hq*0.12):0.8)*sm);
  addHeat(s,j.heat*o.heat*(gun?1.3:1));
  if(chance(bossRisk)){
    const loot=rnd(j.loot[0],j.loot[1])*s.pi*o.loot;
    return R(false,arrest(s,j.id,loot*(g.mode==='uye'?0.2:1),`${j.name} operasyonunda polis pusu kurmuştu!`));
  }
  if(chance(p)){
    const loot=rnd(j.loot[0],j.loot[1])*s.pi*o.loot*(gun?1.15:1);
    let share=g.mode==='uye'?loot*(0.1+g.rank*0.03):loot;
    s.money+=share; g.wins++; s.crimeExp+=1; s.rep-=1;
    let m=g.mode==='uye'?`Operasyon başarılı! ${g.boss} payını verdi: ${fmt(share)}.`:`${o.name} başarılı! Ganimet: ${fmt(share)}.`;
    if(g.mode==='uye'&&g.wins%3===0&&g.rank<5){g.rank++;m+=` ${g.boss} sana daha çok güveniyor: ${g.rank}. kademe.`;}
    if(g.mode==='reis') for(const c of g.crew) c.loyal=Math.min(100,c.loyal+4);
    log(s,m,'good'); clampStats(s); return R(true,m);
  }
  let m='İş ters gitti, eli boş döndünüz.';
  if(g.mode==='reis'&&g.crew.length){
    const vest=typeof hasSec==='function'&&hasSec(s,'yelek');
    const n=vest?(chance(0.5)?0:1):Math.min(g.crew.length,rint(1,2)); const lost=[];
    for(let i=0;i<n;i++){const c=pick(g.crew);g.crew=g.crew.filter(x=>x!==c);lost.push(c.name);}
    m+=lost.length?` ${lost.join(' ve ')} yakalandı.`:' Çelik yelekler sayesinde herkes kaçmayı başardı.'; addHeat(s,10);
    for(const c of g.crew) c.loyal-=6;
  }
  log(s,m,'bad'); return R(false,m);
}

// ---------- aylık ----------
function gangTick(s,sum){
  const g=s.gang; if(!g||busy(s)) return;
  if(g.mode!=='reis') return;
  const cost=g.crew.reduce((a,c)=>a+c.salary,0)+HQ[g.hq].rent*s.pi;
  if(cost>0){
    if(s.money>=cost){s.money-=cost;sum.exp+=cost;for(const c of g.crew)c.loyal=Math.min(100,c.loyal+1);}
    else {const pay=Math.max(0,s.money);s.money-=pay;sum.exp+=pay;for(const c of g.crew)c.loyal-=15;log(s,'Elemanlarının maaşını tam ödeyemedin. Homurdanmalar başladı.','bad');}
  }
  for(const c of [...g.crew]){
    c.loyal=clamp(c.loyal-0.5,0,100);
    if(c.loyal<35&&chance(0.08)){
      g.crew=g.crew.filter(x=>x!==c);
      if(chance(0.5)){log(s,`${c.name} seni polise ihbar etti!`,'bad');addHeat(s,35);
        if(chance(crimeRisk(s,0.4)*(typeof hasSec==='function'&&hasSec(s,'kamera')?0.6:1))){arrest(s,g.job,rnd(100000,300000)*s.pi,'Bir elemanının ihbarıyla evine operasyon yapıldı.');return;}}
      else log(s,`${c.name} ekibi terk etti.`,'bad');
    }
  }
  if(chance(0.6)||!s.gangCands.length) genGangCands(s);
}
