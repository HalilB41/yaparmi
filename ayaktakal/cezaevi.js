// ==== AYAKTA KAL - İLLEGAL İŞLER VE CEZAEVİ HAYATI ====
'use strict';

// yeni tek seferlik işler (mevcut listeye eklenir)
CRIMES.push(
  {id:'cakma',icon:'tag',name:'Pazarda çakma marka ürün sat',min:8000,max:25000,risk:0.06,jail:[2,6]},
  {id:'kumar',icon:'coins',name:'Yasa dışı kumar gecesi düzenle',min:60000,max:200000,risk:0.1,jail:[8,20]},
  {id:'sahteilan',icon:'house',name:'Sahte kiralık ev ilanıyla kapora topla',min:40000,max:150000,risk:0.12,jail:[12,30]},
  {id:'define',icon:'mountain',name:'Kaçak define kazısı',define:true,cost:10000,risk:0.1,jail:[6,18]},
);
// aylık gelir getiren sürekli illegal işler
const ILLEGAL_JOBS=[
  {id:'cakmaci',name:'Çakma ürün tezgahı',inc:35000,risk:0.012,jail:[3,8]},
  {id:'akaryakit',name:'Kaçak akaryakıt dağıtımı',inc:70000,risk:0.025,jail:[12,30]},
  {id:'bahis',name:'Yasa dışı bahis sitesi',inc:95000,risk:0.03,jail:[18,48]},
  {id:'tefeci',name:'Tefecilik',capital:300000,ret:0.09,risk:0.02,jail:[12,36]},
];
const ijobById=id=>ILLEGAL_JOBS.find(j=>j.id===id);

function startIllegal(s,id){
  if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
  const j=ijobById(id); if(s.ijob) return R(false,'Zaten bir işin var. Önce onu bırak.');
  if(j.capital){const c=j.capital*s.pi;if(s.money<c) return R(false,`Tefecilik için ${fmt(c)} sermaye lazım.`);s.money-=c;s.ijobCap=c;}
  s.ijob=id; s.ijobMonths=0;
  log(s,`${j.name} işine girdin. Kimseye söyleme.`,'info');
  return R(true,`${j.name} işine başladın. Her ay para getirecek, ama her ay da risk var.`);
}
function stopIllegal(s){
  if(!s.ijob) return R(false,'Böyle bir işin yok.');
  const j=ijobById(s.ijob); if(s.ijobCap){s.money+=s.ijobCap;s.ijobCap=0;}
  s.ijob=null; log(s,`${j.name} işini bıraktın.`,'info'); return R(true,'İşi bıraktın. Temiz sayfa.');
}
function illegalTick(s,sum){
  if(!s.ijob||busy(s)) return;
  const j=ijobById(s.ijob);
  if(chance(crimeRisk(s,j.risk))){
    const lost=s.ijobCap||0; s.ijobCap=0; s.ijob=null;
    arrest(s,j.id,(j.inc||j.ret*lost||50000)*s.pi*3,`Polis baskını! ${j.name} işi çökertildi.${lost?' Sermayene el konuldu.':''}`);
    return;
  }
  const g=j.capital?(s.ijobCap*j.ret):j.inc*s.pi*rnd(0.8,1.2);
  s.money+=g; sum.inc+=g; s.ijobMonths++; s.crimeExp+=0.3; s.rep-=0.3; addHeat(s,3);
  if(j.capital){s.ijobCap*=1+s.lastMi;}
}

// ---------- cezaevine giriş / çıkış ----------
const INMATES=['Kel Hasan','Topal Recep','Deli Murat','Sessiz Yusuf','Çakal Erdem','Dayı','Kara Selim','Berber Nuri'];
function goToJail(s,months,msg){
  const hadJob=s.job;
  s.jail=months; s.jailTotal=months; s.record++; s.rep-=25; s.happy-=20;
  s.job=null; s.jobMonths=0; s.evGenci=false;
  if(s.ijob){if(s.ijobCap){s.ijobCap=0;}s.ijob=null;}
  s.prison={respect:30,debt:0,ward:pick(['B-4','C-12','A-7','D-2','E-9']),good:0,appeal:false,snitch:false};
  clampStats(s);
  const m=`${msg?msg+' ':''}YAKALANDIN! ${months} ay hapis cezası aldın.${hadJob?' İşinden de kovuldun.':''}`;
  log(s,m,'bad'); return m;
}
function prisonTick(s,sum){
  if(!s.prison) return;
  const c=7500*s.pi; s.prison.debt+=c;
  s.happy-=0.8; s.health-=0.2;
  s.prison.respect+=(30-s.prison.respect)*0.08;
  if(s.health<70) s.health+=(70-s.health)*0.03;
  if(s.prison.respect<15&&chance(0.05)){const d=Math.min(rint(5,12),Math.max(0,s.health-10));s.health-=d;log(s,`Koğuşta saldırıya uğradın. Sağlık -${d}.`,'bad');}
}
function prisonRelease(s){
  const P=s.prison; s.prison=null; s.jailTotal=0;
  if(P&&P.debt>1){
    initBank(s);
    makeLoan(s,'cezaevi','devlet',P.debt,12,null,'Cezaevi iaşe ve barınma borcu');
    log(s,`Cezaevinden çıktın. İçerideki yemek ve barınma masrafı ${fmt(P.debt)} borcuna eklendi, 12 taksitle ödenecek.`,'bad');
  } else log(s,'Cezaevinden çıktın. Dışarıda fiyatlar değişmiş.','good');
}

