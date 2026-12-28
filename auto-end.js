// Автозавершення ходу: коли використано всі атаки за хід (LBRules.attackLimit, зараз 2), хід переходить до противника сам.
// Повідомлення «Хід противника» показує банер ходу (anim.js). Для бота те саме правило стоїть у bot-brain.js.
(function(){
 const PAUSE=900; // щоб гравець побачив удар; відлік починається, коли закрито вікно монети й картка повернулась на місце
 let timer=0,quietFrom=0;
 // Атак більше немає, і ніхто нічого не вибирає: ні реакцію «Переворот», ні результат кубика, ні картку для Last Chance
 function spent(){
  if(!phaseState?.myTurn||phaseState.outcome||$('gameView').hidden||(roomId&&!roomJoined))return false;
  if(pendingItemAttack()||state.itemChoice||state.lastChanceCard||enemyNow()?.lastChanceCard)return false;
  return (state.attackers?.length||0)>=LBRules.attackLimit(actionContext(),0);
 }
 const busy=()=>actionBusy||dragActive||dragHoming||!!document.querySelector('#attackCoinDialog[open],#itemDialog[open],#chanceDialog[open]');
 function stop(){clearInterval(timer);timer=0;}
 function tick(){
  if(!spent()){stop();return;}
  if(busy()){quietFrom=Date.now();return;}
  if(Date.now()-quietFrom<PAUSE)return;
  stop();endTurn();
 }
 const base=render;
 render=function(){base.apply(this,arguments);if(!timer&&spent()){quietFrom=Date.now();timer=setInterval(tick,100);}};
 // У цю мить нових дій уже немає: підсвітка гасне, картки не перетягуються
 const can=canDo;
 canDo=function(a){return a.type!=='end'&&spent()?false:can(a);};
})();
