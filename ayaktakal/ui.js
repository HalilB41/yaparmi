// ==== AYAKTA KAL - ARAYÜZ ====
'use strict';
let S = null;
let tab = 'hayat';
const sub = {piyasa:'kripto', mulk:'ev', banka:'banka'};
const galeri = {brand:'all', tier:'all'};
let tradeCtx = null;
let newGender = 'e';
const $ = id=>document.getElementById(id);

function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(S));}catch(e){}}
function load(){try{const t=localStorage.getItem(SAVE_KEY);if(t)return JSON.parse(t);}catch(e){}return null;}

let toastT=null;
function toast(msg,ok=true){if(!msg)return;const t=$('toast');t.innerHTML=ic(ok?'trending-up':'triangle-alert')+'<span></span>';t.lastChild.textContent=msg;t.className='show '+(ok?'ok':'no');clearTimeout(toastT);toastT=setTimeout(()=>t.className='',2800);}
function after(r){toast(r.msg,r.ok);save();render();}

// ---------- görsel yardımcılar ----------
const NOTE_COLORS=['#5B3F94','#22789E','#C9741F','#23784A','#B3343C','#7A5DB5','#2F5D8A','#8A5A2B'];
function hashColor(str){let h=0;for(const c of str)h=(h*31+c.charCodeAt(0))>>>0;return NOTE_COLORS[h%NOTE_COLORS.length];}
const badge=(sym,sq)=>`<span class="badge ${sq?'sq':''}" style="background:${hashColor(sym)}">${sym.slice(0,sq?5:3)}</span>`;
const chg=x=>`<span class="num ${x>=0?'up':'down'}">${pct(x)}</span>`;
function spark(h,w=64,hh=24,cls=''){
  if(!h||h.length<2) return '';
  const mn=Math.min(...h),mx=Math.max(...h);
  const pts=h.map((v,i)=>`${(i/(h.length-1)*w).toFixed(1)},${(mx===mn?hh/2:hh-(v-mn)/(mx-mn)*hh).toFixed(1)}`).join(' ');
  return `<svg class="${cls}" width="${w}" height="${hh}" viewBox="-1 -2 ${w+2} ${hh+4}" preserveAspectRatio="none" aria-hidden="true"><polyline fill="none" stroke="${h[h.length-1]>=h[0]?'#23784A':'#B3343C'}" stroke-width="1.6" vector-effect="non-scaling-stroke" points="${pts}"/></svg>`;
}
// banknot güvenlik deseni (guilloche)
const GUILLOCHE=(function(){
  let p='';
  for(let k=0;k<14;k++){let d='';for(let x=0;x<=400;x+=4){const y=8+k*11+7*Math.sin(x/26+k*0.7)+4*Math.sin(x/9+k);d+=(x?'L':'M')+x+','+y.toFixed(1);}p+=`<path d="${d}"/>`;}
  const R=62,r=23,dd=40,cx=330,cy=78;let d='';
  for(let t=0;t<=Math.PI*2*23+0.01;t+=0.03){const x=cx+(R-r)*Math.cos(t)+dd*Math.cos((R-r)/r*t),y=cy+(R-r)*Math.sin(t)-dd*Math.sin((R-r)/r*t);d+=(t?'L':'M')+x.toFixed(1)+','+y.toFixed(1);}
  p+=`<path d="${d}" stroke-opacity=".22"/>`;
  return `<svg class="guilloche" viewBox="0 0 400 160" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#fff" stroke-opacity=".09" stroke-width=".8" aria-hidden="true">${p}</svg>`;
})();

// ---------- modal ----------
let modalLocked=false;
function openModal(html,locked=false){$('modalBox').innerHTML=html;$('modal').classList.remove('hidden');modalLocked=locked;}
function closeModal(){$('modal').classList.add('hidden');modalLocked=false;tradeCtx=null;}
$('modal').addEventListener('click',e=>{if(e.target.id==='modal'&&!modalLocked)closeModal();});

// ---------- render ----------
function render(){
  renderTop(); renderView(); flushAch();
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('active',b.dataset.t===tab));
  const nb=$('nextBtn');
  nb.className=S.jail>0?'jail':'';
  nb.innerHTML=S.dead?'Yeni hayata başla':S.jail>0?`${ic('lock')} Cezaevinde ${S.jail} ay kaldı`:S.army>0?`${ic('shield')} Askerlikte ${S.army} ay kaldı`:`Ayı bitir ${ic('chevron-right')}`;
  if(S.event) showEvent(); else if(S.dead) showDeath();
}

function renderTop(){
  const nw=netWorth(S);
  const meter=(cls,icon,v,label)=>`<div class="meter ${cls}" title="${label}">${ic(icon)}<div class="track"><i style="width:${v}%"></i></div><b class="num">${Math.round(v)}</b></div>`;
  $('top').innerHTML=`
    <div class="who"><div><b>${S.name}</b><div class="sub">${age(S)} yaşında, ${dateStr(S)}</div></div>
      <button class="iconbtn" data-act="settings" aria-label="Ayarlar">${ic('settings')}</button></div>
    <div class="note ${S.money<0?'neg':''}">${GUILLOCHE}
      <div class="lbl">${S.money<0?'Borçtasın':'Bakiye'}</div>
      <div class="amt num">${fmt(S.money)}</div>
      <div class="foot"><div><span>Net servet</span><b class="num">${fmt(nw)}</b></div><div><span>Yıllık enflasyon</span><b class="num">%${Math.round(S.yearlyInf*100)}</b></div></div>
    </div>
    <div class="meters">${meter('m-h','heart-pulse',S.health,'Sağlık')}${meter('m-m','smile',S.happy,'Mutluluk')}${meter('m-r','award',S.rep,'İtibar')}</div>`;
}
function renderView(){
  const v=$('view');
  v.innerHTML = tab==='hayat'?viewHayat():tab==='mulk'?viewMulk():tab==='ozel'?viewOzel():tab==='banka'?viewMoney():viewIs();
}

function viewHayat(){
  let h='';
  h+=roomPanel();
  if(S.trial&&!S.trial.tutuklu) h+=`<div class="alert red">${ic('gavel')}<div><b>Yargılanıyorsun</b>Suçlama: ${LAW[S.trial.law].k}. Duruşmaya ${S.trial.months} ay var.${S.trial.bail?` Teminatın: ${fmt(S.trial.bail)}.`:''}</div></div>`;
  if(S.army>0) h+=`<div class="alert blue">${ic('shield')}<div><b>Askerdesin</b>Tezkereye ${S.army} ay var.</div></div>`;
  const inc=incomeEstimate(S), ex=expenses(S); ex.items.push(...bankEstimate(S)); ex.total=ex.items.reduce((a,b)=>a+b[1],0); const net=inc.total-ex.total;
  const housing={aile:'Ailenle yaşıyorsun',kira:`Kirada, aylık ${fmt(S.myRent)}`,ev:'Kendi evinde',kulube:'Köpek kulübesinde'}[S.housing];
  h+=`<h2 class="sec">Durumun</h2><div class="panel pad">
    <div class="kv"><span>İş</span><span>${S.job?jobById(S.job).name:S.gang?`${gangJobById(S.gang.job).name} ${S.gang.mode==='reis'?'reisi':'üyesi'}`:S.evGenci?'Ev genci':'İşsiz'}</span></div>
    <div class="kv"><span>Konut</span><span>${housing}</span></div>
    <div class="kv"><span>İlişki</span><span>${(()=>{const l=lover(S);return l?(l.role==='es'?'Evli, ':'Sevgilin: ')+l.name:'Bekar';})()}</span></div>${kids(S).length?`<div class="kv"><span>Çocuk</span><span>${kids(S).length}</span></div>`:''}
    <div class="kv"><span>Hükümet</span><span>${partyById(S.gov).name}, seçim ${MONTHS[S.nextElection%12]} ${START_YEAR+Math.floor(S.nextElection/12)}</span></div>
    <div class="kv"><span>Kilo</span><span>${Math.round(S.kilo)} kg, ${bmiLabel(bmi(S)).toLowerCase()}</span></div>
    ${S.record?`<div class="kv"><span>Sabıka</span><span class="down">${S.record} kayıt</span></div>`:''}
    ${S.ijob?`<div class="kv"><span>Yan iş</span><span class="down">${ijobById(S.ijob).name}</span></div>`:''}
    ${S.housing==='aile'&&!busy(S)?`<div class="btns"><button class="btn pri" data-act="gorent">Kiralık ev bul</button>${canEvGenci(S)?`<button class="btn" data-act="evgenci">${S.evGenci?'Ev gençliğini bırak':'Ev genci ol'}</button>`:''}</div>`:''}
    ${S.evGenci?`<div class="mut" style="font-size:13px;margin-top:8px">Ev gencisin: mutfak masrafın sıfır, ama her ay kilo alıyorsun, itibarın düşüyor ve annenle baban sabrını yitiriyor.</div>`:''}
    ${S.housing==='kira'?`<div class="btns"><button class="btn" data-act="move" data-to="aile">Ailenin yanına dön</button></div>`:''}
  </div>`;
  {initLife(S); const lc=(L,o)=>L.k==='yemek'?liv0()*(o[5]||1):o[2]*S.pi*(L.k==='sigara'?zamIdx(S,'sigara'):1);
   const liv0=()=>9000*S.pi*(spouse(S)?1.6:1)*zamIdx(S,'gida');
   h+=`<h2 class="sec">Yaşam tarzın <small>dokun, değiştir</small></h2><div class="panel">${LIFESTYLE.map(L=>{const o=lifeOpt(S,L.k),c=lc(L,o);
     return `<div class="row" data-act="lifek" data-k="${L.k}" tabindex="0"><span class="badge soft sq">${ic(L.icon)}</span><div class="main"><b>${L.name}</b><small>${o[1]}</small></div><span class="num mut" style="font-size:13px">${c>0?fmt(c)+'/ay':'Ücretsiz'}</span>${ic('chevron-right')}</div>`;}).join('')}</div>`;}
  h+=`<h2 class="sec">Aylık bütçe <small>tahmini</small></h2><div class="panel pad">
    ${inc.items.map(i=>`<div class="kv"><span>${i[0]}</span><span class="num up">+${fmt(i[1])}</span></div>`).join('')||'<div class="kv"><span>Gelirin yok</span><span></span></div>'}
    ${ex.items.map(i=>`<div class="kv"><span>${i[0]}</span><span class="num down">−${fmt(i[1])}</span></div>`).join('')}
    <div class="kv total"><span>Ay sonu</span><span class="num ${net>=0?'up':'down'}">${net>=0?'+':'−'}${fmt(Math.abs(net))}</span></div>
  </div>`;
  if(!(S.jail>0)) h+=`<h2 class="sec">Bu ay ne yapacaksın? <small>${S.actionsLeft} hakkın kaldı</small></h2><div class="tiles">
    ${ACTIVITIES.map(a=>`<button class="tile" data-act="activity" data-id="${a.id}" ${busy(S)||!S.actionsLeft?'disabled':''}><span class="ib">${ic(a.icon)}</span><span><b>${a.name}</b><small class="num">${a.cost?fmt(a.cost*S.pi):'Ücretsiz'}</small></span></button>`).join('')}
  </div>`;
  if(S.nwHist.length>2) h+=`<h2 class="sec">Net servet <small>dokun, o yaştaki servetini gör</small></h2><div class="panel pad">${nwChart()}</div>`;
  h+=`<h2 class="sec">Neler oldu</h2><div class="panel"><ul class="feed">${S.log.slice(0,40).map(l=>`<li class="${l.k}"><div><time>${MONTHS[l.m%12]} ${START_YEAR+Math.floor(l.m/12)}</time>${l.t}</div></li>`).join('')}</ul></div>`;
  return h;
}

function viewPiyasa(){
  const p=portfolio(S), isC=sub.piyasa==='kripto';
  let h='';
  if(sub.piyasa==='maden') return h+viewMaden();
  const list=isC?S.coins:S.stocks, hold=isC?S.coinHold:S.stockHold, cost=isC?S.coinCost:S.stockCost;
  const val=isC?p.coin:p.stock, cst=Object.values(cost).reduce((a,b)=>a+b,0);
  h+=`<h2 class="sec">Portföyün</h2><div class="panel pad">
    <div class="kv"><span>Değeri</span><b class="num">${fmt(val)}</b></div>
    <div class="kv"><span>Kâr / zarar</span>${cst>0?`<b class="num ${val-cst>=0?'up':'down'}">${fmt(val-cst)}</b>`:'<span class="mut">Henüz yatırım yok</span>'}</div>
    <div class="mut" style="font-size:13px;margin-top:4px">${isC?'Coinler bir ayda katlanabilir de, sıfırlanabilir de.':'Hisseler daha sakin. Yine de manipülasyon ve fon çöküşlerine dikkat.'}</div></div>`;
  const mine=list.filter(a=>(hold[a.id]||0)>0), rest=list.filter(a=>!(hold[a.id]>0)&&!a.dead);
  const row=a=>{const q=hold[a.id]||0;
    const pills=(a.dead?'<span class="pill red">Çöktü</span>':'')+(a.isNew&&!a.dead?'<span class="pill org">Yeni</span>':'')+(a.type==='fon'?'<span class="pill gry">Fon</span>':'')+(a.depeg?'<span class="pill red">Sabitliğini kaybetti</span>':'');
    const cc=cost[a.id]||0, v=q*a.price;
    const sb=q>0?(a.dead?`Maliyetin ${fmt(cc)}, şimdi ${fmt(v)}`:`Sende ${fmt(v)}, maliyet ${fmt(cc)}`):a.sym;
    const end=q>0&&cc>0?`<b class="num">${fmt(v)}</b><span class="num ${v>=cc?'up':'down'}" style="font-size:13px">${a.dead?'-%100':pct(v/cc-1)}</span>`:`<b class="num">${fmtPrice(a.price)}</b>${chg(a.ch)}`;
    return `<div class="row" data-act="trade" data-kind="${isC?'coin':'stock'}" data-id="${a.id}" tabindex="0">
      ${badge(a.sym,!isC)}<div class="main"><b>${a.name}${pills}</b><small>${sb}</small></div>
      ${a.dead?'':spark(a.hist)}<div class="end">${end}</div></div>`;};
  if(mine.length) h+=`<h2 class="sec">Elindekiler</h2><div class="panel">${mine.map(row).join('')}</div>`;
  h+=`<h2 class="sec">${isC?'Tüm coinler':'Hisseler ve fonlar'} <small>${rest.length}</small></h2><div class="panel">${rest.map(row).join('')}</div>`;
  return h;
}

