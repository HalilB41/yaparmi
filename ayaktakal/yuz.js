// ==== AYAKTA KAL - ÇİZİLMİŞ PROFİL YÜZLERİ ====
// Her kişi için isim/kimlik tohumundan tutarlı bir yüz üretir.
'use strict';

const FACE_SKIN=['#F3D0B0','#E8BC96','#D9A57D','#C08560','#A06A47','#7A4E33'];
const FACE_HAIR=['#2E211B','#3B2A20','#5A3B26','#7B5233','#A87B4F','#1F1A2E','#8C3F28'];
const FACE_BG=['#ECE6F7','#E0EFF5','#E1F1E7','#FBEEDD','#F7E3E4','#EDEAE2'];
const FACE_SHIRT=['#5B3F94','#22789E','#23784A','#C9741F','#B3343C','#3A3346','#8C8798'];
function seedNum(str){let h=2166136261;for(const c of String(str)){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}

// o: {g:'e'|'k', age, mood(0-100), tough:bool, dead:bool}
function faceSVG(seed,o){
  o=o||{}; const r=mulberry32(seedNum(seed)); const pk=a=>a[Math.floor(r()*a.length)];
  const g=o.g||(r()<0.5?'e':'k'), age=o.age==null?30:o.age;
  const skin=pk(FACE_SKIN), bg=pk(FACE_BG), shirt=pk(FACE_SHIRT);
  let hair=pk(FACE_HAIR);
  if(age>=65) hair='#E4E1E6'; else if(age>=55) hair='#B8B4BC'; else if(age>=45&&r()<0.6) hair='#6E6870';
  const style=Math.floor(r()*4);
  let s=`<circle cx="20" cy="20" r="20" fill="${bg}"/>`;
  // omuzlar
  s+=`<path d="M5 40 q1 -10 15 -11 q14 1 15 11Z" fill="${o.tough&&r()<0.5?'#1F1A2E':shirt}"/>`;
  if(g==='k'&&style<2) s+=`<path d="M10.4 15 q-2 7 .2 13 l3.4 -1 q-1 -6 .4 -11Z M29.6 15 q2 7 -.2 13 l-3.4 -1 q1 -6 -.4 -11Z" fill="${hair}"/>`; // omuz hizası saç
  if(g==='k'&&style>=2) s+=`<path d="M10.2 15 q-2.4 11 .4 19 l4.2 -1.6 q-1.4 -7 .2 -16Z M29.8 15 q2.4 11 -.4 19 l-4.2 -1.6 q1.4 -7 -.2 -16Z" fill="${hair}"/>`; // uzun saç, yanlardan
  s+=`<rect x="17" y="25" width="6" height="5" fill="${skin}"/>`;
  s+=`<ellipse cx="20" cy="18" rx="8.6" ry="9.6" fill="${skin}"/>`;
  s+=`<circle cx="11.6" cy="19" r="1.6" fill="${skin}"/><circle cx="28.4" cy="19" r="1.6" fill="${skin}"/>`;
  // saç
  const bald=g==='e'&&(age>=55?r()<0.6:r()<0.12);
  if(g==='e'){
    if(bald) s+=`<path d="M11.4 17 q0 -4 2 -5 v4Z M28.6 17 q0 -4 -2 -5 v4Z" fill="${hair}"/>`;
    else if(style===0) s+=`<path d="M11.2 17 q-1 -9 8.8 -9.6 q9.8 .6 8.8 9.6 q-2 -5 -8.8 -5 q-6.8 0 -8.8 5Z" fill="${hair}"/>`;
    else if(style===1) s+=`<path d="M11.4 16 q0 -8 8.6 -8.4 q8.6 .4 8.6 8.4 q-3 -3 -8.6 -3.4 q-5.6 .4 -8.6 3.4Z" fill="${hair}" opacity=".85"/>`;
    else if(style===2){s+=`<path d="M11 17 q-2 -10 9 -10.4 q11 .4 9 10.4 q-1 -3 -3 -4 q-2 3 -6 2 q-4 1 -6 -2 q-2 1 -3 4Z" fill="${hair}"/>`;}
    else s+=`<path d="M11 16 q1 -9 9 -9 q9 0 9 9 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2 l-2 -2 l-2 2Z" fill="${hair}"/>`;
  } else {
    if(style===3) s+=`<circle cx="20" cy="7.6" r="4" fill="${hair}"/>`;
    s+=`<path d="M10.8 19 q-1.6 -11 9.2 -11.6 q10.8 .6 9.2 11.6 q-1 -5 -4 -6.6 q-4 2.6 -11 1.6 q-2.6 1.6 -3.4 5Z" fill="${hair}"/>`;
  }
  if(o.tough&&r()<0.35) s+=`<path d="M10.6 13 q9.4 -9 18.8 0 v1.4 h-18.8Z" fill="#1F1A2E"/><rect x="9" y="13.4" width="13" height="2" rx="1" fill="#1F1A2E"/>`; // bere
  // kaşlar ve gözler (ruh hali)
  const mood=o.mood==null?60:o.mood, sad=mood<35;
  s+=sad?`<path d="M14 14.6 l4 1 M26 14.6 l-4 1" stroke="${hair==='#E4E1E6'?'#9A96A0':hair}" stroke-width="1.2" stroke-linecap="round"/>`
        :`<path d="M14 14.4 h4 M22 14.4 h4" stroke="${hair==='#E4E1E6'?'#9A96A0':hair}" stroke-width="1.2" stroke-linecap="round"/>`;
  const glasses=age>=50?r()<0.7:r()<0.15, shades=o.tough&&r()<0.3;
  if(shades) s+=`<rect x="13" y="16" width="6.4" height="3.6" rx="1.4" fill="#1F1A2E"/><rect x="20.6" y="16" width="6.4" height="3.6" rx="1.4" fill="#1F1A2E"/><path d="M19.4 17.4 h1.2" stroke="#1F1A2E"/>`;
  else {
    s+=`<circle cx="16.4" cy="17.8" r="1.1" fill="#1F1A2E"/><circle cx="23.6" cy="17.8" r="1.1" fill="#1F1A2E"/>`;
    if(glasses) s+=`<circle cx="16.4" cy="17.8" r="2.9" fill="none" stroke="#3A3346" stroke-width=".8"/><circle cx="23.6" cy="17.8" r="2.9" fill="none" stroke="#3A3346" stroke-width=".8"/><path d="M19.3 17.8 h1.4" stroke="#3A3346" stroke-width=".8"/>`;
  }
  s+=`<path d="M20 19 q-1 3 .4 3.4" stroke="#00000033" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  // kırışıklık
  if(age>=45) s+=`<path d="M15.6 11.6 h8.8" stroke="#00000022" stroke-width=".7"/>`;
  if(age>=60) s+=`<path d="M14.6 21.6 q1 1.6 0 3 M25.4 21.6 q-1 1.6 0 3" stroke="#00000022" stroke-width=".7" fill="none"/>`;
  // sakal / bıyık
  if(g==='e'&&age>=18){const b=r();
    if(b<0.25) s+=`<path d="M12.2 20 q.6 8 7.8 8.6 q7.2 -.6 7.8 -8.6 q-1 3 -3.4 4 q-4.4 -1.4 -8.8 0 q-2.4 -1 -3.4 -4Z" fill="${hair}" opacity=".9"/>`;
    else if(b<0.5) s+=`<path d="M16.4 23 q3.6 -1.6 7.2 0 q-3.6 .8 -7.2 0Z" fill="${hair}"/>`;}
  // ağız
  s+=mood>=60?`<path d="M17.4 24.2 q2.6 2 5.2 0" stroke="#7A3B2E" stroke-width="1" fill="none" stroke-linecap="round"/>`
    :sad?`<path d="M17.4 25.4 q2.6 -1.8 5.2 0" stroke="#7A3B2E" stroke-width="1" fill="none" stroke-linecap="round"/>`
    :`<path d="M17.6 24.8 h4.8" stroke="#7A3B2E" stroke-width="1" stroke-linecap="round"/>`;
  if(o.tough&&r()<0.3) s+=`<path d="M24.4 11.8 l2 5" stroke="#9E5A4A" stroke-width=".8"/>`; // yara izi
  return `<svg class="face${o.dead?' dead':''}" viewBox="0 0 40 40" aria-hidden="true">${s}</svg>`;
}
