// ==== AYAKTA KAL - ÇETE OFİSİ (güvenlik) ve MAHKEME SALONU çizimleri ====
'use strict';

// ---------- çete güvenliği ----------
const GSEC=[
  {id:'kamera',name:'Güvenlik kamerası',icon:'monitor',cost:150000,desc:'Polis yaklaşırsa görürsün. Yakalanma riski azalır, ihbarcıyı erken fark edersin.'},
  {id:'kopek',name:'Bekçi köpeği (Kangal)',icon:'shield',cost:60000,desc:'Yabancı yaklaşınca havlar. Yakalanma riski biraz azalır.'},
  {id:'jammer',name:'Dinleme önleyici',icon:'phone',cost:350000,desc:'Telefonların dinlenemez. Yakalanma riski azalır.'},
  {id:'yelek',name:'Çelik yelekler',icon:'shirt',cost:250000,desc:'İş ters giderse daha az eleman kaybedersin, başarı biraz artar.'},
  {id:'silah',name:'Silahlar',icon:'triangle-alert',cost:400000,desc:'Başarı ve ganimet artar ama polis seni daha çok arar.'},
];
const hasSec=(s,id)=>!!(s.gang&&s.gang.sec&&s.gang.sec[id]);
function buySec(s,id){
  const g=s.gang; if(!g||g.mode!=='reis') return R(false,'Sadece kendi ekibin varken alınır.');
  if(busy(s)) return R(false,'Şu an olmaz.');
  const it=GSEC.find(x=>x.id===id); if(!it) return R(false,'?');
  if(!g.sec) g.sec={}; if(g.sec[id]) return R(false,'Zaten var.');
  const c=it.cost*s.pi; if(s.money<c) return R(false,`${fmt(c)} lazım.`);
  s.money-=c; g.sec[id]=true;
  log(s,`Ofise ${it.name.toLowerCase()} alındı.`,'info');
  return R(true,`${it.name} alındı.`);
}
// risk ve başarı çarpanları (cete.js içinden çağrılır)
function secRiskMul(s){let m=1;if(hasSec(s,'kamera'))m*=0.85;if(hasSec(s,'kopek'))m*=0.92;if(hasSec(s,'jammer'))m*=0.85;return m;}
function secChanceAdd(s){return (hasSec(s,'silah')?0.08:0)+(hasSec(s,'yelek')?0.03:0);}