function viewMaden(){
  const v=metalValue(S), cst=Object.values(S.metalCost).reduce((a,b)=>a+b,0);
  let h=`<h2 class="sec">Altın ve gümüşün</h2><div class="panel pad">
    <div class="kv"><span>Bozdursan eline geçecek</span><b class="num">${fmt(v)}</b></div>
    <div class="kv"><span>Kâr / zarar</span>${cst>0?`<b class="num ${v-cst>=0?'up':'down'}">${fmt(v-cst)}</b>`:'<span class="mut">Henüz yok</span>'}</div>
    <div class="mut" style="font-size:13px;margin-top:4px">Lira değer kaybettikçe altın fiyatı da yükselir. Kuyumcu alırken pahalıya satar, bozdururken ucuza alır; aradaki fark makastır.</div></div>
  <h2 class="sec">Kuyumcu</h2><div class="panel">`;
  for(const m of S.metals){const q=S.metalHold[m.id]||0;
    h+=`<div class="row" data-act="trade" data-kind="metal" data-id="${m.id}" tabindex="0"><span class="badge" style="background:${m.id==='m_gumus'?'#8C93A3':'#C9A227'}">${m.id==='m_gumus'?'Ag':'Au'}</span>
      <div class="main"><b>${m.name}</b><small>${q>0?`Sende ${q.toLocaleString('tr-TR',{maximumFractionDigits:2})} ${m.unit}`:`Alış ${fmtPrice(metalBuyPrice(m))}, satış ${fmtPrice(metalSellPrice(m))}`}</small></div>
      ${spark(m.hist)}<div class="end"><b class="num">${fmtPrice(m.price)}</b>${chg(m.ch)}</div></div>`;}
  return h+`</div>`;
}
function openTrade(kind,id){
  const list=kind==='coin'?S.coins:kind==='metal'?S.metals:S.stocks, hold=kind==='coin'?S.coinHold:kind==='metal'?S.metalHold:S.stockHold, cost=kind==='coin'?S.coinCost:kind==='metal'?S.metalCost:S.stockCost;
  const a=list.find(x=>x.id===id); tradeCtx={kind,id};
  const q=hold[id]||0, v=q*(a.spread?metalSellPrice(a):a.price), c=cost[id]||0;
  openModal(`<div class="evhead">${badge(a.sym,kind!=='coin')}<div><h3>${a.name}</h3><time>${a.sym}</time></div></div>
    ${a.spread?`<div class="kv"><span>Kuyumcu satıyor (sen alırsın)</span><b class="num">${fmtPrice(metalBuyPrice(a))}</b></div><div class="kv"><span>Kuyumcu alıyor (sen bozdurursun)</span><b class="num">${fmtPrice(metalSellPrice(a))}</b></div>`:`<div class="kv"><span>Fiyat</span><b class="num">${fmtPrice(a.price)} ${chg(a.ch)}</b></div>`}
    ${priceChart(a.hist)}
    ${a.spread&&q>0?`<div class="kv"><span>Miktar</span><span class="num">${q.toLocaleString('tr-TR',{maximumFractionDigits:2})} ${a.unit}</span></div>`:''}
    <div class="kv"><span>Sendeki</span><b class="num">${fmt(v)}</b></div>
    ${q>0?`<div class="kv"><span>Maliyetin</span><span class="num">${fmt(c)}</span></div>`:''}
    ${q>0?`<div class="kv"><span>Kâr / zarar</span><b class="num ${v-c>=0?'up':'down'}">${fmt(v-c)} (${pct(c?v/c-1:0)})</b></div>`:''}
    <div class="kv"><span>Bakiyen</span><span class="num">${fmt(S.money)}</span></div>
    <input id="amt" type="number" inputmode="decimal" placeholder="Tutar (₺)" style="margin-top:10px" aria-label="Tutar">
    <div class="btns"><button class="btn" data-act="amt" data-f="0.25">%25</button><button class="btn" data-act="amt" data-f="0.5">%50</button><button class="btn" data-act="amt" data-f="1">Bakiyenin tamamı</button></div>
    <div class="btns"><button class="btn grn" data-act="buy" ${a.dead?'disabled':''}>Al</button><button class="btn red" data-act="sell" ${q>0&&!a.dead?'':'disabled'}>Sat</button></div>
    ${a.spread&&S.cards.length?`<h2 class="sec" style="margin-top:14px">Kredi kartıyla al <small>internetten</small></h2>
      <div class="mut" style="font-size:13px">Kart komisyonuyla fiyat ${fmtPrice(metalCardPrice(a))}. Hemen bozdurursan yaklaşık %${((1-metalSellPrice(a)/metalCardPrice(a))*100).toLocaleString('tr-TR',{maximumFractionDigits:1})} kaybedersin.</div>
      <label class="fl">Kart<select id="mcard">${S.cards.map(c=>`<option value="${c.id}">${bankById(c.bank).name}, kullanılabilir ${fmt(cardAvail(c))}</option>`).join('')}</select></label>
      <button class="btn wide" style="margin-top:8px" data-act="buycard">${ic('credit-card')}Yukarıdaki tutarı kartla al</button>`:''}
    ${q>0&&!a.dead?`<button class="btn wide" style="margin-top:8px" data-act="sellall">Hepsini sat, ${fmt(v)}</button>`:''}
    ${q>0&&a.dead?`<button class="btn wide" style="margin-top:8px" data-act="dropcoin" data-id="${a.id}">Portföyden sil</button>`:''}`);
}

function viewMulk(){
  const isE=sub.mulk==='ev';
  let h=`<div class="seg"><button class="${isE?'on':''}" data-act="sub" data-k="mulk" data-v="ev">${ic('house')}Evler</button><button class="${!isE?'on':''}" data-act="sub" data-k="mulk" data-v="araba">${ic('car-front')}Arabalar</button></div>`;
  if(isE){
    h+=`<div class="mapwrap">${mapSVG(S)}</div>
      <label class="fl" style="margin-top:10px">İl seç<select data-city="1">${CITY_NAMES.map(n=>`<option ${n===S.mapCity?'selected':''}>${n}</option>`).join('')}</select></label>
      <div class="legend"><span><i class="lg-own"></i>Evin olan iller</span><span><i class="lg-home"></i>Oturduğun yer</span><span><i class="lg-sel"></i>Seçili il</span></div>`;
    if(S.houses.length){
      h+=`<h2 class="sec">Evlerin <small>${S.houses.length}</small></h2>`;
      h+=S.mgr?`<div class="panel"><div class="row" data-act="mgr" tabindex="0"><span class="badge sq" style="background:var(--ink)">${ic('briefcase-business')}</span><div class="main"><b>Muhasebecin: ${S.mgr.name}</b><small>Aylık ${fmt(mgrSalary(S))}. Toplu işlemler ve otomatik takip için dokun.</small></div>${ic('chevron-right')}</div></div>`
        :`<div class="panel"><div class="row"><span class="badge soft sq">${ic('briefcase-business')}</span><div class="main"><b>Muhasebeci işe al</b><small>Aylık ${fmt(mgrSalary(S))}. Evlerini toplu kiraya verir, boşaltır, satar; ödemeyen kiracıyı kendisi takip eder.</small></div><button class="btn pri" data-act="mgrhire">İşe al</button></div></div>`;
      {const bos=S.houses.filter(x=>x.mode==='bos').length,kir=S.houses.filter(x=>x.mode==='kirada').length,sor=S.houses.filter(x=>x.mode==='kirada'&&(x.tstat==='odemiyor'||x.wontLeave||x.dava)).length;
       const rent=S.houses.reduce((a,x)=>a+(x.mode==='kirada'&&x.tstat==='iyi'?x.rent:0),0), tot=S.houses.reduce((a,x)=>a+houseValue(S,x),0);
       h+=`<button class="acc ${housesOpen?'open':''}" data-act="togglehouses" aria-expanded="${housesOpen}">
         <span class="acc-main"><b>${housesOpen?'Evleri gizle':'Evlerini gör'}</b><small>Toplam değer <span class="num">${fmt(tot)}</span>, ${kir} kirada${bos?`, ${bos} boş`:''}${sor?`, <span class="down">${sor} sorunlu</span>`:''}${rent?`, aylık kira <span class="num">${fmt(rent)}</span>`:''}</small></span>${ic('chevron-right')}</button>`;}
      if(housesOpen){
      h+=`<div class="panel" style="margin-top:10px">`;
      for(const x of S.houses){
        const val=houseValue(S,x);
        const st={bos:'<span class="pill gry">Boş</span>',oturuyor:'<span class="pill grn">Burada oturuyorsun</span>',kirada:'<span class="pill org">Kirada</span>'}[x.mode];
        let det='';
        if(x.mode==='kirada'){
          det+=`<div class="kv"><span>Kiracı</span><span>${x.tenant}</span></div><div class="kv"><span>Kira</span><span class="num">${fmt(x.rent)} / ay</span></div>`;
          if(x.tstat==='odemiyor') det+=`<div class="kv"><span>Ödeme</span><span class="down">Ödemiyor, birikmiş ${fmt(x.unpaid)}</span></div>`;
          if(x.wontLeave) det+=`<div class="kv"><span>Tahliye</span><span class="down">Çıkmayı reddediyor</span></div>`;
          if(x.dava) det+=`<div class="kv"><span>${x.davaType==='icra'?'İcra takibi':'Dava'}</span><span>${x.dava} ay kaldı</span></div><div class="mut" style="font-size:13px">Süreç bitene kadar kiracı evde kalır. Beklemek istemezsen para verip çıkmasını sağlayabilirsin.</div>`;
        }
        const btn=(act,t,cls='')=>`<button class="btn ${cls}" data-act="house" data-id="${x.id}" data-a="${act}">${t}</button>`;
        let bs='';
        if(x.mode==='bos') bs+=btn('rent','Kiraya ver','pri')+btn('movein','Taşın');
        if(x.mode==='kirada'&&!x.dava){ if(!x.wontLeave) bs+=btn('evict','Çıkmasını iste'); if(x.wontLeave||x.tstat==='odemiyor') bs+=btn('sue',x.tstat==='odemiyor'?`İcra takibi başlat, ${fmt(15000*S.pi)}`:`Tahliye davası aç, ${fmt(15000*S.pi)}`,'pri'); }
        if(x.mode==='kirada'&&(x.dava||x.wontLeave||x.tstat==='odemiyor')&&x.buyoutTried!==S.month) bs+=btn('buyout',`Para verip çıkar, ~${fmt(x.rent*4)}`);
        bs+=`<button class="btn" data-act="dask" data-id="${x.id}">${x.dask?'DASK yenilemeyi kapat':daskActive(S,x)?'DASK\'ı yenile':'DASK yaptır, '+fmt(daskPremium(S,x))+'/yıl'}</button>`;
        bs+=btn('sell',`Sat, ${fmt(val*(x.mode==='kirada'?0.85:0.97))}`,'red');
        h+=`<div class="deed"><h4>${DISTRICTS[x.d][1]}, ${DISTRICTS[x.d][0]}</h4><div class="meta">${x.rooms}, ${x.m2} m² ${st}${x.dmg?'<span class="pill red">Hasarlı</span>':''}${daskActive(S,x)?'<span class="pill grn">DASK var</span>':qRisk(DISTRICTS[x.d][0])>=3?'<span class="pill org">Deprem riski yüksek, DASK yok</span>':''}</div>
          <div class="kv"><span>Değeri</span><b class="num">${fmt(val)}</b></div>${x.buyPrice?`<div class="kv"><span>Alış fiyatı</span><span class="num">${fmt(x.buyPrice)} ${chg(val/x.buyPrice-1)}</span></div>`:''}${det}
          <div class="btns">${bs}</div></div>`;
      }
      h+=`</div>`;
      }
    }
    h+=mapSection();
  } else {
    if(S.cars.length){
      h+=`<h2 class="sec">Garajın</h2><div class="panel">`;
      for(const c of S.cars){const m=CARS[c.mid],v=carValue(S,c);
        h+=`<div class="row"><span class="badge sq" style="background:${hashColor(m.brand)}">${ic('car-front')}</span><div class="main"><b>${m.brand} ${m.model}</b><small>${m.body}, ${c.km.toLocaleString('tr-TR')} km${c.dmg?', <span class="down">hasar kayıtlı</span>':''}</small></div>
          <button class="btn red num" data-act="csell" data-id="${c.id}">Sat, ${fmt(v*0.97)}</button></div>`;}
      h+=`</div>`;
    }
    const brands=[...new Set(CARS.map(c=>c.brand))];
    h+=`<h2 class="sec">Galeri <small>${CARS.length} model</small></h2>
      <div class="filters"><select data-chg="brand" aria-label="Marka"><option value="all">Tüm markalar</option>${brands.map(b=>`<option ${galeri.brand===b?'selected':''}>${b}</option>`).join('')}</select>
      <select data-chg="tier" aria-label="Sınıf"><option value="all">Tüm sınıflar</option>${Object.entries(CAR_TIERS).map(([k,t])=>`<option value="${k}" ${galeri.tier===k?'selected':''}>${t.label}</option>`).join('')}</select></div><div class="panel">`;
    const cars=CARS.filter(c=>(galeri.brand==='all'||c.brand===galeri.brand)&&(galeri.tier==='all'||c.tier===galeri.tier)).sort((a,b)=>a.price-b.price);
    for(const m of cars){const p=carNewPrice(S,m.id);
      h+=`<div class="row"><span class="badge sq" style="background:${hashColor(m.brand)}">${m.brand.slice(0,2)}</span><div class="main"><b>${m.brand} ${m.model}${m.electric?' <span class="pill grn">Elektrikli</span>':''}</b><small>${m.body}, ${m.hp} beygir, ${CAR_TIERS[m.tier].label.toLowerCase()} sınıf</small></div>
        <button class="btn ${p<=S.money?'grn':''} num" data-act="buyopen" data-k="tasit" data-id="${m.id}">${fmt(p)}</button></div>`;}
    h+=`</div>`;
  }
  return h;
}

