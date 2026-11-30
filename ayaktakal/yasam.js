// ---------- YAŞAM TARZI ----------
// her seçenek: [id, ad, aylık ücret (2027 fiyatıyla), açıklama, etkiler]
const LIFESTYLE=[
  {k:'barinma',name:'Barınma',icon:'house',opts:[
    ['kulube','Köpek kulübesinde kal',0,'Kira ve fatura yok. Sağlık, moral ve itibar her ay erir; sevgilin seni bırakabilir',{health:-1.4,happy:-2.5,rep:-0.8,lover:-1.5}],
    ['normal','Normal hayat',0,'Ailenle, kirada ya da kendi evinde; bir şey değişmez',{}],
    ['luks','Lüks yaşam',60000,'Rezidans hizmetleri, vale, kapıcı. Moral ve itibar artar',{happy:1.5,rep:0.4,lover:0.3}]]},
  {k:'yemek',name:'Beslenme',icon:'utensils',opts:[
    ['cop','Ekmek arası, ne bulursam','Mutfak masrafı %65 az','Sağlığın ve moralin hızla düşer',{kilo:-0.2,health:-0.9,happy:-1},0.35],
    ['hazir','Hazır yemek, fast food','Mutfak masrafı %15 az','Kilo alırsın, sağlık yavaş yavaş düşer',{kilo:0.25,health:-0.35,happy:0.2},0.85],
    ['ev','Ev yemeği','Normal mutfak masrafı','Dengeli',{},1],
    ['saglikli','Sağlıklı, diyetisyen','Mutfak masrafı %60 fazla','Kilo verirsin, sağlık artar',{kilo:-0.12,health:0.3},1.6],
    ['disari','Her gün dışarıda','Mutfak masrafı 2,2 katı','Keyifli ama kilo yapar',{kilo:0.15,health:-0.15,happy:0.9},2.2],
    ['sef','Özel şef','Mutfak masrafı 4,5 katı','Her öğün gurme ve sağlıklı',{kilo:-0.1,health:0.45,happy:1.5},4.5]]},
  {k:'bakim',name:'Kişisel bakım',icon:'user',opts:[
    ['yok','Kendime hiç bakmam',0,'Saç sakal birbirine karıştı. İtibar düşer, sevgilin soğur',{rep:-0.4,happy:-0.2,lover:-0.4}],
    ['normal','Ayda bir berber/kuaför',0,'Bir şey değişmez',{}],
    ['bakimli','Bakımlıyım',3500,'Düzenli kuaför, cilt bakımı. İtibar ve çekicilik artar',{rep:0.2,happy:0.3,lover:0.2}],
    ['luks','Estetik ve stilist',45000,'SPA, estetik, kişisel stilist. Herkes dönüp bakar',{rep:0.6,happy:0.8,lover:0.5}]]},

  {k:'spor',name:'Spor',icon:'dumbbell',opts:[
    ['yok','Spor yapmam',0,'Bir şey değişmez',{}],
    ['yuruyus','Akşam yürüyüşü',0,'Ücretsiz, biraz kilo verdirir',{kilo:-0.06,health:0.1,happy:-0.05}],
    ['salon','Spor salonu',2500,'Kilo verirsin, sağlık ve moral artar',{kilo:-0.15,health:0.35,happy:0.3}],
    ['pt','Kişisel antrenör',12000,'En hızlı sonuç',{kilo:-0.25,health:0.5,happy:0.4}]]},
  {k:'temizlik',name:'Ev temizliği',icon:'sparkles',opts:[
    ['ben','Kendim yaparım',0,'Bir şey değişmez',{}],
    ['salmis','Salmışım',0,'Ev dağınık; moral ve sevgilin/eşin bozulur',{happy:-0.5,health:-0.1,lover:-0.5}],
    ['ayda','Ayda bir temizlikçi',3000,'Biraz rahatlarsın',{happy:0.2}],
    ['hafta','Haftalık temizlikçi',11000,'Ev pırıl pırıl, ev halkı memnun',{happy:0.5,lover:0.3}]]},
  {k:'sosyal',name:'Sosyal hayat',icon:'beer',opts:[
    ['evde','Evden çıkmam',0,'Moral yavaş yavaş düşer',{happy:-0.4}],
    ['normal','Arada bir çıkarım',0,'Bir şey değişmez',{}],
    ['sik','Her hafta sonu dışarıda',7000,'Moral yüksek, itibar artar',{happy:0.8,rep:0.15,health:-0.05}]]},
  {k:'sigara',name:'Sigara',icon:'flame',opts:[
    ['yok','İçmem',0,'Sağlığın için en iyisi',{}],
    ['az','Günde yarım paket',1800,'Sinirleri yatıştırır, sağlığı yer',{happy:0.2,health:-0.25}],
    ['cok','Günde iki paket',7200,'Ciğerlerin isyanda',{happy:0.3,health:-0.7}]]},
];
const LIFE_DEF={barinma:'normal',bakim:'normal',yemek:'ev',spor:'yok',temizlik:'ben',sosyal:'normal',sigara:'yok'};
function lifeOpt(s,k){const L=LIFESTYLE.find(x=>x.k===k);const id=(s.life&&s.life[k])||LIFE_DEF[k];return L.opts.find(o=>o[0]===id)||L.opts[0];}
function initLife(s){if(!s.life) s.life={...LIFE_DEF};}
function lifeFoodMul(s){return lifeOpt(s,'yemek')[5]||1;}
function lifeExpenses(s,it){
  for(const L of LIFESTYLE){if(L.k==='yemek') continue; const o=lifeOpt(s,L.k); if(o[2]) it.push([`${L.name}: ${o[1]}`,o[2]*s.pi*(L.k==='sigara'?zamIdx(s,'sigara'):1)]);}
}
function setLife(s,k,id){
  initLife(s);
  if(k==='barinma'){
    if(busy(s)) return R(false,'Şu an bunu yapamazsın.');
    if(id==='kulube'&&s.housing!=='kulube'){
      if(s.housing==='kira') log(s,'Kiralık evinden çıktın, depozitoyu ev sahibi "boya badana" diye tuttu.','bad');
      for(const h of s.houses) if(h.mode==='oturuyor') h.mode='bos';
      s.housing='kulube'; s.myRent=0; s.evGenci=false; s.happy-=10;
      log(s,'Bahçedeki köpek kulübesine taşındın. Karabaş yerini paylaşmaktan memnun değil.','bad');
    } else if(id!=='kulube'&&s.housing==='kulube'){
      const own=s.houses.find(h=>h.mode==='bos');
      if(own){own.mode='oturuyor';s.housing='ev';}
      else if(s.people.some(p=>(p.role==='anne'||p.role==='baba')&&p.alive)) s.housing='aile';
      else return R(false,'Gidecek yerin yok. Önce Mülk sekmesinden kiralık ev bul.');
      s.happy+=8; log(s,'Köpek kulübesinden çıktın. Karabaş sevindi.','good');
    }
  }
  s.life[k]=id; return R(true,`${LIFESTYLE.find(x=>x.k===k).name}: ${lifeOpt(s,k)[1]}`);
}
// zamlar: bazı kalemlerin fiyatı enflasyonun üstüne ayrıca artar
const zamIdx=(s,k)=>(s.zam&&s.zam[k])||1;
// aylık etkiler (oda.js roomTick içinden çağrılır, kilo değişimini döndürür)
function lifeTick(s){
  if(s.jail>0||s.army>0) return 0;
  if(s.life&&s.life.barinma==='kulube'&&s.housing!=='kulube') s.life.barinma='normal';
  let dk=0;
  for(const L of LIFESTYLE){
    if(L.k==='yemek'&&s.evGenci) continue;
    const fx=lifeOpt(s,L.k)[4];
    if(fx.kilo) dk+=fx.kilo; if(fx.health) s.health+=fx.health; if(fx.happy) s.happy+=fx.happy; if(fx.rep) s.rep+=fx.rep;
    if(fx.lover&&typeof lover==='function'&&lover(s)) addRel(lover(s),fx.lover);
  }
  // uzun süre sigara içenlerde ek risk
  if(lifeOpt(s,'sigara')[0]==='cok'&&age(s)>=45) s.health-=0.3;
  return dk;
}

