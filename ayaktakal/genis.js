// ==== AYAKTA KAL - ÜNİVERSİTE, DEPREM/DASK, SIFIR ATMA, BAŞARIMLAR, HASTALIKLAR ====
'use strict';

// =========================================================
// ÜNİVERSİTE: YKS, bölüm, KYK
// =========================================================
const DEPTS=[
  {id:'aof',name:'Açıköğretim İşletme',min:0,years:4,open:true,skills:['muhasebe'],desc:'Sınavsız kayıt. Çalışırken okunur, ama derslerden geçmek zor.'},
  {id:'myo',name:'Meslek Yüksekokulu',min:200,years:2,desc:'2 yıllık önlisans. Tekniker olarak çalışabilirsin.'},
  {id:'isletme',name:'İşletme',min:290,years:4,skills:['muhasebe'],desc:'Bankacılık ve muhasebe yolunu açar.'},
  {id:'ogretmen',name:'Sınıf Öğretmenliği',min:340,years:4,desc:'Mezun olup KPSS\'yi de geçersen öğretmen olursun.'},
  {id:'insaat',name:'İnşaat Mühendisliği',min:380,years:4,desc:'Şantiyede ama baret senin başında, mühendis olarak.'},
  {id:'bilgisayar',name:'Bilgisayar Mühendisliği',min:430,years:4,skills:['yazilim'],desc:'Yazılımcı olmak için bootcamp\'e gerek kalmaz.'},
  {id:'hukuk',name:'Hukuk',min:445,years:4,desc:'Avukat olursun; mahkemede kendini de daha iyi savunursun.'},
  {id:'tip',name:'Tıp',min:495,years:6,desc:'6 yıl sürer. Sonunda doktor maaşı ve hastane sırası sana dert olmaz.'},
];
const deptById=id=>DEPTS.find(d=>d.id===id);
const KYK_AY=3200;
function kykBursChance(s){
  let p=0.18;
  if(s.housing==='aile'&&s.money<60000*s.pi) p+=0.25;
  if(s.money>500000*s.pi) p-=0.12;
  if(s.job) p-=0.08;
  if(spouse(s)&&spouse(s).income) p-=0.08;
  if((s.yks&&s.yks.last||0)>=450) p+=0.15;
  return clamp(p,0.03,0.7);
}
const kykBursOdds=s=>{const p=kykBursChance(s);return p>=0.45?'yüksek':p>=0.25?'orta':'düşük';};
JOBS.push(
  {id:'tekniker',name:'Tekniker',base:38000,req:{deg:['myo','insaat','bilgisayar']}},
  {id:'bankaci',name:'Banka Uzmanı',base:60000,req:{deg:['isletme','aof']}},
  {id:'ogretmen',name:'Öğretmen',base:56000,req:{deg:['ogretmen'],skill:'kpss',clean:true}},
  {id:'insmuh',name:'İnşaat Mühendisi',base:88000,req:{deg:['insaat']},hp:-0.2},
  {id:'avukat',name:'Avukat',base:115000,req:{deg:['hukuk'],clean:true},bonus:true},
  {id:'doktor',name:'Doktor',base:185000,req:{deg:['tip'],clean:true},hp:-0.3,happy:-0.3},
);
JOBS.sort((a,b)=>a.base-b.base);
const YKS_FEE=1200;
// YKS: başvurudan 12 ay sonra sınav. Bu 12 ay boyunca seçtiğin çalışma düzeni her ay puan kazandırır, karşılığında bir şeylerden kısar.
const YKS_PLANS={
  az:{name:'Az',gain:7,happy:-0.2,health:0,acts:0,cost:0,rel:0,desc:'Akşamları biraz test çözersin. Hayatın pek değişmez.',minus:'Neredeyse hiçbir şeyden kısmazsın'},
  orta:{name:'Orta',gain:15,happy:-0.8,health:-0.2,acts:1,cost:0,rel:-0.2,desc:'Her gün düzenli çalışırsın.',minus:'Her ay 1 hakkın gider, moralin biraz düşer'},
  cok:{name:'Çok',gain:25,happy:-1.6,health:-0.5,acts:2,cost:3500,rel:-0.6,fire:0.03,desc:'Dershane, deneme sınavları, sabah akşam ders.',minus:'Her ay 2 hakkın gider, moral ve sağlık düşer, sevgilin ihmal edilir. Çalışıyorsan işten atılabilirsin'},
};
function eduInit(s){
  if(!s.yks)s.yks={pts:0,applied:false};
  if(s.yks.study&&!s.yks.pts){s.yks.pts=s.yks.study*20;s.yks.study=0;}
  if(s.yks.pts==null) s.yks.pts=0;
  if(s.yks.applied&&s.yks.examAt==null){s.yks.examAt=s.month+12;s.yks.plan='orta';}
  if(!s.degrees)s.degrees={};if(s.edu===undefined)s.edu=null;if(!s.flags)s.flags={};
}
const YKS_MAXPTS=330;
const yksScore=(s,pts)=>clamp(Math.round(150+Math.min(YKS_MAXPTS,pts||0)+(s.happy-50)*0.6+(s.health-50)*0.4-Math.max(0,age(s)-30)*2),100,560);
const yksEstimate=s=>yksScore(s,s.yks.pts);
// sınava kadar planı sürdürürsen ulaşacağın tahmini puan
const yksProjected=s=>{const P=YKS_PLANS[s.yks.plan];const left=s.yks.applied?Math.max(0,s.yks.examAt-s.month):12;return yksScore(s,(s.yks.pts||0)+(P?P.gain*left:0));};
const yksLoad=s=>s.yks&&s.yks.applied&&s.yks.plan&&!(s.jail>0)?YKS_PLANS[s.yks.plan].acts:0;
function yksApply(s){
  eduInit(s);
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  if(s.yks.applied) return R(false,`Zaten başvurdun. Sınav ${s.yks.examAt-s.month} ay sonra.`);
  if(s.edu) return R(false,'Zaten bir okula kayıtlısın.');
  if(s.money<YKS_FEE*s.pi) return R(false,'Paran yetmiyor.');
  triggerEvent(s,'yks_plan'); return R(true,'');
}
function yksSetPlan(s,k){
  eduInit(s);
  if(!s.yks.applied){s.money-=YKS_FEE*s.pi;s.yks.applied=true;s.yks.examAt=s.month+12;
    log(s,`YKS başvurunu yaptın. Sınav 12 ay sonra, ${MONTHS[(s.month+12)%12]} ${START_YEAR+Math.floor((s.month+12)/12)}.`,'info');}
  s.yks.plan=k;
  return `Çalışma düzenin: ${YKS_PLANS[k].name}. Bu tempoyla sınavda tahminen ${yksProjected(s)} puan alırsın.`;
}
function yksTick(s,sum){
  const Y=s.yks; if(!Y.applied) return;
  const P=YKS_PLANS[Y.plan]||YKS_PLANS.orta;
  if(!(s.jail>0)&&!(s.army>0)){
    let g=P.gain; if(s.happy<30) g*=0.6; if(s.health<40) g*=0.7;
    Y.pts=Math.min(YKS_MAXPTS,Y.pts+g); s.happy+=P.happy; s.health+=P.health;
    if(P.cost){const c=P.cost*s.pi;s.money-=c;sum.exp+=c;}
    if(P.rel&&typeof lover==='function'&&lover(s)) addRel(lover(s),P.rel*5);
    if(P.fire&&s.job&&chance(P.fire)){const n=jobById(s.job).name;s.job=null;s.jobMonths=0;log(s,`Sınava çalışırken işi aksattın, ${n} işinden çıkarıldın.`,'bad');}
  }
  if(s.month>=Y.examAt){
    Y.applied=false; Y.plan=null;
    if(s.jail>0){log(s,'YKS günü cezaevindeydin, sınava giremedin.','bad');Y.pts*=0.7;return;}
    const sc=clamp(Math.round(yksEstimate(s)+gauss()*30),100,560);
    Y.last=sc; s.pendingYks=sc;
    Y.pts*=0.6; // tekrar girersen çalıştıklarının çoğu aklında kalır
  }
}
function enroll(s,id){
  const d=deptById(id); eduInit(s);
  s.edu={dept:id,start:s.month,months:0,year:1,kyk:null,kykGot:0,kykMonths:0};
  log(s,`${d.name} bölümüne kaydoldun!`,'good'); s.happy+=8;
  s.event={id:'kyk_basvuru',p:{}};
}
function aofEnroll(s){
  eduInit(s); const e=useAction(s); if(e) return R(false,e);
  if(s.edu) return R(false,'Zaten bir okula kayıtlısın.');
  if(s.degrees.aof) return R(false,'Açıköğretimi zaten bitirdin.');
  const fee=1500*s.pi; if(s.money<fee) return R(false,'Paran yetmiyor.');
  s.money-=fee; s.actionsLeft--; enroll(s,'aof');
  return R(true,'Açıköğretime kaydoldun.');
}
function dropOut(s){
  if(!s.edu) return R(false,'Okula kayıtlı değilsin.');
  const d=deptById(s.edu.dept); kykClose(s); s.edu=null;
  log(s,`${d.name} bölümünü bıraktın.`,'bad'); s.happy-=5; s.rep-=2; clampStats(s);
  return R(true,'Okulu bıraktın.');
}
function kykClose(s){
  const e=s.edu; if(!e||!e.kykGot) return;
  s.kyk={debt:e.kykGot,monthly:e.kykGot/Math.max(12,e.kykMonths),start:s.month+24};
  log(s,`KYK kredi borcun ${fmt(e.kykGot)}. Faizsiz; 2 yıl sonra aylık ${fmt(s.kyk.monthly)} taksitle ödemeye başlayacaksın.`,'info');
}
function eduTick(s,sum){
  eduInit(s);
  const e=s.edu;
  if(e&&!(s.jail>0)&&!(s.army>0)){
    const d=deptById(e.dept);
    e.months++;
    if(e.kyk==='kredi'||e.kyk==='burs'){const g=KYK_AY*s.salaryIdx;s.money+=g;sum.inc+=g;if(e.kyk==='kredi'){e.kykGot+=g;e.kykMonths++;}}
    if(s.job&&!d.open) s.happy-=0.6;
    if(e.months%12===0){
      let p=d.open?0.62:0.88; if(s.job&&!d.open) p-=0.15; if(s.happy<35) p-=0.12; if(s.health<40) p-=0.1;
      p+=Math.min(0.1,(s.yks.last||0)/5000);
      if(chance(p)){
        if(e.year>=d.years){
          s.degrees[d.id]=true; for(const k of d.skills||[]) s.skills[k]=true;
          kykClose(s); s.edu=null; s.rep+=6; s.happy+=12;
          log(s,`MEZUN OLDUN! ${d.name} diploman elinde. Yeni iş ilanlarına bak.`,'good');
          if(!s.event) s.event={id:'mezuniyet',p:{dept:d.id}};
        } else {e.year++; log(s,`${d.name}: ${e.year-1}. sınıfı geçtin.`,'good');}
      } else {
        log(s,`${d.name}: ${e.year}. sınıfta kaldın. Bir yıl daha...`,'bad'); s.happy-=6;
        if(d.open&&chance(0.15)) {log(s,'Açıköğretim kaydın yenilenmediği için silindi.','bad');kykClose(s);s.edu=null;}
      }
    }
  }
  if(s.kyk&&s.month===s.kyk.start) log(s,`KYK geri ödemesi başladı: her ay ${fmt(Math.min(s.kyk.debt,s.kyk.monthly))}.`,'info');
  if(s.kyk&&s.month>=s.kyk.start&&s.kyk.debt>0){
    const pay=Math.min(s.kyk.debt,s.kyk.monthly); s.money-=pay; sum.exp+=pay; s.kyk.debt-=pay;
    if(s.kyk.debt<=1){s.kyk=null;log(s,'KYK borcun bitti! Enflasyon sağ olsun, son taksitler simit parasıydı.','good');}
  }
  if(!s.edu) yksTick(s,sum);
}
function eduMaybeEvent(s){
  if(s.pendingYks){const sc=s.pendingYks;s.pendingYks=0;triggerEvent(s,'yks_sonuc');s.event.p={score:sc};return true;}
  return false;
}
addEvents([
  {id:'yks_sonuc',forced:true,neutral:true,
    text:(s,p)=>`YKS sonuçları açıklandı: <b>${p.score} puan</b>.${p.score<200?' Bir sonraki sefer daha çok çalışarak girebilirsin; çalıştıklarının çoğu aklında kalır.':''} ${p.score>=480?'Muhteşem! Neredeyse her yere girebilirsin.':p.score>=380?'Gayet iyi bir puan.':p.score>=250?'Fena değil.':'Pek iyi geçmedi.'} Tercihini yap:`,
    ch:[...DEPTS.filter(d=>!d.open).map(d=>({t:d.name,sub:(s,p)=>`Taban ${d.min} puan, ${d.years} yıl`,ok:(s,p)=>p.score>=d.min&&!s.degrees[d.id],no:'Puanın yetmiyor',
        f:(s,p)=>{enroll(s,d.id);return null;}})),
      {t:'Hiçbirine gitme',f:(s,p)=>`Bu yıl üniversiteye gitmemeye karar verdin.`}]},
  {id:'yks_plan',forced:true,neutral:true,
    text:s=>`${s.yks.applied?'Çalışma düzenini değiştir.':`YKS başvurusu ${fmt(YKS_FEE*s.pi)}. Sınav başvurudan 12 ay sonra.`} Nasıl çalışacaksın?<br><span class="mut" style="font-size:14px">Şu anki tahmini puanın ${yksEstimate(s)}.</span>`,
    ch:[...Object.entries(YKS_PLANS).map(([k,P])=>({t:`${P.name} çalış`,sub:s=>`Sınavda tahminen ${yksScore(s,(s.yks.pts||0)+P.gain*(s.yks.applied?Math.max(0,s.yks.examAt-s.month):12))} puan. ${P.minus}.${P.cost?` Dershane ${fmt(P.cost*s.pi)}/ay.`:''}`,f:s=>yksSetPlan(s,k)})),
      {t:'Vazgeç',f:()=>null}]},
  {id:'kyk_basvuru',forced:true,neutral:true,
    text:s=>`Okul başladı. KYK'ya burs/kredi başvurusu yapabilirsin. Ailenin durumuna ve sınav başarına bakıp ya burs ya da kredi verecekler. Burs geri ödenmez; kredi faizsizdir ama okul bittikten 2 yıl sonra ay ay geri ödenir.`,
    ch:[{t:'Burs/kredi başvurusu yap',sub:s=>`Burs çıkma ihtimalin: ${kykBursOdds(s)}`,f:s=>{
          const p=kykBursChance(s);
          if(chance(p)){s.edu.kyk='burs';s.happy+=6;log(s,'KYK bursu çıktı!','good');return `Burs çıktı! Okul bitene kadar her ay ${fmt(KYK_AY*s.salaryIdx)}, geri ödemesi yok.`;}
          s.event={id:'kyk_kredi_onay',p:{}};return null;}},
        {t:'Başvurma',sub:()=>'Kendi paranla okursun',f:s=>{s.edu.kyk=null;return null;}}]},
  {id:'kyk_kredi_onay',forced:true,neutral:true,
    text:s=>`KYK başvurunun sonucu: <b>burs çıkmadı, kredi çıktı.</b><br>Okul bitene kadar her ay ${fmt(KYK_AY*s.salaryIdx)} alacaksın (miktar her yıl güncellenir). Faiz yok. Okul bittikten 2 yıl sonra, aldığın toplam tutarı ay ay geri ödeyeceksin. Kabul ediyor musun?`,
    ch:[{t:'Krediyi kabul et',f:s=>{s.edu.kyk='kredi';log(s,'KYK kredisini kabul ettin.','info');return 'KYK kredisi hesabına bağlandı.';}},
        {t:'Reddet',f:s=>{s.edu.kyk=null;return 'Krediyi reddettin. Borçsuz ama harçlıksız bir öğrencilik seni bekliyor.';}}]},
  {id:'mezuniyet',forced:true,neutral:true,
    text:(s,p)=>`Kep fırlattın, annen ağladı, baban "nihayet" dedi. ${deptById(p.dept).name} mezunusun. İş sekmesinde diploma isteyen ilanlara artık başvurabilirsin.`,
    ch:[{t:'Harika',f:()=>null}]},
  {id:'okul_cimbom',w:1,cond:s=>s.edu&&!deptById(s.edu.dept).open,
    text:s=>'Final haftası. Arkadaşların bütün gece kütüphanede, sen ise...',
    ch:[{t:'Sabaha kadar çalış',f:s=>{s.health-=3;s.happy-=1;return 'Gözlerin kan çanağı ama konuları hatmettin.';}},
        {t:'Kopya planı yap',f:s=>{if(chance(0.25)){s.rep-=5;s.happy-=8;return 'Yakalandın! Disipline sevk edildin, hocalar artık seni tanıyor.';}s.happy+=3;return 'Kimse fark etmedi. Ama içinde bir burukluk.';}},
        {t:'Boş ver, maça git',f:s=>{s.happy+=6;return 'Maç güzeldi. Sınavlar? Bütünleme diye bir şey var.';}}]},
]);

