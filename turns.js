function stormSettingEnabled(){try{return JSON.parse(localStorage.getItem('lineborn-preferences')||'{}').storm===true;}catch{return false;}}
let testMatch=LBRules.match(0,[getActiveDeck()],false,stormSettingEnabled()),phaseState=null;
function syncTest(){state=testMatch.players[0];phaseState={phase:testMatch.phase,cycles:testMatch.cycles,myTurn:testMatch.turn===0,specialUsed:testMatch.specialUsed,drawn:testMatch.drawn,storm:testMatch.storm,stormEnabled:testMatch.stormEnabled,outcome:testMatch.winner===null?null:{won:testMatch.winner===0,reason:testMatch.winReason}};}
const stormTargets=()=>[...Object.values(state.field||{}),...(state.rest||[])].filter(id=>id&&info(id).type==='hero').filter(id=>heroHp(id).hp<heroHp(id).max);
function stormRender(){
 const storm=phaseState.storm,rule=storm&&LBRules.stormRules.find(r=>r.id===storm.id);$('stormBanner').hidden=!rule;if(!rule)return;
 $('stormTitle').textContent=rule.kind+' · '+rule.name;$('stormText').textContent=rule.description;
 const button=$('stormHealButton'),targets=storm.id==='heal20'?stormTargets():[];button.hidden=!phaseState.myTurn||!!state.stormHealUsed||!targets.length;button.textContent=tr('Відновити 20 ХП');
 button.onclick=()=>pickHero({title:'Шторм · Відновлення',text:'До 20 ХП одному своєму Герою, не вище максимуму.',icon:ringIcon('heal'),effect:id=>healText(id,20),action:targetId=>({type:'stormHeal',targetId}),alive:()=>!state.stormHealUsed&&stormTargets().length>0});
}
function phaseRender(){if(!phaseState)return;const p=phaseState;$('phaseNumber').textContent=p.phase;$('phaseToken').setAttribute('aria-label','Фаза '+p.phase);$('cycleCount').textContent='Завершено циклів: '+p.cycles;$('turnOwner').textContent=p.waitStart?'Чекаємо…':p.myTurn?'Твій хід':'Хід ворога';$('drawCount').textContent=p.drawn+' / '+(p.storm?.id==='draw2'?2:p.phase===3?2:1);$('specialInfo').textContent=p.phase===2?'Спеціальна дія недоступна':'Спеціальна дія '+(p.specialUsed?0:1)+'/1';$('deck').disabled=true;$('toDeck').hidden=!selected||!state.hand.includes(selected);$('toDeck').textContent='Скинути в смітник';$('toDeck').disabled=!p.myTurn||p.phase===2||p.specialUsed;$('endTurn').textContent=p.myTurn?'Завершити хід':'Пропустити хід';$('endTurn').classList.toggle('skip-turn',!p.myTurn);document.querySelectorAll('#hand .card,#rest .card,.player .slot button').forEach(b=>b.disabled=!p.myTurn);stormRender();}
function testAction(a){try{LBRules.act(testMatch,a.type==='end'?testMatch.turn:0,a);selected=null;syncTest();render();say(a.type==='end'?'Хід передано. Добір виконано автоматично.':'Дію виконано.');}catch(e){say(e.message);}}
// Дія гравця: в онлайні її виконує сервер, інакше — правила тут
const doAction=a=>roomId?sendAction(a):testAction(a);
const play=(id,zone)=>doAction({type:'play',id,zone}),discard=id=>doAction({type:'discard',id}),endTurn=()=>doAction({type:'end'});
function reset(){if(roomId)return;testMatch=LBRules.match(0,[getActiveDeck()],false,stormSettingEnabled());selected=null;syncTest();render();say('');}
$('toDeck').onclick=()=>selected&&discard(selected);$('endTurn').onclick=()=>endTurn();$('reset').onclick=reset;syncTest();
document.addEventListener('lineborn-language-change',phaseRender);