// ---------- ETKİLEŞİMLER: yer / hediye seçmeli olaylar ----------
// her seçenek: [ad, ücret, ilişki, moral, sevenler(özellik), sevmeyenler]
const OUTINGS={
  yemek:{q:p=>`${p.name} ile yemeğe çıkıyorsunuz. Nereye gidelim?`,opts:[
    ['Çay bahçesi, simit ve çay',600,6,3,['Sakin','Hesabını bilen'],[]],
    ['Ocakbaşı kebapçı',3500,9,4,['Ailesine düşkün'],[]],
    ['Boğaz manzaralı lüks restoran',18000,15,6,['Romantik','Hırslı'],['Hesabını bilen']],
    ['Evde mum ışığında yemek yap',400,8,3,['Romantik','Hesabını bilen'],[],'evde']]},
  aktivite:{q:p=>`${p.name} ile bu hafta sonu ne yapalım?`,opts:[
    ['Sinema',1500,7,3,['Sakin'],[]],
    ['Canlı konser',6000,11,6,['Romantik','Gezgin'],['Sakin']],
    ['Maç',4500,6,5,[],['Romantik']],
    ['Evde dizi maratonu',0,4,2,['Sakin'],['Gezgin']],
    ['Sahilde yürüyüş',0,6,3,['Romantik','Sakin'],[]]]},
  tatil:{q:p=>`${p.name} ile tatile çıkmak istiyorsunuz. Nereye?`,opts:[
    ['Köyde ailenin yanı',6000,8,6,['Ailesine düşkün'],['Gezgin']],
    ['Ege\'de pansiyon',35000,16,12,['Sakin','Gezgin'],[]],
    ['Her şey dahil otel',90000,22,16,['Hırslı','Romantik'],['Hesabını bilen']],
    ['Yurt dışı turu',220000,30,20,['Gezgin','Romantik'],['Hesabını bilen']]]},
  hediye:{q:p=>`${p.name} için hediye alacaksın. Ne alalım?`,opts:[
    ['Bir demet çiçek',1500,6,1,['Romantik'],[]],
    ['Parfüm',7000,11,1,[],[]],
    ['Altın kolye',55000,22,2,['Hırslı','Ailesine düşkün'],[]],
    ['Elle yazılmış mektup',0,7,1,['Romantik'],['Hırslı']]]},
  cocuk:{q:p=>`${p.name} ile nereye gidelim?`,opts:[
    ['Mahalle parkı',0,8,3,[],[]],
    ['Lunapark',3500,13,4,[],[]],
    ['AVM\'de oyun alanı',2500,10,2,[],[]],
    ['Eline tablet ver, sen dinlen',0,2,2,[],[]]]},
};
const OUT_EV={yemek:'out_yemek',aktivite:'out_aktivite',tatil:'out_tatil',hediye:'out_hediye',cocuk:'out_cocuk'};
function outingResult(s,kind,p,i){
  const x=s.people.find(q=>q.id===p.pid); if(!x) return null;
  const o=OUTINGS[kind].opts[i], cost=o[1]*s.pi;
  s.money-=cost;
  let rel=o[2], hap=o[3], m;
  const likes=x.trait&&o[4].includes(x.trait), hates=x.trait&&o[5].includes(x.trait);
  if(likes){rel=Math.round(rel*1.6);}
  if(hates){rel=Math.round(rel*0.3)-3;}
  if(o[6]==='evde'&&chance(0.25)){rel-=4;m=`Yemek yandı, mutfak duman oldu. ${x.name} gülmekten öldü ama aç kaldınız.`;}
  if(kind==='tatil'){s.health+=3;}
  if(kind==='cocuk'&&i===3){rel=1;m=`${x.name} tablete gömüldü. Sen dinlendin ama aranızda pek bir şey olmadı.`;}
  addRel(x,rel); s.happy+=hap;
  if(!m) m=likes?`${x.name} bayıldı! ${x.trait} biri için tam isabet.`:hates?`${x.name} pek hoşlanmadı. "${o[0]}" ona göre değilmiş.`:pick([`Güzel vakit geçirdiniz.`,`${x.name} memnun kaldı.`,`Keyifliydi, yine yapalım dediniz.`]);
  return m;
}
function mkOutingEvent(kind){
  const O=OUTINGS[kind];
  return {id:OUT_EV[kind],forced:true,neutral:true,
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return x?(p.ask?p.ask:O.q(x)):'';},
    ch:[...O.opts.map((o,i)=>({t:o[0],sub:s=>o[1]?fmt(o[1]*s.pi):'Bedava',ok:s=>s.money>=o[1]*s.pi,f:(s,p)=>outingResult(s,kind,p,i)})),
      {t:'Vazgeç',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);if(p.ask){if(x)addRel(x,-6);return `${x?x.name:'O'} biraz bozuldu.`;}s.actionsLeft++;return null;}}]};
}
// kişi aksiyonundan menü açma
function openOuting(s,p,kind){s.event={id:OUT_EV[kind],p:{pid:p.id}};}