// =========================================================
// DEPREM ve DASK
// =========================================================
const QUAKE_RISK={'İstanbul':3,'Kocaeli':3,'Sakarya':3,'Düzce':3,'Yalova':3,'Hatay':3,'Kahramanmaraş':3,'Malatya':3,'Adıyaman':3,'Bingöl':3,'Erzincan':3,
  'İzmir':3,'Bursa':2,'Balıkesir':2,'Çanakkale':2,'Manisa':2,'Aydın':2,'Denizli':2,'Muğla':2,'Bolu':2,'Elazığ':2,'Van':2,'Tokat':2,'Erzurum':2,'Osmaniye':2,'Gaziantep':2,'Adana':2,'Kütahya':2,'Afyonkarahisar':2,'Burdur':2,'Isparta':2,'Muş':2,'Bitlis':2,'Tunceli':2,'Amasya':2,'Çorum':2};
const qRisk=city=>QUAKE_RISK[city]||1;
const daskPremium=(s,h)=>h.m2*(qRisk(DISTRICTS[h.d][0])>=3?42:qRisk(DISTRICTS[h.d][0])===2?30:18)*s.pi;
const daskCap=(s,h)=>h.m2*14000*s.pi;
function daskToggle(s,hid){
  const h=s.houses.find(x=>x.id===hid); if(!h) return R(false,'?');
  if(h.dask){h.dask=false;return R(true,'DASK poliçeni yenilemeyeceksin. Süresi bitince sigortasız kalır.');}
  const p=daskPremium(s,h); if(s.money<p) return R(false,'Paran yetmiyor.');
  s.money-=p; h.dask=true; h.daskUntil=s.month+12;
  return R(true,`DASK yaptırdın: ${fmt(p)}/yıl. Ev her yıl otomatik yenilenir.`);
}
function daskTick(s,sum){
  for(const h of s.houses){
    if(!h.daskUntil||s.month<h.daskUntil) continue;
    if(h.dask){const p=daskPremium(s,h);if(s.money>=p){s.money-=p;sum.exp+=p;h.daskUntil=s.month+12;}else{h.dask=false;h.daskUntil=0;log(s,`${houseName(h)}: paran yetmediği için DASK yenilenemedi. Evin sigortasız!`,'bad');}}
    else h.daskUntil=0;
  }
}
const daskActive=(s,h)=>h.dask||(h.daskUntil&&s.month<h.daskUntil);
function quakeTick(s,sum){
  if(!chance(0.0035)) return;
  if(!s.flags) s.flags={};
  const cities=[...new Set(DISTRICTS.map(d=>d[0]))];
  const w=cities.map(c=>Math.pow(qRisk(c),2.2)); let r=Math.random()*w.reduce((a,b)=>a+b,0), city=cities[0];
  for(let i=0;i<cities.length;i++){r-=w[i];if(r<=0){city=cities[i];break;}}
  const mag=Math.round(rnd(5.6,7.7)*10)/10, big=mag>=7;
  const lines=[]; let lost=0, paid=0;
  DISTRICTS.forEach((d,i)=>{if(d[0]===city) s.dIdx[i]*=big?0.75:0.9;});
  for(const h of [...s.houses]){
    if(DISTRICTS[h.d][0]!==city) continue;
    const bAge=(h.age||15)+Math.max(0,(s.month-(h.bought||0))/12);
    const p=clamp((mag-5.4)*0.32+bAge/70,0.05,0.97);
    if(!chance(p)) {lines.push(`${houseName(h)}: hasarsız atlattı.`);continue;}
    const before=houseValue(s,h);
    let dmg=clamp(rnd(0.1,0.5)+(mag-6)*0.25+bAge/120,0.08,1);
    if(dmg>=0.8){
      lost+=before; const pay=daskActive(s,h)?Math.min(before,daskCap(s,h)):0; paid+=pay; s.money+=pay; sum.inc+=pay;
      for(const L of s.loans) if(L.lien&&L.lien.kind==='house'&&L.lien.id===h.id) L.lien=null;
      s.houses=s.houses.filter(x=>x!==h);
      if(h.mode==='oturuyor'){s.housing='aile';s.myRent=0;s.happy-=25;s.health-=rnd(5,25);s.flags.depremSag=1;
        if(chance(big?0.06:0.02)&&!s.dead){die(s,`${city} depreminde (${mag}) evinin enkazı altında kaldın.`);}}
      lines.push(`${houseName(h)}: <b>YIKILDI</b>. ${pay?`DASK ${fmt(pay)} ödeyecek.`:'DASK\'ın yoktu, hiçbir şey alamıyorsun.'}`);
      if(pay) s.flags.daskKurtardi=1;
    } else {
      h.dmg=clamp(Math.max(h.dmg,dmg),0,0.79); const after=houseValue(s,h); const l=before-after; lost+=l;
      const pay=daskActive(s,h)?Math.min(l,daskCap(s,h)):0; paid+=pay; s.money+=pay; sum.inc+=pay;
      if(pay) s.flags.daskKurtardi=1;
      if(h.mode==='kirada'&&chance(0.5)){Object.assign(h,{mode:'bos',tenant:null,tstat:'',unpaid:0,wontLeave:false});}
      lines.push(`${houseName(h)}: ağır hasar, değeri ${fmt(l)} düştü. ${pay?`DASK ${fmt(pay)} ödedi.`:'Sigorta yok.'}`);
    }
  }
  if(typeof livingCity==='function'&&livingCity(s)===city&&!s.houses.some(h=>h.mode==='oturuyor'&&DISTRICTS[h.d][0]===city)){
    s.happy-=12; s.health-=rnd(2,10); s.flags.depremSag=1; lines.push('Oturduğun bina çatladı. Haftalarca çadırda, sonra arabada uyudun.');
  }
  log(s,`${city} merkezli ${mag} büyüklüğünde deprem!${lost?` Zararın ${fmt(lost)}${paid?`, DASK ödemesi ${fmt(paid)}`:''}.`:''}`,'bad');
  if(!s.dead&&(lines.length||big)) s.event={id:'deprem',p:{city,mag,lines}};
}
addEvents([
  {id:'deprem',forced:true,neutral:true,
    text:(s,p)=>`<b>${p.city} merkezli ${p.mag} büyüklüğünde deprem.</b> ${p.mag>=7?'Şehir yerle bir. Haberler günlerce enkazdan çıkarılanları gösterdi.':'Bina bina hasar tespiti yapılıyor.'}${p.lines.length?'<br><br>'+p.lines.join('<br>'):''}`,
    ch:[{t:'Geçmiş olsun',f:()=>null},{t:'Yardım kampanyasına bağış yap',sub:s=>fmt(5000*s.pi),ok:s=>s.money>=5000*s.pi,f:s=>{s.money-=5000*s.pi;s.rep+=5;s.happy+=3;return 'Bağış yaptın. Küçük ama bir şey.';}}]},
  {id:'dask_hatirlat',w:1.2,cond:s=>s.houses.some(h=>!daskActive(s,h)&&qRisk(DISTRICTS[h.d][0])>=2),
    init:s=>{const h=s.houses.find(h=>!daskActive(s,h)&&qRisk(DISTRICTS[h.d][0])>=2);return {hid:h.id};},
    text:(s,p)=>{const h=s.houses.find(x=>x.id===p.hid);return h?`Televizyonda deprem uzmanı yine konuşuyor: "${DISTRICTS[h.d][0]} için beklenen deprem kapıda." ${houseName(h)} evinin DASK'ı yok. Yıllığı ${fmt(daskPremium(s,h))}.`:'';},
    ch:[{t:'DASK yaptır',ok:(s,p)=>{const h=s.houses.find(x=>x.id===p.hid);return h&&s.money>=daskPremium(s,h);},f:(s,p)=>daskToggle(s,p.hid).msg},
        {t:'"Bize bir şey olmaz"',f:()=>'Kanalı değiştirdin.'}]},
]);

