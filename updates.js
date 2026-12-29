const turnColumn=document.createElement('aside');
turnColumn.className='turn-column';
$('phaseBar').before(turnColumn);
turnColumn.append($('phaseBar'));
const counters=document.createElement('p');counters.id='placementCounts';$('phaseBar').append(counters);
const journal=document.createElement('section');journal.className='action-journal';
journal.innerHTML='<h2>Журнал дій</h2><ol id="actionLog" aria-label="Останні дії"></ol>';
turnColumn.append(journal);
// Коліщатко гортає список list лише доки курсор над областю area (разом із її заголовком), а сторінку під нею — ніколи. Браузер, почавши гортати, веде прокрутку
// далі й тоді, коли курсор уже деінде, тому гортаємо самі: плавно до goal, а щойно курсор вийшов — зупиняємось. Так працюють журнал і редактор колоди (deck-panel.js)
function wheelInside(area,list){
 let goal=0,raf=0;
 const stop=()=>{cancelAnimationFrame(raf);raf=0;};
 const step=()=>{
  const was=list.scrollTop,left=goal-was;list.scrollTop=Math.abs(left)<1.5?goal:was+left*.3;
  raf=Math.abs(left)<1.5||list.scrollTop===was?0:requestAnimationFrame(step);
 };
 area.addEventListener('wheel',e=>{
  if(e.ctrlKey)return;e.preventDefault();
  const r=area.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)return stop();
  goal=Math.max(0,Math.min(list.scrollHeight-list.clientHeight,(raf?goal:list.scrollTop)+e.deltaY));
  if(motionReduced.matches)list.scrollTop=goal;else if(!raf)raf=requestAnimationFrame(step);
 },{passive:false});
 area.addEventListener('pointerleave',stop);
}
wheelInside(journal,$('actionLog'));
function actionContext(){
 if(roomId)return {preview:true,players:[state,onlineOpponent],turn:phaseState.myTurn?0:1,firstPlayer:phaseState.first===false?1:0,phase:phaseState.phase,cycles:phaseState.cycles,specialUsed:phaseState.specialUsed,drawn:phaseState.drawn,storm:phaseState.storm,stormEnabled:phaseState.stormEnabled,pendingAttack:window.itemPending};
 return testMatch;
}
function tryAction(a){const {log,...now}=actionContext(),preview=structuredClone(now);preview.preview=true;LBRules.act(preview,0,a);}
function canDo(a){
 if(a.type==='itemStart')return itemUsable(a.id);
 if(phaseState?.outcome||(!phaseState?.myTurn&&a.type!=='resolveLastChance')||(roomId&&!roomJoined))return false;
 try{tryAction(a);return true;}catch{return false;}
}
// Чому дію зараз не дозволено — словами правил. Порожньо — дозволено
function whyNot(a){if(canDo(a))return '';if(roomId&&!roomJoined)return 'Зачекай на другого гравця.';try{tryAction(a);}catch(e){return e.message;}return 'Зараз ця дія недоступна.';}
function enemyNow(){return roomId?onlineOpponent:testMatch.players[1];}
function targetsNow(){const e=enemyNow();return heroZones.filter(z=>e?.field[z]).map(z=>({zone:z,id:e.field[z]}));}
function weaponActions(zone){
 const heroZone='hero'+zone.slice(-1);
 return [{type:'bonus',zone},...targetsNow().flatMap(t=>[
 {type:'attack',zone:heroZone,target:t.zone,targetId:t.id},
 {type:'bonus',zone,target:t.zone},
 {type:'attack',zone:heroZone,target:t.zone,targetId:t.id,useBonus:true}
 ])];
}
function possibleAt(zone){
 if(selected)return canDo({type:'play',id:selected,zone});
 if(zone.startsWith('weapon')&&state.field[zone]&&weaponActions(zone).some(canDo))return true;
 if(zone.startsWith('hero')&&(canDo({type:'rest',zone})||heroBonusReady(zone)))return true;
 return [...state.hand,...state.rest.filter(Boolean)].some(id=>canDo({type:'play',id,zone}));
}
function glowBond(kind){
 const c=cards[kind],bond=!c?null:c.type==='weapon'?c.bondKey:Object.keys(cards).find(k=>cards[k].bondKey===kind);
 document.querySelectorAll('#hand .card,.player .card,#rest .card').forEach(el=>{
  const on=!!bond&&el.dataset.kind===bond;if(on===el.classList.contains('bond-glow'))return;
  const from=on?'':getComputedStyle(el).translate;el.classList.toggle('bond-glow',on);
  if(on)el.getAnimations().forEach(a=>{if(a.id==='bond-rest')a.cancel();});
  else if(from&&from!=='none'&&!motionReduced.matches)el.animate([{translate:from},{translate:'0 0'}],{duration:320,easing:'ease-in-out'}).id='bond-rest'; // пара м'яко опускається, а не падає
 });
}
document.addEventListener('pointerover',e=>{const c=e.target.closest('.card');glowBond(c?.dataset.kind);});
document.addEventListener('pointerout',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))glowBond(null);});
document.addEventListener('focusin',e=>glowBond(e.target.closest('.card')?.dataset.kind));
document.addEventListener('focusout',()=>glowBond(null));
// Місця, куди стане картка під курсором (рука й Зона Відпочинку): мерехтять лише вони (unify.css). Вибрану картку показує .available, ту, що несуть, — .drag-valid
let aimedCard=null;
function showPlaces(id){
 aimedCard=id||null;const fits=!!aimedCard&&!selected&&info(aimedCard).type!=='item';
 for(const z of zones)$(z).classList.toggle('place-ready',fits&&canDo({type:'play',id:aimedCard,zone:z}));
}
const handOrRest=el=>{const ring=el.closest?.('#actionRing')&&actionRing.at();if(ring&&!zones.includes(ring.place))return ring.id;return el.closest?.('#hand .card,#rest .card')?.dataset.cardId||null;}; // над кружечками картки з руки місця теж видно
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const id=handOrRest(e.target);if(id!==aimedCard)showPlaces(id);});
document.documentElement.addEventListener('pointerleave',()=>showPlaces(null));
document.addEventListener('focusin',e=>{if(e.target.matches(':focus-visible'))showPlaces(handOrRest(e.target));});
const updatedRender=render;
render=function(){
 updatedRender();
 for(const z of zones){
  $(z).classList.toggle('action-ready',phoneScreen.matches&&possibleAt(z)); // на телефоні курсора немає: місця видно завжди
  $(z).classList.toggle('available',!!selected&&canDo({type:'play',id:selected,zone:z}));
 }
 const plays=state.played||{hero:0,weapon:0},limit=phaseState.storm?.id==='onePlay'?1:phaseState.cycles===0&&phaseState.phase===1?2:1,heroLimit=phaseState.storm?.id==='onePlay'?1:2;
 counters.textContent='Викладено: Герої\u00a0'+plays.hero+'/'+heroLimit+' · Зброя\u00a0'+(state.weaponBlock?'— Блок':plays.weapon+'/'+limit);
 $('rest').classList.toggle('action-ready',zones.some(zone=>canDo({type:'rest',zone})));
 $('toDeck').classList.toggle('action-ready',!!selected&&canDo({type:'discard',id:selected}));
 $('endTurn').classList.toggle('action-ready',!$('endTurn').disabled);
 const entries=roomId?(window.roomLog||[]):(testMatch.log||[]).map(e=>({...e,actor:e.seat===0?'Ти':botMode?'Бот':'Противник'}));
 const list=$('actionLog'),key=JSON.stringify(entries);
 if(list.dataset.key!==key){
  list.dataset.key=key;list.replaceChildren(...entries.slice().reverse().map(e=>{
   const li=document.createElement('li');li.className=e.actor==='Ти'?'log-self':'log-opponent';li.textContent=e.actor+': '+e.text;li.title='Цикл '+e.cycle+', фаза '+e.phase;return li;
  }));
 }
 showPlaces(state.hand.includes(aimedCard)||state.rest.includes(aimedCard)?aimedCard:null);
 if(selected)glowBond(selected.split(':')[0]);
};

