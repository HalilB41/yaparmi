// ==== AYAKTA KAL - TÜRKİYE HARİTASI VE İL İL KONUT PİYASASI ====
'use strict';

// Semt bazında tanımlı olmayan iller için merkez m² fiyatı (2027 başı, ₺, tahmini)
const IL_M2={
  'Adana':20000,'Adıyaman':12000,'Afyonkarahisar':15000,'Ağrı':10000,'Amasya':14000,'Artvin':17000,'Aydın':32000,'Balıkesir':27000,
  'Bilecik':18000,'Bingöl':11000,'Bitlis':10000,'Bolu':24000,'Burdur':15000,'Çanakkale':30000,'Çankırı':12000,'Çorum':13000,
  'Denizli':23000,'Diyarbakır':16000,'Edirne':22000,'Elazığ':15000,'Erzincan':14000,'Erzurum':16000,'Gaziantep':19000,'Giresun':17000,
  'Gümüşhane':12000,'Hakkâri':10000,'Hatay':17000,'Isparta':15000,'Mersin':24000,'Kars':11000,'Kastamonu':15000,'Kayseri':20000,
  'Kırklareli':22000,'Kırşehir':11000,'Kocaeli':33000,'Konya':20000,'Kütahya':14000,'Malatya':15000,'Manisa':19000,'Kahramanmaraş':15000,
  'Mardin':14000,'Muğla':75000,'Muş':10000,'Nevşehir':15000,'Niğde':11000,'Ordu':19000,'Rize':22000,'Sakarya':26000,'Samsun':20000,
  'Siirt':11000,'Sinop':18000,'Sivas':13000,'Tekirdağ':30000,'Tokat':13000,'Tunceli':12000,'Şanlıurfa':13000,'Uşak':15000,'Van':13000,
  'Yozgat':11000,'Zonguldak':15000,'Aksaray':13000,'Karaman':13000,'Kırıkkale':12000,'Batman':13000,'Şırnak':11000,'Bartın':16000,
  'Ardahan':10000,'Iğdır':11000,'Yalova':32000,'Karabük':14000,'Kilis':11000,'Osmaniye':13000,'Düzce':22000,
};
// DISTRICTS listesine eksik illeri "Merkez" olarak ekle (eski kayıtların sıra numaraları bozulmaz)
(function(){const have=new Set(DISTRICTS.map(d=>d[0]));for(const c of TR_ILLER){if(!have.has(c.n)) DISTRICTS.push([c.n,'Merkez',IL_M2[c.n]||14000]);}})();
const cityDistricts=city=>DISTRICTS.map((d,i)=>[d,i]).filter(x=>x[0][0]===city).map(x=>x[1]);
const CITY_NAMES=TR_ILLER.map(c=>c.n).sort((a,b)=>a.localeCompare(b,'tr'));

function initMap(s){
  if(!s.mkt) s.mkt={};
  while(s.dIdx.length<DISTRICTS.length){const avg=s.dIdx.slice(0,18).reduce((a,b)=>a+b,0)/Math.min(18,s.dIdx.length);s.dIdx.push(avg);}
  if(!s.mapCity) s.mapCity='İstanbul';
}
function newListing(s,city,kind){
  const ds=cityDistricts(city), d=pick(ds);
  const m2=rint(60,185), rooms=m2<75?'1+1':m2<105?'2+1':m2<150?'3+1':'4+1', ageY=rint(0,35);
  const L={id:s.nextId++,d,m2,rooms,age:ageY,factor:rnd(0.85,1.15)*(1-ageY*0.006),dmg:0,kind};
  if(kind==='rent') L.rent=Math.round(houseValue(s,L)*rnd(0.0038,0.005)/100)*100;
  return L;
}
function ensureMarket(s,city){
  const m=s.mkt[city]||(s.mkt[city]={sale:[],rent:[]});
  while(m.sale.length<5) m.sale.push(newListing(s,city,'sale'));
  while(m.rent.length<5) m.rent.push(newListing(s,city,'rent'));
  return m;
}
function refreshMarkets(s){
  for(const city in s.mkt){
    const m=s.mkt[city];
    if(chance(0.35)&&m.sale.length){m.sale.splice(rint(0,m.sale.length-1),1);}
    if(chance(0.35)&&m.rent.length){m.rent.splice(rint(0,m.rent.length-1),1);}
    ensureMarket(s,city);
  }
}
function findListing(s,id){
  for(const city in s.mkt){const m=s.mkt[city];
    for(const k of ['sale','rent']){const L=m[k].find(x=>x.id===id);if(L) return {L,city,k};}}
  return null;
}
function takeListing(s,id){const f=findListing(s,id);if(!f)return null;const m=s.mkt[f.city];m[f.k]=m[f.k].filter(x=>x.id!==id);ensureMarket(s,f.city);return f.L;}

// kiralık eve taşın (kiracı olarak)
function rentHome(s,id){
  if(busy(s)) return R(false,'Şu an taşınamazsın.');
  const f=findListing(s,id); if(!f||f.k!=='rent') return R(false,'İlan kalkmış.');
  const L=f.L, dep=L.rent*2, move=s.housing==='kira'?8000*s.pi:0;
  if(s.money<dep+L.rent+move) return R(false,`Depozito, ilk kira${move?' ve nakliye':''} için ${fmt(dep+L.rent+move)} lazım.`);
  s.money-=dep+L.rent+move; takeListing(s,id);
  const was=s.housing;
  for(const h of s.houses) if(h.mode==='oturuyor') h.mode='bos';
  s.housing='kira'; s.myRent=L.rent; s.myRentStart=s.month; s.home={d:L.d,m2:L.m2,rooms:L.rooms}; s.evGenci=false;
  if(was==='aile') s.happy+=15; clampStats(s);
  const m=`${DISTRICTS[L.d][1]}, ${DISTRICTS[L.d][0]} adresindeki ${L.rooms} eve taşındın. Aylık kira ${fmt(L.rent)}.`;
  log(s,m,'good'); return R(true,m);
}
function livingCity(s){
  if(s.housing==='ev'){const h=s.houses.find(x=>x.mode==='oturuyor');if(h) return DISTRICTS[h.d][0];}
  if(s.housing==='kira'&&s.home) return DISTRICTS[s.home.d][0];
  return null;
}

// ---------- harita çizimi ----------
function mapSVG(s){
  const owned=new Set(s.houses.map(h=>DISTRICTS[h.d][0])), live=livingCity(s), sel=s.mapCity;
  let p='';
  for(const c of TR_ILLER){
    const cls=c.n===sel?'sel':owned.has(c.n)?'own':'';
    p+=`<path d="${c.d}" class="il ${cls}" data-act="city" data-c="${c.n}"><title>${c.n}</title></path>`;
  }
  for(const c of TR_ILLER){
    if(owned.has(c.n)) p+=`<circle cx="${c.cx}" cy="${c.cy}" r="5" class="pin-own"/>`;
    if(c.n===live) p+=`<circle cx="${c.cx}" cy="${c.cy}" r="8" class="pin-home"/><circle cx="${c.cx}" cy="${c.cy}" r="3" fill="#fff"/>`;
  }
  return `<svg class="trmap" viewBox="18 140 1016 452" role="img" aria-label="Türkiye haritası">${p}</svg>`;
}
