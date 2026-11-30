// ==== AYAKTA KAL - ODA, EŞYALAR, KİLO, EV GENCİ ====
'use strict';

// [id, ad, fiyat (2027 ₺), gereken eşya, aylık etkiler]
const ROOM_ITEMS=[
  {id:'poster',name:'Poster',price:600,fx:{happy:0.05}},
  {id:'bitki',name:'Salon bitkisi',price:900,fx:{happy:0.1}},
  {id:'lamba',name:'Lambader',price:2500,fx:{happy:0.1}},
  {id:'perde',name:'Perde',price:3500,fx:{happy:0.05}},
  {id:'puf',name:'Armut koltuk',price:4500,fx:{happy:0.15}},
  {id:'dambil',name:'Dambıl seti',price:5000,fx:{health:0.2,kilo:-0.4}},
  {id:'hali',name:'Kilim halı',price:6000,fx:{happy:0.1}},
  {id:'kitaplik',name:'Kitaplık',price:7000,fx:{happy:0.05,rep:0.05}},
  {id:'masa',name:'Çalışma masası ve ofis koltuğu',price:9000,fx:{happy:0.05}},
  {id:'yatak',name:'Ortopedik çift kişilik yatak',price:18000,fx:{health:0.3}},
  {id:'konsol',name:'Oyun konsolu',price:28000,need:'tv',fx:{happy:0.4,kilo:0.1}},
  {id:'klima',name:'Klima',price:32000,fx:{health:0.15,happy:0.15},bill:600},
  {id:'tv',name:'65 inç televizyon',price:38000,fx:{happy:0.3}},
  {id:'pc',name:'Oyun bilgisayarı',price:65000,fx:{happy:0.5,kilo:0.1}},
];
const itemById=id=>ROOM_ITEMS.find(i=>i.id===id);
// kıyafetler
const OUTFITS=[
  {id:'tisort',name:'Tişört ve kot',price:0,top:'#22789E',bottom:'#2F3E5C',fx:{}},
  {id:'esofman',name:'Eşofman takımı',price:1500,top:'#8C8798',bottom:'#55515F',fx:{}},
  {id:'forma',name:'Futbol forması',price:2500,top:'#23784A',bottom:'#2F3E5C',fx:{happy:0.1}},
  {id:'gomlek',name:'Gömlek ve kumaş pantolon',price:3500,top:'#DCE8F5',bottom:'#6E5A43',fx:{job:0.05}},
  {id:'deri',name:'Deri ceket',price:9000,top:'#1F1A2E',bottom:'#2F3E5C',fx:{date:0.05}},
  {id:'elbise',name:'Şık elbise',price:12000,top:'#B3343C',bottom:'#B3343C',only:'k',fx:{job:0.1,date:0.08,rep:0.1}},
  {id:'takim',name:'Takım elbise',price:18000,top:'#23263A',bottom:'#23263A',fx:{job:0.15,date:0.06,rep:0.15}},
];
const outfitById=id=>OUTFITS.find(x=>x.id===id);
const anyById=id=>itemById(id)||outfitById(id);
function outfitFx(s,k){const O=outfitById(s.outfit||'tisort');return (O&&O.fx[k])||0;}
function outfitText(O){const f=O.fx,t=[];if(f.job)t.push('iş görüşmelerinde şans');if(f.date)t.push('flörtte şans');if(f.rep)t.push('itibar');if(f.happy)t.push('mutluluk');return t.length?t.join(', ').replace(/^./,c=>c.toUpperCase())+' verir':'Rahat, günlük';}
function wearOutfit(s,id){if(!s.wardrobe.includes(id))return R(false,'Bu kıyafet sende yok.');s.outfit=id;return R(true,`${outfitById(id).name} giydin.`);}
// kurgusal alışveriş siteleri
const SITES=[
  {id:'ormanzon',name:'Ormanzon',f:1.05,deliver:0,lost:0,tag:'Aynı gün kapında. Biraz pahalı.',color:'#1E3B2F',accent:'#F0A43A'},
  {id:'trendsepet',name:'Trendsepet',f:0.86,deliver:1,lost:0.12,tag:'Her şey indirimde! Kargo bazen kayboluyor.',color:'#C2255C',accent:'#FFD8E4'},
  {id:'carsiburada',name:'Çarşıburada',f:1.0,deliver:1,lost:0.03,tag:'12 taksite kadar vade farksız.',color:'#2F5D8A',accent:'#FFC857',noVade:true},
];
const siteById=id=>SITES.find(x=>x.id===id)||SITES[0];
const inCargo=(s,id)=>(s.cargo||[]).some(c=>c.id===id);

