// Складність бота: повзунок у вікні «Хто ходить першим?» і хід бота обраного рівня. Як бот думає — bot-brain.js, вигляд — unify.css.
(function(){
 const LEVELS=['easy','normal','hard','expert'],KEY='lineborn-bot-level';
 // Іконки — Tabler (seedling, swords, skull, crown), як і решта в грі. Частини згруповано, щоб кожна рухалась окремо
 const icons={
  easy:'<path class="leaf-a" d="M12 10a6 6 0 0 0 -6 -6h-3v2a6 6 0 0 0 6 6h3"/><path class="leaf-b" d="M12 14a6 6 0 0 1 6 -6h3v1a6 6 0 0 1 -6 6h-3"/><path d="M12 20l0 -10"/>',
  normal:'<g class="blade-b"><path d="M14.32 17.32l3.68 3.68l3 -3l-3.365 -3.365"/><path d="M10 5.5l-2 -2.5h-5v5l3 2.5"/></g><g class="blade-a"><path d="M21 3v5l-11 9l-4 4l-3 -3l4 -4l9 -11l5 0"/><path d="M5 13l6 6"/></g>',
  hard:'<path d="M12 4c4.418 0 8 3.358 8 7.5c0 1.901 -.755 3.637 -2 4.96l0 2.54a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1v-2.54c-1.245 -1.322 -2 -3.058 -2 -4.96c0 -4.142 3.582 -7.5 8 -7.5"/><path d="M10 17v3"/><path d="M14 17v3"/><g class="eyes"><path d="M8 11a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/><path d="M14 11a1 1 0 1 0 2 0a1 1 0 1 0 -2 0"/></g>',
  expert:'<g class="crown"><path d="M12 6l4 6l5 -4l-2 10h-14l-2 -10l5 4z"/></g>'
 };
 const names={easy:['Легка','часто помиляється'],normal:['Звичайна','грає впевнено'],hard:['Складна','прораховує весь хід'],expert:['Експерт','передбачає твою відповідь']};
 const svg=l=>lineIcon('class="level-icon icon-'+l+'"',icons[l]);
 const topDown=[...LEVELS].reverse();

 const box=document.createElement('div');box.id='botLevel';box.tabIndex=0;
 for(const [k,v] of Object.entries({role:'slider','aria-orientation':'vertical','aria-label':'Складність бота','aria-valuemin':1,'aria-valuemax':LEVELS.length}))box.setAttribute(k,v);
 box.innerHTML='<b class="level-title">Складність бота</b><div class="level-track"><i class="level-fill"></i>'+topDown.map(l=>'<span class="level-stop" data-level="'+l+'">'+svg(l)+'</span>').join('')
  +'<span class="level-thumb"><i class="level-ring"></i>'+LEVELS.map(svg).join('')+'</span></div><div class="level-names">'+topDown.map(l=>'<span class="level-name" data-level="'+l+'"><b>'+names[l][0]+'</b><small>'+names[l][1]+'</small></span>').join('')+'</div>';
 $('coinChoices').after(box);
 const track=box.querySelector('.level-track'),ring=box.querySelector('.level-ring');

 let level='normal';try{const saved=localStorage.getItem(KEY);if(LEVELS.includes(saved))level=saved;}catch{}
 let playing=level; // рівень поточної партії: повзунок змінює лише наступну
 const speak=()=>box.setAttribute('aria-valuetext',names[level].map(t=>LBLocale.translate(t)).join(', '));
 function show(t=LEVELS.indexOf(level)){box.style.setProperty('--t',t);box.dataset.level=level;box.setAttribute('aria-valuenow',LEVELS.indexOf(level)+1);speak();}
 function choose(next){
  if(!next||next===level)return;
  level=next;try{localStorage.setItem(KEY,level);}catch{}
  if(!motionReduced.matches)ring.animate([{transform:'scale(1)',opacity:.9},{transform:'scale(2.1)',opacity:0}],{duration:520,easing:'cubic-bezier(.16,1,.3,1)'});
 }

 // Тягнути можна кульку або будь-де по доріжці; відпустиш — кулька доїде до найближчого рівня
 let drag=null;
 function follow(y){
  const r=track.getBoundingClientRect(),half=r.width/2,span=r.height-r.width;
  const t=Math.max(0,Math.min(LEVELS.length-1,(r.bottom-half-y)/span*(LEVELS.length-1)));
  choose(LEVELS[Math.round(t)]);return t;
 }
 box.addEventListener('pointerdown',e=>{
  if(e.button||!e.isPrimary)return;
  const name=e.target.closest('.level-name');
  if(name){choose(name.dataset.level);show();return;}
  if(!e.target.closest('.level-track'))return;
  drag={id:e.pointerId,y:e.clientY,moved:false};box.setPointerCapture(e.pointerId);follow(e.clientY);show();
 });
 box.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return;
  if(!drag.moved&&Math.abs(e.clientY-drag.y)<4)return;
  drag.moved=true;box.classList.add('dragging');show(follow(e.clientY));
 });
 const drop=e=>{if(drag?.id!==e.pointerId)return;drag=null;box.classList.remove('dragging');show();};
 box.addEventListener('pointerup',drop);box.addEventListener('pointercancel',drop);
 const step=n=>{choose(LEVELS[Math.max(0,Math.min(LEVELS.length-1,LEVELS.indexOf(level)+n))]);show();};
 box.addEventListener('keydown',e=>{
  const n={ArrowUp:1,ArrowRight:1,PageUp:1,End:9,ArrowDown:-1,ArrowLeft:-1,PageDown:-1,Home:-9}[e.key];
  if(n){e.preventDefault();step(n);}
 });
 let wheeled=0;
 box.addEventListener('wheel',e=>{e.preventDefault();if(!e.deltaY||e.timeStamp-wheeled<220)return;wheeled=e.timeStamp;step(e.deltaY<0?1:-1);},{passive:false});
 document.addEventListener('lineborn-language-change',speak);
 show();

 const begin=startCoinMatch;
 startCoinMatch=()=>{window.LBPoints?.abandon();playing=level;begin();}; // нова партія замість незавершеної: та зараховується як поразка (points.js)
 window.LBBotLevel={get playing(){return playing;}};

 // Якщо «мозок» помилився, партія не зависає: бот робить найпростішу дозволену дію
 function plainMove(m){
  const p=m.players[1];
  if(p.lastChanceCard)return {type:'resolveLastChance',id:p.hand.find(id=>info(id).type!=='hero')};
  if(m.pendingAttack)return {type:'react'};
  if(p.itemChoice)return {type:'itemChoice',order:p.itemChoice.mode==='die'?p.itemChoice.cards.slice(0,1):p.itemChoice.cards};
  return {type:'end'};
 }
 // «Експерт» думає довше, тож в окремому потоці (bot-worker.js). Доки він думає, у botTimer лежить від'ємне число: закрили партію чи почали нову — його там уже немає, і відповідь не потрібна
 let worker=null,asked=0;
 function askWorker(m,done){
  const mine=botTimer=-(++asked),answer=a=>{if(botTimer!==mine)return;botTimer=null;if(testMatch===m&&botMode)done(a);};
  try{
   worker??=new Worker('bot-worker.js');
   worker.onmessage=e=>{if(e.data.id!==mine)return;if(e.data.error)console.error('Бот:',e.data.error);answer(e.data.error?()=>LBBrain.think(m,1,'hard'):()=>e.data.action);};
   worker.onerror=e=>{console.error('Бот:',e.message);worker=null;answer(()=>LBBrain.think(m,1,'expert'));}; // потік не запустився: думаємо тут
   worker.postMessage({id:mine,match:JSON.parse(JSON.stringify(m)),seat:1,level:'expert'});
  }catch(e){console.error('Бот:',e);answer(()=>LBBrain.think(m,1,'expert'));}
 }
 botMove=function(){
  botTimer=null;const m=testMatch;if(!botMode||m.winner!==null)return;
  if(playing==='expert')askWorker(m,run=>move(m,run));else move(m,()=>LBBrain.think(m,1,playing));
 };
 function move(m,choose){
  const own=m.turn===1&&!m.pendingAttack;
  try{const a=choose();if(!a)return;LBRules.act(m,1,a);}
  catch(e){console.error('Бот:',e);LBRules.act(m,1,plainMove(m));}
  if(own)selected=null;syncTest();render();
  if(own)say(m.turn===0?'Бот завершив хід. Твоя черга.':'Бот виконує дію.');
 }
})();
