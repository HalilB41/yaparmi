// ==== AYAKTA KAL - ADALET: polis takibi, gözaltı, kefalet, mahkeme, infaz ====
// Ceza aralıkları ay cinsinden, Türk Ceza Kanunu'ndaki aralıklara yakın tutuldu.
// İnfaz: koşullu salıverilme 1/2, son 12 ay denetimli serbestlik (dışarıda).
'use strict';

const LAW={
  yankesici:{k:'Nitelikli hırsızlık',min:60,max:120,prop:true,heat:10,olay:'Otobüste yolcunun cebinden cüzdan aldığın'},
  kapkac:{k:'Nitelikli hırsızlık',min:60,max:120,prop:true,heat:12,olay:'Kaldırımda bir kadının çantasını çekip kaçtığın'},
  dolandir:{k:'Nitelikli dolandırıcılık',min:36,max:120,prop:true,heat:18,olay:'Kendini savcı olarak tanıtıp telefonla para topladığın'},
  kacak:{k:'Kaçakçılık',min:12,max:60,prop:false,heat:12,olay:'Kaçak sigara sattığın'},
  oto:{k:'Nitelikli hırsızlık',min:60,max:120,prop:true,heat:20,olay:'Kilitli bir aracı çaldığın'},
  cakma:{k:'Marka hakkına tecavüz',min:12,max:36,prop:false,heat:5,olay:'Pazarda sahte marka ürün sattığın'},
  kumar:{k:'Kumar oynanması için yer sağlama',min:12,max:36,prop:false,heat:10,olay:'Bir depoda kumar gecesi düzenlediğin'},
  sahteilan:{k:'Nitelikli dolandırıcılık',min:36,max:120,prop:true,heat:15,olay:'Sahte kiralık ev ilanıyla kapora topladığın'},
  define:{k:'İzinsiz kazı',min:24,max:60,prop:false,heat:12,olay:'Sit alanında izinsiz kazı yaptığın'},
  cakmaci:{k:'Marka hakkına tecavüz',min:12,max:36,prop:false,olay:'Pazarda çakma ürün tezgahı işlettiğin'},
  akaryakit:{k:'Akaryakıt kaçakçılığı',min:12,max:60,prop:false,olay:'Kaçak akaryakıt dağıttığın'},
  bahis:{k:'Yasa dışı bahis',min:48,max:72,prop:false,olay:'Yasa dışı bahis sitesi işlettiğin'},
  tefeci:{k:'Tefecilik',min:24,max:60,prop:false,olay:'Faizle borç para verdiğin'},
  otocete:{k:'Örgütlü nitelikli hırsızlık',min:60,max:120,prop:true,olay:'Çeteyle lüks araç çaldığın'},
  tir:{k:'Örgütlü nitelikli hırsızlık',min:60,max:120,prop:true,olay:'Otoyolda tır soyduğun'},
  kuyumcu:{k:'Nitelikli yağma',min:120,max:180,prop:true,olay:'Silahla kuyumcu soyduğun'},
  liman:{k:'Örgütlü kaçakçılık',min:48,max:120,prop:false,olay:'Limandan konteynerle kaçak mal soktuğun'},
};

// ---------- polis takibi ----------
function initJustice(s){if(s.heat==null)s.heat=0;if(s.trial===undefined)s.trial=null;}
function addHeat(s,x){s.heat=clamp((s.heat||0)+x,0,100);}
function heatLabel(h){return h>=70?'Peşindeler':h>=40?'Radardasın':h>=15?'Dikkat çekiyorsun':'Temiz';}
// risk: polis takibi arttıkça yakalanma ihtimali katlanır
function crimeRisk(s,base){return clamp(base*(1+s.record*0.15)*Math.max(0.6,1-s.crimeExp*0.02)*(1+(s.heat||0)/35),0,0.95);}