function initRoom(s){
  if(!s.room) s.room={items:[]};
  if(!s.boy){s.boy=s.gender==='k'?rint(156,172):rint(168,186);s.kilo=Math.round(rnd(20.5,23.5)*Math.pow(s.boy/100,2));}
  if(s.evGenci==null) s.evGenci=false;
  if(!s.wardrobe){s.wardrobe=['tisort'];s.outfit='tisort';}
  if(!s.petColor) s.petColor=pick(['#D9822B','#8C8798','#3A3346','#E9E4DA']);
  if(s.mustache==null) s.mustache=chance(0.4);
}
const bmi=s=>s.kilo/Math.pow(s.boy/100,2);
function bmiLabel(b){return b<18.5?'Zayıf':b<25?'Normal':b<30?'Fazla kilolu':b<35?'Obez':b<40?'İleri obez':'Morbid obez';}
const hasItem=(s,id)=>s.room.items.includes(id);

function shopItems(s){return ROOM_ITEMS.filter(i=>!hasItem(s,i.id));}
function buyItem(s,id,pay,siteId){
  // pay: 'nakit' ya da 'kart:<cardId>:<taksit>'
  if(busy(s)) return R(false,'Şu an alışveriş yapamazsın.');
  const it=anyById(id), isO=!!outfitById(id);
  if(!it||(isO?s.wardrobe.includes(id):hasItem(s,id))) return R(false,'Bu zaten sende var.');
  if(isO&&it.only&&it.only!==s.gender) return R(false,'Bu ürün sana uygun değil.');
  if(inCargo(s,id)) return R(false,'Bu ürün zaten kargoda.');
  if(it.need&&!hasItem(s,it.need)) return R(false,`Önce ${itemById(it.need).name.toLowerCase()} lazım.`);
  const site=siteById(siteId), price=it.price*s.pi*site.f;
  if(pay==='nakit'){if(price>s.money) return R(false,'Nakit yetmiyor.');s.money-=price;}
  else {const [,cid,n]=pay.split(':');const r=cardCharge(s,+cid,price,+n,it.name,site.noVade);if(!r.ok) return r;}
  if(site.deliver){
    if(!s.cargo) s.cargo=[];
    s.cargo.push({id,site:site.id,at:s.month+site.deliver,lost:chance(site.lost),price});
    log(s,`${site.name} üzerinden ${it.name} sipariş ettin. Kargo gelecek ay gelir.`,'info');
    return R(true,`Sipariş verildi. ${it.name} gelecek ay kargoyla gelecek.`);
  }
  if(isO){s.wardrobe.push(id);s.outfit=id;s.happy+=2;clampStats(s);log(s,`${site.name} üzerinden ${it.name} aldın ve hemen giydin.`,'good');return R(true,`${it.name} geldi, üstüne giydin.`);}
  s.room.items.push(id); s.happy+=3; clampStats(s);
  log(s,`${site.name} üzerinden ${it.name} aldın, aynı gün geldi ve odana yerleşti.`,'good');
  return R(true,`${it.name} geldi ve odana yerleşti.`);
}
function cargoTick(s){
  if(!s.cargo||!s.cargo.length) return;
  const due=s.cargo.filter(c=>c.at<=s.month); s.cargo=s.cargo.filter(c=>c.at>s.month);
  for(const c of due){const it=anyById(c.id), site=siteById(c.site);
    if(c.lost){s.money+=c.price;log(s,`${site.name}: "${it.name}" kargoda kayboldu. ${fmt(c.price)} iade edildi.`,'bad');}
    else if(outfitById(c.id)){if(!s.wardrobe.includes(c.id)){s.wardrobe.push(c.id);s.outfit=c.id;log(s,`Kargo geldi! ${it.name} gardırobuna girdi, hemen giydin.`,'good');}}
    else if(!hasItem(s,c.id)){s.room.items.push(c.id);s.happy+=3;log(s,`Kargo geldi! ${it.name} odana yerleşti.`,'good');}}
}
function sellItem(s,id){
  if(!hasItem(s,id)) return R(false,'Eşya yok.');
  const dep=ROOM_ITEMS.filter(i=>i.need===id&&hasItem(s,i.id));
  if(dep.length) return R(false,`Önce ${dep[0].name.toLowerCase()} satılmalı.`);
  const it=itemById(id), v=it.price*s.pi*0.35;
  s.room.items=s.room.items.filter(x=>x!==id); s.money+=v;
  log(s,`${it.name} ikinci ele ${fmt(v)} karşılığında satıldı.`,'info');
  return R(true,`${it.name} ${fmt(v)} karşılığında satıldı.`);
}