// karşı taraftan gelen davetler (rastgele)
const lov=s=>typeof lover==='function'?lover(s):null;
addEvents([
  ...Object.keys(OUTINGS).map(mkOutingEvent),
  {id:'davet_yemek',w:2.5,cond:s=>!!lov(s),init:s=>({pid:lov(s).id}),
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return `${x.name}: "Bu akşam dışarıda yemek yiyelim mi? Sen seç."`;},
    ch:[{t:'Olur, yer seçeyim',f:(s,p)=>{s.event={id:'out_yemek',p:{pid:p.pid,ask:`${s.people.find(q=>q.id===p.pid).name} hazırlandı bile. Nereye gidiyoruz?`}};return null;}},
        {t:'"Yorgunum, başka zaman"',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,-7);return `${x.name} "Hep yorgunsun zaten" dedi.`;}}]},
  {id:'davet_aktivite',w:2,cond:s=>!!lov(s),init:s=>({pid:lov(s).id}),
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return `${x.name} hafta sonu evde oturmaktan sıkıldığını söylüyor. "Bir şey yapalım!"`;},
    ch:[{t:'Plan yap',f:(s,p)=>{s.event={id:'out_aktivite',p:{pid:p.pid,ask:'Hafta sonu planı. Ne yapıyoruz?'}};return null;}},
        {t:'"Maç var, sonra"',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,-6);return `${x.name} odaya gitti, kapıyı da biraz sert kapattı.`;}}]},
  {id:'davet_tatil',w:1.2,cond:s=>!!lov(s)&&s.month%12>=5&&s.month%12<=7,init:s=>({pid:lov(s).id}),
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return `Yaz geldi. ${x.name} "Bu sene de mi tatile gitmiyoruz?" diye soruyor.`;},
    ch:[{t:'Tatil planla',f:(s,p)=>{s.event={id:'out_tatil',p:{pid:p.pid,ask:'Tatil zamanı! Nereye gidiyoruz?'}};return null;}},
        {t:'"Bu sene bütçe yok"',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,x.trait==='Hesabını bilen'?2:-10);return x.trait==='Hesabını bilen'?`${x.name} "Haklısın, biriktirelim" dedi.`:`${x.name} komşuların tatil fotoğraflarına bakıp iç çekti.`;}}]},
  {id:'dogumgunu',w:1.2,cond:s=>!!lov(s),init:s=>({pid:lov(s).id}),
    text:(s,p)=>`Takvime bak: bugün ${s.people.find(q=>q.id===p.pid).name} için önemli bir gün, doğum günü!`,
    ch:[{t:'Hediye seç',f:(s,p)=>{s.event={id:'out_hediye',p:{pid:p.pid,ask:'Doğum günü hediyesi. Ne alıyoruz?'}};return null;}},
        {t:'Unuttum...',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,-15);s.happy-=3;return `${x.name} akşama kadar bekledi. Sonra "Önemli değil" dedi. Önemliydi.`;}}]},
  {id:'cocuk_gezme',w:1.5,cond:s=>typeof kids==='function'&&kids(s).some(k=>pAge(k)>=3&&pAge(k)<13),init:s=>({pid:pick(kids(s).filter(k=>pAge(k)>=3&&pAge(k)<13)).id}),
    text:(s,p)=>`${s.people.find(q=>q.id===p.pid).name}: "${s.gender==='k'?'Anneciğim':'Babacığım'}, bugün bir yere gidelim mi?"`,
    ch:[{t:'Gidelim',f:(s,p)=>{s.event={id:'out_cocuk',p:{pid:p.pid,ask:'Nereye gidiyoruz?'}};return null;}},
        {t:'"Şimdi olmaz"',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,-5);return `${x.name} boynunu büktü.`;}}]},
  {id:'anne_telefon',w:1.5,cond:s=>typeof parents==='function'&&parents(s).length>0,init:s=>({pid:pick(parents(s)).id}),
    text:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);return `${roleLabel(s,x)} arıyor. Saat akşam 9, maç da yeni başladı.`;},
    ch:[{t:'Aç, uzun uzun konuş',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,7);s.happy+=1;return `Bir saat konuştunuz. Teyzenin kızının düğün haberini de aldın.`;}},
        {t:'Kısa kes',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,1);return '"Tamam, tamam, sonra ararım" dedin.';}},
        {t:'Açma',f:(s,p)=>{const x=s.people.find(q=>q.id===p.pid);addRel(x,-6);return 'Üç cevapsız arama. Bir de sesli mesaj.';}}]},
]);

