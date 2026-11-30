// ==== AYAKTA KAL - DEĞERLİ MADENLER ====
// Başlangıç fiyatları Kasım 2026 piyasasından yukarı yuvarlandı (gram altın ~6.300 → 6.500, gram gümüş ~85 → 90).
// Sonrası oyun içi: TL değer kaybı (enflasyon) + dünya fiyatındaki dalgalanma.
'use strict';

const METAL_DEFS=[
  {id:'m_altin',name:'Gram altın',sym:'ALTIN',unit:'gr',price:6500,vol:0.045,mu:0.003,spread:0.012},
  {id:'m_ceyrek',name:'Çeyrek altın',sym:'ÇEYREK',unit:'adet',link:'m_altin',mult:1.635,spread:0.035},
  {id:'m_gumus',name:'Gram gümüş',sym:'GÜMÜŞ',unit:'gr',price:90,vol:0.075,mu:0.003,spread:0.025},
];
function initMetals(s){
  if(s.metals) return;
  s.metals=METAL_DEFS.map(d=>({...d,price:d.link?METAL_DEFS.find(x=>x.id===d.link).price*d.mult:d.price,hist:[],ch:0}));
  // oyun Ocak 2027'de başladıysa ve zaman geçtiyse fiyatı enflasyonla eşitle
  for(const m of s.metals){m.price*=s.pi; m.hist=[m.price];}
  s.metalHold={}; s.metalCost={};
}
function updateMetals(s,mi){
  let shock=0;
  if(chance(0.02)){shock=Math.log(rnd(1.08,1.18));log(s,'Dünyada belirsizlik arttı, altın rekor kırdı. Kuyumcularda kuyruk var.','good');}
  else if(chance(0.02)){shock=Math.log(rnd(0.86,0.94));log(s,'Ons altın sert düştü. "Şimdi alma zamanı mı?" tartışılıyor.','bad');}
  for(const m of s.metals){
    if(m.link) continue;
    const prev=m.price;
    m.price*=(1+mi)*Math.exp(m.mu+gauss()*m.vol-m.vol*m.vol/2+shock*(m.id==='m_gumus'?1.4:1));
    m.ch=m.price/prev-1; m.hist.push(m.price); if(m.hist.length>240) m.hist.shift();
  }
  for(const m of s.metals){
    if(!m.link) continue;
    const b=s.metals.find(x=>x.id===m.link), prev=m.price;
    m.price=b.price*m.mult; m.ch=m.price/prev-1; m.hist.push(m.price); if(m.hist.length>240) m.hist.shift();
  }
}
const metalBuyPrice=m=>m.price*(1+m.spread);
const metalSellPrice=m=>m.price*(1-m.spread);
// İnternetten kredi kartıyla altın: kart komisyonu yüzünden biraz pahalı. Bozdurunca gram altında toplam makas ~%3-4
const CARD_METAL_FEE=0.015;
const metalCardPrice=m=>metalBuyPrice(m)*(1+CARD_METAL_FEE);
function buyMetalCard(s,id,tl,cardId){
  const m=s.metals.find(x=>x.id===id); if(!m) return R(false,'?');
  if(busy(s)) return R(false,'Şu an işlem yapamazsın.');
  tl=Number(tl); if(!(tl>0)) return R(false,'Geçerli bir tutar gir.');
  const r=cardCharge(s,cardId,tl,1,m.name,true); if(!r.ok) return r;
  s.metalHold[id]=(s.metalHold[id]||0)+tl/metalCardPrice(m); s.metalCost[id]=(s.metalCost[id]||0)+tl;
  log(s,`Kredi kartıyla internetten ${fmt(tl)} değerinde ${m.name.toLowerCase()} aldın.`,'info');
  return R(true,`Kartından ${fmt(tl)} çekildi, ${(tl/metalCardPrice(m)).toLocaleString('tr-TR',{maximumFractionDigits:2})} ${m.unit} ${m.name.replace('Gram ','').toLowerCase()} aldın.`);
}
function metalValue(s){let v=0;for(const m of s.metals) v+=(s.metalHold[m.id]||0)*metalSellPrice(m);return v;}
