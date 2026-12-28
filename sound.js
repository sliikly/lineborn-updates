// Звуки гри. Файли — public/sounds (робить їх tools/sounds/make-sounds.mjs), гучність і вимикач — Налаштування → Звук (prefs.sound, prefs.volume у ui15.js).
// Рух карток озвучують самі анімації (anim.js, opp.js, motion.js), монету — coin.js і attack-coin.js, кубик — dice.js, кінець партії — victory.js: вони кличуть LBSound.play.
// Решту (удар, лікування, ефекти, хід, комбінація, шторм) цей файл помічає сам, порівнюючи стан партії до й після кожного рендера. Правил гри він не змінює.
(function(){
 const NAMES=['hover','click','card-tap','card-draw','card-land','card-place','card-discard','item','rest','hit','hit-heavy','ko','heal','poison','freeze','shock','sleep','combo','coin-toss','coin-land','dice-throw','dice-land','turn','turn-enemy','storm','win','lose'];
 const VARY=new Set(['card-tap','card-draw','card-land','card-place','card-discard','hit','hit-heavy','poison','shock','dice-land']); // ці щоразу трохи різної висоти, щоб повтори не набридали
 const buffers=new Map(),last=new Map(),log=[];let ctx=null,master=null;
 const on=()=>prefs.sound!==false,volume=()=>Number(prefs.volume??70);

 function start(){
  if(ctx||!window.AudioContext)return;
  try{ctx=new AudioContext({latencyHint:'interactive'});}catch{return;}
  master=ctx.createGain();const limit=ctx.createDynamicsCompressor(); // кілька звуків разом не хриплять
  limit.threshold.value=-10;limit.ratio.value=8;limit.attack.value=.002;limit.release.value=.12;master.connect(limit).connect(ctx.destination);level();
  for(const name of NAMES)fetch('sounds/'+name+'.wav').then(r=>r.ok?r.arrayBuffer():Promise.reject()).then(b=>ctx.decodeAudioData(b)).then(b=>buffers.set(name,b)).catch(()=>{}); // немає файла — гра просто мовчить у цьому місці
 }
 function level(){if(master)master.gain.value=on()?Math.pow(Math.min(100,Math.max(0,volume()))/100,1.6)*1.8:0;} // 70% — звичайна гучність; слух сприймає гучність нелінійно
 // delay — мс до початку; at — елемент або координата X, звідки чути (ліворуч чи праворуч)
 function play(name,{delay=0,volume:v=1,rate=1,at=null}={}){
  if(!on()||!volume()||document.visibilityState==='hidden')return;
  start();if(!ctx)return;if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  if(name==='win'||name==='lose')window.LBMusic?.duck(delay);
  const buffer=buffers.get(name);if(!buffer)return;
  const when=ctx.currentTime+Math.max(0,delay)/1000;if(Math.abs(when-(last.get(name)??-9))<.035)return;last.set(name,when);
  const src=ctx.createBufferSource(),gain=ctx.createGain();src.buffer=buffer;src.playbackRate.value=rate*(VARY.has(name)?.95+Math.random()*.1:1);gain.gain.value=v;
  let x=typeof at==='number'?at:null;if(at?.getBoundingClientRect){const r=at.getBoundingClientRect();x=r.left+r.width/2;}
  if(x===null)src.connect(gain).connect(master);else{const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-.6,Math.min(.6,(x/innerWidth*2-1)*.6));src.connect(gain).connect(pan).connect(master);}
  src.start(when);log.push({name,t:Math.round(performance.now()+Math.max(0,delay)),v});if(log.length>300)log.shift();
 }
 // Власна монета атаки ще крутиться, а удар уже пораховано: звуки партії чекають, доки вона впаде (attack-coin.js)
 let held=null,holdTimer=0;
 function hold(){held=held||[];clearTimeout(holdTimer);holdTimer=setTimeout(release,15000);}
 function release(){clearTimeout(holdTimer);const q=held;held=null;q?.forEach(([a,b])=>compare(a,b));}
 window.LBSound={play,level,hold,release,names:NAMES,log,get context(){start();return ctx;},get ready(){return buffers.size;}};
 start();
 for(const type of ['pointerdown','pointerup','touchend','keydown'])document.addEventListener(type,()=>{start();if(ctx&&ctx.state!=='running')ctx.resume().catch(()=>{});},{capture:true,passive:true}); // у браузері звук дозволено лише після дії гравця; iPhone рахує дією відпускання пальця, а після дзвінка стан — interrupted

 /* ---------- кнопки й меню ---------- */
 document.addEventListener('click',e=>{
  if(!e.isTrusted)return;const el=e.target.closest?.('button,summary,select,label.setting,[role=button]');if(!el||el.disabled)return;
  if(el.matches('.card,.pile,.empty'))play('card-tap',{at:el});else play('click');
 },true);
 document.addEventListener('pointerover',e=>{
  if(e.pointerType!=='mouse')return;const b=e.target.closest?.('.menu-buttons button');if(b&&!b.disabled&&!b.contains(e.relatedTarget))play('hover');
 });

 /* ---------- події партії ---------- */
 const EFFECTS={poison:'poison',frozen:'freeze',shock:'shock',phaseShock:'shock',sleep:'sleep'};
 const plain=()=>motionReduced.matches; // анімації вимкнено: рух карток озвучуємо тут
 function side(p){
  const heroes=new Map(),field=new Set(),e=p?.effects||{};
  const hero=(id,rest)=>{const c=info(id);if(c.type==='hero')heroes.set(id,{rest,hp:e[id]?.hp??c.hp,lives:e[id]?.lives??c.lives??1,fx:Object.keys(EFFECTS).filter(k=>e[id]?.[k])});};
  for(const id of Object.values(p?.field||{}))if(id){field.add(id);hero(id,false);}
  for(const id of p?.rest||[])if(id)hero(id,true);
  return {heroes,field,bonuses:p?.usedHeroBonuses?.length||0,trash:[...(p?.trash||[])],hand:p?.handCount??p?.hand?.length??0};
 }
 const logText=()=>((roomId?window.roomLog:testMatch?.log)||[]).at(-1)?.text||'';
 function look(){
  const foe=enemyNow();if(!state||!foe)return null;
  return {key:roomId||testMatch,my:!!phaseState?.myTurn,over:!!phaseState?.outcome,storm:phaseState?.storm?.id||'',combo:activeClassPair(state)?.name||'',sides:[side(state),side(foe)]};
 }
 const spot=id=>document.querySelector('.formation [data-card-id="'+CSS.escape(id)+'"],#rest [data-card-id="'+CSS.escape(id)+'"],.opponent-rest [data-card-id="'+CSS.escape(id)+'"]');
 function compare(a,b){
  let busy=0; // спершу удар або Item, наслідки — трохи пізніше, щоб їх було чути окремо
  a.sides.forEach((was,i)=>{
   const now=b.sides[i],mine=i===0,added=now.trash.slice(was.trash.length);
   if(now.bonuses>was.bonuses){play('item',{volume:mine?1:.8});busy=Math.max(busy,260);} // застосовано БГ
   for(const id of added){const item=info(id).type==='item';if(item){play('item',{volume:mine?1:.8});busy=Math.max(busy,260);}else if(plain()&&!was.heroes.has(id))play('card-discard',{volume:mine?1:.6});}
   if(plain()){if(now.hand>was.hand)play('card-draw',{volume:mine?1:.5});if([...now.field].some(id=>!was.field.has(id)))play('card-place',{volume:mine?1:.8});}
  });
  a.sides.forEach((was,i)=>{
   const now=b.sides[i];
   for(const [id,h] of was.heroes){
    const n=now.heroes.get(id);
    if(!n){const own=!id.endsWith('~'),real=own?id:id.slice(0,-1);if((own?now:b.sides[1-i]).trash.includes(real)&&!(own?was:a.sides[1-i]).trash.includes(real)){play('hit-heavy',{delay:busy});play('ko',{delay:busy+130});}continue;}
    const at=spot(id),lost=h.lives>n.lives?h.hp:h.hp-n.hp;
    if(!h.rest&&n.rest)play('rest',{delay:plain()?0:220,at});
    else if(lost>0){if(lost<=5&&h.fx.includes('poison')&&/отрут/i.test(logText()))play('poison',{delay:busy,volume:.7,at});else play(lost>=40?'hit-heavy':'hit',{delay:busy,volume:lost<=10?.75:1,at});}
    else if(lost<0)play('heal',{delay:busy,volume:lost>=-5?.7:1,at});
    for(const fx of n.fx)if(!h.fx.includes(fx))play(EFFECTS[fx],{delay:busy+(lost>0?150:0),at});
   }
  });
  if(b.over)return; // перемогу й поразку озвучує victory.js
  if(a.my!==b.my)play(b.my?'turn':'turn-enemy',{delay:busy?busy+200:60});
  if(b.combo&&b.combo!==a.combo)play('combo',{delay:busy+320});
  if(b.storm&&b.storm!==a.storm)play('storm',{delay:busy+250});
 }
 let seen=null;
 function watch(){
  if($('gameView').hidden){seen=null;return;}
  let now;try{now=look();}catch{return;}
  if(seen&&now&&seen.key===now.key)try{if(held)held.push([seen,now]);else compare(seen,now);}catch(e){console.error('Звук:',e);}
  seen=now;
 }
 const baseRender=render;render=function(){baseRender.apply(this,arguments);watch();};
})();
