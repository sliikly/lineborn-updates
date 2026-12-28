const turnColumn=document.createElement('aside');
turnColumn.className='turn-column';
$('phaseBar').before(turnColumn);
turnColumn.append($('phaseBar'));
const counters=document.createElement('p');counters.id='placementCounts';$('phaseBar').append(counters);
const journal=document.createElement('section');journal.className='action-journal';
journal.innerHTML='<h2>Журнал дій</h2><ol id="actionLog" aria-label="Останні дії"></ol>';
turnColumn.append(journal);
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
 document.querySelectorAll('#hand .card,.player .card,#rest .card').forEach(el=>el.classList.toggle('bond-glow',!!bond&&el.dataset.kind===bond));
}
document.addEventListener('pointerover',e=>{const c=e.target.closest('.card');glowBond(c?.dataset.kind);});
document.addEventListener('pointerout',e=>{const c=e.target.closest('.card');if(c&&!c.contains(e.relatedTarget))glowBond(null);});
document.addEventListener('focusin',e=>glowBond(e.target.closest('.card')?.dataset.kind));
document.addEventListener('focusout',()=>glowBond(null));
const updatedRender=render;
render=function(){
 updatedRender();
 for(const z of zones){
  $(z).classList.toggle('action-ready',possibleAt(z));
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
 if(selected)glowBond(selected.split(':')[0]);
};