// =========================================================
// SIFIR ATMA
// =========================================================
function redenomTick(s){
  if(!s.denom) s.denom=1;
  if(s.month%12!==0) return;
  if(s.redenomAt&&s.month>=s.redenomAt){
    s.denom*=1000; DENOM=s.denom; s.redenomAt=0; s.pi*=1.025; s.happy-=2;
    log(s,'Paradan 3 sıfır atıldı! Artık ₺1.000 yerine ₺1 diyoruz. Esnaf fiyatları "küsurat" diyerek yukarı yuvarladı.','info');
    s.event={id:'sifir_atildi',p:{}};
  } else if(!s.redenomAt&&s.pi/s.denom>=30){
    s.redenomAt=s.month+12;
    log(s,'Hükümet açıkladı: Gelecek yıl başında paradan 3 sıfır atılacak.','info');
  }
}
addEvents([
  {id:'sifir_atildi',forced:true,neutral:true,
    text:s=>`Yeni yıl, yeni para! Banknotlardan 3 sıfır atıldı. Maaşın, bakiyen, evlerin, her şey 1.000'e bölündü; yani aslında hiçbir şey değişmedi. Ama bakkal amca hâlâ "o eski parayla 5 milyondu" diyor.`,
    ch:[{t:'Alışmak zaman alacak',f:()=>null},{t:'Eski paraları hatıra diye sakla',f:s=>{s.happy+=2;return 'Çekmecede bir tomar eski para. Torunlarına gösterirsin.';}}]},
]);