function uniSection(){
  eduInit(S);
  let h=`<h2 class="sec">Üniversite</h2><div class="panel">`;
  const degs=Object.keys(S.degrees);
  if(degs.length) h+=`<div class="row"><span class="badge soft sq">${ic('award')}</span><div class="main"><b>Diplomaların</b><small>${degs.map(d=>deptById(d).name).join(', ')}</small></div></div>`;
  if(S.edu){const d=deptById(S.edu.dept);
    h+=`<div class="row"><span class="badge sq" style="background:var(--ink)">${ic('graduation-cap')}</span><div class="main"><b>${d.name}, ${S.edu.year}. sınıf</b>
      <small>${d.years} yıllık. ${S.edu.kyk==='kredi'?`KYK kredisi alıyorsun (şu ana kadar ${fmt(S.edu.kykGot)}).`:S.edu.kyk==='burs'?'KYK bursu alıyorsun.':'KYK desteği yok.'}${S.job&&!d.open?'<br><span class="down">Hem çalışıp hem okumak dersleri zorlaştırıyor.</span>':''}</small></div>
      <button class="btn red" data-act="dropout">Bırak</button></div>`;}
  else{
    const Y=S.yks, est=Y.applied?yksProjected(S):yksEstimate(S), P=Y.applied?YKS_PLANS[Y.plan]:null;
    const reach=DEPTS.filter(d=>!d.open&&d.min<=est).map(d=>d.name);
    h+=`<div class="crew"><div class="row"><span class="badge soft sq">${ic('book-open')}</span><div class="main"><b>YKS${Y.applied?` <span class="pill org">${Y.examAt-S.month} ay kaldı</span>`:''}</b>
      <small>${Y.applied?`Çalışma düzenin: <span style="font-weight:600;color:var(--ink)">${P.name}</span>. Her ay +${P.gain} puan.<br>Bu tempoyla sınavda tahminen <span class="num" style="font-weight:600;color:var(--ink)">${est}</span> puan.`:`Başvurudan 12 ay sonra sınava girersin. Başvuru ${fmt(YKS_FEE*S.pi)}.<br>Şu anki tahmini puanın <span class="num" style="font-weight:600;color:var(--ink)">${est}</span>.`}${Y.last?` Son sınavda ${Y.last} aldın.`:''}<br>${reach.length?(Y.applied?'Bu puanla: ':'Şimdi girsen: ')+reach.slice(-3).join(', '):'Bu puan henüz bir bölüme yetmiyor.'}</small></div></div>
      <div class="crew-ft" style="padding-left:66px"><span style="flex:1"></span>${Y.applied?`<button class="btn" data-act="yksplan" ${busy(S)?'disabled':''}>Çalışma düzenini değiştir</button>`:`<button class="btn pri" data-act="yksapply" ${busy(S)?'disabled':''}>YKS'ye başvur</button>`}</div></div>`;
    if(!S.degrees.aof) h+=`<div class="row"><span class="badge soft sq">${ic('monitor')}</span><div class="main"><b>Açıköğretim</b><small>Sınavsız kayıt, çalışırken okunur. Mezun olunca banka uzmanı olabilirsin.</small></div><button class="btn" data-act="aof" ${busy(S)||!S.actionsLeft?'disabled':''}>Kaydol</button></div>`;
  }
  if(S.kyk) h+=`<div class="row"><span class="badge soft sq">${ic('landmark')}</span><div class="main"><b>KYK borcun</b><small><span class="num">${fmt(S.kyk.debt)}</span> kaldı. ${S.month<S.kyk.start?`Ödeme ${S.kyk.start-S.month} ay sonra başlıyor`:`Aylık ${fmt(S.kyk.monthly)} ödüyorsun`}. Faizsiz.</small></div></div>`;
  return h+`</div>`;
}
function openMgr(){
  const M=S.mgr; if(!M) return;
  const L=mgrHouses(S), bos=L.filter(h=>h.mode==='bos').length, kir=L.filter(h=>h.mode==='kirada').length, sor=L.filter(h=>h.mode==='kirada'&&(h.tstat==='odemiyor'||h.wontLeave||h.dava)).length;
  const rent=L.reduce((a,h)=>a+(h.mode==='kirada'&&h.tstat==='iyi'?h.rent:0),0), sat=L.length;
  const sel=(id,max)=>`<select id="${id}" aria-label="Kaç ev">${Array.from({length:max},(_,i)=>`<option value="${i+1}" ${i+1===max?'selected':''}>${i+1}${i+1===max?' (hepsi)':''}</option>`).join('')}</select>`;
  const tg=(k,t,sub)=>`<button class="toggle ${M.auto[k]?'on':''}" data-act="mgrtog" data-k="${k}" role="switch" aria-checked="${M.auto[k]}"><span><b>${t}</b><small>${sub}</small></span><i></i></button>`;
  openModal(`<h3>Muhasebecin: ${M.name}</h3>
    <p class="mut" style="font-size:13.5px;margin:4px 0 10px">Aylık maaşı ${fmt(mgrSalary(S))}. Cezaevindeyken bile evlerini takip eder. Oturduğun eve dokunmaz.</p>
    <div class="panel pad">
      <div class="kv"><span>Yönettiği ev</span><b>${L.length}</b></div>
      <div class="kv"><span>Boş</span><span>${bos}</span></div>
      <div class="kv"><span>Kirada</span><span>${kir}${sor?` <span class="down">(${sor} sorunlu)</span>`:''}</span></div>
      <div class="kv"><span>Aylık kira geliri</span><b class="num up">${fmt(rent)}</b></div></div>
    <h3 class="sub">Toplu işlemler</h3><div class="panel">
      ${bos?`<div class="mrow"><div class="mtxt"><b>Boş evleri kiraya ver</b><small>Kiracıları o seçer, ödemeyen kiracı çıkma ihtimali yarıya iner.</small></div><div class="mctl">${sel('mk',bos)}<button class="btn pri" data-act="mgrdo" data-a="kirala" data-s="mk">Kiraya ver</button></div></div>`:''}
      ${kir?`<div class="mrow"><div class="mtxt"><b>Kiracıları çıkar</b><small>Çıkmayanlara tahliye davası açar (dava başı ${fmt(12000*S.pi)}).</small></div><div class="mctl">${sel('mb',kir)}<button class="btn" data-act="mgrdo" data-a="bosalt" data-s="mb">Çıkar</button></div></div>`:''}
      ${sat?`<div class="mrow"><div class="mtxt"><b>Ev sat</b><small>Önce boş evleri satar. Kiracılı ev %15 ucuza gider, %1 komisyon alır.</small></div><div class="mctl">${sel('ms',sat)}<button class="btn red" data-act="mgrdo" data-a="sat" data-s="ms">Sat</button></div></div>`:''}
      <div class="mrow"><div class="mtxt"><b>DASK'sız evlere DASK yaptır</b><small>Bütün evleri sigortalar.</small></div><div class="mctl"><button class="btn" data-act="mgrdo" data-a="dask">Yaptır</button></div></div></div>
    <h3 class="sub">Her ay kendisi yapsın</h3><div class="panel">
      ${tg('kirala','Boşalan evi hemen kiraya ver','Ev boş kalmaz')}
      ${tg('icra','Ödemeyen kiracıya icra başlat','Çıkmayan ya da ödemeyene dava açar')}
      ${tg('dask','DASK\'ları takip et','Sigortasız ev bırakmaz')}</div>
    <div class="choices" style="margin-top:12px"><button class="btn" data-act="close">Kapat</button><button class="btn red" data-act="mgrfire">İşten çıkar</button></div>`);
}
function viewIs(){
  let h='';
  if(S.job){const j=jobById(S.job);
    h+=`<h2 class="sec">İşin</h2><div class="panel pad"><div class="kv"><span>Pozisyon</span><b>${j.name}</b></div><div class="kv"><span>Maaş</span><b class="num up">${fmt(salary(S))}</b></div>
      <div class="kv"><span>Bu işte</span><span>${S.jobMonths} ay</span></div><div class="kv"><span>Toplam deneyim</span><span>${S.exp} ay</span></div>
      <div class="btns"><button class="btn red" data-act="quit">İstifa et</button></div></div>`;}
  else if(S.gang) h+=gangSection();
  else h+=`<div class="alert blue">${ic('briefcase-business')}<div><b>İşsizsin</b>Aşağıdan bir ilana başvur. Her başvuru bir hakkını kullanır.</div></div>`;
  h+=`<h2 class="sec">İş ilanları <small>${S.actionsLeft} hakkın kaldı</small></h2><div class="panel">`;
  for(const j of JOBS){ if(j.id===S.job) continue; const miss=jobReqMissing(S,j);
    h+=`<div class="row"><div class="main"><b>${j.name}</b><small><span class="num">${fmt(j.base*S.salaryIdx)} / ay</span>${miss.length?'<br><span class="down">Gerekli: '+miss.join(', ')+'</span>':''}</small></div>
      <button class="btn ${miss.length?'':'pri'}" data-act="job" data-id="${j.id}" ${busy(S)?'disabled':''}>Başvur</button></div>`;}
  h+=`</div>`+uniSection()+`<h2 class="sec">Kurslar ve sınavlar</h2><div class="panel">`;
  for(const c of COURSES){ const done=S.skills[c.id], w=examWait(S,c.id), st=(S.study&&S.study[c.id])||0;
    h+=`<div class="crew"><div class="row"><span class="badge soft sq">${ic('graduation-cap')}</span><div class="main"><b>${c.name}${done?' <span class="pill grn">Tamamlandı</span>':''}</b>
      <small>${done?'':`Ücret <span class="num">${fmt(c.cost*S.pi)}</span>, başarı şansın %${Math.round(examChance(S,c)*100)}<br>${st?`${st} ay çalıştın. `:''}${w?`Sonraki deneme ${w} ay sonra.`:c.id==='kpss'?'Sınav 2 yılda bir yapılır.':''}`}</small></div></div>
      ${done?'':`<div class="crew-ft" style="padding-left:66px"><span style="flex:1"></span><button class="btn" data-act="study" data-id="${c.id}" ${busy(S)||st>=9||!S.actionsLeft?'disabled':''}>Çalış (1 hak)</button><button class="btn pri" data-act="course" data-id="${c.id}" ${busy(S)||w>0||!S.actionsLeft?'disabled':''}>${c.verb}</button></div>`}</div>`;}
  h+=`<div class="row mut" style="font-size:12.5px">Başarı şansı ne kadar çalıştığına, mutluluğuna ve sağlığına bağlı. Her "Çalış" şansı yaklaşık 5 puan artırır.</div>`;
  h+=`</div>`+(S.gang?'':gangSection());
  h+=`<h2 class="sec">Polis takibi</h2><div class="panel pad"><div class="kv"><span>${heatLabel(S.heat)}</span><span class="num">%${Math.round(S.heat)}</span></div><div class="heatbar"><i style="width:${S.heat}%"></i></div>
    <div class="mut" style="font-size:13px;margin-top:6px">Her suç polisin dikkatini çeker ve yakalanma riskini katlar. Bir süre sessiz kalırsan takip azalır.</div>
    ${S.trial?`<div class="kv" style="margin-top:6px"><span>Açık davan</span><span class="down">${LAW[S.trial.law].k}, duruşmaya ${S.trial.months} ay</span></div>`:''}</div>`;
  h+=`<h2 class="sec">Karanlık işler <small>aylık gelir</small></h2><div class="panel">`;
  for(const j of ILLEGAL_JOBS){ const risk=crimeRisk(S,j.risk), on=S.ijob===j.id;
    h+=`<div class="row"><span class="badge sq" style="background:var(--ink)">${ic(j.capital?'hand-coins':'siren')}</span><div class="main"><b>${j.name}${on?' <span class="pill org">Çalışıyorsun</span>':''}</b><small><span class="num">${j.capital?fmt(j.capital*S.pi)+' sermaye, ayda %'+Math.round(j.ret*100)+' getiri':'Ayda yaklaşık '+fmt(j.inc*S.pi)}</span><br>Her ay yakalanma riski %${(risk*100).toLocaleString('tr-TR',{maximumFractionDigits:1})}, ${lawRange(j.id)}</small></div>
      ${on?`<button class="btn" data-act="istop">Bırak</button>`:`<button class="btn red" data-act="istart" data-id="${j.id}" ${busy(S)||S.ijob?'disabled':''}>Başla</button>`}</div>`;}
  h+=`</div><h2 class="sec">Karanlık işler <small>tek seferlik</small></h2><div class="panel">`;
  for(const c of CRIMES){ const risk=crimeRisk(S,c.risk);
    h+=`<div class="row"><span class="badge sq" style="background:var(--ink)">${ic(c.icon)}</span><div class="main"><b>${c.name}</b><small><span class="num">${c.define?'Masraf '+fmt(c.cost*S.pi)+', bulursan '+fmt(500000*S.pi)+' üstü':c.capital?fmt(c.capital*S.pi)+' sermayeyi '+c.mult[0]+'–'+c.mult[1]+' katına çıkar':fmt(c.min*S.pi)+'–'+fmt(c.max*S.pi)}</span><br>Yakalanma riski %${Math.round(risk*100)}, ${lawRange(c.id)}</small></div>
      <button class="btn red" data-act="crime" data-id="${c.id}" ${busy(S)?'disabled':''}>Dene</button></div>`;}
  h+=`</div>`;
  return h;
}


