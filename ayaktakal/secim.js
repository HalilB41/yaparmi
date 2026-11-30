// ==== AYAKTA KAL - SEÇİMLER ====
// Partiler tamamen kurgusaldır. İlk seçim oyunun 1. yılında, sonra 5 yılda bir.
// Mevcut hükümet kazanırsa yüksek enflasyon sürer; değişirse enflasyon yıldan yıla azar azar düşer.
'use strict';

const PARTIES=[
  {id:'cinar',name:'Çınar Partisi',policy:'gevsek',color:'#C9741F',slogan:'"Büyüme durmayacak"'},
  {id:'pusula',name:'Pusula Partisi',policy:'siki',color:'#22789E',slogan:'"Önce istikrar"'},
  {id:'kopru',name:'Köprü Partisi',policy:'siki',color:'#23784A',slogan:'"Herkes için refah"'},
  {id:'fener',name:'Fener Partisi',policy:'siki',color:'#7A5DB5',slogan:'"Yeni bir başlangıç"'},
];
const partyById=id=>PARTIES.find(p=>p.id===id);
const ELECTION_FIRST=5; // Haziran 2027
function initPolitics(s){
  if(!s.gov){s.gov='cinar';s.govSince=0;}
  if(s.infAnchor==null) s.infAnchor=0.24;
  if(s.nextElection==null){s.nextElection=ELECTION_FIRST;while(s.nextElection<s.month)s.nextElection+=60;}
}
// her yıl başında çağrılır: enflasyonun yöneldiği seviye hükümet politikasına göre kayar
function politicsYear(s){
  const p=partyById(s.gov);
  if(p.policy==='siki') s.infAnchor=Math.max(0.08,s.infAnchor-rnd(0.05,0.09));
  else s.infAnchor=Math.min(0.32,s.infAnchor+rnd(-0.01,0.025));
}
function electionDue(s){return s.month===s.nextElection;}
addEvents([
  {id:'secim',forced:true,neutral:true,
    text:s=>{const g=partyById(s.gov);return `Seçim günü! ${g.name} ${Math.round((s.month-s.govSince)/12)||'1'} yıldır iktidarda, yıllık enflasyon %${Math.round(s.yearlyInf*100)}. Oyunu kime vereceksin?`;},
    ch:[...PARTIES.map(p=>({t:p.name,sub:s=>(s.gov===p.id?'<span class="govtag">Mevcut hükümet</span> ':'')+p.slogan,f:s=>runElection(s,p.id)})),{t:'Sandığa gitme',f:s=>runElection(s,null)}]},
]);
function runElection(s,vote){
  const inc=s.gov;
  let pInc=clamp(0.55-(s.yearlyInf-0.2)*1.3,0.2,0.65);
  if(vote===inc) pInc+=0.03; else if(vote) pInc-=0.03;
  let winner=inc;
  if(!chance(pInc)){const others=PARTIES.filter(p=>p.id!==inc);winner=(vote&&vote!==inc&&chance(0.4))?vote:pick(others).id;}
  // oy oranları
  const share={}; let rest=100; const w=Math.round(rnd(40,53)); share[winner]=w; rest-=w;
  const others=PARTIES.filter(p=>p.id!==winner);
  others.forEach((p,i)=>{const v=i===others.length-1?rest:Math.round(rest*rnd(0.35,0.6));share[p.id]=v;rest-=v;});
  s.lastElection={month:s.month,share,winner};
  s.nextElection=s.month+60;
  const W=partyById(winner);
  let m;
  if(winner===inc) m=`Seçimi %${w} ile yine ${W.name} kazandı. Politikalar aynen devam edecek.`;
  else {s.gov=winner;s.govSince=s.month;m=`Seçimi %${w} ile ${W.name} kazandı! Yeni hükümet ${W.policy==='siki'?'enflasyonu yavaş yavaş düşürmeyi':'büyümeyi'} hedefliyor.`;}
  if(vote) s.happy+=vote===winner?6:-4;
  log(s,m,'info'); return m;
}