// =========================================================
// HASTALIKLAR ve HASTANELER
// =========================================================
const ILLS=[
  {id:'grip',name:'ağır grip',sev:1},{id:'mide',name:'mide iltihabı',sev:1},{id:'dis',name:'diş apsesi',sev:1},{id:'migren',name:'migren krizi',sev:1},
  {id:'fitik',name:'bel fıtığı',sev:2},{id:'bobrek',name:'böbrek taşı',sev:2},{id:'zature',name:'zatürre',sev:2},{id:'safra',name:'safra kesesi taşı',sev:2},{id:'menisk',name:'menisküs yırtığı',sev:2},
  {id:'kalp',name:'kalp krizi',sev:3,minAge:38},{id:'inme',name:'hafif inme',sev:3,minAge:50},{id:'tumor',name:'tümör şüphesi',sev:3,minAge:35},
];
const PRIVATE_COST=[0,7000,95000,420000];
const insOpt=s=>lifeOpt(s,'sigorta')[0];
function privateCost(s,sev){const base=PRIVATE_COST[sev]*s.pi;const o=insOpt(s);return o==='vip'?0:o==='oss'?base*0.05:o==='tss'?base*0.2:base;}
function illTick(s,sum){
  if(s.jail>0||s.army>0) return;
  const I=s.ill;
  if(I){
    if(I.wait>0){
      I.wait--; s.health-=I.sev*1.6; s.happy-=1;
      if(I.wait===0){s.ill=null;s.health+=6;log(s,`Sonunda sıran geldi, ${I.name} tedavi edildi.`,'good');}
    } else if(I.home){
      // evde bekleme: iyileşme ya da kötüleşme
      s.health-=I.sev*2;
      if(chance(I.sev===1?0.65:0.2)){s.ill=null;log(s,`${I.name} kendiliğinden geçti. Şanslısın.`,'good');}
      else {I.home=false;s.pendingIll=true;}
      if(I.sev===3&&chance(0.25)&&!s.dead) die(s,`Doktora gitmedin. ${I.name} ilerledi ve kurtarılamadın.`);
    }
    return;
  }
  const a=age(s); let p=0.018+(a>40?0.008:0)+(a>55?0.012:0)+(a>70?0.02:0);
  if(typeof bmi==='function'&&s.kilo&&bmi(s)>=32) p+=0.008;
  if(lifeOpt(s,'sigara')[0]!=='yok') p+=0.006;
  if(s.checkup&&s.month-s.checkup<12) p*=0.7;
  if(insOpt(s)==='vip') p*=0.75;
  if(!chance(p)) return;
  const pool=ILLS.filter(x=>!x.minAge||a>=x.minAge);
  const wsev={1:6,2:a>45?3.5:2,3:a>55?1.6:a>40?0.6:0.2};
  let tot=pool.reduce((t,x)=>t+wsev[x.sev],0), r=Math.random()*tot, ill=pool[0];
  for(const x of pool){r-=wsev[x.sev];if(r<=0){ill=x;break;}}
  s.ill={id:ill.id,name:ill.name,sev:ill.sev,wait:0,home:false};
  s.health-=ill.sev*4; s.pendingIll=true;
}
function illMaybeEvent(s){
  if(s.pendingIll&&s.ill&&!(s.jail>0)){s.pendingIll=false;triggerEvent(s,s.ill.sev===3?'acil':'hastalik');return true;}
  s.pendingIll=false; return false;
}
function stateHosp(s){
  const I=s.ill; const fee=(I.sev===1?400:1500)*s.pi; s.money-=fee;
  if(I.sev===1){
    if(chance(0.7)){s.ill=null;s.health+=3;return `Aile hekimine gittin, ilaç yazdı. ${fmt(fee)} katılım payı ve ilaç. Birkaç günde toparlandın.`;}
    I.wait=1; return `MHRS'de en yakın randevu 3 hafta sonraya çıktı. Bu arada idare edeceksin.`;
  }
  I.wait=rint(1,5);
  return pick([`Ameliyat sırası ${I.wait} ay sonraya verildi. "Acil değil" dediler.`,`Uzman randevusu ${I.wait} ay sonra. Hastanenin bahçesinde 3 saat sıra bekledin, sonra bunu öğrendin.`,`Doktor dosyana 4 dakika baktı. Tahliller, filmler... Tedavi ${I.wait} ay sonra.`]);
}
function privateHosp(s){
  const I=s.ill; let cost=privateCost(s,I.sev); const o=insOpt(s);
  let msg; const scam=chance(o==='vip'?0.02:o==='oss'?0.08:o==='tss'?0.2:0.32);
  if(scam){
    const k=rnd(1.8,3.6); cost*=k; s.flags.kaziklandi=1;
    msg=pick([`Grip için gittin, MR, tomografi ve "önlem amaçlı" iki gece yatış yazdılar. Fatura beklenenin ${k.toFixed(1)} katı: ${fmt(cost)}.`,
      `Taburcu olurken "anlaşmalı olmayan doktor fark ücreti" diye bir kalem çıktı. Toplam ${fmt(cost)}.`,
      `Gereksiz bir ameliyata ikna edildin. Sonradan başka doktor "buna hiç gerek yoktu" dedi. Hesap: ${fmt(cost)}.`,
      `Fatura ${fmt(cost)}. İçinde "hasta refakatçi kahvaltısı" diye 3 ayrı kalem var.`]);
  } else msg=`Aynı gün muayene, ertesi gün tedavi. Temiz ve hızlı ama ${fmt(cost)} tuttu${o!=='yok'?' (sigorta sonrası)':''}.`;
  s.money-=cost; s.ill=null; s.health+=8;
  if(chance(0.03)){s.health-=12;msg+=' Üstüne yanlış teşhis koydular, bir de onun tedavisi oldu.';}
  return msg;
}
addEvents([
  {id:'hastalik',forced:true,
    text:s=>{const I=s.ill;return `${I&&I.again?'Hâlâ geçmedi. ':''}${I?I.name.charAt(0).toUpperCase()+I.name.slice(1):'Hastalık'} teşhisi koyuldu${I&&I.sev===2?', tedavi gerekiyor':''}. Ne yapacaksın?`;},
    ch:[{t:'Devlet hastanesi',sub:s=>`${fmt((s.ill&&s.ill.sev===1?400:1500)*s.pi)}, ama sıra var`,f:s=>stateHosp(s)},
        {t:'Özel hastane',sub:s=>s.ill?`~${fmt(privateCost(s,s.ill.sev))}${insOpt(s)!=='yok'?' (sigortalı)':''}, hemen`:'',ok:s=>s.ill&&s.money>=privateCost(s,s.ill.sev),f:s=>privateHosp(s)},
        {t:'Evde geçer',sub:s=>s.ill&&s.ill.sev===1?'Çoğu zaman geçer':'Kötüleşebilir',f:s=>{s.ill.home=true;s.ill.again=true;return 'Ihlamur, limon, battaniye. Bakalım.';}},
        {t:'İnternetten bitkisel kür',sub:s=>fmt(1800*s.pi)+' ve biraz umut',f:s=>{const c=1800*s.pi;s.money-=c;s.ill.home=true;s.ill.again=true;if(chance(0.5))s.health-=4;return `Instagram'daki "doğal şifa" hesabından ${fmt(c)}'lik kür aldın. Tadı berbat.`;}}]},
  {id:'acil',forced:true,
    text:s=>`Ambulans! ${s.ill?s.ill.name.charAt(0).toUpperCase()+s.ill.name.slice(1):''}. Hangi hastaneye gidelim?`,
    ch:[{t:'En yakın devlet hastanesi acili',sub:()=>'Ücretsiz, kalabalık',f:s=>{const I=s.ill;s.ill=null;if(chance(0.08)&&!s.dead){die(s,`${I.name} sonrası acilde kurtarılamadın.`);return null;}s.health-=8;return 'Acil çok kalabalıktı ama doktorlar işini bildi. Hayattasın. Kontrolleri aylarca sürecek.';}},
        {t:'Özel hastane',sub:s=>s.ill?`~${fmt(privateCost(s,3))}${insOpt(s)!=='yok'?' (sigortalı)':''}`:'',ok:s=>s.money>=privateCost(s,3)*0.5,f:s=>{const I=s.ill;if(chance(0.05)&&!s.dead){s.money-=privateCost(s,3);s.ill=null;die(s,`${I.name} sonrası özel hastanede kurtarılamadın.`);return null;}return privateHosp(s);}},
        {t:'Ambulansa binme, geçer',sub:()=>'Tehlikeli',f:s=>{s.ill.home=true;s.ill.again=true;return 'Ambulansı geri gönderdin. Ailen çok kızdı.';}}]},
]);
// check-up hastalık riskini azaltır
{const d=ACTIVITIES.find(a=>a.id==='doktor');if(d){const old=d.run;d.run=s=>{s.checkup=s.month;return old(s)+' Bir yıl boyunca hastalanma ihtimalin azaldı.';};}}
// özel sağlık sigortası yaşam tarzına eklenir
LIFESTYLE.push({k:'sigorta',name:'Sağlık sigortası',icon:'stethoscope',opts:[
  ['yok','Sadece SGK',0,'Özel hastanede tam fiyat',{}],
  ['tss','Tamamlayıcı sigorta',2200,'Özel hastane faturasının %80\'ini sigorta öder',{}],
  ['oss','Özel sağlık sigortası',7500,'Özel hastane neredeyse bedava, kazıklanma riski az',{}],
  ['vip','VIP sağlık paketi',25000,'Özel hastane tamamen bedava, yıllık check-up dahil, daha az hastalanırsın',{health:0.2}]]});