// ---------- ev genci ----------
function canEvGenci(s){return s.housing==='aile'&&s.people.some(p=>(p.role==='anne'||p.role==='baba')&&p.alive);}
function toggleEvGenci(s){
  if(busy(s)) return R(false,'Şu an olmaz.');
  if(s.evGenci){s.evGenci=false;log(s,'Ev gençliğine son verdin. Annen ağladı, sevinçten.','good');return R(true,'Artık ev genci değilsin.');}
  if(!canEvGenci(s)) return R(false,'Ev genci olmak için ailenle yaşaman lazım.');
  if(s.job){const n=jobById(s.job).name;s.job=null;s.jobMonths=0;log(s,`${n} işinden ayrıldın.`,'info');}
  s.evGenci=true; s.happy+=5; clampStats(s);
  log(s,'Ev genci oldun. Masraf sıfır, buzdolabı sınırsız. Kilolar yolda.','info');
  return R(true,'Ev genci oldun. Mutfak masrafın sıfır, ama kilo almaya hazır ol.');
}

// ---------- aylık işleyiş ----------
function roomTick(s){
  if(!(s.jail>0)) cargoTick(s);
  const target=22.5*Math.pow(s.boy/100,2)+Math.max(0,age(s)-30)*0.15;
  let dk=(target-s.kilo)*0.03;
  if(s.jail>0){dk-=0.3;}
  else {
    {const of=(outfitById(s.outfit||'tisort')||{fx:{}}).fx; if(of.rep) s.rep+=of.rep; if(of.happy) s.happy+=of.happy;}
    for(const id of s.room.items){const fx=itemById(id).fx; if(fx.happy) s.happy+=fx.happy; if(fx.health) s.health+=fx.health; if(fx.rep) s.rep+=fx.rep; if(fx.kilo) dk+=fx.kilo;}
    if(s.evGenci){dk+=1.7; s.happy+=0.6; s.rep-=0.6; for(const p of parents(s)) addRel(p,-0.6); if(s.housing!=='aile'||!canEvGenci(s)) s.evGenci=false;}
    if(spouse(s)) dk+=0.15;
    dk+=lifeTick(s);
    const j=jobById(s.job); if(j&&j.hp) dk-=0.3;
    if(s.happy<30) dk+=0.3;
  }
  s.kilo=clamp(s.kilo+dk+gauss()*0.15,40,220);
  const b=bmi(s);
  if(b>=40) s.health-=1.3; else if(b>=35) s.health-=0.8; else if(b>=30) {s.health-=0.4;s.happy-=0.2;} else if(b<18.5) s.health-=0.3;
}
function itemBills(s){let b=0;for(const id of s.room.items){const it=itemById(id);if(it.bill)b+=it.bill;}return b*s.pi;}

// ev genci olayları
addEvents([
  {id:'eg_anne',w:4,cond:s=>s.evGenci,text:s=>`${roleLabel(s,parents(s)[0])}: "Bu ev otel mi? Öğlen 2'de kalkıyorsun, bulaşık dağ gibi!"`,
    ch:[{t:'İş arayacağım, söz',f:s=>{parents(s).forEach(p=>addRel(p,5));return 'Biraz yumuşadı. Ama sözünü hatırlayacak.';}},
        {t:'Kulaklığı tak',f:s=>{parents(s).forEach(p=>addRel(p,-10));return 'Kapı sertçe kapandı.';}}]},
  {id:'eg_teyze',w:3,cond:s=>s.evGenci,text:()=>'Bayram ziyaretinde teyzen herkesin önünde sordu: "Eee, hâlâ iş yok mu?"',
    ch:[{t:'"Kendi işimi kuracağım"',f:s=>{s.rep-=2;return 'Teyzen gülümsedi. İnanmadı.';}},
        {t:'Odaya kaç',f:s=>{s.rep-=4;s.happy-=2;return 'Odada telefonla takıldın.';}}]},
  {id:'eg_kilo',w:2,cond:s=>s.evGenci&&bmi(s)>=28,text:()=>'Pantolonun düğmesi koptu. Annen "maşallah, tam bereket" dedi.',
    ch:[{t:'Diyete başla',f:s=>{s.kilo-=2;s.happy-=4;return 'Üç gün dayandın. İki kilo verdin.';}},
        {t:'Eşofmana geç',f:s=>{s.happy+=2;return 'Eşofman her şeyi affeder.';}}]},
]);

