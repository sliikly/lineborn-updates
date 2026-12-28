// Фонова музика: «меню» (головне меню, Колекція) і «партія». Файли — public/music (робить їх tools/sounds/make-music.mjs), гучність — Налаштування → Звук (prefs.music, prefs.musicVolume).
// Грає через той самий вихід, що й звуки (sound.js). Мелодія крутиться без шва: у файлі по PAD с запасу з обох боків, коло — між ними.
(function(){
 const PAD=.25,TRACKS={menu:24*4*60/80,battle:32*4*60/108}; // довжина кола в секундах: такти × 4 долі × 60 / темп
 const files=new Map(),resume={menu:0};let bus=null,duckGain=null,now=null,asked='';
 const on=()=>prefs.music!==false,volume=()=>Number(prefs.musicVolume??50);
 const $=id=>document.getElementById(id);
 function output(){
  const ctx=window.LBSound?.context;if(!ctx)return null;
  if(!bus){bus=ctx.createGain();duckGain=ctx.createGain();bus.gain.value=0;bus.connect(duckGain).connect(ctx.destination);level();}
  return ctx;
 }
 const loudness=()=>on()?Math.pow(Math.min(100,Math.max(0,volume()))/100,1.6)*.8:0; // 50% — тихо позаду звуків гри
 function level(){if(bus)bus.gain.setTargetAtTime(loudness(),bus.context.currentTime,.05);update();}
 function load(name){
  if(!files.has(name))files.set(name,fetch('music/'+name+'.mp3').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>output().decodeAudioData(b)).catch(()=>{files.delete(name);return null;}));
  return files.get(name);
 }
 const wanted=()=>!on()||!volume()||document.visibilityState==='hidden'?'':gameOpen()?'battle':'menu'; // згорнута гра мовчить
 function stop(fade){
  if(!now)return;const {name,src,gain,ctx,since,from}=now,t=ctx.currentTime;now=null;
  if(name in resume)resume[name]=(from+t-since)%TRACKS[name]; // меню продовжує з того самого місця, партія починає спочатку
  gain.gain.cancelScheduledValues(t);gain.gain.setValueAtTime(gain.gain.value,t);gain.gain.linearRampToValueAtTime(0,t+fade);src.stop(t+fade+.05);
 }
 async function update(){
  const name=wanted();if(name===asked)return;asked=name;
  stop(name?1.4:.5);if(!name)return;
  const ctx=output();if(!ctx){asked='';return;}
  const buffer=await load(name);if(!buffer||asked!==name||now)return;
  const src=ctx.createBufferSource(),gain=ctx.createGain(),t=ctx.currentTime,from=resume[name]||0;
  src.buffer=buffer;src.loop=true;src.loopStart=PAD;src.loopEnd=PAD+TRACKS[name];gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(1,t+(name==='menu'?2.5:1.6));
  src.connect(gain).connect(bus);src.start(t,PAD+from);now={name,src,gain,ctx,since:t,from};
 }
 // Перемога чи поразка: музика ненадовго відступає, щоб було чути фанфари
 function duck(delay=0,ms=3200){if(!duckGain)return;const g=duckGain.gain,t=duckGain.context.currentTime+delay/1000;g.cancelScheduledValues(t);g.setTargetAtTime(.2,Math.max(0,t-.15),.12);g.setTargetAtTime(1,t+ms/1000,.6);}
 window.LBMusic={level,duck,get playing(){return now?.name||'';},get position(){return now?(now.from+now.ctx.currentTime-now.since)%TRACKS[now.name]:0;},get gain(){return bus?bus.gain.value:0;}};
 for(const id of ['gameView','mainMenu'])if($(id))new MutationObserver(update).observe($(id),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',update);
 update();
})();