// ---------- özel hayat ----------
function relBar(r){const c=r>=60?'var(--yesil)':r>=35?'var(--turuncu)':'var(--kirmizi)';return `<span class="rel"><span class="track"><i style="width:${r}%;background:${c}"></i></span>${relLabel(r)}</span>`;}
const avatar=p=>{const g=p.g||({anne:'k',baba:'e'})[p.role]||(FEMALE_NAMES.includes(p.name)?'k':'e');return `<span class="facewrap">${faceSVG(p.name+(p.id||p.cid||''),{g,age:p.ageM!=null?pAge(p):p.age,mood:p.rel,dead:p.alive===false})}</span>`;};
function personSub(p){
  if(p.alive===false) return 'Vefat etti';
  let t=`${pAge(p)} yaşında`;
  if(p.job&&p.role!=='cocuk') t+=`, ${p.job.toLowerCase()}`;
  if(p.role==='cocuk'&&pAge(p)<1) t=`${p.ageM} aylık`;
  if(p.privateSchool) t+=', özel okulda';
  return t;
}
function actButtons(p){
  return personActs(S,p).map(([a,t,c,icn])=>`<button class="btn act" data-act="pact" data-id="${p.id}" data-a="${a}">${ic(icn)}<span>${t}</span><small class="num">${c?fmt(c*S.pi):''}</small></button>`).join('');
}
function viewOzel(){
  let h='';
  if(S.pregnancy>0) h+=`<div class="alert blue">${ic('baby')}<div><b>Bebek yolda</b>Doğuma ${10-S.pregnancy} ay kaldı.</div></div>`;
  const lv=lover(S);
  h+=`<h2 class="sec">Aşk hayatın</h2>`;
  if(lv){
    const months=S.month-(lv.since||0), tr=TRAITS[lv.trait]||{};
    h+=`<div class="panel pad"><div class="evhead">${avatar(lv)}<div><b style="font-size:17px">${lv.name}</b><div class="mut" style="font-size:13px">${roleLabel(S,lv)}, ${personSub(lv)}</div></div></div>
      <div class="kv"><span>Karakteri</span><span>${lv.trait||'-'}${tr.desc?`, <span class="mut">${tr.desc.toLowerCase()}</span>`:''}</span></div>
      <div class="kv"><span>${lv.role==='es'?'Evliliğiniz':'Birlikteliğiniz'}</span><span>${months<12?months+' ay':Math.floor(months/12)+' yıl '+(months%12?months%12+' ay':'')}</span></div>
      <div class="kv"><span>İlişkiniz</span>${relBar(lv.rel)}</div>
      ${lv.role==='sevgili'?'<div class="mut" style="font-size:13px;margin:4px 0">Evlenme teklifi için en az 6 ay birlikte olmalı ve ilişkiniz iyi olmalı.</div>':''}
      <div class="acts">${actButtons(lv)}</div></div>`;
  } else {
    h+=`<div class="panel">${S.candidates.map(c=>`<div class="row">${avatar({name:c.name,g:c.g,age:c.age,cid:c.cid})}<div class="main"><b>${c.name}, ${c.age}</b><small>${c.job}, ${c.trait.toLowerCase()}</small></div>
      <button class="btn pri" data-act="askout" data-id="${c.cid}" ${busy(S)||!S.actionsLeft?'disabled':''}>Çıkma teklif et</button></div>`).join('')}
      <div class="row mut" style="font-size:13px">Her buluşma 1 hak ve ${fmt(2500*S.pi)}. Araban, evin, itibarın ve mutluluğun şansını artırır. Liste her ay yenilenir.</div></div>`;
  }
  const fam=S.people.filter(p=>['anne','baba','kardes'].includes(p.role));
  h+=`<h2 class="sec">Ailen</h2><div class="panel">${fam.map(p=>`<div class="row" data-act="person" data-id="${p.id}" tabindex="0">${avatar(p)}<div class="main"><b>${roleLabel(S,p)} ${p.name}</b><small>${personSub(p)}</small></div>${p.alive!==false?relBar(p.rel):''}${ic('chevron-right','mut')}</div>`).join('')}</div>`;
  const ks=kids(S);
  if(ks.length) h+=`<h2 class="sec">Çocukların <small>${ks.length}</small></h2><div class="panel">${ks.map(p=>`<div class="row" data-act="person" data-id="${p.id}" tabindex="0">${avatar(p)}<div class="main"><b>${p.name}</b><small>${roleLabel(S,p)}, ${personSub(p)}</small></div>${relBar(p.rel)}${ic('chevron-right','mut')}</div>`).join('')}</div>`;
  else if(spouse(S)) h+=`<h2 class="sec">Çocukların</h2><div class="panel pad mut">Henüz çocuğunuz yok. Eşinin kartından "Çocuk sahibi olmaya çalış" seçeneğini kullanabilirsin.</div>`;
  return h;
}
function openPerson(id){
  const p=S.people.find(x=>x.id===id); if(!p) return;
  const acts=actButtons(p);
  openModal(`<div class="evhead">${avatar(p)}<div><h3>${p.name}</h3><time>${roleLabel(S,p)}, ${personSub(p)}</time></div></div>
    ${p.alive!==false?`<div class="kv"><span>İlişkiniz</span>${relBar(p.rel)}</div>`:''}
    ${p.health!=null&&p.alive!==false?`<div class="kv"><span>Sağlığı</span><span>${p.health>=70?'İyi':p.health>=40?'İdare eder':'Kötü'}</span></div>`:''}
    ${p.trait?`<div class="kv"><span>Karakteri</span><span>${p.trait}</span></div>`:''}
    ${acts?`<div class="acts">${acts}</div>`:''}
    <div class="choices" style="margin-top:10px"><button class="btn" data-act="close">Kapat</button></div>`);
}


// ---------- oda ----------
function roomPanel(){
  if(S.jail>0){const P=S.prison||{respect:30,debt:0};
    return `<div class="roomwrap">${cellSVG(S)}</div>
    <div class="panel pad" style="margin-top:10px">${S.trial&&S.trial.tutuklu?`<div class="kv"><span>Durum</span><b>Tutuklu, duruşmaya ${S.trial.months} ay</b></div><div class="kv"><span>Suçlama</span><span>${LAW[S.trial.law].k}</span></div>`:`<div class="kv"><span>Kalan ceza</span><b>${S.jail} ay</b></div>`}
      <div class="kv"><span>Koğuştaki saygın</span>${relBar(P.respect)}</div>
      <div class="kv"><span>Biriken yemek ve barınma masrafı</span><b class="num down">${fmt(P.debt)}</b></div>
      <div class="mut" style="font-size:13px;margin-top:4px">Çıkınca bu masraf borcuna eklenir ve 12 taksitle ödenir. Saygın düştükçe saldırıya uğrama ihtimalin artar.</div></div>
    <h2 class="sec">İçeride bu ay <small>${S.actionsLeft} hakkın kaldı</small></h2><div class="tiles">${prisonActs(S).map(a=>`<button class="tile" data-act="pact2" data-id="${a.id}" ${!S.actionsLeft?'disabled':''}><span class="ib">${ic(a.icon)}</span><span><b>${a.name}</b><small class="num">${a.cost?fmt(a.cost*S.pi):'Ücretsiz'}</small></span></button>`).join('')}</div>`;}
  return `<div class="roomwrap">${roomSVG(S,{sit:pcOpen})}${pcOpen?'':`<div class="roombtns"><button class="btn roombtn" data-act="life" ${busy(S)?'disabled':''}>${ic('heart-pulse')}Yaşam tarzı</button><button class="btn roombtn" data-act="wardrobe" ${busy(S)?'disabled':''}>${ic('shirt')}Gardırop</button></div>`}</div>`;
}
function fxText(it){
  const f=it.fx,t=[];
  if(f.happy) t.push('mutluluk verir'); if(f.health) t.push('sağlığa iyi gelir'); if(f.rep) t.push('itibar katar');
  if(f.kilo>0) t.push('kilo aldırır'); if(f.kilo<0) t.push('kilo verdirir'); if(it.bill) t.push('elektrik faturası getirir');
  const s=t.join(', '); return s.charAt(0).toUpperCase()+s.slice(1);
}
function openShop(){
  const rows=ROOM_ITEMS.map(it=>{const own=hasItem(S,it.id),p=it.price*S.pi,lock=it.need&&!hasItem(S,it.need);
    return `<div class="row"><div class="main"><b>${it.name}${own?' <span class="pill grn">Odanda</span>':''}</b><small>${fxText(it)}${lock?`<br><span class="down">Önce ${itemById(it.need).name.toLowerCase()} lazım</span>`:''}</small></div>
      ${own?`<button class="btn red" data-act="isell" data-id="${it.id}">Sat</button>`:`<button class="btn ${lock?'':'grn'} num" data-act="ibuy" data-id="${it.id}" ${lock?'disabled':''}>${fmt(p)}</button>`}</div>`;}).join('');
  openModal(`<h3>Odana eşya al</h3><p class="mut" style="font-size:14px;margin:4px 0 12px">Aldığın eşya odana yerleşir. Kredi kartıyla taksitle de alabilirsin.</p><div class="panel">${rows}</div>
    <div class="choices" style="margin-top:12px"><button class="btn" data-act="close">Kapat</button></div>`);
}
function openPay(id,siteId){
  const st=siteById(siteId||'ormanzon'), it=anyById(id), price=it.price*S.pi*st.f;
  let h=`<h3>${it.name}</h3><div class="kv"><span>Fiyat</span><b class="num">${fmt(price)}</b></div>
    <button class="btn wide ${S.money>=price?'grn':''}" data-act="payitem" data-id="${id}" data-site="${st.id}" data-pay="nakit" ${S.money>=price?'':'disabled'}>Nakit öde</button>`;
  for(const c of S.cards){const b=bankById(c.bank);
    h+=`<div class="cardpay"><div class="kv"><span><span class="dot" style="background:${b.color}"></span>${b.name} kartı</span><span class="num">Kullanılabilir ${fmt(cardAvail(c))}</span></div>
      <div class="taksit">${TAKSIT.map(([n,v0])=>{const v=st.noVade?0:v0;return `<button class="btn" data-act="payitem" data-id="${id}" data-site="${st.id}" data-pay="kart:${c.id}:${n}" ${price*(1+v)>cardAvail(c)||c.blocked?'disabled':''}>${n===1?'Tek çekim':n+' taksit'}<small class="num">${n===1?fmt(price):fmt(price*(1+v)/n)+' / ay'}</small></button>`;}).join('')}</div></div>`;}
  if(!S.cards.length) h+=`<p class="mut" style="font-size:14px">Kredi kartın yok. Banka sekmesinden başvurabilirsin.</p>`;
  h+=`<div class="choices" style="margin-top:12px"><button class="btn" data-act="pcback">Geri</button></div>`;
  openModal(h);
}

// ---------- banka ----------
let housesOpen=false;
let loanSel={bank:'yildiz',amt:'',term:12};
function cardHTML(c){const b=bankById(c.bank),used=cardUsed(c),due=cardDue(c);
  return `<div class="ccard" style="background:${b.color}"><div class="ccard-top"><b>${b.name}</b>${c.blocked?'<span class="pill red">Bloke</span>':''}${ic('credit-card')}</div>
    <div class="ccard-amt num">${fmt(used)}<small> / ${fmt(c.limit)} limit</small></div>
    <div class="ccard-bar"><i style="width:${Math.min(100,used/c.limit*100)}%"></i></div>
    <div class="ccard-foot"><span>Bu ay ödenecek<b class="num">${fmt(due)}</b></span><span>Asgari<b class="num">${fmt(due*0.25)}</b></span></div></div>
  <div class="panel pad ccard-ctl">
    <div class="seg sm"><button class="${c.mode==='tam'?'on':''}" data-act="cardmode" data-id="${c.id}" data-m="tam">Her ay tamamını öde</button><button class="${c.mode==='asgari'?'on':''}" data-act="cardmode" data-id="${c.id}" data-m="asgari">Asgariyi öde</button></div>
    ${c.mode==='asgari'?`<div class="mut" style="font-size:13px;margin-top:6px">Kalan borca aylık ${fmtRate(rate(S,'kart',c.bank))} faiz işler.</div>`:''}
    ${c.inst.length?`<div style="margin-top:8px">${c.inst.map(i=>`<div class="kv"><span>${i.name}</span><span class="num">${fmt(i.per)} × ${i.left} ay</span></div>`).join('')}</div>`:''}
    <div class="btns">${c.bal>0?`<button class="btn" data-act="cardpay" data-id="${c.id}">Dönem borcunu şimdi öde</button>`:''}<button class="btn red" data-act="cardclose" data-id="${c.id}">Kartı kapat</button></div></div>`;}