// ---------- cezaevi aktiviteleri ----------
const PRISON_ACTS=[
  {id:'spor',icon:'dumbbell',name:'Havalandırmada spor',cost:0,run:s=>{s.health+=4;s.kilo-=1.2;s.prison.respect+=2;return 'Şınav çektin, koğuştakiler seni fark etti.';}},
  {id:'atolye',icon:'hammer',name:'Atölyede çalış',cost:0,run:s=>{const g=1500*s.pi;s.money+=g;s.prison.good++;let m=`Atölyede çalıştın, ${fmt(g)} kazandın.`;if(s.prison.good%3===0&&s.jail>1){s.jail--;m+=' İyi hal indirimi: cezan 1 ay kısaldı!';}return m;}},
  {id:'kantin',icon:'utensils',name:'Kantinden alışveriş',cost:1500,run:s=>{s.happy+=6;s.kilo+=0.5;return 'Bisküvi, çay, sigara. Hayat biraz daha çekilir.';}},
  {id:'mektup',icon:'file-text',name:'Ailene mektup yaz',cost:0,run:s=>{let n=0;for(const p of s.people) if(p.alive&&['anne','baba','es','sevgili','cocuk'].includes(p.role)){addRel(p,6);n++;}s.happy+=3;return n?'Mektubun ulaştı. Cevap yazdılar.':'Mektup yazdın ama gönderecek kimse yok.';}},
  {id:'kitap',icon:'scroll',name:'Kütüphanede kitap oku',cost:0,run:s=>{s.happy+=3;s.rep+=1;if(!s.skills.muhasebe&&chance(0.08)){s.skills.muhasebe=true;return 'Açık öğretimden muhasebe sertifikası aldın!';}return 'Bir roman bitirdin. Zaman biraz hızlı geçti.';}},
  {id:'avukat',icon:'gavel',name:'Avukatla itiraz et',cost:40000,run:s=>{s.prison.appeal=true;if(chance(0.35)){const o=s.jail;s.jail=Math.max(1,Math.ceil(s.jail/2));return `İtiraz kabul edildi! Cezan ${o} aydan ${s.jail} aya indi.`;}return 'İtiraz reddedildi. Avukat "üst mahkeme" dedi.';}},
];
function prisonActs(s){return PRISON_ACTS.filter(a=>a.id!=='avukat'||!s.prison.appeal);}
function doPrisonAct(s,id){
  if(!(s.jail>0)||!s.prison) return R(false,'Cezaevinde değilsin.');
  if(s.actionsLeft<=0) return R(false,'Bu ayki hakkın bitti.');
  const a=PRISON_ACTS.find(x=>x.id===id); const c=a.cost*s.pi;
  if(c>s.money) return R(false,`Hesabında ${fmt(c)} olmalı.`);
  s.money-=c; s.actionsLeft--; const m=a.run(s);
  s.prison.respect=clamp(s.prison.respect,0,100); clampStats(s); log(s,m,'info'); return R(true,m);
}