LIFE_DEF.sigorta='yok';

// =========================================================
// BAŞARIMLAR
// =========================================================
const ACHS=[
  {id:'maas',name:'İlk maaş',desc:'Bir işte ilk maaşını al.',ok:s=>s.exp>=1},
  {id:'milyon',name:'İlk milyon',desc:'Net servetin 1 milyonu geçsin.',ok:s=>netWorth(s)/(s.denom||1)>=1e6},
  {id:'zengin',name:'Gerçekten zengin',desc:'Enflasyondan arındırılmış net servetin 100 milyon olsun.',ok:s=>netWorth(s)/s.pi>=1e8},
  {id:'ev1',name:'Ev sahibi',desc:'İlk evini al.',ok:s=>s.houses.length>=1},
  {id:'ev5',name:'Emlak kralı',desc:'Aynı anda 5 evin olsun.',ok:s=>s.houses.length>=5},
  {id:'mezun',name:'Diplomalı',desc:'Üniversiteden mezun ol.',ok:s=>s.degrees&&Object.keys(s.degrees).length>0},
  {id:'doktor',name:'Doktor bey/hanım',desc:'Doktor olarak çalış.',ok:s=>s.job==='doktor'},
  {id:'kpss',name:'Devlet kapısı',desc:'KPSS\'yi geç.',ok:s=>!!s.skills.kpss},
  {id:'evlen',name:'Dünya evi',desc:'Evlen.',ok:s=>!!spouse(s)},
  {id:'cocuk3',name:'Kalabalık aile',desc:'3 çocuğun olsun.',ok:s=>kids(s).length>=3},
  {id:'temiz80',name:'Sütten çıkmış ak kaşık',desc:'Hiç cezaevine girmeden 80 yaşına gel.',ok:s=>age(s)>=80&&!s.flags.jailed},
  {id:'yuz',name:'Asırlık çınar',desc:'90 yaşına gel.',ok:s=>age(s)>=90},
  {id:'kodes',name:'Kodes',desc:'Cezaevine gir.',ok:s=>!!s.flags.jailed},
  {id:'reis',name:'Reis',desc:'Kendi çeteni kur.',ok:s=>s.gang&&s.gang.mode==='reis'},
  {id:'byb',name:'Bayburt\'a inanan',desc:'Bayburt Coin varlığın 1 milyonu geçsin.',ok:s=>{const b=s.coins.find(c=>c.sym==='BYB');return b&&(s.coinHold[b.id]||0)*b.price/(s.denom||1)>=1e6;}},
  {id:'rug',name:'100 kat yapacaktı',desc:'Tavsiyeyle aldığın coin batsın.',ok:s=>s.coins.some(c=>c.tip&&c.dead&&(s.coinCost[c.id]||0)>0)},
  {id:'findeks',name:'Bankaların gözdesi',desc:'Kredi notun 1600\'ü geçsin.',ok:s=>s.score>=1600},
  {id:'deprem',name:'Enkazdan çıkan',desc:'Bir depremi atlat.',ok:s=>!!s.flags.depremSag},
  {id:'dask',name:'İyi ki yaptırmışım',desc:'DASK\'tan ödeme al.',ok:s=>!!s.flags.daskKurtardi},
  {id:'kazik',name:'Özel muamele',desc:'Özel hastanede kazıklan.',ok:s=>!!s.flags.kaziklandi},
  {id:'sifir',name:'Yeni para',desc:'Paradan sıfır atıldığını gör.',ok:s=>(s.denom||1)>1},
  {id:'obez',name:'Bereketli',desc:'Obez ol.',ok:s=>typeof bmi==='function'&&s.kilo&&bmi(s)>=35},
  {id:'icra',name:'İcralık',desc:'Malına icra gelsin.',ok:s=>!!s.flags.icra},
  {id:'piyango',name:'Milli Piyango',desc:'Büyük ikramiyeyi kazan.',ok:s=>!!s.flags.piyango},
];
function achTick(s){
  if(!s.ach) s.ach={}; if(!s.flags) s.flags={};
  if(s.jail>0) s.flags.jailed=1;
  for(const a of ACHS){ if(s.ach[a.id]) continue; let ok=false; try{ok=a.ok(s);}catch(e){}
    if(ok){s.ach[a.id]=s.month; (s.achNew=s.achNew||[]).push(a.id); log(s,`Başarım açıldı: ${a.name}`,'good');}}
}
// icra ve piyango bayrakları
{const _icra=icra; icra=function(s){s.flags=s.flags||{}; s.flags.icra=1; return _icra(s);};}
{const p=ACTIVITIES.find(a=>a.id==='piyango');if(p){const old=p.run;p.run=s=>{const m0=s.money;const r=old(s);if(s.money-m0>1e7*s.pi){s.flags=s.flags||{};s.flags.piyango=1;}return r;};}}