function viewMoney(){
  const t=[['banka','credit-card','Banka'],['kripto','coins','Kripto'],['borsa','landmark','Borsa'],['maden','gem','Altın']];
  let h=`<div class="seg seg4">${t.map(([v,i,n])=>`<button class="${sub.banka===v?'on':''}" data-act="sub" data-k="banka" data-v="${v}">${ic(i)}${n}</button>`).join('')}</div>`;
  if(sub.banka==='banka') return h+viewBanka();
  sub.piyasa=sub.banka; return h+viewPiyasa();
}
function viewBanka(){
  let h=''; const sc=S.score;
  h+=`<h2 class="sec">Kredi notun</h2><div class="panel pad"><div class="score"><b class="num">${sc}</b><span>${scoreLabel(sc)}</span></div>
    <div class="scorebar"><i style="left:${sc/19}%"></i></div>
    <div class="mut" style="font-size:13px;margin-top:8px">Taksitleri zamanında ödemek notunu yükseltir. Gecikme, eksi bakiye ve icra düşürür. Her başvuru notunu biraz düşürür.</div></div>`;
  {const bi=bankIncome(S), lp=loanPayments(S), room=Math.max(0,bi.total*DTI-lp);
  h+=`<h2 class="sec">Tahmini gelirin <small>bankaların gözünden</small></h2><div class="panel pad">
    <div class="kv"><span>Tahmini aylık gelir</span><b class="num up">${fmt(bi.total)}</b></div>
    <div class="kv"><span>Maaş, kira ve eş geliri</span><span class="num">${fmt(bi.official)}</span></div>
    <div class="kv"><span>Hesap hareketleri (son ${(S.incHist||[]).length} ay)</span><span class="num">${fmt(bi.flow)}</span></div>
    <div class="kv"><span>Birikim ve varlık getirisi</span><span class="num">${fmt(bi.asset)}</span></div>
    <div class="kv"><span>Ödediğin kredi taksitleri</span><span class="num">${fmt(lp)}</span></div>
    <div class="kv"><span>Yeni krediye ayırabileceğin</span><b class="num">${fmt(room)} / ay</b></div>
    <div class="mut" style="font-size:13px;margin-top:6px">Banka maaşın ile hesabına giren paradan büyük olanı alır, üstüne birikimlerini ekler. Toplam kredi taksitlerin bu gelirin yarısını geçemez.</div></div>`;}
  h+=`<h2 class="sec">Faiz oranları <small>aylık</small></h2><div class="panel pad">
    <div class="kv"><span>Politika faizi (yıllık)</span><b class="num">%${Math.round(S.policy*100)}</b></div>
    <div class="kv"><span>İhtiyaç kredisi</span><span class="num">${fmtRate(rate(S,'ihtiyac'))}</span></div>
    <div class="kv"><span>Taşıt kredisi</span><span class="num">${fmtRate(rate(S,'tasit'))}</span></div>
    <div class="kv"><span>Konut kredisi</span><span class="num">${fmtRate(rate(S,'konut'))}</span></div>
    <div class="kv"><span>Kart borcu</span><span class="num">${fmtRate(rate(S,'kart'))}</span></div>
    <div class="kv"><span>Eksi bakiye (KMH)</span><span class="num">${fmtRate(rate(S,'kmh'))}</span></div>
    <div class="mut" style="font-size:13px;margin-top:4px">Oranlar bankaya göre biraz değişir. Taksitlerin sabittir; enflasyon yükseldikçe gerçek yükü azalır.</div></div>`;
  h+=`<h2 class="sec">Kartların</h2>`+(S.cards.length?S.cards.map(cardHTML).join(''):`<div class="panel pad mut">Henüz kredi kartın yok. Aşağıdan başvurabilirsin.</div>`);
  h+=`<h2 class="sec">Kredilerin</h2>`+(S.loans.length?`<div class="panel">${S.loans.map(L=>`<div class="row"><span class="badge sq" style="background:${bankById(L.bank).color}">${ic(L.type==='konut'?'house':L.type==='tasit'?'car-front':L.type==='cezaevi'?'lock':'banknote')}</span><div class="main"><b>${L.name}</b><small><span class="num">${fmt(L.monthly)}</span> / ay, ${L.left} taksit kaldı<br>Kalan borç <span class="num">${fmt(L.bal)}</span>${L.late?', <span class="down">gecikmede</span>':''}</small></div><button class="btn" data-act="payoff" data-id="${L.id}">Kapat</button></div>`).join('')}</div>`:`<div class="panel pad mut">Kredi borcun yok.</div>`);
  h+=`<h2 class="sec">Kredi kartı başvurusu</h2><div class="panel">${BANKS.map(b=>{const has=S.cards.some(c=>c.bank===b.id);return `<div class="row"><span class="badge sq" style="background:${b.color}">${ic('credit-card')}</span><div class="main"><b>${b.name}</b><small>${b.note}</small></div>${has?'<span class="pill grn">Kartın var</span>':`<button class="btn pri" data-act="cardapply" data-id="${b.id}" ${S.jail>0?'disabled':''}>Başvur</button>`}</div>`;}).join('')}</div>`;
  h+=`<h2 class="sec">İhtiyaç kredisi</h2><div class="panel pad">
    <label class="fl">Banka<select data-loan="bank">${BANKS.map(b=>`<option value="${b.id}" ${loanSel.bank===b.id?'selected':''}>${b.name}, aylık ${fmtRate(rate(S,'ihtiyac',b.id))}</option>`).join('')}</select></label>
    <label class="fl">Tutar (₺)<input data-loan="amt" type="number" inputmode="numeric" value="${loanSel.amt}" placeholder="Örneğin ${(Math.round(30000*S.pi/1000)*1000).toLocaleString('tr-TR')}"></label>
    <label class="fl">Vade<select data-loan="term">${LOAN_TYPES.ihtiyac.terms.map(t=>`<option value="${t}" ${+loanSel.term===t?'selected':''}>${t} ay</option>`).join('')}</select></label>
    <div id="loanq">${loanQuoteHTML()}</div>
    <button class="btn pri wide" id="loanbtn" style="margin-top:8px" data-act="loanapply" ${Number(loanSel.amt)>0&&!(S.jail>0)?'':'disabled'}>Krediye başvur</button></div>
    <div class="mut" style="font-size:13px;margin:10px 2px 0">Banka yukarıdaki tahmini gelirine bakar; toplam taksitlerin bunun yarısını geçemez. Hesabında nakit ya da yatırım varsa, bunların %70'ine kadar krediyi gelire bakmadan verir. Kart limiti şansına ve kredi notuna bağlı. Ödemelerini aksatmazsan limitin düşmez, zamanla artabilir. Gecikme yaparsan banka limitini indirir.</div>`;
  return h;
}
function loanQuoteHTML(){
  const amt=Number(loanSel.amt)||0, q=amt>0?quoteLoan(S,'ihtiyac',loanSel.bank,amt,+loanSel.term):null;
  return `<div class="kv"><span>Aylık taksit</span><b class="num">${q?fmt(q.monthly):'-'}</b></div><div class="kv"><span>Toplam geri ödeme</span><span class="num">${q?fmt(q.total):'-'}</span></div>`;
}
// Buton yeniden çizilmez; yoksa yazarken odak kaybında ilk tıklama boşa gidiyordu
function updateLoanQuote(){const el=$('loanq');if(el)el.innerHTML=loanQuoteHTML();const b=$('loanbtn');if(b)b.disabled=!(Number(loanSel.amt)>0)||S.jail>0;}

// ---------- peşin / krediyle alım ----------
let buySel={bank:'yildiz',down:0.3,term:24}, buyCtx=null;
function openBuy(kind,id){
  let price,name;
  if(kind==='konut'){const f=findListing(S,id),L=f&&f.k==='sale'?f.L:null;if(!L){toast('İlan kalkmış.',false);return;}price=houseValue(S,L)*1.04;name=`${DISTRICTS[L.d][1]}, ${DISTRICTS[L.d][0]}`;}
  else {price=carNewPrice(S,id);name=carName(id);}
  const maxL=loanLimits(S,kind==='konut'?'konut':'tasit',price), terms=LOAN_TYPES[kind==='konut'?'konut':'tasit'].terms;
  const downs=[0.2,0.3,0.4,0.5,0.6,0.7,0.8].filter(d=>d>=1-maxL-1e-9);
  if(!terms.includes(+buySel.term)) buySel.term=terms[1];
  if(!downs.includes(+buySel.down)) buySel.down=downs[0];
  buyCtx={kind,id,price,name,downs,terms,maxL}; renderBuy();
}
function renderBuy(){
  const {kind,price,name,downs,terms,maxL}=buyCtx, lt=kind==='konut'?'konut':'tasit';
  const down=price*buySel.down, amt=price-down, q=quoteLoan(S,lt,buySel.bank,amt,+buySel.term);
  openModal(`<h3>${name}</h3>
    <div class="kv"><span>Fiyat${kind==='konut'?' (tapu ve komisyon dahil)':''}</span><b class="num">${fmt(price)}</b></div>
    <div class="kv"><span>Bakiyen</span><span class="num">${fmt(S.money)}</span></div>
    <button class="btn wide ${S.money>=price?'grn':''}" style="margin-top:6px" data-act="buycash" ${S.money>=price?'':'disabled'}>Peşin al</button>
    <h2 class="sec">Krediyle al</h2>
    ${maxL<=0?`<p class="mut">Bu fiyattaki araçlara kredi kullandırılmıyor.</p>`:`
    <label class="fl">Banka<select data-buy="bank">${BANKS.map(b=>`<option value="${b.id}" ${buySel.bank===b.id?'selected':''}>${b.name}, aylık ${fmtRate(rate(S,lt,b.id))}</option>`).join('')}</select></label>
    <label class="fl">Peşinat<select data-buy="down">${downs.map(d=>`<option value="${d}" ${+buySel.down===d?'selected':''}>%${Math.round(d*100)}, ${fmt(price*d)}</option>`).join('')}</select></label>
    <label class="fl">Vade<select data-buy="term">${terms.map(t=>`<option value="${t}" ${+buySel.term===t?'selected':''}>${t} ay</option>`).join('')}</select></label>
    <div class="kv"><span>Kredi tutarı</span><span class="num">${fmt(amt)}</span></div>
    <div class="kv"><span>Aylık taksit</span><b class="num">${fmt(q.monthly)}</b></div>
    <div class="kv"><span>Toplam geri ödeme</span><span class="num">${fmt(q.total)}</span></div>
    <div class="mut" style="font-size:13px">En fazla %${Math.round(maxL*100)} kredi çekilebilir. Tüm taksitlerin toplamı tahmini gelirinin yarısını geçemez. Tahmini gelirin: ${fmt(bankIncome(S).total)} / ay.</div>
    <button class="btn pri wide" style="margin-top:10px" data-act="buyloan" ${down<=S.money?'':'disabled'}>${down<=S.money?'Krediye başvur':'Peşinat için paran yetmiyor'}</button>`}
    <div class="choices" style="margin-top:10px"><button class="btn" data-act="close">Vazgeç</button></div>`);
}


// ---------- harita bölümü ----------
function mapSection(){
  const city=S.mapCity, m=ensureMarket(S,city);
  const mine=S.houses.filter(h=>DISTRICTS[h.d][0]===city);
  let h=`<h2 class="sec">${city} <small>${mine.length?mine.length+' evin var':''}</small></h2>`;
  h+=`<h3 class="sub">Satılık <small>tapu ve komisyon dahil</small></h3><div class="panel">`;
  for(const L of m.sale){const p=houseValue(S,L)*1.04;
    h+=`<div class="row"><span class="badge soft sq">${ic('building-2')}</span><div class="main"><b>${DISTRICTS[L.d][1]}, ${L.rooms}</b><small>${L.m2} m², bina ${L.age} yaşında</small></div>
      <button class="btn ${p<=S.money?'grn':''} num" data-act="buyopen" data-k="konut" data-id="${L.id}">${fmt(p)}</button></div>`;}
  h+=`</div><h3 class="sub">Kiralık <small>depozito 2 kira</small></h3><div class="panel">`;
  for(const L of m.rent){
    h+=`<div class="row"><span class="badge soft sq">${ic('key-round')}</span><div class="main"><b>${DISTRICTS[L.d][1]}, ${L.rooms}</b><small><span class="num">${fmt(L.rent)}</span> / ay, ${L.m2} m², bina ${L.age} yaşında</small></div>
      <button class="btn pri" data-act="rentl" data-id="${L.id}" ${busy(S)?'disabled':''}>Kirala</button></div>`;}
  return h+`</div>`;
}
const lawRange=id=>{const L=LAW[id];if(!L)return '';const a=L.min/12,b=L.max/12;return `${L.k}: ${a}–${b} yıl`;};

// ---------- çete ----------
function gangSection(){
  let h='';
  const g=S.gang;
  if(g){
    const j=gangJobById(g.job);
    h+=`<h2 class="sec">${j.name}</h2>`;
    if(g.mode==='uye'){
      h+=`<div class="panel pad"><div class="kv"><span>Reisin</span><b>${g.boss}</b></div><div class="kv"><span>Kademe</span><span>${g.rank} / 5</span></div>
        <div class="kv"><span>Payın</span><span>Ganimetin %${Math.round((0.1+g.rank*0.03)*100)}'i</span></div><div class="kv"><span>Başarılı iş</span><span>${g.wins}</span></div>
        <div class="btns"><button class="btn red" data-act="gop" data-size="orta" ${busy(S)||g.opMonth===S.month||!S.actionsLeft?'disabled':''}>Operasyona katıl, başarı %${Math.round(opChance(S,'orta')*100)}</button></div>
        <div class="btns">${g.rank>=3?`<button class="btn pri" data-act="gboss">Kendi ekibini kur</button>`:`<span class="mut" style="font-size:13px">3. kademede kendi ekibini kurabilirsin.</span>`}<button class="btn" data-act="gleave">Ayrıl</button></div></div>`;
    } else {
      const hq=HQ[g.hq], cost=g.crew.reduce((a,c)=>a+c.salary,0)+hq.rent*S.pi;
      h+=`<div class="panel pad"><div class="kv"><span>Mekân</span><b>${hq.name}</b></div><div class="kv"><span>Kapasite</span><span>${g.crew.length} / ${hq.cap} kişi</span></div>
        <div class="kv"><span>Aylık gider (maaş ve kira)</span><span class="num down">${fmt(cost)}</span></div><div class="kv"><span>Başarılı iş</span><span>${g.wins}</span></div>
        <div class="btns">${g.hq<HQ.length-1?`<button class="btn" data-act="ghq">Büyüt: ${HQ[g.hq+1].name}, ${fmt(HQ[g.hq+1].cost*S.pi)}</button>`:''}<button class="btn red" data-act="gleave">Ekibi dağıt</button></div></div>`;
      h+=`<div class="roomwrap">${officeSVG(S)}</div>`;
      h+=`<h3 class="sub">Ofis güvenliği</h3><div class="panel">${GSEC.map(it=>{const has=hasSec(S,it.id);return `<div class="row"><span class="badge ${has?'':'soft'} sq" ${has?'style="background:var(--ink)"':''}>${ic(it.icon)}</span><div class="main"><b>${it.name}${has?' <span class="pill grn">Var</span>':''}</b><small>${it.desc}</small></div>${has?'':`<button class="btn" data-act="gsec" data-id="${it.id}" ${busy(S)?'disabled':''}>${fmt(it.cost*S.pi)}</button>`}</div>`;}).join('')}</div>`;
      h+=`<h3 class="sub">Operasyon planla <small>${S.actionsLeft} hakkın kaldı</small></h3><div class="panel">`;
      for(const k of ['kucuk','orta','buyuk']){const o=OPS[k],need=opNeed(j,k),pc=opChance(S,k);
        h+=`<div class="row"><div class="main"><b>${o.name}</b><small>En az ${need} eleman, ganimet ${fmt(j.loot[0]*S.pi*o.loot)}–${fmt(j.loot[1]*S.pi*o.loot)}${pc?`, başarı %${Math.round(pc*100)}`:''}</small></div>
          <button class="btn red" data-act="gop" data-size="${k}" ${busy(S)||g.opMonth===S.month||!S.actionsLeft||g.crew.length<need?'disabled':''}>Başlat</button></div>`;}
      h+=`</div><h3 class="sub">Ekibin</h3><div class="panel">${g.crew.length?g.crew.map(c=>`<div class="crew"><div class="row"><span class="facewrap">${faceSVG(c.name+c.id,{g:'e',age:28+c.skill*2,mood:c.loyal,tough:true})}</span><div class="main"><b>${c.name}</b><small>Yetenek ${c.skill}/10, maaş ${fmt(c.salary)} / ay</small></div></div><div class="crew-ft"><span class="mut">Sadakat</span>${relBar(c.loyal)}<span style="flex:1"></span><button class="btn" data-act="gbonus" data-id="${c.id}">Prim ver</button><button class="btn red" data-act="gfire" data-id="${c.id}">Kov</button></div></div>`).join(''):'<div class="row mut">Henüz elemanın yok. Aşağıdan işe al.</div>'}</div>`;
      h+=`<h3 class="sub">Eleman adayları <small>her ay değişir</small></h3><div class="panel">${S.gangCands.length?'':'<div class="row mut">Bu ayki adaylar bitti. Gelecek ay yenileri gelir.</div>'}${S.gangCands.map(c=>`<div class="row"><span class="facewrap">${faceSVG(c.name+c.cid,{g:'e',age:24+c.skill*3,mood:c.loyal,tough:true})}</span><div class="main"><b>${c.name}</b><small>Yetenek ${c.skill}/10, maaş ${fmt(c.salary)} / ay</small></div><button class="btn pri" data-act="ghire" data-id="${c.cid}" ${g.crew.length>=hq.cap?'disabled':''}>İşe al</button></div>`).join('')}</div>`;
    }
    return h;
  }
  h+=`<h2 class="sec">Çete meslekleri <small>mevcut işinden ayrılırsın</small></h2><div class="panel">`;
  for(const j of GANG_JOBS){const open=isUnlocked(S,j);
    h+=`<div class="row"><span class="badge sq" style="background:var(--ink)">${ic(j.icon)}</span><div class="main"><b>${j.name}</b><small>${j.premium&&PAID?(open?'<span class="pill grn" style="margin:0 0 3px">Açık</span><br>':`<span class="pill org" style="margin:0 0 3px">${ic('lock','tiny')} ${PREMIUM_PRICE}</span><br>`):''}${j.desc} ${lawRange(j.id)}</small></div>
      ${open?`<button class="btn red" data-act="gchoose" data-id="${j.id}" ${busy(S)?'disabled':''}>Gir</button>`:`<button class="btn pri" data-act="gunlock" data-id="${j.id}">Kilidi aç</button>`}</div>`;}
  return h+`</div>`;
}