// ---------- ODA ÇİZİMİ (SVG) ----------
function roomSVG(s,opt){
  opt=opt||{};
  const has=id=>hasItem(s,id);
  const ev=s.evGenci, b=bmi(s), w=clamp(b/22,0.85,2.1);
  let g='';
  // duvar & zemin
  g+=`<rect width="400" height="168" fill="#E8E2F1"/><rect y="168" width="400" height="72" fill="#C79E78"/>`;
  for(let x=0;x<400;x+=34) g+=`<line x1="${x}" y1="168" x2="${x-14}" y2="240" stroke="#B88E68" stroke-width="1.2"/>`;
  g+=`<rect y="162" width="400" height="7" fill="#D6CCE4"/>`;
  // pencere
  g+=`<rect x="38" y="26" width="84" height="74" rx="3" fill="#fff"/><rect x="43" y="31" width="74" height="64" fill="#B9D7E8"/><circle cx="102" cy="46" r="8" fill="#FFF3C4"/><path d="M43 95 L62 74 L76 86 L92 70 L117 95Z" fill="#9CC3A0"/><rect x="78" y="31" width="4" height="64" fill="#fff"/><rect x="43" y="61" width="74" height="4" fill="#fff"/>`;
  if(has('perde')) g+=`<path d="M30 20 h26 v86 q-6 4 -13 0 q-7 4 -13 0Z" fill="#7A5DB5"/><path d="M104 20 h26 v86 q-6 4 -13 0 q-7 4 -13 0Z" fill="#7A5DB5"/><rect x="26" y="18" width="108" height="4" rx="2" fill="#5B3F94"/>`;
  if(has('klima')) g+=`<rect x="296" y="8" width="84" height="22" rx="5" fill="#fff" stroke="#D6CCE4"/><rect x="302" y="22" width="72" height="3" rx="1.5" fill="#D6CCE4"/><circle cx="372" cy="14" r="1.6" fill="#23784A"/>`;
  if(has('poster')) g+=`<rect x="300" y="34" width="38" height="44" rx="2" fill="#1F1A2E"/><rect x="303" y="37" width="32" height="38" fill="#C9741F"/><circle cx="319" cy="50" r="6" fill="#FFE2A8"/><path d="M303 75 L313 59 L320 67 L327 56 L335 75Z" fill="#5B3F94"/>`;
  if(has('kitaplik')){g+=`<rect x="252" y="64" width="34" height="100" fill="#8A6A4E"/>`;for(let i=0;i<3;i++){const y=70+i*31;g+=`<rect x="255" y="${y}" width="28" height="27" fill="#6E523B"/>`;['#B3343C','#22789E','#C9741F','#23784A','#E8E2F1'].forEach((c,k)=>{if((k+i)%5<4)g+=`<rect x="${257+k*5}" y="${y+6-(k%2)*3}" width="4" height="${21+(k%2)*3}" fill="${c}"/>`;});}}
  if(has('lamba')) g+=`<circle cx="388" cy="78" r="26" fill="#FFE7A8" opacity=".35"/><rect x="386.5" y="80" width="3" height="96" fill="#3A3346"/><path d="M376 62 h24 l-5 20 h-14Z" fill="#F2E4C4"/><ellipse cx="388" cy="177" rx="9" ry="3" fill="#3A3346"/>`;
  // halı
  if(has('hali')) g+=`<path d="M128 190 H286 L308 236 H106Z" fill="#A8323A"/><path d="M136 195 H278 L296 231 H118Z" fill="none" stroke="#E7B04A" stroke-width="2"/><path d="M207 199 l14 14 l-14 14 l-14 -14Z" fill="#E7B04A"/><path d="M207 205 l8 8 l-8 8 l-8 -8Z" fill="#5B3F94"/><path d="M160 205 l8 8 l-8 8 l-8 -8Z M254 205 l8 8 l-8 8 l-8 -8Z" fill="#E7B04A" opacity=".8"/>`;
  // yatak
  if(has('yatak')) g+=`<rect x="8" y="98" width="14" height="86" rx="3" fill="#5B3F94"/><circle cx="15" cy="112" r="1.6" fill="#7A5DB5"/><circle cx="15" cy="126" r="1.6" fill="#7A5DB5"/><rect x="18" y="140" width="128" height="34" rx="5" fill="#F4F1F8"/><rect x="58" y="134" width="90" height="34" rx="6" fill="#5B3F94"/><path d="M66 146 h74 M66 156 h74" stroke="#7A5DB5" stroke-width="2"/><rect x="24" y="128" width="30" height="14" rx="6" fill="#fff"/><rect x="26" y="140" width="30" height="12" rx="6" fill="#EDE8F5"/><rect x="18" y="172" width="128" height="10" fill="#4A3378"/>`;
  else g+=`<rect x="10" y="118" width="8" height="64" fill="#7B5E46"/><rect x="16" y="146" width="112" height="26" rx="3" fill="#ECE7DF"/><rect x="50" y="142" width="80" height="26" rx="4" fill="#9A9EAB"/><rect x="22" y="136" width="26" height="12" rx="5" fill="#F7F4EE"/><rect x="16" y="170" width="112" height="8" fill="#7B5E46"/><rect x="120" y="170" width="6" height="12" fill="#7B5E46"/>`;
  // bitki
  if(has('bitki')) g+=`<path d="M152 160 q-16 -22 -4 -40 q6 18 4 40Z M152 160 q14 -26 2 -46 q-8 22 -2 46Z M152 160 q-2 -30 10 -42 q2 22 -10 42Z" fill="#23784A"/><path d="M143 158 h18 l-3 22 h-12Z" fill="#C9741F"/>`;
  // tv ünitesi
  if(has('tv')){g+=`<rect x="162" y="150" width="88" height="30" rx="3" fill="#6B4E3A"/><rect x="166" y="156" width="38" height="18" rx="2" fill="#5A402F"/><rect x="208" y="156" width="38" height="18" rx="2" fill="#5A402F"/>`;
    g+=`<rect x="200" y="140" width="12" height="10" fill="#2A2438"/><rect x="164" y="96" width="84" height="46" rx="3" fill="#1F1A2E"/><rect x="167" y="99" width="78" height="40" fill="${s.jail>0?'#222':'#2C3E66'}"/><path d="M167 139 L195 115 L212 128 L228 112 L245 130 V139Z" fill="#3E5A8A"/>`;}
  if(has('konsol')) g+=`<rect x="214" y="141" width="28" height="9" rx="2" fill="#F4F1F8"/><rect x="216" y="146" width="10" height="1.5" fill="#22789E"/><path d="M176 145 q6 -5 12 0 q2 6 -3 5 h-6 q-5 1 -3 -5Z" fill="#3A3346"/>`;
  // masa & pc
  // masa: başta tahta masa, sonra çalışma masası
  if(has('masa')) g+=`<rect x="290" y="118" width="96" height="7" rx="2" fill="#B98B5E"/><rect x="294" y="125" width="5" height="54" fill="#9C7450"/><rect x="377" y="125" width="5" height="54" fill="#9C7450"/>`;
  else g+=`<rect x="290" y="120" width="94" height="6" fill="#A8784F"/><rect x="292" y="126" width="90" height="3" fill="#8A6040"/><rect x="295" y="126" width="4" height="52" fill="#8A6040"/><rect x="375" y="126" width="4" height="52" fill="#8A6040"/>`;
  // bilgisayar: başta eski PC, sonra oyun bilgisayarı
  const scr=opt.sit?'<rect x="306" y="88" width="16" height="3" fill="#F0A43A"/><rect x="306" y="94" width="40" height="2" fill="#C9D3DE"/><rect x="306" y="99" width="32" height="2" fill="#C9D3DE"/><rect x="306" y="104" width="36" height="2" fill="#C9D3DE"/>':'';
  if(has('pc')) g+=`<rect x="300" y="82" width="54" height="32" rx="2" fill="#1F1A2E"/><rect x="303" y="85" width="48" height="26" fill="${opt.sit?'#F4F6FA':'#2A3A5E'}"/>${opt.sit?scr:'<rect x="306" y="88" width="20" height="3" fill="#7A5DB5"/><rect x="306" y="94" width="30" height="2" fill="#5B7BB0"/><rect x="306" y="99" width="24" height="2" fill="#5B7BB0"/>'}<rect x="324" y="114" width="6" height="4" fill="#1F1A2E"/><rect x="314" y="116" width="26" height="3" rx="1" fill="#3A3346"/><rect x="360" y="88" width="20" height="30" rx="2" fill="#2A2438"/><rect x="362" y="91" width="2" height="24" fill="url(#rgb)"/><circle cx="370" cy="98" r="5" fill="none" stroke="#7A5DB5"/>`;
  else g+=`<rect x="302" y="84" width="48" height="35" rx="3" fill="#D8D0BC"/><rect x="306" y="88" width="40" height="26" rx="2" fill="${opt.sit?'#F4F6FA':'#2E4A3A'}"/>${opt.sit?scr:'<rect x="309" y="91" width="10" height="2" fill="#5FD38D"/><rect x="309" y="95" width="16" height="2" fill="#3E7A58"/>'}<rect x="318" y="119" width="16" height="3" fill="#C2B9A4"/><rect x="312" y="121" width="28" height="2" rx="1" fill="#C2B9A4"/><rect x="354" y="92" width="18" height="28" rx="2" fill="#D8D0BC"/><rect x="357" y="96" width="12" height="2" fill="#B7AE98"/><rect x="357" y="100" width="12" height="2" fill="#B7AE98"/><circle cx="363" cy="113" r="2" fill="#5FD38D"/>`;
  // sandalye
  if(has('masa')) g+=`<rect x="318" y="136" width="36" height="7" rx="3" fill="#3A3346"/><rect x="322" y="104" width="28" height="34" rx="6" fill="#4A4258"/><rect x="334" y="143" width="4" height="26" fill="#3A3346"/><path d="M324 172 h24" stroke="#3A3346" stroke-width="4" stroke-linecap="round"/>`;
  else g+=`<rect x="324" y="106" width="4" height="30" fill="#8A6040"/><rect x="344" y="106" width="4" height="30" fill="#8A6040"/><rect x="324" y="110" width="24" height="4" fill="#A8784F"/><rect x="324" y="120" width="24" height="3" fill="#A8784F"/><rect x="321" y="134" width="30" height="5" fill="#A8784F"/><rect x="323" y="139" width="3" height="38" fill="#8A6040"/><rect x="346" y="139" width="3" height="38" fill="#8A6040"/>`;
  // armut koltuk
  if(has('puf')) g+=`<path d="M92 230 q-10 -26 14 -34 q22 -8 34 6 q12 16 2 28Z" fill="#C9741F"/><path d="M104 206 q12 -6 22 0" stroke="#A85E15" stroke-width="2" fill="none"/>`;
  if(has('dambil')) g+=`<g fill="#3A3346"><rect x="330" y="214" width="26" height="3"/><rect x="326" y="209" width="6" height="13" rx="1"/><rect x="354" y="209" width="6" height="13" rx="1"/><rect x="342" y="226" width="26" height="3"/><rect x="338" y="221" width="6" height="13" rx="1"/><rect x="366" y="221" width="6" height="13" rx="1"/></g>`;
  // karakter: kıyafet, yaş ve ruh hali
  const A=age(s), O=outfitById(ev?'esofman':(s.outfit||'tisort'))||OUTFITS[0], K=s.gender==='k';
  const cx=205, tw=24*w;
  const skin=s.health<30?'#D8C6AE':(K?'#E8BC96':'#DDAA82');
  const hairBase=K?'#4A2E22':'#2E211B';
  const hair=A>=68?'#E6E3E8':A>=58?'#B9B5BD':A>=46?'#6E6870':hairBase;
  const shirt=O.top, pants=O.bottom, mood=s.happy;
  if(opt.sit){
    const hr=11+Math.max(0,(w-1))*3, bw=Math.min(tw,40);
    g+=`<rect x="${336-bw/2-5}" y="108" width="7" height="22" rx="3" fill="${shirt}"/><rect x="${336+bw/2-2}" y="108" width="7" height="22" rx="3" fill="${shirt}"/>`;
    g+=`<rect x="${336-bw/2}" y="104" width="${bw}" height="36" rx="9" fill="${shirt}"/><rect x="332" y="96" width="8" height="10" fill="${skin}"/>`;
    const bald=!K&&A>=55;
    g+=`<circle cx="${336-hr+1}" cy="90" r="2.5" fill="${skin}"/><circle cx="${336+hr-1}" cy="90" r="2.5" fill="${skin}"/><circle cx="336" cy="88" r="${hr}" fill="${bald?skin:hair}"/>`;
    if(bald) g+=`<path d="M${336-hr} 90 q${hr} 8 ${hr*2} 0 v4 q-${hr} 6 -${hr*2} 0Z" fill="${hair}"/>`;
    if(K) g+=`<path d="M${336-hr} 88 q0 20 4 26 h${hr*2-8} q4 -6 4 -26Z" fill="${hair}"/>`;
    if(s.pet) g+=catSVG(s);
    return wrapRoom(g);
  }
  const legW=Math.min(9*Math.sqrt(w),15), dress=O.id==='elbise';
  g+=`<ellipse cx="${cx}" cy="226" rx="${tw*0.7}" ry="4" fill="#000" opacity=".12"/>`;
  // bacaklar
  const legC=dress?skin:pants;
  g+=`<rect x="${cx-tw/2+2}" y="180" width="${legW}" height="44" rx="4" fill="${legC}"/><rect x="${cx+tw/2-2-legW}" y="180" width="${legW}" height="44" rx="4" fill="${legC}"/>`;
  if(O.id==='esofman') g+=`<rect x="${cx-tw/2+2}" y="182" width="2" height="40" fill="#fff" opacity=".7"/><rect x="${cx+tw/2-4}" y="182" width="2" height="40" fill="#fff" opacity=".7"/>`;
  g+=`<rect x="${cx-tw/2-1}" y="220" width="${legW+4}" height="6" rx="3" fill="${O.id==='takim'||O.id==='elbise'?'#111':'#1F1A2E'}"/><rect x="${cx+tw/2-legW-3}" y="220" width="${legW+4}" height="6" rx="3" fill="${O.id==='takim'||O.id==='elbise'?'#111':'#1F1A2E'}"/>`;
  // kollar
  g+=`<rect x="${cx-tw/2-8}" y="142" width="8" height="38" rx="4" fill="${shirt}"/><rect x="${cx+tw/2}" y="142" width="8" height="38" rx="4" fill="${shirt}"/>`;
  if(O.id==='esofman') g+=`<rect x="${cx-tw/2-6}" y="144" width="2" height="34" fill="#fff" opacity=".7"/><rect x="${cx+tw/2+4}" y="144" width="2" height="34" fill="#fff" opacity=".7"/>`;
  g+=`<circle cx="${cx-tw/2-4}" cy="182" r="4" fill="${skin}"/><circle cx="${cx+tw/2+4}" cy="182" r="4" fill="${skin}"/>`;
  // gövde
  if(dress) g+=`<path d="M${cx-tw/2} 146 q0 -8 8 -8 h${tw-16} q8 0 8 8 l${6+tw*0.1} 52 h-${tw+12+tw*0.2}Z" fill="${shirt}"/>`;
  else g+= w>1.25 ? `<path d="M${cx-tw/2} 146 q0 -8 8 -8 h${tw-16} q8 0 8 8 v14 q${tw*0.18} 18 -4 30 h-${tw-8} q-${tw*0.18+4} -12 -4 -30Z" fill="${shirt}"/>`
                  : `<rect x="${cx-tw/2}" y="138" width="${tw}" height="48" rx="8" fill="${shirt}"/>`;
  // kıyafet detayları
  if(O.id==='takim') g+=`<path d="M${cx-6} 138 L${cx} 156 L${cx+6} 138Z" fill="#F4F1F8"/><path d="M${cx-2} 141 h4 l1.5 16 l-3.5 4 l-3.5 -4Z" fill="#B3343C"/><path d="M${cx-6} 138 L${cx-2} 160 M${cx+6} 138 L${cx+2} 160" stroke="#3A3E58" stroke-width="1.4"/>`;
  if(O.id==='gomlek') g+=`<path d="M${cx-6} 138 l6 6 l6 -6" stroke="#B7C6D8" stroke-width="2" fill="none"/><circle cx="${cx}" cy="152" r="1" fill="#9AAABF"/><circle cx="${cx}" cy="162" r="1" fill="#9AAABF"/><circle cx="${cx}" cy="172" r="1" fill="#9AAABF"/>`;
  if(O.id==='deri') g+=`<rect x="${cx-5}" y="139" width="10" height="44" fill="#E9E4F0"/><path d="M${cx-5} 139 l-4 14 M${cx+5} 139 l4 14" stroke="#3A3346" stroke-width="1.5"/>`;
  if(O.id==='forma') for(let k=-1;k<=1;k++) g+=`<rect x="${cx+k*8-2}" y="139" width="4" height="46" fill="#F4F1F8" opacity=".85"/>`;
  if(ev) g+=`<circle cx="${cx+4}" cy="160" r="3" fill="#B98B5E" opacity=".7"/><circle cx="${cx-6}" cy="170" r="2" fill="#C9741F" opacity=".6"/>`;
  // baston
  if(A>=72) g+=`<path d="M${cx+tw/2+5} 182 v42" stroke="#6B4E3A" stroke-width="2.5"/><path d="M${cx+tw/2+5} 182 q0 -5 5 -5" stroke="#6B4E3A" stroke-width="2.5" fill="none"/>`;
  // baş
  g+=`<rect x="${cx-4}" y="128" width="8" height="12" fill="${skin}"/>`;
  const hr=11+Math.max(0,(w-1))*3;
  g+=`<circle cx="${cx}" cy="120" r="${hr}" fill="${skin}"/>`;
  if(K) g+=`<path d="M${cx-hr-1} 122 q-2 -18 ${hr+1} -${hr+2} q${hr+3} 1 ${hr+1} ${hr+4} v14 h-5 v-12 q-6 -6 -14 -6 q-6 2 -8 6 v12 h-5Z" fill="${hair}"/>`;
  else if(A>=55) g+=`<path d="M${cx-hr} 120 q0 -6 2 -8 v8Z M${cx+hr} 120 q0 -6 -2 -8 v8Z" fill="${hair}"/>`; // dökülmüş saç
  else g+=`<path d="M${cx-hr} 118 q0 -${hr} ${hr} -${hr} q${hr} 0 ${hr} ${hr} q-6 -5 -12 -4 q-6 -3 -${hr+2} 4Z" fill="${hair}"/>`;
  // kırışıklıklar
  if(A>=45) g+=`<path d="M${cx-5} 112 h10" stroke="#00000026" stroke-width=".8"/>`;
  if(A>=60) g+=`<path d="M${cx-5} 114.5 h10 M${cx-8} 124 q1 2 0 4 M${cx+8} 124 q-1 2 0 4" stroke="#00000026" stroke-width=".8" fill="none"/>`;
  // kaşlar, gözler
  const brow=A>=58?'#9A96A0':hairBase;
  g+= mood<35 ? `<path d="M${cx-7} 115.5 l4 1.6 M${cx+7} 115.5 l-4 1.6" stroke="${brow}" stroke-width="1.3" stroke-linecap="round"/>` : `<path d="M${cx-7} 116 h4 M${cx+3} 116 h4" stroke="${brow}" stroke-width="1.3" stroke-linecap="round"/>`;
  g+=`<circle cx="${cx-4}" cy="121" r="1.3" fill="#1F1A2E"/><circle cx="${cx+4}" cy="121" r="1.3" fill="#1F1A2E"/>`;
  if(mood<35) g+=`<path d="M${cx-6} 123.6 q2 1.2 4 0 M${cx+2} 123.6 q2 1.2 4 0" stroke="#7A6A8A" stroke-width=".7" fill="none" opacity=".7"/>`;
  if(A>=50) g+=`<circle cx="${cx-4}" cy="121" r="3.3" fill="none" stroke="#3A3346" stroke-width=".9"/><circle cx="${cx+4}" cy="121" r="3.3" fill="none" stroke="#3A3346" stroke-width=".9"/><path d="M${cx-0.7} 121 h1.4" stroke="#3A3346" stroke-width=".9"/>`;
  // ağız: mutlu, nötr, asık
  g+= mood>=60 ? `<path d="M${cx-4} 127 q4 3 8 0" stroke="#1F1A2E" stroke-width="1.3" fill="none" stroke-linecap="round"/>`
    : mood>=35 ? `<path d="M${cx-3.5} 127.6 h7" stroke="#1F1A2E" stroke-width="1.3" stroke-linecap="round"/>`
    : `<path d="M${cx-4} 129 q4 -3.2 8 0" stroke="#1F1A2E" stroke-width="1.3" fill="none" stroke-linecap="round"/>`;
  if(!K&&A>=25&&s.mustache) g+=`<path d="M${cx-4} 125.4 q4 -1.6 8 0" stroke="${hair}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`; // bıyık
  if(s.pet) g+=catSVG(s);
  // bilgisayarın üstünde "Sipariş ver" etiketi
  g+=`<g class="pctag" data-act="pcopen" role="button" tabindex="0" aria-label="Bilgisayardan sipariş ver"><rect x="292" y="58" width="76" height="21" rx="10.5" fill="#1F1A2E"/><path d="M325 79 l5 6 l5 -6Z" fill="#1F1A2E"/><text x="330" y="72.5" text-anchor="middle" font-family="Instrument,system-ui" font-size="11" font-weight="600" fill="#fff">Sipariş ver</text></g>`;
  return wrapRoom(g);
}