// =========================================================
// MOTORA BAĞLAMA
// =========================================================
function genisInit(s){if(typeof runOp==='function'&&!runOp.__t){runOp=trackIn(runOp);runOp.__t=1;}eduInit(s);if(!s.denom)s.denom=1;DENOM=s.denom;if(!s.ach)s.ach={};if(!s.flags)s.flags={};}
function genisTick(s,sum){
  genisInit(s);
  redenomTick(s);
  eduTick(s,sum);
  daskTick(s,sum);
  illTick(s,sum);
  if(s.zam) for(const k in s.zam) s.zam[k]=1+(s.zam[k]-1)*0.97;
  if(typeof mgrTick==='function') mgrTick(s);
  if(s.month%12!==0||!s.event) {} // sıfır atma olayı varsa diğerleri bekler
}
function genisMaybeEvent(s){
  if(eduMaybeEvent(s)) return true;
  if(illMaybeEvent(s)) return true;
  return false;
}
function genisExpenses(s,it){
  if(s.edu&&!deptById(s.edu.dept).open) it.push(['Okul masrafları (kitap, yol)',1500*s.pi]);
  if(s.kyk&&s.month>=s.kyk.start) it.push(['KYK borç taksidi',Math.min(s.kyk.debt,s.kyk.monthly)]);
}

