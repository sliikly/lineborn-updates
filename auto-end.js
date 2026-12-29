// Кінець ходу. Сам: коли використано всі атаки за хід (LBRules.attackLimit, зараз 2) або коли жодної дії вже не лишилося.
// Кнопкою «Завершити хід»: якщо ще можна атакувати, гра перепитує.
// Повідомлення «Хід ворога» показує банер ходу (anim.js). Для бота правило про атаки стоїть у bot-brain.js.
(function(){
 const PAUSE=900,IDLE=1800; // щоб гравець побачив удар; відлік починається, коли закрито вікна й картка повернулась на місце. Без дій — довше: хід міг щойно початися
 let timer=0,quietFrom=0,idle=false,told=false;
 // Хід гравця, і ніхто нічого не вибирає: ні реакцію «Переворот», ні результат кубика, ні картку для Last Chance
 const ready=()=>!window.LBTutorial?.on()&&!!phaseState?.myTurn&&!phaseState.outcome&&!$('gameView').hidden&&!(roomId&&!roomJoined)&&!pendingItemAttack()&&!state.itemChoice&&!state.lastChanceCard&&!enemyNow()?.lastChanceCard;
 const spent=()=>ready()&&(state.attackers?.length||0)>=LBRules.attackLimit(actionContext(),0);

 // ---------- що ще можна зробити ----------
 const canAttack=()=>heroZones.some(zone=>targetsNow().some(t=>canDo({type:'attack',zone,target:t.zone,targetId:t.id})));
 function itemLeft(id){
  if(!itemUsable(id))return false;
  const effect=info(id).itemEffect,own=itemHeroes().map(h=>h.id);
  if(heroItems[effect])return own.some(targetId=>canDo({type:'item',id,targetId}));
  if(effect==='soul')return own.some(targetId=>own.some(donorId=>canDo({type:'item',id,targetId,donorId,amount:5})));
  return effect==='secret'||canDo({type:'item',id}); // «Секрет» дивиться в руку противника: онлайн її тут немає, тому правила не питаємо
 }
 const cardLeft=id=>info(id).type==='item'?itemLeft(id):zones.some(zone=>canDo({type:'play',id,zone}));
 const fieldLeft=zone=>!!state.field[zone]&&(zone.startsWith('hero')?canDo({type:'rest',zone})||heroBonusReady(zone):!weaponBan(state.field[zone],zone));
 const movesLeft=()=>canAttack()||[...state.hand,...state.rest.filter(Boolean)].some(cardLeft)||zones.some(fieldLeft)
  ||state.hand.length>0&&canDo({type:'discard',id:state.hand[0]})
  ||stormTargets().some(targetId=>canDo({type:'stormHeal',targetId}))
  ||eligibleTargets('heal').some(targetId=>canDo({type:'comboHeal',targetId}))||eligibleTargets('cleanse').some(targetId=>canDo({type:'comboCleanse',targetId}));

 // ---------- завершення саме ----------
 const busy=()=>actionBusy||dragActive||dragHoming||!!document.querySelector('dialog[open]')||idle&&!weaponPopup.hidden;
 function stop(){clearInterval(timer);timer=0;told=false;}
 function tick(){
  if(!spent()&&!(idle&&ready())){stop();return;}
  if(busy()){quietFrom=Date.now();return;}
  if(idle&&!told){told=true;say(tr('Дій не лишилося: хід завершується сам.'));}
  if(Date.now()-quietFrom<(idle?IDLE:PAUSE))return;
  stop();endTurn();
 }

 // ---------- кнопка «Завершити хід» ----------
 const ask=make('dialog','exit-confirm');ask.id='endConfirm';ask.tabIndex=-1;
 ask.innerHTML='<h2>Завершити хід?</h2><p>Ти ще можеш атакувати цього ходу.</p><div class="exit-confirm-actions win-actions"><button type="button" id="endStay" class="win-main">Продовжити хід</button><button type="button" id="endAnyway">Завершити хід</button></div>';
 document.body.append(ask);
 $('endStay').onclick=()=>ask.close();
 $('endAnyway').onclick=()=>{ask.close();endTurn();};
 $('endTurn').onclick=()=>{if(!ready()||!canAttack())return endTurn();ask.showModal();ask.focus();/* щоб кнопка не підсвічувалась одразу */};

 const base=render;
 render=function(){
  base.apply(this,arguments);
  if(ask.open&&!ready())ask.close();
  idle=ready()&&!spent()&&!movesLeft();
  if(!timer&&(idle||spent())){quietFrom=Date.now();timer=setInterval(tick,100);}
 };
 // Після останньої атаки нових дій уже немає: підсвітка гасне, картки не перетягуються
 const can=canDo;
 canDo=function(a){return a.type!=='end'&&spent()?false:can(a);};
})();
