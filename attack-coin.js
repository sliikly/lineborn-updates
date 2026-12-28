// Монета в атаці: гравець сам підкидає монету кнопкою «Підкинути», а не гра автоматично.
// Результат, як і раніше, визначають правила (server/model.js) у момент підкидання; тут лише керування й 3D-анімація.
// Доки монета летить, стіл чекає (LBDice.hold у dice.js), інакше він видав би результат раніше за неї. Підключено після coin.js: showAttackCoin звідти
// Журнал дій: локально testMatch.log, онлайн window.roomLog (як у motion.js). Ним користується й кубик (dice.js)
const gameLog=()=>roomId?(window.roomLog||[]):(testMatch?.log||[]);
// Нові записи після before. Журнал зберігає лише 100 останніх рядків, тож за його довжиною їх не видно: шукаємо, де закінчується старий журнал
function newLog(before){
 const now=gameLog(),same=(a,b)=>a&&b&&a.text===b.text&&a.seat===b.seat&&a.phase===b.phase&&a.cycle===b.cycle;
 for(let cut=0;cut<=before.length;cut++)if(before.slice(cut).every((e,i)=>same(e,now[i])))return now.slice(before.length-cut);
 return now;
}
(function(){
 const $=id=>document.getElementById(id);
 const dlg=document.createElement('dialog');dlg.id='attackCoinDialog';
 dlg.innerHTML=`<h2 id="acTitle">Монета атаки</h2><p id="acText"></p><div id="acCoin" class="ac-coin"></div>
  <p id="acResult" role="status" aria-live="polite"></p>
  <div class="ac-buttons win-actions"><button id="acToss" type="button" class="win-main">Підкинути</button><button id="acCancel" type="button">Скасувати</button></div>`;
 document.body.append(dlg);
 let coin=null;const getCoin=()=>coin??=new LinebornCoin($('acCoin'),'coin/');
 dlg.addEventListener('close',()=>coin?.reset('Joop'));

 const coinsFor=a=>{const wid=state.field['weapon'+a.zone.slice(-1)];return wid?LBRules.coinCount(info(wid),a.useBonus):0;}; // скільки монет кине атака

 function coinFromLog(before){const L=newLog(before);for(let i=L.length-1;i>=0;i--){const t=L[i]?.text||'';const r=/атакує|БГ «/.test(t)&&t.match(/Монета: ((?:Joop|X)(?: \+ (?:Joop|X))*)/);if(r)return r[1];}return null;}
 // БГ «Збільшувач Сили» й «Сон»: ті самі монети, але без удару
 const bonusCoin=a=>{const id=a.type==='heroBonus'&&state.field[a.zone],kind=id&&info(id).heroBonus;return ['power','dream'].includes(kind)?kind:'';};
 const bonusResult=before=>{const t=newLog(before).findLast(e=>e?.text?.includes('БГ «'))?.text||'',hit=t.match(/\+(\d+) ХіТ/);return hit?'+'+hit[1]+' ХіТ':t.includes('спить')?'Герой спить цей хід':'звичайний удар';};
 // маленьку автоматичну монетку для власної атаки не показуємо: гравець уже побачив кидок
 let mute=false;
 const baseShow=window.showAttackCoin;
 showAttackCoin=function(result,actor){if(mute&&actor==='Ти')return;return baseShow.apply(this,arguments);};

 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 function ask(a,n,run){
  return new Promise(done=>{
   const kind=bonusCoin(a);
   $('acTitle').textContent=kind?'БГ «'+LBRules.heroBonuses[kind].name+'»':n>1?'Монети атаки ('+n+')':'Монета атаки';
   $('acText').textContent=kind==='power'?'Кожен Joop — +10 ХіТ, X закінчує кидки.':kind==='dream'?'Два Joop — +20 ХіТ, два X — Герой спить цей хід.':'Joop — бонус спрацює, X — ні.';
   $('acResult').textContent='';$('acToss').hidden=false;$('acToss').disabled=false;$('acCancel').hidden=false;
   getCoin().reset('Joop');if(!motionReduced.matches)coin.spin();
   let busy=false;
   $('acCancel').onclick=()=>{if(busy)return;dlg.close();done();};
   dlg.oncancel=e=>{e.preventDefault();if(!busy){dlg.close();done();}};
   $('acToss').onclick=async()=>{
    if(busy)return;busy=true;$('acToss').disabled=true;$('acCancel').hidden=true;$('acResult').textContent='Підкидаємо…';
    const before=gameLog().slice();let result=null;LBDice.hold();
    try{await run(a);result=coinFromLog(before);if(result)await land(result.split(' + '),before);} // null — атаку відхилено або противник ще обирає реакцію: результат покаже маленька монета
    finally{dlg.close();mute=!!result;try{LBDice.release();}finally{mute=false;}done();}
   };
   async function land(sides,before){
    for(let i=0;i<sides.length;i++){
     if(sides.length>1)$('acResult').textContent=kind==='power'?'Монета '+(i+1)+'…':'Монета '+(i+1)+' з '+sides.length+'…'; // скільки кидків матиме Збільшувач Сили, наперед не видно
     if(motionReduced.matches){coin.reset(sides[i]);await wait(250);} // анімації вимкнено: монета одразу показує сторону
     else{if(i>0){coin.spin();await wait(250);}window.LBSound?.play('coin-toss');await coin.toss(sides[i]);}
     window.LBSound?.play('coin-land');
     if(sides.length>1)await wait(450);
    }
    $('acResult').textContent='Монета: '+sides.join(' + ')+(kind?' — '+bonusResult(before)+'.':sides.every(s=>s==='X')?' — не пощастило.':' — Joop!');
    $('acToss').hidden=true;await wait(1300);
   }
   dlg.showModal();$('acToss').focus();
  });
 }
 const wrap=orig=>function(a){
  if(!['attack','heroBonus'].includes(a?.type)||dlg.open)return orig.apply(this,arguments);
  const n=a.type==='attack'?coinsFor(a):bonusCoin(a)?1:0;if(!n)return orig.apply(this,arguments);
  const self=this,args=arguments;return ask(a,n,()=>orig.apply(self,args));
 };
 testAction=wrap(testAction);
 sendAction=wrap(sendAction);
})();