// ---------- bilgisayar ----------
let pcOpen=false, pcSite='ormanzon', pcCat='ev';
function openPC(){
  pcOpen=true; if(tab!=='hayat'){tab='hayat';} render(); renderPC();
}
function renderPC(){
  const site=pcSite;
  const tabs=[...SITES.map(x=>[x.id,x.name]),['eldenele','Elden Ele']];
  let body='';
  if(site==='eldenele'){
    const mine=S.room.items.map(itemById);
    body=`<div class="site-head" style="background:#3A3346"><b>Elden Ele</b><span>İkinci el eşyanı sat, alıcı hazır.</span></div>
      <div class="pgrid">${mine.length?mine.map(it=>`<div class="pcard">${ic(ITEM_ICON[it.id]||'package','big')}<b>${it.name}</b><span class="num">${fmt(it.price*S.pi*0.35)}</span><button class="btn red" data-act="isell" data-id="${it.id}">Sat</button></div>`).join(''):'<p class="mut">Satacak eşyan yok. Başta gelen bilgisayar ve tahta masa satılmaz.</p>'}</div>`;
  } else {
    const st=siteById(site);
    body=`<div class="site-head" style="background:${st.color}"><b>${st.name}</b><span>${st.tag}</span></div>
      <div class="seg sm" style="margin-bottom:10px"><button class="${pcCat==='ev'?'on':''}" data-act="pccat" data-c="ev">Ev ve elektronik</button><button class="${pcCat==='giyim'?'on':''}" data-act="pccat" data-c="giyim">Giyim</button></div><div class="pgrid">`;
    if(pcCat==='ev') for(const it of ROOM_ITEMS){const own=hasItem(S,it.id), cargo=inCargo(S,it.id), p=it.price*S.pi*st.f;
      body+=`<div class="pcard">${ic(ITEM_ICON[it.id]||'package','big')}<b>${it.name}</b><small>${fxText(it)}</small><span class="num">${fmt(p)}</span>
        ${own?'<span class="pill grn">Odanda</span>':cargo?'<span class="pill org">Kargoda</span>':`<button class="btn" style="background:${st.color};color:#fff;border-color:${st.color}" data-act="pcbuy" data-id="${it.id}">Satın al</button>`}</div>`;}
    else for(const O of OUTFITS.filter(x=>x.price>0&&(!x.only||x.only===S.gender))){const own=S.wardrobe.includes(O.id), cargo=inCargo(S,O.id), p=O.price*S.pi*st.f;
      body+=`<div class="pcard"><span class="swatch big" style="background:${O.top}"></span><b>${O.name}</b><small>${outfitText(O)}</small><span class="num">${fmt(p)}</span>
        ${own?'<span class="pill grn">Gardırobunda</span>':cargo?'<span class="pill org">Kargoda</span>':`<button class="btn" style="background:${st.color};color:#fff;border-color:${st.color}" data-act="pcbuy" data-id="${O.id}">Satın al</button>`}</div>`;}
    body+=`</div>`;
  }
  openModal(`<div class="pc"><div class="pc-bar"><span class="pc-dots"><i></i><i></i><i></i></span><div class="pc-url">${site==='eldenele'?'eldenele':site}.com.tr</div><button class="iconbtn sm" data-act="pcclose" aria-label="Bilgisayarı kapat">${ic('x')}</button></div>
    <div class="pc-tabs">${tabs.map(([id,n])=>`<button class="${id===site?'on':''}" data-act="pcsite" data-s="${id}">${n}</button>`).join('')}</div>
    <div class="pc-body">${body}</div></div>`,true);
}
function openWardrobe(){
  const own=S.wardrobe.map(outfitById);
  openModal(`<h3>Gardırop</h3><p class="mut" style="font-size:14px;margin:4px 0 12px">Ne giydiğin iş görüşmelerini ve flörtü etkiler.${S.evGenci?' Ev genciyken hep eşofmanla dolaşıyorsun.':''}</p>
    <div class="panel">${own.map(O=>`<div class="row"><span class="swatch" style="background:${O.top}"></span><div class="main"><b>${O.name}${S.outfit===O.id?' <span class="pill grn">Üstünde</span>':''}</b><small>${outfitText(O)}</small></div>${S.outfit===O.id?'':`<button class="btn pri" data-act="wear" data-id="${O.id}">Giy</button>`}</div>`).join('')}</div>
    <div class="choices" style="margin-top:12px"><button class="btn pri" data-act="buyclothes">Yeni kıyafet al</button><button class="btn" data-act="close">Kapat</button></div>`);
}
function openLifeK(k){
  initLife(S); const L=LIFESTYLE.find(x=>x.k===k), cur=lifeOpt(S,k);
  const cost=o=>k==='yemek'?o[2]:(o[2]?fmt(o[2]*S.pi*(k==='sigara'?zamIdx(S,'sigara'):1))+' / ay':'Ücretsiz');
  openModal(`<div class="evhead"><span class="ib">${ic(L.icon)}</span><div><h3>${L.name}</h3></div></div>
    ${k==='yemek'&&S.evGenci?'<p class="mut" style="font-size:13.5px">Ev genciyken yemeği annen yapıyor, beslenme seçimin işlemez.</p>':''}
    ${k==='barinma'&&S.housing==='kulube'?'<p class="mut" style="font-size:13.5px">Şu an köpek kulübesindesin. Normal hayata dönersen boş evin varsa oraya, yoksa ailenin yanına gidersin.</p>':''}
    <div class="lifelist">${L.opts.map(o=>`<button class="${o[0]===cur[0]?'on':''}" data-act="setlife1" data-k="${k}" data-v="${o[0]}" aria-pressed="${o[0]===cur[0]}"><span><b>${o[1]}</b><small>${o[3]}</small></span><span class="num">${cost(o)}</span></button>`).join('')}</div>
    <div class="choices" style="margin-top:12px"><button class="btn" data-act="close">Kapat</button></div>`);
}
function openLife(){
  initLife(S);
  const tot=LIFESTYLE.reduce((a,L)=>{const o=lifeOpt(S,L.k);return a+(L.k==='yemek'?0:o[2]*S.pi);},0);
  openModal(`<h3>Yaşam tarzı</h3><p class="mut" style="font-size:14px;margin:4px 0 12px">Seçimlerin her ay sağlığını, kilonu, moralini ve bütçeni etkiler.${S.evGenci?' Ev genciyken yemeği annen yapıyor, beslenme seçimin işlemez.':''}</p>
    ${LIFESTYLE.map(L=>{const cur=lifeOpt(S,L.k);return `<div class="lifeblk"><div class="lifehd">${ic(L.icon)}<b>${L.name}</b></div>
      <div class="lifeopts">${L.opts.map(o=>`<button class="${o[0]===cur[0]?'on':''}" data-act="setlife" data-k="${L.k}" data-v="${o[0]}" aria-pressed="${o[0]===cur[0]}"><b>${o[1]}</b><small>${L.k==='yemek'?o[2]:(o[2]?fmt(o[2]*S.pi)+' / ay':'Ücretsiz')}</small></button>`).join('')}</div>
      <div class="mut lifefx">${cur[3]}</div></div>`;}).join('')}
    <div class="kv" style="margin-top:6px"><span>Ek aylık masraf</span><b class="num">${fmt(tot)}</b></div>
    <div class="choices" style="margin-top:12px"><button class="btn pri" data-act="close">Tamam</button></div>`);
}
function closePC(){pcOpen=false;closeModal();render();}
const ITEM_ICON={poster:'image',bitki:'sprout',lamba:'lamp-floor',perde:'blinds',puf:'armchair',dambil:'dumbbell',hali:'layout-grid',kitaplik:'book-open',masa:'monitor',yatak:'bed-double',konsol:'gamepad-2',klima:'air-vent',tv:'tv',pc:'monitor'};


