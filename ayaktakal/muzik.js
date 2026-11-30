// ==== AYAKTA KAL - MÜZİK VE SES EFEKTLERİ ====
// Hazır parça yok: müzik Web Audio ile çalışırken üretilir (telif derdi yok, dosya boyutu sıfır).
// Sakin bir lo-fi döngü: La hicaz dokunuşlu melodi, yumuşak akorlar, bas ve hafif ritim.
'use strict';

const SETTINGS_KEY='ayaktakal_ayar';
const Ayar=(function(){
  const def={music:true,vol:0.5,sfx:true,anim:true,confirmNext:false};
  let a=def; try{a={...def,...JSON.parse(localStorage.getItem(SETTINGS_KEY)||'{}')};}catch(e){}
  return a;
})();
function saveAyar(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(Ayar));}catch(e){}}

const Muzik=(function(){
  let ctx=null, master=null, musicBus=null, sfxBus=null, timer=null, nextT=0, step=0, playing=false;
  const BPM=78, SPB=60/BPM/2; // sekizlik süre
  const hz=n=>440*Math.pow(2,(n-69)/12);
  // La hicaz: La Si♭ Do♯ Re Mi Fa Sol
  const HICAZ=[57,58,61,62,64,65,67,69,70,73,74,76];
  const CHORDS=[[57,60,64],[62,65,69],[64,68,71],[57,60,64],[53,57,60],[62,65,69],[64,68,71],[64,68,71]]; // Am Dm E Am F Dm E E
  let mel=4;

  function init(){
    if(ctx) return true;
    const AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
    ctx=new AC(); master=ctx.createGain(); master.gain.value=1; master.connect(ctx.destination);
    musicBus=ctx.createGain(); musicBus.gain.value=0; musicBus.connect(master);
    sfxBus=ctx.createGain(); sfxBus.gain.value=0.5; sfxBus.connect(master);
    return true;
  }
  function env(g,t,a,d,peak){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+d);}
  function pad(notes,t,dur){
    const f=ctx.createBiquadFilter(); f.type='lowpass'; f.frequency.value=900; f.connect(musicBus);
    for(const n of notes) for(const det of [-6,6]){
      const o=ctx.createOscillator(), g=ctx.createGain(); o.type='triangle'; o.frequency.value=hz(n); o.detune.value=det;
      g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.035,t+0.8); g.gain.setValueAtTime(0.035,t+dur-0.6); g.gain.exponentialRampToValueAtTime(0.0001,t+dur);
      o.connect(g); g.connect(f); o.start(t); o.stop(t+dur+0.05);
    }
  }
  function bass(n,t){const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=hz(n-12);env(g,t,0.02,0.9,0.22);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+1);}
  function pluck(n,t){ // saz benzeri kısa tını
    const o=ctx.createOscillator(),g=ctx.createGain(),f=ctx.createBiquadFilter();o.type='sawtooth';o.frequency.value=hz(n);
    f.type='lowpass';f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(500,t+0.35);
    env(g,t,0.005,0.45,0.07);o.connect(f);f.connect(g);g.connect(musicBus);o.start(t);o.stop(t+0.5);
  }
  function kick(t){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(120,t);o.frequency.exponentialRampToValueAtTime(45,t+0.18);env(g,t,0.005,0.22,0.35);o.connect(g);g.connect(musicBus);o.start(t);o.stop(t+0.25);}
  let noiseBuf=null;
  function noise(t,dur,peak,freq){
    if(!noiseBuf){noiseBuf=ctx.createBuffer(1,ctx.sampleRate*0.5,ctx.sampleRate);const d=noiseBuf.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;}
    const s=ctx.createBufferSource(),g=ctx.createGain(),f=ctx.createBiquadFilter();s.buffer=noiseBuf;f.type='highpass';f.frequency.value=freq;
    env(g,t,0.003,dur,peak);s.connect(f);f.connect(g);g.connect(musicBus);s.start(t);s.stop(t+dur+0.05);
  }
  function schedule(){
    while(nextT<ctx.currentTime+0.25){
      const bar=Math.floor(step/8)%CHORDS.length, pos=step%8, t=nextT;
      if(pos===0){pad(CHORDS[bar],t,SPB*8);bass(CHORDS[bar][0],t);}
      if(pos===4) bass(CHORDS[bar][0]+(bar%2?7:0),t);
      if(pos===0||pos===5) kick(t);
      if(pos%2===1) noise(t,0.05,0.025,7000);
      if(pos===4) noise(t,0.12,0.05,1800);
      if(Math.random()<(pos%2?0.25:0.45)){mel=clamp(mel+pick([-2,-1,-1,1,1,2,0]),0,HICAZ.length-1);pluck(HICAZ[mel]+12,t);}
      step++; nextT+=SPB;
    }
  }
  function start(){
    if(!Ayar.music||!init()) return;
    if(ctx.state==='suspended') ctx.resume();
    if(playing) return; playing=true; nextT=ctx.currentTime+0.1;
    musicBus.gain.cancelScheduledValues(ctx.currentTime);
    musicBus.gain.setValueAtTime(0.0001,ctx.currentTime); musicBus.gain.exponentialRampToValueAtTime(Math.max(0.0001,Ayar.vol*0.9),ctx.currentTime+2);
    timer=setInterval(schedule,90);
  }
  function stop(){
    if(!ctx||!playing) return; playing=false; clearInterval(timer);
    musicBus.gain.cancelScheduledValues(ctx.currentTime); musicBus.gain.setTargetAtTime(0.0001,ctx.currentTime,0.3);
  }
  function setVol(v){Ayar.vol=v;saveAyar();if(ctx&&playing)musicBus.gain.setTargetAtTime(Math.max(0.0001,v*0.9),ctx.currentTime,0.1);}
  function sfx(kind){
    if(!Ayar.sfx||!init()) return; if(ctx.state==='suspended') ctx.resume();
    const t=ctx.currentTime+0.01;
    const blip=(f,dt,typ,peak,dur)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=typ||'sine';o.frequency.value=f;env(g,t+dt,0.005,dur||0.18,peak||0.18);o.connect(g);g.connect(sfxBus);o.start(t+dt);o.stop(t+dt+(dur||0.18)+0.05);};
    if(kind==='para'){blip(1318,0,'triangle',0.16,0.12);blip(1760,0.07,'triangle',0.14,0.2);}
    else if(kind==='kotu'){blip(220,0,'sine',0.25,0.3);blip(165,0.08,'sine',0.2,0.35);}
    else if(kind==='olay'){blip(880,0,'sine',0.12,0.4);blip(1320,0.06,'sine',0.08,0.5);}
    else if(kind==='tik'){blip(660,0,'triangle',0.06,0.05);}
  }
  return {start,stop,setVol,sfx,get playing(){return playing;}};
})();