function catSVG(s){
  const c=s.petColor||'#D9822B', d=c==='#E9E4DA'?'#B9B2A4':c==='#3A3346'?'#1F1A2E':'#00000033';
  return `<g class="cat" aria-hidden="true"><path class="tail" d="M58 211 q-10 -4 -8 -16" stroke="${c}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
    <ellipse cx="71" cy="212" rx="13" ry="7" fill="${c}"/><rect x="61" y="215" width="3.4" height="8" rx="1.5" fill="${c}"/><rect x="66" y="216" width="3.4" height="7" rx="1.5" fill="${d}"/><rect x="75" y="216" width="3.4" height="7" rx="1.5" fill="${d}"/><rect x="80" y="215" width="3.4" height="8" rx="1.5" fill="${c}"/>
    <circle cx="85" cy="205" r="6.4" fill="${c}"/><path d="M80.4 201 l1 -6 l3.6 4Z M85.6 199 l3.6 -4 l1 6Z" fill="${c}"/>
    <circle cx="87.6" cy="204.4" r="1" fill="#1F1A2E"/><path d="M90.6 206.6 l3 -.6 M90.6 207.6 l3 .6" stroke="#1F1A2E" stroke-width=".5" opacity=".6"/></g>`;
}
function wrapRoom(g){return `<svg class="room" viewBox="0 0 400 240" role="img" aria-label="Odan"><defs><linearGradient id="rgb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B3343C"/><stop offset=".5" stop-color="#23784A"/><stop offset="1" stop-color="#22789E"/></linearGradient></defs>${g}</svg>`;}
function cellSVG(s){
  let g=`<rect width="400" height="240" fill="#B9B6BF"/><rect y="176" width="400" height="64" fill="#8E8A94"/>`;
  g+=`<rect x="250" y="30" width="70" height="46" fill="#3A3346"/><rect x="254" y="34" width="62" height="38" fill="#9FB7C6"/>`;
  for(let x=258;x<318;x+=10) g+=`<rect x="${x}" y="30" width="3" height="46" fill="#3A3346"/>`;
  g+=`<rect x="20" y="70" width="150" height="10" fill="#5E5A66"/><rect x="20" y="130" width="150" height="10" fill="#5E5A66"/><rect x="24" y="60" width="140" height="12" rx="3" fill="#D9D4CF"/><rect x="24" y="120" width="140" height="12" rx="3" fill="#D9D4CF"/><rect x="20" y="60" width="6" height="120" fill="#4A4652"/><rect x="164" y="60" width="6" height="120" fill="#4A4652"/>`;
  g+=`<text x="300" y="150" font-family="Bricolage,system-ui" font-size="22" font-weight="700" fill="#5E5A66" text-anchor="middle">Koğuş ${s.prison?s.prison.ward:''}</text>`;
  for(let x=0;x<400;x+=26) g+=`<rect x="${x}" y="0" width="5" height="240" fill="#2A2438" opacity=".55"/>`;
  return `<svg class="room" viewBox="0 0 400 240" role="img" aria-label="Koğuş">${g}</svg>`;
}