// ---------- fiyat geçmişi grafiği ----------
let chartRange=12, nwRange='all';
const chartCtx={};
const dateLabel=m=>MONTHS[((m%12)+12)%12].slice(0,3)+' '+(START_YEAR+Math.floor(m/12));
const ageLabel=m=>`${Math.floor((S.ageMonths-(S.month-m))/12)} yaşında`;
// genel grafik: id ayrı olduğu için aynı anda iki grafik çakışmaz
function lineChart(id,hist,o){
  const rg=o.range, n=hist.length, r=rg==='all'?n:Math.min(n,rg+1), h=hist.slice(n-r);
  const W=400,H=o.h||150,P=6, mn=Math.min(...h), mx=Math.max(...h);
  const y=v=>mx===mn?H/2:P+(H-2*P)*(1-(v-mn)/(mx-mn)), x=i=>h.length<2?W:i/(h.length-1)*W;
  const pts=h.map((v,i)=>`${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  const up=h[h.length-1]>=h[0], col=up?'#23784A':'#B3343C', startM=S.month-(h.length-1);
  chartCtx[id]={h,startM,lab:o.lab,f:o.f};
  return `<div class="pchart-wrap">
    <div class="pchart-range">${o.ranges.map(([v,t])=>`<button class="${rg===v?'on':''}" data-act="${o.act}" data-v="${v}">${t}</button>`).join('')}</div>
    <div class="pchart-info" id="pinfo_${id}">${o.lab(S.month)}: <b class="num">${o.f(h[h.length-1])}</b> <span class="num ${up?'up':'down'}">${h.length>1?pct(h[0]>0?h[h.length-1]/h[0]-1:0)+' bu dönemde':''}</span></div>
    <svg class="pchart" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" data-chart="${id}" aria-label="${o.aria}" style="height:${H}px">
      <path d="M0 ${H} L${pts.join(' L')} L${W} ${H}Z" fill="${col}" opacity=".09"/>
      <polyline points="${pts.join(' ')}" fill="none" stroke="${col}" stroke-width="2" vector-effect="non-scaling-stroke"/>
      <line id="pline_${id}" x1="0" x2="0" y1="0" y2="${H}" stroke="#1F1A2E" stroke-width="1" vector-effect="non-scaling-stroke" opacity="0"/></svg>
    <div class="pchart-axis"><span>${o.lab(startM)}</span><span>En düşük ${o.f(mn)}, en yüksek ${o.f(mx)}</span><span>${o.lab(S.month)}</span></div>
    ${n<13?'<div class="mut" style="font-size:12px;margin-top:4px">Geçmiş, oyun ilerledikçe birikir.</div>':''}</div>`;
}
function priceChart(hist){return lineChart('p',hist,{range:chartRange,act:'crange',ranges:[[12,'1 yıl'],[60,'5 yıl'],['all','Tümü']],lab:dateLabel,f:fmtPrice,aria:'Fiyat geçmişi'});}
function nwChart(){return lineChart('nw',S.nwHist,{range:nwRange,act:'nwrange',ranges:[[60,'5 yıl'],[120,'10 yıl'],['all','Bütün hayat']],lab:ageLabel,f:fmt,h:120,aria:'Net servet geçmişi'});}
function chartPoint(e){
  const svg=e.target.closest&&e.target.closest('svg[data-chart]'); if(!svg) return;
  const id=svg.dataset.chart, c=chartCtx[id]; if(!c) return;
  const r=svg.getBoundingClientRect(), f=clamp((e.clientX-r.left)/r.width,0,1), i=Math.round(f*(c.h.length-1));
  const ln=$('pline_'+id); if(ln){const xx=c.h.length<2?400:i/(c.h.length-1)*400;ln.setAttribute('x1',xx);ln.setAttribute('x2',xx);ln.setAttribute('opacity','.5');}
  const inf=$('pinfo_'+id); if(inf) inf.innerHTML=`${c.lab(c.startM+i)}: <b class="num">${c.f(c.h[i])}</b>`;
}
document.addEventListener('pointermove',chartPoint);
document.addEventListener('pointerdown',chartPoint);

// ---------- onur listesi (bu cihazdaki hayatların) ----------
const HOF_KEY='ayaktakal_onur';
function loadHof(){try{return JSON.parse(localStorage.getItem(HOF_KEY)||'[]');}catch(e){return [];}}
function saveHof(){
  if(!S||S.hofSaved) return; S.hofSaved=true;
  const list=loadHof();
  list.push({name:S.name,g:S.gender,age:age(S),nw:netWorth(S)/(S.denom||1),real:netWorth(S)/S.pi,year:START_YEAR+Math.floor(S.month/12),reason:S.deathReason,record:S.record,ts:Date.now()});
  try{localStorage.setItem(HOF_KEY,JSON.stringify(list.slice(-200)));}catch(e){}
  save();
}
function openHof(t){
  const D0=DENOM; DENOM=1;
  const list=loadHof(), sorted=[...list].sort((a,b)=>t==='yas'?b.age-a.age:b.real-a.real).slice(0,25);
  openModal(`<h3>Onur listesi</h3>
    <div class="seg sm" style="margin:8px 0 10px"><button class="${t==='yas'?'on':''}" data-act="hoftab" data-t="yas">En uzun yaşayanlar</button><button class="${t==='servet'?'on':''}" data-act="hoftab" data-t="servet">En zenginler</button></div>
    <div class="panel">${sorted.length?sorted.map((r,i)=>`<div class="row"><span class="rank">${i+1}</span><span class="facewrap">${faceSVG(r.name+r.ts,{g:r.g,age:r.age,mood:60})}</span><div class="main"><b>${r.name}, ${r.age} yaşında</b><small>${t==='yas'?`${r.year} yılında öldü. ${r.reason}`:`Bugünün parasıyla ${fmt(r.real)}`}</small></div></div>`).join(''):'<div class="row mut">Henüz tamamlanmış bir hayat yok. İlk hayatın bittiğinde burada görünecek.</div>'}</div>
    <p class="mut" style="font-size:13px">Şimdilik bu cihazdaki hayatların sıralanıyor. Play Store sürümünde Google hesabınla giriş yapınca tüm oyuncularla ortak sıralama burada olacak.</p>
    <div class="choices"><button class="btn" data-act="close">Kapat</button></div>`);
  DENOM=D0;
}

// ---------- başarımlar ----------
const ACH_KEY='ayaktakal_basarim';
function loadAch(){try{return JSON.parse(localStorage.getItem(ACH_KEY)||'{}');}catch(e){return {};}}
function flushAch(){
  if(!S||!S.achNew||!S.achNew.length) return;
  const g=loadAch(); const names=S.achNew.map(id=>{g[id]=1;const a=ACHS.find(x=>x.id===id);return a?a.name:id;});
  try{localStorage.setItem(ACH_KEY,JSON.stringify(g));}catch(e){}
  S.achNew=[]; save();
  setTimeout(()=>{toast('Başarım: '+names.join(', '));if(typeof Muzik!=='undefined')Muzik.sfx('para');},300);
}
function openAch(){
  const g=loadAch(), mine=(S&&S.ach)||{};
  const n=ACHS.filter(a=>g[a.id]||mine[a.id]).length;
  openModal(`<h3>Başarımlar <small class="mut" style="font-weight:400">${n} / ${ACHS.length}</small></h3>
    <p class="mut" style="font-size:13.5px;margin:4px 0 10px">Bir kez açtığın başarım bütün hayatlarında açık kalır.</p>
    <div class="panel">${ACHS.map(a=>{const on=g[a.id]||mine[a.id];return `<div class="row ach ${on?'on':''}"><span class="badge sq ${on?'':'soft'}">${ic(on?'award':'lock')}</span><div class="main"><b>${a.name}</b><small>${a.desc}${mine[a.id]!=null?' <span class="pill grn">Bu hayatta</span>':''}</small></div></div>`;}).join('')}</div>
    <div class="choices"><button class="btn" data-act="close">Kapat</button></div>`);
}

// ---------- ayarlar ----------
function applyAnim(){document.body.classList.toggle('noanim',!Ayar.anim);}
function openSettings(){
  const tg=(k,t,sub)=>`<button class="toggle ${Ayar[k]?'on':''}" data-act="tog" data-k="${k}" role="switch" aria-checked="${Ayar[k]}"><span><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span><i></i></button>`;
  openModal(`<h3>Ayarlar</h3>
    <h3 class="sub">Ses</h3><div class="panel">${tg('music','Müzik','Sakin bir fon müziği')}
      <div class="row"><div class="main"><b>Müzik sesi</b></div><input type="range" min="0" max="1" step="0.05" value="${Ayar.vol}" data-vol="1" aria-label="Müzik sesi" style="width:140px"></div>
      ${tg('sfx','Ses efektleri','Para, olay ve uyarı sesleri')}</div>
    <h3 class="sub">Görünüm</h3><div class="panel">${tg('anim','Animasyonlar','Odadaki kedi ve hareketli çizimler')}</div>
    <h3 class="sub">Hesap ve kayıt</h3><div class="panel">
      <div class="row"><span class="badge soft sq">${ic('user')}</span><div class="main"><b>Google ile giriş</b><small>Play Store sürümünde: kaydın buluta yedeklenir, ortak liderlik tablosuna girersin.</small></div><button class="btn" disabled>Yakında</button></div>
      <div class="row"><div class="main"><b>Kaydı yedekle</b><small>Kayıt kodunu kopyala, başka cihazda yükle.</small></div><button class="btn" data-act="exportsave">Yedekle</button></div>
      <div class="row"><div class="main"><b>Yedekten yükle</b><small>Daha önce kopyaladığın kodu yapıştır.</small></div><button class="btn" data-act="importsave">Yükle</button></div></div>
    <h3 class="sub">Oyun</h3><div class="panel">
      <div class="row"><div class="main"><b>Onur listesi</b><small>Geçmiş hayatların</small></div><button class="btn" data-act="hof">Aç</button></div>
      <div class="row"><div class="main"><b>Başarımlar</b><small>${ACHS.filter(a=>loadAch()[a.id]).length} / ${ACHS.length} açıldı</small></div><button class="btn" data-act="ach">Aç</button></div>
      <div class="row"><div class="main"><b>Açılış ekranı</b></div><button class="btn" data-act="ttitle">Git</button></div>
      <div class="row"><div class="main"><b>Bu hayatı sil</b><small>Geri alınamaz.</small></div><button class="btn red" data-act="reset">Sil</button></div></div>
    <p class="mut" style="font-size:12.5px;margin-top:10px">Ayakta Kal, prototip 0.4. Oyun her ay otomatik kaydedilir. Tüm isimler kurgusaldır.</p>
    <div class="choices"><button class="btn" data-act="close">Kapat</button></div>`);
}
document.addEventListener('input',e=>{if(e.target.dataset.vol){Muzik.setVol(+e.target.value);if(!Muzik.playing&&Ayar.music)Muzik.start();}});
function openExport(){
  let code=''; try{code=btoa(unescape(encodeURIComponent(JSON.stringify(S))));}catch(e){}
  openModal(`<h3>Kaydı yedekle</h3><p style="font-size:14px">Bu kodu kopyalayıp güvenli bir yere yapıştır (not uygulaması, kendine mesaj). Başka cihazda "Yedekten yükle" ile devam edebilirsin.</p>
    <textarea id="savecode" class="code" readonly>${code}</textarea>
    <div class="choices" style="margin-top:10px"><button class="btn pri" data-act="copysave">Kodu kopyala</button><button class="btn" data-act="settings">Geri</button></div>`);
}
function openImport(){
  openModal(`<h3>Yedekten yükle</h3><p style="font-size:14px">Kopyaladığın kayıt kodunu buraya yapıştır. Mevcut hayatın bununla değiştirilecek.</p>
    <textarea id="loadcode" class="code" placeholder="Kayıt kodunu yapıştır"></textarea>
    <div class="choices" style="margin-top:10px"><button class="btn pri" data-act="doimport">Yükle</button><button class="btn" data-act="settings">Geri</button></div>`);
}
function doImport(){
  try{
    const o=JSON.parse(decodeURIComponent(escape(atob(($('loadcode').value||'').trim()))));
    if(!o||typeof o.money!=='number'||!o.name) throw 0;
    ask(`${o.name} adlı hayat yüklenecek, mevcut hayatın silinecek. Emin misin?`,'Evet, yükle',()=>{
    S=o; migratePrivate(S);initBank(S);initRoom(S);initAll(S);migrateHouses(S);restoreLimits(S);
    save(); closeModal(); render(); toast(`${S.name} yüklendi.`);});
  }catch(e){toast('Kod okunamadı. Tamamını kopyaladığından emin ol.',false);}
}

// ---------- açılış ekranı ----------
function showTitle(){
  const has=S&&S.month!=null&&!S.dead&&S.v;
  const el=$('title');
  el.innerHTML=`<div class="t-bg">${GUILLOCHE.replace('class="guilloche"','class="guilloche t-spin"')}</div>
    <div class="t-in">
      <div class="t-kicker">Türkiye'de bir ömür</div>
      <h1 class="t-name">Ayakta<br>Kal</h1>
      <p class="t-sub">Enflasyon, kiracılar, coinler, mahkemeler ve kötü kararlar. Bakalım kaç yaşına kadar dayanacaksın?</p>
      <div class="t-btns">
        ${has?`<button class="btn t-main" data-act="tcont">Devam et<small>${S.name}, ${age(S)} yaşında, ${dateStr(S)}</small></button>`:''}
        <button class="btn ${has?'t-sec':'t-main'}" data-act="tnew">Yeni hayata başla</button>
        <div class="t-row"><button class="btn t-sec" data-act="hof">${ic('award')}Onur listesi</button><button class="btn t-sec" data-act="ach">${ic('sparkles')}Başarımlar</button><button class="btn t-sec" data-act="settings">${ic('settings')}Ayarlar</button></div>
      </div>
    </div>`;
  el.classList.remove('hidden');
}
function hideTitle(){$('title').classList.add('hidden');}

// ---------- onay penceresi (tarayıcının confirm'ü yerine) ----------
let askCb=null, askNo=null;
function ask(msg,yes,cb,no){askCb=cb;askNo=no||null;openModal(`<p style="font-size:16px;margin-top:4px">${msg}</p><div class="choices"><button class="btn pri" data-act="askyes">${yes||'Evet'}</button><button class="btn" data-act="askno">Vazgeç</button></div>`,true);}

// ---------- olay / ölüm / yeni oyun ----------
const EV_ICON={p_harac:'hand-coins',p_tehdit:'triangle-alert',p_bicak:'siren',p_kacis:'key-round',p_gorus:'users-round',p_kimse:'lock',p_baglanti:'phone',p_telefon:'phone',p_kavga:'users',eg_anne:'house',eg_teyze:'users-round',eg_kilo:'utensils',kardes_dugun:'gift',dugun_secim:'gem',bosanma_iste:'heart-crack',kahvalti:'utensils',ebeveyn_hasta:'stethoscope',kayinvalide:'users-round',kiskanc:'phone',eski:'phone',yildonumu:'cake',cocuk_telefon:'phone',karne:'graduation-cap',asker:'shield',evsahibi:'key-round',dolandirici:'phone',miras:'scroll',kedi:'cat',dugun:'gift',sevgili_evlilik:'gem',zam:'megaphone',grip:'thermometer',
  akraba:'hand-coins',coinarkadas:'coins',ceza:'receipt',bayram:'gift',isteklif:'briefcase-business',guru:'sparkles',apartman:'building-2'};
function showEvent(){
  const e=EV[S.event.id], p=S.event.p;
  openModal(`<div class="evhead"><span class="ib">${ic(EV_ICON[e.id]||'newspaper')}</span><time>${dateStr(S)}</time></div>
    ${EV_SCENE[e.id]?`<div class="roomwrap" style="margin:2px 0 10px">${EV_SCENE[e.id](S)}</div>`:''}<p>${e.text(S,p)}</p>
    <div class="choices">${e.ch.map((c,i)=>`<button class="btn ${i===0&&!e.neutral?'pri':''}" data-act="choice" data-i="${i}" ${c.ok&&!c.ok(S,p)?'disabled':''}>${c.t}${c.sub&&c.sub(S,p)?`<small class="chsub">${c.sub(S,p)}</small>`:''}${c.ok&&!c.ok(S,p)?'<small class="chsub">'+(c.no||'Paran yetmiyor')+'</small>':''}</button>`).join('')}</div>`,true);
}
function showDeath(){
  saveHof();
  const best=Math.max(...S.nwHist);
  openModal(`<h3>${S.name}, ${age(S)} yaşında öldü</h3><p>${S.deathReason}</p>
    <div class="kv"><span>Son net servet</span><b class="num">${fmt(netWorth(S))}</b></div>
    <div class="kv"><span>Enflasyondan arındırılmış</span><b class="num">${fmt(netWorth(S)/S.pi)}</b></div>
    <div class="kv"><span>En yüksek servet</span><b class="num">${fmt(best)}</b></div>
    <div class="kv"><span>Sabıka kaydı</span><b>${S.record}</b></div>
    <div class="choices" style="margin-top:14px"><button class="btn pri" data-act="newgame">Yeni hayata başla</button><button class="btn" data-act="close">Geçmişe bak</button></div>`,true);
}
function showNewGame(){
  openModal(`<div class="title">Ayakta Kal</div>
    <p>18 yaşındasın, cebinde 15 bin lira var. Enflasyon, kiracılar ve coinler arasında ayakta kalabilecek misin?</p>
    <input id="pname" maxlength="16" placeholder="Karakterinin adı" autocomplete="off" aria-label="Karakterinin adı">
    <div class="seg gender" role="radiogroup" aria-label="Cinsiyet"><button class="${newGender==='e'?'on':''}" data-act="gender" data-g="e" role="radio" aria-checked="${newGender==='e'}">${ic('mars')}Erkek</button><button class="${newGender==='k'?'on':''}" data-act="gender" data-g="k" role="radio" aria-checked="${newGender==='k'}">${ic('venus')}Kadın</button></div>
    <div class="choices" style="margin-top:12px"><button class="btn pri" data-act="start">Hayata başla</button></div>`,true);
  setTimeout(()=>{const i=$('pname');if(i)i.focus();},100);
}

// ---------- olay işleyiciler ----------
const H = {
  tab:d=>{tab=d.t;window.scrollTo(0,0);render();},
  sub:d=>{sub[d.k]=d.v;render();},
  next:()=>{
    if(S.dead){showNewGame();return;}
    if(S.event){showEvent();return;}
    if(pcOpen){pcOpen=false;closeModal();}
    const sm=nextMonth(S); save(); render();
    if(sm&&!S.event&&!S.dead){toast(`${dateStr(S)}: +${fmt(sm.inc)} geldi, ${fmt(sm.exp)} gitti`,sm.inc>=sm.exp);Muzik.sfx(sm.inc>=sm.exp?'para':'kotu');}
    if(S.event) Muzik.sfx('olay');
  },
  choice:d=>{const m=resolveEvent(S,+d.i);closeModal();if(m)toast(m);save();render();},
  activity:d=>after(doActivity(S,d.id)),
  job:d=>{
    const go=()=>{closeModal();after(applyJob(S,d.id));};
    if(S.gang){const n=gangJobById(S.gang.job).name;
      ask(`Düz bir işe girersen ${n} dağılacak. Devam etmek istiyor musun?`,'Evet, devam',()=>ask('Son kez soruyorum: mekâna, elemanlara ve maaşlara harcadığın para boşa gidecek. Yine de başvuruyor musun?','Evet, başvur',go));}
    else if(S.ijob) ask(`İşe girersen ${ijobById(S.ijob).name} işini bırakacaksın. Devam mı?`,'Evet, devam',go);
    else go();},
  quit:()=>ask('İşinden istifa etmek istediğine emin misin?','İstifa et',()=>{closeModal();after(quitJob(S));}),
  course:d=>after(takeCourse(S,d.id)),
  study:d=>after(studyFor(S,d.id)),
  crime:d=>after(doCrime(S,d.id)),
  move:d=>after(moveHousing(S,d.to)),
  house:d=>{const go=()=>{closeModal();after(houseAct(S,+d.id,d.a));};if(d.a==='sell')ask('Evi satmak istediğine emin misin?','Evet, sat',go);else go();},
  hbuy:d=>after(buyHouse(S,+d.id)),
  cbuy:d=>after(buyCar(S,+d.id)),
  csell:d=>after(sellCar(S,+d.id)),
  trade:d=>openTrade(d.kind,d.id),
  amt:d=>{$('amt').value=Math.floor(Math.max(0,S.money)*+d.f);},
  buycard:()=>{const c=tradeCtx;const r=buyMetalCard(S,c.id,Number($('amt').value)*DENOM,+$('mcard').value);toast(r.msg,r.ok);if(r.ok){save();render();openTrade(c.kind,c.id);}},
  buy:()=>{const c=tradeCtx;const r=trade(S,c.kind,c.id,'buy',Number($('amt').value)*DENOM);toast(r.msg,r.ok);if(r.ok){save();render();openTrade(c.kind,c.id);}},
  sell:()=>{const c=tradeCtx;const r=trade(S,c.kind,c.id,'sell',Number($('amt').value)*DENOM);toast(r.msg,r.ok);if(r.ok){save();render();openTrade(c.kind,c.id);}},
  sellall:()=>{const c=tradeCtx;const r=trade(S,c.kind,c.id,'sell',1e30);toast(r.msg,r.ok);save();render();closeModal();},
  settings:()=>openSettings(),
  tog:d=>{Ayar[d.k]=!Ayar[d.k];saveAyar();if(d.k==='music'){Ayar.music?Muzik.start():Muzik.stop();}applyAnim();openSettings();},
  hof:()=>openHof('yas'),
  hoftab:d=>openHof(d.t),
  exportsave:()=>openExport(),
  importsave:()=>openImport(),
  doimport:()=>doImport(),
  copysave:()=>{const t=$('savecode');t.select();try{navigator.clipboard.writeText(t.value);toast('Kayıt kodu kopyalandı.');}catch(e){document.execCommand('copy');toast('Kayıt kodu kopyalandı.');}},
  tcont:()=>{hideTitle();Muzik.start();},
  tnew:()=>{const go=()=>{hideTitle();Muzik.start();showNewGame();};if(S&&!S.dead&&S.month>0){hideTitle();ask('Mevcut hayatın silinecek. Yeni hayata başlamak istiyor musun?','Evet, yeni hayat',go,()=>showTitle());}else go();},
  ttitle:()=>{closeModal();showTitle();},
  ach:()=>openAch(),
  yksplan:()=>{triggerEvent(S,'yks_plan');save();render();},
  yksapply:()=>{const r=yksApply(S);if(r.msg)toast(r.msg,r.ok);save();render();},
  aof:()=>ask(`Açıköğretime kaydolmak ${fmt(1500*S.pi)} tutuyor. Çalışırken okuyabilirsin.`,'Kaydol',()=>{closeModal();after(aofEnroll(S));}),
  dropout:()=>ask('Okulu bırakmak istediğine emin misin? Bu yılki emeğin boşa gider.','Bırak',()=>{closeModal();after(dropOut(S));}),
  dask:d=>{const r=daskToggle(S,+d.id);toast(r.msg,r.ok);save();render();},
  togglehouses:()=>{housesOpen=!housesOpen;render();},
  gsec:d=>after(buySec(S,d.id)),
  mgr:()=>openMgr(),
  mgrhire:()=>{const r=hireMgr(S);toast(r.msg,r.ok);save();render();if(r.ok)openMgr();},
  mgrfire:()=>ask('Muhasebecini işten çıkarmak istediğine emin misin?','Çıkar',()=>{const r=fireMgr(S);closeModal();toast(r.msg,r.ok);save();render();}),
  mgrtog:d=>{mgrToggle(S,d.k);save();openMgr();},
  mgrdo:d=>{const n=d.s?$(d.s).value:0;const go=()=>{const r=mgrAct(S,d.a,n);toast(r.msg,r.ok);save();render();if(S.mgr)openMgr();else closeModal();};
    if(d.a==='sat') ask(`${n} evini satmak istediğine emin misin?`,'Evet, sat',go); else go();},
  nwrange:d=>{nwRange=d.v==='all'?'all':+d.v;render();},
  life:()=>openLife(),
  lifek:d=>openLifeK(d.k),
  setlife1:d=>{const r=setLife(S,d.k,d.v);if(!r.ok){toast(r.msg,false);return;}save();closeModal();render();toast(r.msg);},
  setlife:d=>{const r=setLife(S,d.k,d.v);save();openLife();renderTop();},
  dropcoin:d=>{const r=dropDeadCoin(S,d.id);toast(r.msg,r.ok);save();closeModal();render();},
  crange:d=>{chartRange=d.v==='all'?'all':+d.v;if(tradeCtx)openTrade(tradeCtx.kind,tradeCtx.id);},
  reset:()=>ask('Mevcut hayat silinecek. Emin misin?','Evet, sil',()=>showNewGame()),
  newgame:()=>showNewGame(),
  gender:d=>{newGender=d.g;document.querySelectorAll('.gender button').forEach(b=>{const on=b.dataset.g===newGender;b.classList.toggle('on',on);b.setAttribute('aria-checked',on);});},
  start:()=>{const n=($('pname').value||'').trim()||(newGender==='k'?'Ayşe':'Halil');S=newGame(n,newGender);Muzik.start();save();closeModal();tab='hayat';render();},
  close:()=>closeModal(),
  askyes:()=>{const f=askCb;askCb=null;askNo=null;if(f)f();},
  askno:()=>{const f=askNo;askCb=null;askNo=null;closeModal();if(f)f();},
  shop:()=>openPC(),
  pcopen:()=>{if(busy(S)){toast('Şu an bilgisayara ulaşamıyorsun.',false);return;}openPC();},
  pcsite:d=>{pcSite=d.s;renderPC();},
  pccat:d=>{pcCat=d.c;renderPC();},
  wardrobe:()=>openWardrobe(),
  wear:d=>{const r=wearOutfit(S,d.id);toast(r.msg,r.ok);save();render();openWardrobe();},
  buyclothes:()=>{pcCat='giyim';openPC();},
  pcbuy:d=>openPay(d.id,pcSite),
  pcback:()=>renderPC(),
  pcclose:()=>closePC(),
  city:d=>{S.mapCity=d.c;save();render();},
  rentl:d=>ask('Bu eve taşınmak istiyor musun? Depozito ve ilk kira peşin ödenir.','Taşın',()=>{closeModal();after(rentHome(S,+d.id));}),
  gorent:()=>{tab='mulk';sub.mulk='ev';window.scrollTo(0,0);render();toast('Haritadan bir il seç, aşağıda kiralık ilanlar var.');},
  gchoose:d=>{const j=gangJobById(d.id);openModal(`<h3>${j.name}</h3><p>${j.desc} Bu mesleğe girersen mevcut işinden ayrılırsın.</p>
    <div class="choices"><button class="btn pri" data-act="gjoin" data-id="${j.id}" data-m="uye">Bir ekibe katıl<small class="chsub">Reis planlar, sen payını alırsın. Risk daha az.</small></button>
    <button class="btn" data-act="gjoin" data-id="${j.id}" data-m="reis">Kendi ekibini kur<small class="chsub">Eleman tut, maaş öde, mekân büyüt. Ganimet senin.</small></button>
    <button class="btn" data-act="close">Vazgeç</button></div>`);},
  gjoin:d=>{const r=joinGangCareer(S,d.id,d.m);closeModal();after(r);},
  gunlock:d=>{const j=gangJobById(d.id);openModal(`<h3>${j.name}</h3><p>Bu meslek Play Store sürümünde ${PREMIUM_PRICE} karşılığında açılacak. Şu an prototip olduğu için ücretsiz açabilirsin.</p>
    <div class="choices"><button class="btn pri" data-act="gunlock2" data-id="${j.id}">Ücretsiz aç (prototip)</button><button class="btn" data-act="close">Vazgeç</button></div>`);},
  gunlock2:d=>{const r=unlockPremium(S,d.id);closeModal();after(r);},
  gleave:()=>ask('Çeteden ayrılmak istediğine emin misin?','Evet, ayrıl',()=>{closeModal();after(leaveGang(S));}),
  gboss:()=>after(becomeBoss(S)),
  gop:d=>after(runOp(S,d.size)),
  ghire:d=>after(hireMember(S,+d.id)),
  gfire:d=>ask('Bu elemanı kovmak istiyor musun? Sadakati düşükse polise gidebilir.','Kov',()=>{closeModal();after(fireMember(S,+d.id));}),
  gbonus:d=>after(bonusMember(S,+d.id)),
  ghq:()=>after(upgradeHQ(S)),
  ibuy:d=>openPay(d.id),
  isell:d=>{const r=sellItem(S,d.id);toast(r.msg,r.ok);save();render();renderPC();},
  payitem:d=>{const r=buyItem(S,d.id,d.pay,d.site);toast(r.msg,r.ok);if(r.ok){save();render();renderPC();}},
  evgenci:()=>{const go=()=>{closeModal();after(toggleEvGenci(S));};if(!S.evGenci&&S.job)ask('Ev genci olursan işinden ayrılacaksın. Emin misin?','Evet',go);else go();},
  pact2:d=>after(doPrisonAct(S,d.id)),
  istart:d=>ask('Bu iş her ay para getirir ama her ay yakalanma riski var. Başlıyor musun?','Başla',()=>{closeModal();after(startIllegal(S,d.id));}),
  istop:()=>after(stopIllegal(S)),
  cardapply:d=>after(applyCard(S,d.id)),
  cardmode:d=>{const c=S.cards.find(x=>x.id===+d.id);if(c){c.mode=d.m;save();render();}},
  cardpay:d=>after(cardPayNow(S,+d.id,1e30)),
  cardclose:d=>ask('Kartı kapatmak istediğine emin misin?','Kapat',()=>{closeModal();after(cardClose(S,+d.id));}),
  payoff:d=>{const L=S.loans.find(x=>x.id===+d.id);if(L)ask(`Krediyi kapatmak için ${fmt(L.bal*(L.type==='cezaevi'?1:1.02))} ödenecek. Onaylıyor musun?`,'Öde ve kapat',()=>{closeModal();after(payOffLoan(S,+d.id));});},
  loanapply:()=>{const inp=document.querySelector('[data-loan=amt]');if(inp)loanSel.amt=inp.value;const r=applyLoan(S,loanSel.bank,loanSel.amt,loanSel.term);if(r.ok)loanSel.amt='';after(r);},
  buyopen:d=>openBuy(d.k,+d.id),
  buycash:()=>{const r=buyCtx.kind==='konut'?buyHouse(S,buyCtx.id):buyCar(S,buyCtx.id);toast(r.msg,r.ok);if(r.ok){closeModal();save();render();}},
  buyloan:()=>{const r=buyWithLoan(S,buyCtx.kind==='konut'?'konut':'araba',buyCtx.id,buySel.bank,buySel.down,buySel.term);toast(r.msg,r.ok);if(r.ok){closeModal();save();render();}},
  person:d=>openPerson(+d.id),
  pact:d=>{const r=personAct(S,+d.id,d.a);if(r.msg)toast(r.msg,r.ok);save();closeModal();render();},
  askout:d=>after(askOut(S,+d.id)),
};
document.addEventListener('click',e=>{if(Ayar.music&&!Muzik.playing&&$('title').classList.contains('hidden'))Muzik.start();const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const f=H[b.dataset.act];if(f)f(b.dataset,b);});
document.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.id==='pname'){H.start();return;}
  if((e.key==='Enter'||e.key===' ')&&e.target.classList.contains('row')&&e.target.dataset.act){e.preventDefault();e.target.click();}
});
document.addEventListener('change',e=>{const d=e.target.dataset;
  if(d.chg){galeri[d.chg]=e.target.value;render();}
  if(d.city){S.mapCity=e.target.value;save();render();}
  if(d.buy){buySel[d.buy]=e.target.value;renderBuy();}
  if(d.loan&&d.loan!=='amt'){loanSel[d.loan]=e.target.value;updateLoanQuote();}});
document.addEventListener('input',e=>{if(e.target.dataset.loan==='amt'){loanSel.amt=e.target.value;updateLoanQuote();}});

// nav ikonları
document.querySelectorAll('#nav button').forEach(b=>{const n={hayat:'house',banka:'credit-card',mulk:'building-2',ozel:'heart',is:'briefcase-business'}[b.dataset.t];b.insertAdjacentHTML('afterbegin',ic(n));});

// ---------- Android: geri tuşu, arka plana geçince kaydet ve müziği durdur ----------
(function(){
  const P=window.Capacitor&&window.Capacitor.Plugins, App=P&&P.App; if(!App) return;
  App.addListener('backButton',()=>{
    if(!$('modal').classList.contains('hidden')){
      if(pcOpen){closePC();return;}
      if(askCb||askNo){H.askno();return;}
      if(!modalLocked){closeModal();return;}
      return; // kilitli kart (olay, ölüm): seçim yapılmalı
    }
    if(!$('title').classList.contains('hidden')){App.exitApp();return;}
    if(tab!=='hayat'){tab='hayat';window.scrollTo(0,0);render();return;}
    showTitle();
  });
  App.addListener('pause',()=>{try{if(S&&S.month!=null)save();}catch(e){}Muzik.stop();});
  App.addListener('resume',()=>{if(Ayar.music&&$('title').classList.contains('hidden'))Muzik.start();});
})();

// ---------- başlat ----------
applyAnim();
S=load();
if(S&&S.v>=1){migratePrivate(S);initBank(S);initRoom(S);initAll(S);migrateHouses(S);restoreLimits(S);S.log.forEach(l=>{l.t=l.t.replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{2300}-\u{23FF}\u{FE0F}\u{200D}]+ ?/gu,'');});render();}
else{S=newGame('Halil');S.month=null;renderTop();$('view').innerHTML='';}
showTitle();
Object.assign(EV_ICON,{yks_sonuc:'graduation-cap',byb_100x:'trending-up',durusma:'gavel',infaz:'gavel',gozalti:'gavel',zam:'receipt',ayr_cokus:'trending-down',yks_plan:'book-open',kyk_basvuru:'landmark',kyk_kredi_onay:'landmark',mezuniyet:'graduation-cap',okul_cimbom:'book-open',deprem:'triangle-alert',dask_hatirlat:'house',sifir_atildi:'banknote',hastalik:'stethoscope',acil:'siren',coin_tavsiye:'coins',out_yemek:'utensils',out_aktivite:'ticket',out_tatil:'plane',out_hediye:'gift',out_cocuk:'smile',davet_yemek:'utensils',davet_aktivite:'ticket',davet_tatil:'plane',dogumgunu:'cake',cocuk_gezme:'smile',anne_telefon:'phone'});