// ---------- ofis çizimi ----------
function officeSVG(s){
  const g=s.gang, lvl=g?g.hq:0, crew=g?g.crew:[];
  const wall=['#CFC6BA','#D8CFC2','#BFC6CE','#E4D8C3'][lvl], floor=['#7D776F','#8A7E70','#6F7680','#9C8466'][lvl];
  let x='';
  x+=`<rect width="400" height="170" fill="${wall}"/><rect y="170" width="400" height="70" fill="${floor}"/>`;
  for(let i=0;i<400;i+=40) x+=`<line x1="${i}" y1="170" x2="${i-18}" y2="240" stroke="#00000018"/>`;
  // mekâna göre arka plan
  if(lvl===0){ // depo: ahşap kasalar, kepenk
    x+=`<rect x="250" y="40" width="130" height="128" fill="#8F969E"/>`; for(let y=46;y<168;y+=8) x+=`<line x1="250" y1="${y}" x2="380" y2="${y}" stroke="#7A8189"/>`;
    x+=`<rect x="20" y="120" width="44" height="50" fill="#A57A4E"/><rect x="28" y="84" width="36" height="36" fill="#B48A5C"/><path d="M20 120 l44 50 M64 120 l-44 50" stroke="#7F5B36" stroke-width="2"/>`;
  } else if(lvl===1){ // oto dükkanı: lastikler, alet panosu
    x+=`<rect x="250" y="40" width="130" height="80" fill="#5A606A"/>`; for(let i=0;i<6;i++) x+=`<rect x="${260+i*20}" y="52" width="6" height="${30+(i%3)*10}" fill="#C7CCD3"/>`;
    for(let i=0;i<3;i++) x+=`<circle cx="44" cy="${150-i*22}" r="18" fill="#2A2A2E"/><circle cx="44" cy="${150-i*22}" r="8" fill="#6A6A70"/>`;
  } else if(lvl===2){ // lojistik: raflar ve kolilere
    for(let r=0;r<3;r++){x+=`<rect x="240" y="${50+r*40}" width="150" height="4" fill="#3B4E7A"/>`;for(let i=0;i<5;i++) x+=`<rect x="${246+i*28}" y="${30+r*40}" width="24" height="20" fill="#C7A06A"/>`;}
    x+=`<rect x="236" y="30" width="5" height="140" fill="#3B4E7A"/><rect x="388" y="30" width="5" height="140" fill="#3B4E7A"/>`;
  } else { // çiftlik evi: şömine, tablo, avize
    x+=`<rect x="270" y="92" width="96" height="78" fill="#8B5E3C"/><rect x="290" y="112" width="56" height="58" fill="#2A1E16"/><path d="M304 170 q14 -30 28 0Z" fill="#E7843A"/><path d="M310 170 q8 -18 16 0Z" fill="#FFD27A"/>`;
    x+=`<rect x="280" y="26" width="76" height="52" fill="#6B4E2A"/><rect x="285" y="31" width="66" height="42" fill="#7FA38A"/><path d="M285 73 L310 50 L326 62 L351 40 V73Z" fill="#4E7A5E"/>`;
  }
  // masa ve sandalyeler
  x+=`<rect x="110" y="150" width="150" height="10" rx="2" fill="#5A4030"/><rect x="118" y="160" width="6" height="40" fill="#4A3426"/><rect x="246" y="160" width="6" height="40" fill="#4A3426"/>`;
  x+=`<rect x="160" y="138" width="40" height="10" fill="#E8E2D2"/><rect x="164" y="135" width="28" height="4" fill="#C9C1AE"/>`; // plan kâğıtları
  // ekip: kafalar + gövde
  const n=Math.min(crew.length,6);
  for(let i=0;i<n;i++){const c=crew[i], cx=105+i*30+(i>2?14:0), top=i%2?118:112;
    x+=`<rect x="${cx-11}" y="${top+20}" width="22" height="36" rx="8" fill="${['#2A2A30','#3A2F4A','#30383F','#4A3A2A'][i%4]}"/>`;
    x+=faceSVG(c.name+c.id,{g:'e',age:28+c.skill*2,mood:c.loyal,tough:true}).replace('<svg class="face"',`<svg x="${cx-13}" y="${top-6}" width="26" height="26"`);}
  // güvenlik eşyaları
  if(hasSec(s,'kamera')) x+=`<g><rect x="12" y="14" width="26" height="12" rx="3" fill="#2A2A30"/><circle cx="38" cy="20" r="5" fill="#2A2A30"/><circle cx="38" cy="20" r="2.5" fill="#B3343C"/><rect x="18" y="8" width="3" height="8" fill="#2A2A30"/></g>`;
  if(hasSec(s,'kopek')) x+=`<g><ellipse cx="350" cy="214" rx="26" ry="12" fill="#C9A56A"/><circle cx="374" cy="200" r="10" fill="#C9A56A"/><path d="M370 192 l4 -8 l4 8Z" fill="#3A2A1A"/><circle cx="377" cy="199" r="1.6" fill="#1F1A2E"/><rect x="332" y="220" width="5" height="12" fill="#B08E55"/><rect x="360" y="220" width="5" height="12" fill="#B08E55"/><path d="M324 210 q-10 -6 -12 -14" stroke="#C9A56A" stroke-width="4" fill="none"/></g>`;
  if(hasSec(s,'jammer')) x+=`<g><rect x="210" y="128" width="30" height="12" rx="2" fill="#30383F"/><rect x="214" y="110" width="2" height="18" fill="#30383F"/><rect x="222" y="106" width="2" height="22" fill="#30383F"/><rect x="230" y="112" width="2" height="16" fill="#30383F"/><circle cx="236" cy="134" r="1.6" fill="#23784A"/></g>`;
  if(hasSec(s,'yelek')) x+=`<g><rect x="70" y="36" width="80" height="4" fill="#4A3426"/>${[0,1,2].map(i=>`<path d="M${78+i*24} 40 h18 l2 34 h-22Z" fill="#3F4A3A"/><rect x="${82+i*24}" y="48" width="12" height="8" fill="#2E372B"/>`).join('')}</g>`;
  if(hasSec(s,'silah')) x+=`<g><rect x="268" y="196" width="60" height="26" rx="2" fill="#4E5A3A"/><rect x="268" y="192" width="60" height="6" fill="#3F4A2E"/><rect x="280" y="203" width="36" height="5" fill="#2A2E22"/><text x="298" y="217" font-size="7" text-anchor="middle" fill="#C9C1AE" font-family="monospace">☐ ☐</text></g>`;
  return `<svg class="room" viewBox="0 0 400 240" role="img" aria-label="Çete ofisi">${x}</svg>`;
}