// ---------- gözaltı ----------
function arrest(s,lawId,gain,msg){
  const L=LAW[lawId]||{k:'Suç',min:12,max:36};
  const tek=!!s.trial||s.record>0;
  if(s.trial){ // zaten yargılanırken yeniden yakalandı: doğrudan tutuklama, davalar birleşir
    s.trial.law=lawId; s.trial.gain+=gain; s.trial.tek=true; s.trial.months=Math.max(s.trial.months,2);
    if(!s.trial.tutuklu) jailAsDetainee(s);
    const m=`${msg?msg+' ':''}Yargılanırken yeniden yakalandın. Hakim bu kez doğrudan tutukladı.`;
    log(s,m,'bad'); addHeat(s,20); return m;
  }
  s.trial={law:lawId,gain:Math.round(gain),months:rint(2,5),tutuklu:false,served:0,tek,lawyer:false,bail:0};
  addHeat(s,25);
  s.event={id:'gozalti',p:{bail:Math.round(Math.max(25000*s.pi,gain*1.2)/1000)*1000,lawyer:Math.round(30000*s.pi/1000)*1000}};
  const m=`${msg?msg+' ':''}Gözaltına alındın! Suçlama: ${L.k}.`;
  log(s,m,'bad'); return m;
}
function jailAsDetainee(s){
  const t=s.trial; t.tutuklu=true;
  s.jail=Math.max(1,t.months); s.jailTotal=s.jail; s.happy-=15;
  if(s.job){log(s,`${jobById(s.job).name} işinden çıkarıldın.`,'bad');s.job=null;s.jobMonths=0;}
  if(s.ijob){s.ijob=null;s.ijobCap=0;}
  if(s.gang&&s.gang.mode==='reis') gangCollapse(s,'Reis tutuklanınca ekip dağıldı.');
  s.evGenci=false;
  s.prison={respect:30,debt:0,ward:pick(['B-4','C-12','A-7','D-2','E-9']),good:0,appeal:true,snitch:false};
  clampStats(s);
}
function courtTick(s){
  s.heat=Math.max(0,(s.heat||0)*0.8-3);
  const t=s.trial; if(!t) return;
  if(t.months>0) t.months--;
  if(t.tutuklu){t.served++; s.jail=Math.max(1,t.months);}
}
function courtMaybeEvent(s){
  if(s.event||!s.trial||s.trial.months>0) return false;
  const t=s.trial, L=LAW[t.law];
  s.event={id:'durusma',p:{q:pick(JUDGE_Q),repay:Math.round(t.gain*1.1/1000)*1000}};
  return true;
}
const JUDGE_Q=[
  'Hakim gözlüğünün üstünden bakıyor: "Sanık, söyleyeceklerinizi dinliyorum."',
  'Hakim dosyayı kapatıyor: "Kamera kayıtları ortada. Ne diyeceksiniz?"',
  'Hakim: "Tanık sizi teşhis etti. Savunmanız nedir?"',
  'Hakim: "Son sözünüz nedir?"',
];

// ---------- hüküm ----------
function verdict(s,plea){
  const t=s.trial, L=LAW[t.law];
  let base=rint(L.min,L.max)*(t.tek?1.5:1), notes=[];
  // beraat ihtimali (sadece inkarda)
  if(plea==='inkar'){
    const p=0.22+(t.lawyer?0.15:0)-(t.tek?0.1:0);
    if(chance(p)) return finishTrial(s,{acquit:true});
    notes.push('Savunman inandırıcı bulunmadı');
  }
  let sent=base;
  if(plea==='pisman'){
    if(L.prop&&t.repaid){sent*=0.5;notes.push('zararı giderdiğin için etkin pişmanlık indirimi');}
    sent*=5/6; notes.push('iyi hal indirimi');
  }
  if(t.lawyer){sent*=0.9;}
  sent=Math.round(sent);
  return finishTrial(s,{sent,notes});
}
function finishTrial(s,r){
  const t=s.trial; s.trial=null;
  if(t.bail){s.money+=t.bail;log(s,`Yatırdığın ${fmt(t.bail)} teminat iade edildi.`,'info');}
  if(r.acquit){
    s.rep+=3; s.happy+=15;
    if(t.tutuklu){s.jail=0;s.prison=null;}
    const m='BERAAT ETTİN! Hakim delilleri yetersiz buldu. Sicilin temiz kaldı.';
    log(s,m,'good'); clampStats(s); return m;
  }
  s.record++; s.rep-=10;
  const yil=r.sent>=12?`${Math.floor(r.sent/12)} yıl${r.sent%12?' '+(r.sent%12)+' ay':''}`:`${r.sent} ay`;
  let m=`Hüküm: ${yil} hapis${r.notes&&r.notes.length?' ('+r.notes.join(', ')+')':''}.`;
  // 2 yıl ve altı, ilk suç: HAGB
  if(r.sent<=24&&s.record===1){
    m+=' İlk suçun olduğu için hükmün açıklanması geri bırakıldı. Cezaevine girmiyorsun, 5 yıl denetim altındasın.';
    if(t.tutuklu){s.jail=0;s.prison=null;}
    log(s,m,'info'); clampStats(s); return m;
  }
  // yatar hesabı: yarısı, son 12 ay denetimli serbestlik, tutuklulukta geçen süre düşülür
  const yatar=Math.max(0,Math.ceil(r.sent/2)-12-t.served);
  if(yatar<=0){
    m+=` Koşullu salıverilme ve denetimli serbestlikle cezanı dışarıda tamamlayacaksın.${t.served?' Tutuklu kaldığın süre cezandan düşüldü.':''}`;
    if(t.tutuklu){s.jail=0;s.prison=null;}
    log(s,m,'info'); clampStats(s); return m;
  }
  m+=` Bunun ${yatar} ayını cezaevinde geçireceksin.`;
  if(yatar<=12){ // kısa süreli: paraya çevrilebilir
    s.event={id:'infaz',p:{yatar,fine:Math.round(yatar*30*1500*s.pi/1000)*1000,was:t.tutuklu}};
    log(s,m,'bad'); clampStats(s); return m;
  }
  startSentence(s,yatar,t.tutuklu);
  log(s,m,'bad'); clampStats(s); return m;
}
function startSentence(s,months,already){
  if(!already){
    if(s.job){s.job=null;s.jobMonths=0;}
    if(s.ijob){s.ijob=null;s.ijobCap=0;}
    if(s.gang&&s.gang.mode==='reis') gangCollapse(s,'Reis cezaevine girince ekip dağıldı.');
    s.evGenci=false; s.happy-=15;
    s.prison={respect:30,debt:0,ward:pick(['B-4','C-12','A-7','D-2','E-9']),good:0,appeal:false,snitch:false};
  } else if(s.prison) s.prison.appeal=false;
  s.jail=months; s.jailTotal=months; s.rep-=10; clampStats(s);
}