// ---------- cezaevi olay kartları ----------
const pRel=s=>s.people.filter(p=>p.alive&&p.rel>=40&&['anne','baba','es','sevgili','kardes','cocuk'].includes(p.role));
function stab(s,min,max){let d=rint(min,max);if(s.health-d<8&&!chance(0.15))d=Math.max(0,s.health-8);s.health-=d;if(s.health<=0)die(s,'Cezaevinde bıçaklanarak hayatını kaybettin.');return Math.round(d);}
addEvents([
  {id:'p_harac',prison:true,w:3,init:s=>({who:pick(INMATES),a:rnd(5000,15000)*s.pi}),
    text:(s,p)=>`Koğuş ağası ${p.who} "Burada düzen böyle" deyip her ay ${fmt(p.a)} istiyor.`,
    ch:[{t:'Öde',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{s.money-=p.a;s.prison.respect-=5;return 'Parayı verdin. Şimdilik rahatsın.';}},
        {t:'Reddet',f:(s,p)=>{if(chance(0.5)){const d=stab(s,8,22);s.prison.respect+=15;return `${p.who} ve adamları seni sıkıştırdı, bıçakla yaralandın. Sağlık -${d}. Ama artık sana saygı duyuyorlar.`;}s.prison.respect+=10;return 'Gözünü kırpmadın. Geri adım attılar.';}}]},
  {id:'p_tehdit',prison:true,w:3,init:s=>({who:pick(INMATES)}),
    text:(s,p)=>`${p.who} duşta seni sıkıştırdı: "Dikkatli ol, burada kazalar olur."`,
    ch:[{t:'Gardiyana söyle',f:(s,p)=>{s.prison.respect-=15;s.prison.snitch=true;return 'Gardiyan not aldı. Koğuşta "ispiyoncu" diye fısıldaşıyorlar.';}},
        {t:'Kendin hallet',f:(s,p)=>{if(chance(0.5)){s.prison.respect+=20;if(chance(0.3)){s.jail+=2;return 'Kavgayı kazandın ama disiplin cezası aldın: cezana 2 ay eklendi.';}return `${p.who} bir daha yanına yaklaşmadı.`;}const d=stab(s,8,20);return `Kavgayı kaybettin. Sağlık -${d}.`;}},
        {t:'Görmezden gel',f:s=>{s.prison.respect-=5;return 'Başını öne eğdin.';}}]},
  {id:'p_bicak',prison:true,w:1,cond:s=>s.prison.respect<25||s.prison.snitch,
    text:()=>'Yemekhanede biri arkandan yaklaştı ve seni bıçakla yaraladı!',
    ch:[{t:'Revire git',f:s=>{const d=stab(s,10,25);s.prison.snitch=false;return `Revirde dikiş attılar. Sağlık -${d}.`;}}]},
  {id:'p_kacis',prison:true,w:1,cond:s=>s.jail>6,init:s=>({who:pick(INMATES)}),
    text:(s,p)=>`Hücre arkadaşın ${p.who} kaçış planı yapıyor, seni de istiyor. Tünel neredeyse hazır.`,
    ch:[{t:'Katıl',f:s=>{if(chance(0.08)){s.jail=0;s.record++;s.rep-=15;prisonRelease(s);return 'İnanılmaz ama kaçtınız! Artık aranıyorsun, itibarın yerlerde.';}s.jail+=12;s.health-=10;return 'Tünelde yakalandınız. Cezana 12 ay eklendi.';}},
        {t:'İhbar et',f:s=>{s.jail=Math.max(1,s.jail-4);s.prison.respect-=25;s.prison.snitch=true;return 'İyi hal indirimi aldın, cezan 4 ay kısaldı. Ama koğuşta artık güvende değilsin.';}},
        {t:'Sessiz kal',f:()=>'Hiçbir şey duymadın, hiçbir şey görmedin.'}]},
  {id:'p_gorus',prison:true,w:2,cond:s=>pRel(s).length>0,init:s=>({pid:pick(pRel(s)).id}),
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return `Açık görüş günü. ${roleLabel(s,x)} ${x.name} ziyarete geldi, ev yemeği getirmiş.`;},
    ch:[{t:'Sarıl',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,10);s.happy+=10;return 'Bir saatlik görüş, bir haftalık moral.';}}]},
  {id:'p_kimse',prison:true,w:1.5,cond:s=>pRel(s).length===0,text:()=>'Görüş günü. Herkesin ziyaretçisi geldi, seninki gelmedi.',
    ch:[{t:'Koğuşa dön',f:s=>{s.happy-=6;return null;}}]},
  {id:'p_baglanti',prison:true,w:1.5,init:s=>({who:pick(INMATES)}),
    text:(s,p)=>`${p.who} "Dışarı çıkınca beni ara, iş var" deyip bir numara verdi.`,
    ch:[{t:'Numarayı sakla',f:s=>{s.crimeExp+=8;return 'Yeni bağlantılar edindin. Karanlık işlerde riskin azaldı.';}},
        {t:'Yırt at',f:s=>{s.rep+=2;return 'Çıkınca düz yola gireceksin. Belki.';}}]},
  {id:'p_telefon',prison:true,w:1.5,init:s=>({a:5000*s.pi}),
    text:(s,p)=>`Sigara burada para birimi. Biri ${fmt(p.a)} karşılığında kaçak telefon teklif ediyor.`,
    ch:[{t:'Al',ok:(s,p)=>s.money>=p.a,f:(s,p)=>{s.money-=p.a;s.happy+=6;if(chance(0.2)){s.jail+=3;return 'Aramada telefon bulundu. Cezana 3 ay eklendi.';}return 'Gece yorganın altında haberleri okuyorsun.';}},
        {t:'İstemem',f:()=>'Riske girmedin.'}]},
  {id:'p_kavga',prison:true,w:2,init:s=>({a:pick(INMATES),b:pick(INMATES)}),
    text:(s,p)=>`Koğuşta ${p.a} ile ${p.b} arasında kavga çıktı. Herkes kimin tarafını tutacağına bakıyor.`,
    ch:[{t:'Araya gir',f:s=>{if(chance(0.6)){s.prison.respect+=12;return 'Kavgayı ayırdın. Herkes sana saygı duydu.';}const d=stab(s,8,20);return `Yanlışlıkla sen de dayak yedin. Sağlık -${d}.`;}},
        {t:'Uzak dur',f:s=>{s.prison.respect-=2;return 'Ranzandan izledin.';}}]},
]);
function prisonMaybeEvent(s){
  if(s.event||!chance(0.65)) return;
  const pool=EVENTS.filter(e=>e.prison&&(!e.cond||e.cond(s)));
  let tot=pool.reduce((a,e)=>a+e.w,0), r=Math.random()*tot;
  for(const e of pool){r-=e.w;if(r<=0){triggerEvent(s,e.id);return;}}
}