// ---------- COIN TAVSİYESİ ----------
const TIP_COINS=[['Eloncay Coin','ELNC'],['Halay Token','HLY'],['Simit Swap','SMT'],['Lahmacun Finance','LHMC'],['Dolmuş Chain','DLMS'],['Pazar Pepe','PZPP'],['Çay Ocağı DAO','CAYO'],['Kombi Coin','KMBI'],['Tost Protocol','TOST'],['Aslan Yürek','ASLN']];
addEvents([
  {id:'coin_tavsiye',w:1.8,cond:s=>!busy(s)&&s.money>3000*s.pi&&(s.tipIdx||0)<TIP_COINS.length,
    init:s=>{const [n,sym]=TIP_COINS[s.tipIdx||0];return {n,sym,who:pick(['Kuzenin','İş yerinden bir arkadaşın','Berberin','Mahallenin kripto abisi','Lise arkadaşın','Taksici']),a:Math.round(Math.min(s.money*0.3,rnd(5000,25000)*s.pi)/100)*100};},
    text:(s,p)=>`${p.who} fısıldıyor: "${p.n} (${p.sym}) diye bir coin var, daha yeni çıktı. 100 kat yapacak, kimseye söyleme." Yatırmanı istediği para ${fmt(p.a)}.`,
    ch:[{t:'Yatır',ok:(s,p)=>s.money>=p.a,sub:()=>'Batabilir de, uçabilir de',f:(s,p)=>{
          s.tipIdx=(s.tipIdx||0)+1;
          const price=rnd(0.005,0.5)*s.pi, id='t'+s.tipIdx;
          s.coins.push({id,name:p.n,sym:p.sym,price,vol:rnd(0.55,0.95),stable:false,trend:rnd(0,0.15),dead:false,hist:[price],ch:0,isNew:true,tip:true,rug:chance(0.35)?rnd(0.002,0.008):rnd(0.05,0.15)});
          s.money-=p.a; s.coinHold[id]=p.a/price; s.coinCost[id]=p.a;
          return `${fmt(p.a)} ile ${p.sym} aldın. Kripto sekmesinde, portföyünde görebilirsin.`;}},
        {t:'Yarısını yatır',ok:(s,p)=>s.money>=p.a/2,f:(s,p)=>{
          s.tipIdx=(s.tipIdx||0)+1;
          const price=rnd(0.005,0.5)*s.pi, id='t'+s.tipIdx, a=p.a/2;
          s.coins.push({id,name:p.n,sym:p.sym,price,vol:rnd(0.55,0.95),stable:false,trend:rnd(0,0.15),dead:false,hist:[price],ch:0,isNew:true,tip:true,rug:chance(0.35)?rnd(0.002,0.008):rnd(0.05,0.15)});
          s.money-=a; s.coinHold[id]=a/price; s.coinCost[id]=a;
          return `Temkinli davrandın, ${fmt(a)} yatırdın.`;}},
        {t:'"Ben almayayım"',f:(s,p)=>{s.tipIdx=(s.tipIdx||0)+1;return 'Kibarca reddettin.';}}]},
]);
// çöken coin'i portföyden temizle
function dropDeadCoin(s,id){const c=s.coins.find(x=>x.id===id);if(!c||!c.dead) return R(false,'?');s.coinHold[id]=0;s.coinCost[id]=0;return R(true,`${c.name} portföyünden silindi. Geçmiş olsun.`);}