// ---------- mahkeme salonu ----------
function courtSVG(s){
  let x='';
  x+=`<rect width="400" height="240" fill="#E9E0CF"/><rect y="176" width="400" height="64" fill="#8C6A4A"/>`;
  for(let i=0;i<400;i+=50) x+=`<rect x="${i}" y="0" width="6" height="176" fill="#D8CCB4"/>`;
  // arka duvar: adalet yazısı ve terazi
  x+=`<rect x="100" y="8" width="200" height="22" rx="2" fill="#6B4A30"/><text x="200" y="23" font-size="9.5" text-anchor="middle" fill="#F2E4C4" font-family="Georgia,serif">ADALET MÜLKÜN TEMELİDİR</text>`;
  for(const tx of [56,344]) x+=`<g transform="translate(${tx},38)" stroke="#8A6A2A" stroke-width="2" fill="none"><line x1="0" y1="0" x2="0" y2="22"/><line x1="-18" y1="4" x2="18" y2="4"/><path d="M-18 4 l-6 11 h12Z M18 4 l-6 11 h12Z" fill="#C9A227"/></g>`;
  // kürsü
  x+=`<rect x="110" y="96" width="180" height="54" fill="#6B4A30"/><rect x="104" y="90" width="192" height="10" fill="#5A3C26"/>`;
  // hakim
  x+=`<rect x="184" y="64" width="32" height="30" rx="6" fill="#1F1A2E"/><rect x="196" y="64" width="8" height="14" fill="#B3343C"/>`;
  x+=faceSVG('hakim'+(s.trial?s.trial.law:''),{g:'e',age:58,mood:40}).replace('<svg class="face"','<svg x="186" y="40" width="28" height="28"');
  x+=`<rect x="226" y="86" width="16" height="5" rx="2" fill="#4A3020" transform="rotate(-20 234 88)"/>`; // tokmak
  // savcı (sol) ve avukat (sağ)
  x+=`<rect x="20" y="140" width="80" height="36" fill="#7A5638"/><rect x="40" y="114" width="26" height="28" rx="6" fill="#1F1A2E"/>`;
  x+=faceSVG('savci',{g:'k',age:42,mood:30}).replace('<svg class="face"','<svg x="40" y="92" width="26" height="26"');
  x+=`<text x="60" y="170" font-size="8" text-anchor="middle" fill="#F2E4C4" font-family="sans-serif">SAVCI</text>`;
  const lawyer=s.trial&&s.trial.lawyer;
  x+=`<rect x="300" y="140" width="80" height="36" fill="#7A5638"/>`;
  if(lawyer){x+=`<rect x="334" y="114" width="26" height="28" rx="6" fill="#1F1A2E"/>`+faceSVG('avukat',{g:'e',age:38,mood:65}).replace('<svg class="face"','<svg x="334" y="92" width="26" height="26"');}
  x+=`<text x="340" y="170" font-size="8" text-anchor="middle" fill="#F2E4C4" font-family="sans-serif">${lawyer?'AVUKAT':'SAVUNMA'}</text>`;
  // sanık sandalyesi ve sen
  x+=`<rect x="180" y="196" width="40" height="8" fill="#4A3426"/><rect x="183" y="204" width="4" height="28" fill="#4A3426"/><rect x="213" y="204" width="4" height="28" fill="#4A3426"/>`;
  x+=`<rect x="186" y="166" width="28" height="32" rx="7" fill="#3A4A6A"/>`;
  x+=faceSVG(s.name+'me',{g:s.gender,age:age(s),mood:20}).replace('<svg class="face"','<svg x="184" y="140" width="32" height="32"');
  x+=`<text x="200" y="236" font-size="8" text-anchor="middle" fill="#F2E4C4" font-family="sans-serif">SANIK: ${String(s.name).toUpperCase()}</text>`;
  // jandarma
  x+=`<rect x="236" y="168" width="20" height="36" rx="6" fill="#3F5A3A"/><rect x="236" y="160" width="20" height="6" fill="#2E422B"/><circle cx="246" cy="156" r="8" fill="#E8B98C"/>`;
  return `<svg class="room" viewBox="0 0 400 240" role="img" aria-label="Mahkeme salonu">${x}</svg>`;
}
const EV_SCENE={durusma:courtSVG,infaz:courtSVG,gozalti:courtSVG};