addEvents([
  {id:'gozalti',forced:true,
    text:(s,p)=>{const L=LAW[s.trial.law];return `Emniyette ifaden alındı ve sulh ceza hakimliğine sevk edildin. Savcı tutuklanmanı istiyor. Suçlama: ${L.k}, ${L.olay.toLowerCase()} iddiası.`;},
    ch:[{t:'Teminat yatır, tutuksuz yargılan',sub:(s,p)=>fmt(p.bail),ok:(s,p)=>s.money>=p.bail,f:(s,p)=>{s.money-=p.bail;s.trial.bail=p.bail;return `${fmt(p.bail)} teminat yatırdın. Adli kontrolle serbest bırakıldın, duruşmaya ${s.trial.months} ay var. Dava bitince teminat iade edilecek.`;}},
        {t:'Avukat tut',sub:(s,p)=>fmt(p.lawyer),ok:(s,p)=>s.money>=p.lawyer,f:(s,p)=>{s.money-=p.lawyer;s.trial.lawyer=true;if(chance(0.35)){jailAsDetainee(s);return 'Avukatın elinden geleni yaptı ama tutuklandın. Duruşmaya kadar cezaevindesin.';}return `Avukatın itirazı kabul edildi, tutuksuz yargılanacaksın. Duruşmaya ${s.trial.months} ay var.`;}},
        {t:'Kendini savun',f:s=>{if(chance(0.65)){jailAsDetainee(s);return 'Hakim kaçma şüphesi olduğuna karar verdi ve seni tutukladı.';}return `Hakim adli kontrol şartıyla serbest bıraktı. Haftada bir karakola imza vereceksin. Duruşmaya ${s.trial.months} ay var.`;}}]},
  {id:'durusma',forced:true,
    text:(s,p)=>{const L=LAW[s.trial.law];return `Duruşma günü. Suçlama: ${L.k}. ${p.q}`;},
    ch:[{t:'"Pişmanım, zararı karşılayacağım"',sub:(s,p)=>LAW[s.trial.law].prop?fmt(p.repay):'',ok:(s,p)=>!LAW[s.trial.law].prop||s.money>=p.repay,
          f:(s,p)=>{if(LAW[s.trial.law].prop){s.money-=p.repay;s.trial.repaid=true;}return verdict(s,'pisman');}},
        {t:'"Ben yapmadım"',f:s=>verdict(s,'inkar')}]},
  {id:'infaz',forced:true,
    text:(s,p)=>`Cezan kısa olduğu için hakim, cezaevine girmek yerine adli para cezası ödemene izin verebilir. Tutar: ${fmt(p.fine)}.`,
    ch:[{t:'Parayı öde, cezaevine girme',sub:(s,p)=>fmt(p.fine),ok:(s,p)=>s.money>=p.fine,f:(s,p)=>{s.money-=p.fine;if(p.was){s.jail=0;s.prison=null;}return 'Ceza paraya çevrildi. Cezaevine girmiyorsun.';}},
        {t:'Cezaevine gir',f:(s,p)=>{startSentence(s,p.yatar,p.was);return `${p.yatar} ay cezaevinde kalacaksın.`;}}]},
]);
