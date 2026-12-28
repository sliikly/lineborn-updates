// Pointer dragging moves cards and declares attacks, including touch and pen input.
let dragCandidate=null,dragActive=null,suppressDragClick=false;
let armedBurst=null;
function armBurst(zone,id,targets=null){armedBurst={zone,id,revision:roomRevision,targets};$(zone).classList.add('burst-armed');say(targets?tr('БЗ готовий: перетягни Героя Голема на одну з обраних цілей.'):'БЗ готовий: перетягни Героя '+info(id).bond+' на ціль. '+info(id).bonus);}
function clearBurst(){armedBurst=null;document.querySelectorAll('.burst-armed').forEach(el=>el.classList.remove('burst-armed'));}
function burstReady(candidate){return candidate.mode==='attack'&&armedBurst?.zone==='weapon'+candidate.zone.slice(-1)&&armedBurst.id===state.field[armedBurst.zone]&&(!roomId||armedBurst.revision===roomRevision);}
function dragClearTargets(){document.querySelectorAll('.drag-valid,.drag-over').forEach(el=>el.classList.remove('drag-valid','drag-over'));}
function dragChoices(candidate){
 if(info(candidate.id)?.type==='item')return itemDragChoices(candidate);
 if(candidate.mode==='attack')return heroZones.flatMap(zone=>{
  const id=enemyNow()?.field[zone],armed=burstReady(candidate),selected=armed?armedBurst.targets:null;
  if(selected&&!selected.some(t=>t.zone===zone&&t.id===id))return [];
  const other=selected?.find(t=>t.zone!==zone),action={type:'attack',zone:candidate.zone,target:zone,targetId:id,...(armed?{useBonus:true}:{}),...(other?{target2:other.zone,targetId2:other.id}:{})};
  const position=zone==='hero0'?'P1':zone==='hero1'?'P2':'P3';
  const actual=[...document.querySelectorAll('.opponent .formation .slot')].find(slot=>slot.dataset.position===position)||document.querySelectorAll('.opponent .formation .slot')[zones.indexOf(zone)];
  return id&&actual&&canDo(action)?[{el:actual,action}]:[];
 });
 return zones.flatMap(zone=>{
  const action={type:'play',id:candidate.id,zone},el=$(zone);
  return canDo(action)?[{el,action}]:[];
 });
}
function dragFaceStyle(source,clone){
 const originals=[source,...source.querySelectorAll('*')],copies=[clone,...clone.querySelectorAll('*')];
 originals.forEach((el,i)=>{const css=getComputedStyle(el);for(const prop of ['font-size','line-height','padding','gap','border-width'])copies[i].style.setProperty(prop,css.getPropertyValue(prop));
  if(el.classList.contains('card-art')){copies[i].style.height=css.height;copies[i].style.flex='0 0 auto';}
 });
}
function dragGhost(candidate){
 const sourceRect=candidate.card.getBoundingClientRect(),ghost=document.createElement('div');
 ghost.className='drag-ghost';ghost.setAttribute('aria-hidden','true');ghost.style.width=(sourceRect.width+(candidate.weapon?.getBoundingClientRect().width||0)+10)+'px';ghost.style.height=sourceRect.height+'px';
 const main=candidate.card.cloneNode(true);main.removeAttribute('id');main.draggable=false;
 dragFaceStyle(candidate.card,main);
 const sourceScale=sourceRect.width/(candidate.card.offsetWidth||sourceRect.width);
 Object.assign(main.style,{left:'0px',top:'0px',width:candidate.card.offsetWidth+'px',height:candidate.card.offsetHeight+'px',transform:`scale(${sourceScale})`,transformOrigin:'top left'});
 ghost.append(main);
 if(candidate.weapon){const wr=candidate.weapon.getBoundingClientRect(),other=candidate.weapon.cloneNode(true);other.draggable=false;
  dragFaceStyle(candidate.weapon,other);
  const weaponScale=wr.width/(candidate.weapon.offsetWidth||wr.width);
  Object.assign(other.style,{left:(wr.left-sourceRect.left)+'px',top:(wr.top-sourceRect.top)+'px',width:candidate.weapon.offsetWidth+'px',height:candidate.weapon.offsetHeight+'px',transform:`scale(${weaponScale})`,transformOrigin:'top left'});
  ghost.append(other);
 }
 const label=document.createElement('span');label.className='drag-label';label.textContent=candidate.mode==='attack'?'Відпусти на Герої противника':'Відпусти на підсвіченому місці';ghost.append(label);
 document.body.append(ghost);return ghost;
}
function dragPosition(active,x,y){
 active.x=x-active.offsetX;active.y=y-active.offsetY;
 const tilt=Math.max(-5,Math.min(5,(x-active.lastX)*.6));active.lastX=x;
 active.ghost.style.transform=`translate3d(${active.x}px,${active.y}px,0) rotate(${tilt}deg)`;
}
// Герой повертається після атаки: доки його копія летить додому, картка на полі лишається блідою (рендер створює її заново)
let dragHoming=null;
function dragMarkHoming(){
 if(!dragHoming)return;
 for(const [zone,id] of [[dragHoming.zone,dragHoming.id],['weapon'+dragHoming.zone.slice(-1),dragHoming.weapon?.dataset.cardId]]){const card=$(zone)?.querySelector('.card');if(card&&card.dataset.cardId===id)card.classList.add('drag-source');}
}
function dragEndHoming(){dragHoming=null;document.querySelectorAll('.player .slot .drag-source').forEach(el=>el.classList.remove('drag-source'));}
function dragEndVisual(active){active.card.classList.remove('drag-source');active.weapon?.classList.remove('drag-source');active.ghost.remove();dragClearTargets();}
function dragReset(){
 if(dragActive){dragEndVisual(dragActive);dragActive=null;}
 dragCandidate=null;dragClearTargets();
}
// Картка летить з-під курсора назад на своє місце
function dragFlyBack(active){
 const r=active.card.getBoundingClientRect();
 const anim=active.ghost.animate([{transform:`translate3d(${active.x}px,${active.y}px,0) rotate(0deg)`},{transform:`translate3d(${r.left}px,${r.top}px,0) rotate(0deg)`}],{duration:motionReduced.matches?1:210,easing:'ease-out',fill:'forwards'});
 // таймер — на випадок, коли вікно не малює кадрів (згорнуте чи перекрите): копія картки не має лишитися на екрані
 Promise.race([anim.finished.catch(()=>{}),new Promise(r=>setTimeout(r,450))]).then(()=>dragEndVisual(active));
}
// Скасувати перетягування, поки кнопку миші ще тримають: далі рух миші нічого не робить, а відпускання не вважається кліком по картці
let dragSwallow=null;
function dragCancel(){
 if(!dragCandidate)return;
 const active=dragActive;dragSwallow=dragCandidate.pointerId;
 try{dragCandidate.card.releasePointerCapture(dragSwallow);}catch{}
 dragCandidate=null;dragActive=null;dragClearTargets();
 if(active)dragFlyBack(active);
}
// Esc скасовує лише перетягування; вікно виходу (nav.js) відкриє наступний Esc
window.addEventListener('keydown',e=>{if(e.key!=='Escape'||!dragCandidate)return;e.preventDefault();e.stopImmediatePropagation();dragCancel();},true);
// Відкрилося вікно (кінець партії, вихід…) — картку вже не тягнемо
new MutationObserver(()=>{if(dragCandidate&&document.querySelector('dialog[open]'))dragCancel();}).observe(document.body,{attributes:true,attributeFilter:['open'],subtree:true});
// Права кнопка під час перетягування не відкриває огляд картки
document.addEventListener('contextmenu',e=>{if(!dragCandidate)return;e.preventDefault();e.stopImmediatePropagation();},true);
document.addEventListener('pointerdown',e=>{
 if(e.button===0)dragSwallow=null;
 if(e.button!==0||e.isPrimary===false||dragCandidate||dragActive||$('gameView').hidden||phaseState?.outcome)return;
 const card=e.target.closest('#hand .card,#rest .card,.player .formation .slot .card.type-hero');
 if(!card||card.closest('.opponent'))return;
 const slot=card.closest('.player .formation .slot'),zone=slot?.id,mode=zone?'attack':'play';
 const id=card.dataset.cardId;if(!id)return;
 const candidate={card,id,mode,zone,weapon:mode==='attack'?$('weapon'+zone.slice(-1)).querySelector('.card'):null,startX:e.clientX,startY:e.clientY,pointerId:e.pointerId,match:roomId||testMatch,revision:roomRevision};
 if(!dragChoices(candidate).length)return;
 e.preventDefault();
 dragCandidate=candidate;
},{capture:true});
document.addEventListener('pointermove',e=>{
 if(!dragCandidate||e.pointerId!==dragCandidate.pointerId)return;
 if(!dragActive){
  if(Math.hypot(e.clientX-dragCandidate.startX,e.clientY-dragCandidate.startY)<7)return;
  if((roomId||testMatch)!==dragCandidate.match||!dragCandidate.card.isConnected){dragReset();return;}
  clearTargeting();selected=null;
  const c=dragCandidate,r=c.card.getBoundingClientRect();
  dragActive={...c,offsetX:c.startX-r.left,offsetY:c.startY-r.top,lastX:e.clientX,choices:dragChoices(c),ghost:dragGhost(c),card:c.card,weapon:c.weapon};
  if(!dragActive.choices.length){dragReset();return;}
  c.card.classList.add('drag-source');c.weapon?.classList.add('drag-source');
  dragActive.choices.forEach(item=>item.el.classList.add('drag-valid'));
  try{c.card.setPointerCapture(e.pointerId);}catch{}
 }
 e.preventDefault();dragPosition(dragActive,e.clientX,e.clientY);
 if(dragActive.choices.some(item=>!item.el.isConnected)){
  dragClearTargets();dragActive.choices=dragChoices(dragActive);
  dragActive.choices.forEach(item=>item.el.classList.add('drag-valid'));
  const live=document.querySelector('.player .formation .slot [data-card-id="'+dragActive.id+'"],#hand [data-card-id="'+dragActive.id+'"],#rest [data-card-id="'+dragActive.id+'"]');
  if(live){dragActive.card=live;live.classList.add('drag-source');}
 }
 const under=document.elementFromPoint(e.clientX,e.clientY);
 const hit=dragActive.choices.find(item=>item.el===under||item.el.contains(under));
 dragActive.choices.forEach(item=>item.el.classList.toggle('drag-over',item===hit));
 dragActive.target=hit||null;
},{capture:true});
document.addEventListener('pointerup',e=>{
 if(dragSwallow===e.pointerId){dragSwallow=null;suppressDragClick=true;setTimeout(()=>suppressDragClick=false,60);return;}
 if(!dragCandidate||e.pointerId!==dragCandidate.pointerId)return;
 if(!dragActive){dragCandidate=null;return;}
 e.preventDefault();suppressDragClick=true;setTimeout(()=>suppressDragClick=false,60);
 const active=dragActive,target=active.target,sourceRect=active.card.getBoundingClientRect();
 dragCandidate=null;dragActive=null;dragClearTargets();
 if(!target||(roomId||testMatch)!==active.match||(roomId&&roomRevision!==active.revision)||!canDo(target.action)){
  dragFlyBack(active);return;
 }
 const r=target.el.getBoundingClientRect(),x=r.left+(r.width-sourceRect.width)/2,y=r.top+(r.height-sourceRect.height)/2;
 const start=`translate3d(${active.x}px,${active.y}px,0) rotate(0deg)`,end=`translate3d(${x}px,${y}px,0) rotate(${active.mode==='attack'?7:0}deg)`;
 const anim=active.ghost.animate([{transform:start},{transform:end}],{duration:motionReduced.matches?1:200,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
 anim.finished.catch(()=>{}).then(()=>{
  if((roomId||testMatch)!==active.match||roomId&&roomRevision!==active.revision||!canDo(target.action)){dragEndVisual(active);return;}
  if(active.mode==='attack'){
   if(target.action.useBonus)clearBurst();
   dragHoming=active;
   doAction(target.action);
   dragMarkHoming();
   const back=active.ghost.animate([{transform:end},{transform:`translate3d(${sourceRect.left}px,${sourceRect.top}px,0) rotate(0deg)`}],{duration:motionReduced.matches?1:230,easing:'cubic-bezier(.1,.6,.25,1)',fill:'forwards'});
   back.finished.catch(()=>{}).then(()=>{if(dragHoming===active)dragEndHoming();dragEndVisual(active);});
  }else{
   motionHandledMove(active.id,motionRect(active.ghost.querySelector('.card')));
   if(target.action.type==='itemStart')startItem(target.action.id);else doAction(target.action);
   dragEndVisual(active);
  }
 });
},{capture:true});
document.addEventListener('pointercancel',()=>{if(dragActive){suppressDragClick=true;setTimeout(()=>suppressDragClick=false,60);}dragReset();},{capture:true});
document.addEventListener('click',e=>{if(suppressDragClick){e.preventDefault();e.stopImmediatePropagation();suppressDragClick=false;}},true);
window.addEventListener('blur',dragReset);
for(const id of ['endTurn','reset','menuButton'])$(id).addEventListener('click',clearBurst);
const dragRender=render;
render=function(){dragRender();dragMarkHoming();if(armedBurst){if(!phaseState?.myTurn||state.field[armedBurst.zone]!==armedBurst.id||(roomId&&roomRevision!==armedBurst.revision))clearBurst();else $(armedBurst.zone)?.classList.add('burst-armed');}};