// =========================================================
// HESAP HAREKETLERİ: tek seferlik gelirler de bankanın gözüne girsin
// (suç, ek iş, piyango, çete operasyonu, olaylardan gelen para)
// =========================================================
function trackIn(fn){return function(s,...a){const m0=s&&s.money;const r=fn(s,...a);if(s&&s.money>m0) s.monthIn=(s.monthIn||0)+(s.money-m0);return r;};}
doCrime=trackIn(doCrime); doActivity=trackIn(doActivity); resolveEvent=trackIn(resolveEvent);
// olay kapanınca sırada bekleyen varsa hemen göster
{const _re=resolveEvent; resolveEvent=function(s,i){const r=_re(s,i); if(s&&!s.event&&s.evQueue&&s.evQueue.length) s.event=s.evQueue.shift(); return r;};}

// Bayburt Coin 35 yaş patlaması
addEvents([
  {id:'byb_100x',forced:true,neutral:true,
    text:(s,p)=>{const c=s.coins.find(x=>x.id===p.id);const v=c?(s.coinHold[c.id]||0)*c.price:0;const k=(p.k||100).toLocaleString('tr-TR');
      const why=c&&c.sym==='AYR'?'Dev bir süt holdingi bütün Ayran Stable\'ları topladı.':p.k>=1000?'Bayburt Havalimanı\'nın uluslararası hub olacağı açıklandı.':'Bayburt\'a dev bir yatırım açıklandı, herkes BYB peşinde.';
      return `<b>${c?c.name:'Coin'} bir gecede ${k} kat yaptı!</b> ${why} ${v>0?`Seninkiler şu an ${fmt(v)} ediyor.`:`Sende hiç ${c?c.sym:''} yok... Kahvede herkes bunu konuşuyor.`}${c&&c.sym==='BYB'?' Coin 50 yaşına kadar yükselmeye devam edecek.':''}`;},
    ch:[{t:'Hepsini sat, kârı al',ok:(s,p)=>(s.coinHold[p.id]||0)>0,no:'Elinde yok',f:(s,p)=>{const c=s.coins.find(x=>x.id===p.id);return trade(s,'coin',c.id,'sell',(s.coinHold[c.id]||0)*c.price).msg;}},
        {t:'Tut, daha yükselecek',f:()=>'Elmas eller. Tutmaya devam ediyorsun.'}]},
  {id:'ayr_cokus',forced:true,neutral:true,
    text:(s,p)=>{const c=s.coins.find(x=>x.id===p.id);const v=c?(s.coinHold[c.id]||0)*c.price:0;
      return `<b>Ayran Stable %99 çöktü!</b> "Sabit" denen coin bir gecede eridi. ${v>0?`Elindekiler artık sadece ${fmt(v)} ediyor.`:'Neyse ki sende yoktu.'} Forumlarda "dibi gördü, buradan alınır" diyenler de var, "bitti bu iş" diyenler de.`;},
    ch:[{t:'Kalanını sat, kurtar',ok:(s,p)=>(s.coinHold[p.id]||0)>0,no:'Elinde yok',f:(s,p)=>{const c=s.coins.find(x=>x.id===p.id);return trade(s,'coin',c.id,'sell',(s.coinHold[c.id]||0)*c.price).msg;}},
        {t:'Bekle, belki toparlar',f:()=>'Ekranı kapattın. Bakmayacaksın.'}]},
]);
