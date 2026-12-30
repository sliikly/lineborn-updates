// Choose a side before a fair toss; create the match only after its result.
// Те саме вікно працює на початку онлайн-партії: один із гравців обирає сторону, кидає сервер, результат бачать обидва.
const coinDialog=document.createElement('dialog');
coinDialog.id='coinDialog';coinDialog.setAttribute('aria-labelledby','coinTitle');
coinDialog.innerHTML=`<h2 id="coinTitle">Хто ходить першим?</h2>
 <p id="coinRule"></p>
 <div class="coin-stage" aria-hidden="true"><div id="coin3d" class="coin3d"></div></div>
 <div id="coinChoices"><button data-side="0"><span class="coin-thumb coin-head coin-thumb-new"><img src="coin/Joop.png" alt=""></span>Joop · head</button><button data-side="1"><span class="coin-thumb coin-tail coin-thumb-new"><img src="coin/X.png" alt=""></span>X · tails</button></div>
 <p id="coinResult" role="status" aria-live="polite">Обидві сторони мають шанс 50%.</p>
 <div id="coinCount" role="status" hidden></div>
 <div class="win-actions"><button id="coinCancel">До меню</button></div>`;
document.body.append(coinDialog);
// 3D-монета Lineborn: відео, відрендерене з моделі, і нерухомі боки PNG
const coin3d=new LinebornCoin($('coin3d'),'coin/');
coinDialog.addEventListener('close',()=>coin3d.reset('Joop')); // поза вікном відео не грає
let coinFromGame=false; // відкрито кнопкою «Нова гра»: поточна партія чекає, доки не почнеться нова
let coinRun=0,coinWinner=null,coinLog='';
const coinSide=side=>side===0?'Joop (head)':'X (tails)';
// Чистий вигляд вікна: mine — сторону обирає цей гравець
function coinReady(mine,rule,status){
 coinRun++;coinWinner=null;if(motionReduced.matches)coin3d.reset('Joop');else coin3d.spin();coinDialog.classList.remove('coin-tossing');
 $('coinRule').textContent=rule;$('coinResult').textContent=status;$('coinChoices').hidden=!mine;$('coinCount').hidden=true;
 coinDialog.querySelectorAll('[data-side]').forEach(b=>b.disabled=false);
}
function openCoin(){
 clearTargeting();coinFromGame=botMode&&!$('gameView').hidden;
 if(coinFromGame){clearTimeout(botTimer);botTimer=null;}else{stopBot();menuOpen();}
 $('coinCancel').textContent=coinFromGame?'Повернутися до гри':'До меню';coinDialog.classList.remove('coin-online');
 coinReady(true,'Вгадаєш сторону монети — починаєш ти, інакше — бот.','Обидві сторони мають шанс 50%.');
 if(coinFromGame&&window.LBPoints?.atStake())$('coinResult').textContent='Нова партія зарахує поточну як поразку: −50 очок.';
 coinDialog.showModal();
}
function tossCoin(choice){
 if(coinDialog.querySelector('[data-side]').disabled)return;
 coinDialog.querySelectorAll('[data-side]').forEach(b=>b.disabled=true);
 $('coinResult').textContent='Твій вибір: '+coinSide(choice)+'. Підкидаємо…';
 if(onlineToss)return tossOnline(choice);
 const roll=crypto.getRandomValues(new Uint32Array(1))[0]%2;
 return landCoin(roll,choice===roll?0:1).then(ok=>ok&&countdown()).then(go=>{if(go)startCoinMatch();});
}
// Монета падає стороною roll; winner: 0 — починає цей гравець, 1 — суперник. true — кидок показано до кінця
async function landCoin(roll,winner){
 const run=coinRun,side=roll===0?'Joop':'X';coinWinner=winner;
 coinDialog.classList.add('coin-tossing');window.LBSound?.play('coin-toss');
 if(!motionReduced.matches&&await coin3d.toss(side)===null||run!==coinRun||!coinDialog.open)return false;
 if(motionReduced.matches)coin3d.reset(side); // анімації вимкнено: одразу результат
 window.LBSound?.play('coin-land');
 coinDialog.classList.remove('coin-tossing');$('coinChoices').hidden=true;
 coinLog='Монета: '+coinSide(roll)+'. '+(coinWinner===0?'Ти ходиш першим.':onlineToss?'Суперник ходить першим.':'Бот ходить першим.');
 $('coinResult').textContent=coinLog;return true;
}
// Після монети партія починається сама: 3, 2, 1. false — вікно тим часом закрили
async function countdown(){
 const run=coinRun,box=$('coinCount');box.hidden=false;
 for(let n=3;n;n--){
  box.textContent=n;window.LBSound?.play('card-tap',{rate:n===1?1.25:1});
  if(!motionReduced.matches)box.animate([{opacity:0,scale:1.9},{opacity:1,scale:.94,offset:.3},{opacity:1,scale:1,offset:.75},{opacity:.25,scale:.8}],{duration:800,easing:'ease-out',fill:'both'});
  await new Promise(done=>setTimeout(done,800));
  if(run!==coinRun||!coinDialog.open)return false;
 }
 return true;
}

// ---------- онлайн ----------
// null — монету не кидаємо. data — стан після кидка: стіл покаже його, коли гравець побачить результат
let onlineToss=null;
// Викликає applyRoom (online.js) на кожен новий стан кімнати. true — стан поки не показувати
function onlineCoin(data){
 if(data.toss&&data.joined&&!data.outcome){
  if(!onlineToss){
   onlineToss={data:null};coinDialog.classList.add('coin-online');$('coinCancel').textContent='До меню';
   if(data.toss.mine)coinReady(true,'Вгадаєш сторону монети — починаєш ти, інакше — суперник.','Обидві сторони мають шанс 50%.');
   else coinReady(false,'Монету кидає суперник. Вгадає сторону — починає він, інакше — ти.','Чекаємо на вибір суперника…');
   LBPoints.versus(data);clearTargeting();if(!coinDialog.open)coinDialog.showModal();
  }
  return false;
 }
 if(!onlineToss)return false;
 if(!data.coin||data.outcome){closeOnlineCoin();return false;}
 const first=!onlineToss.data;onlineToss.data=data;
 if(first)showOnlineCoin(data.coin);
 return true;
}
async function showOnlineCoin(coin){
 const toss=onlineToss,n=side=>side==='Joop'?0:1;
 if(!coin.mine)$('coinResult').textContent='Вибір суперника: '+coinSide(n(coin.side))+'. Підкидаємо…';
 await landCoin(n(coin.result),coin.first?0:1);
 await countdown();if(onlineToss===toss)startOnlineMatch();
}
async function tossOnline(choice){
 const toss=onlineToss;await sendAction({type:'toss',side:choice===0?'Joop':'X'});
 if(onlineToss!==toss||toss.data)return;
 coinDialog.querySelectorAll('[data-side]').forEach(b=>b.disabled=false);$('coinResult').textContent=$('status').textContent; // не вдалося надіслати: можна обрати ще раз
}
function closeOnlineCoin(){if(!onlineToss)return;onlineToss=null;LBPoints.versus(null);coinRun++;coin3d.reset('Joop');coinDialog.close();}
function startOnlineMatch(){const data=onlineToss?.data;closeOnlineCoin();if(data){applyRoom(data);say(coinLog);}}
coinDialog.querySelectorAll('[data-side]').forEach(b=>b.onclick=()=>tossCoin(Number(b.dataset.side)));
// Партія з ботом; рівень бота додає bot-levels.js
let startCoinMatch=()=>{
 testMatch=LBRules.match(coinWinner,[getActiveDeck(),botDeckCounts()],false,stormSettingEnabled());
 testMatch.log??=[];testMatch.log.unshift({seat:coinWinner,phase:1,cycle:1,text:coinLog});
 stopBot();selected=null;syncTest();LBWindows.closeAll();botMode=true;startTest();render();say(coinLog);
};
function cancelCoin(){if(onlineToss){$('exitOnline').click();return;}coinRun++;coin3d.reset('Joop');coinDialog.close();if(coinFromGame)render();else menuOpen();}
$('coinCancel').onclick=cancelCoin;
coinDialog.addEventListener('cancel',e=>{e.preventDefault();cancelCoin();});
$('botGame').onclick=openCoin;
const resetBeforeCoin=$('reset').onclick;
$('reset').onclick=()=>{if(botMode)openCoin();else resetBeforeCoin();};

// A cosmetic reveal of the authoritative combat roll: this never rolls again.
function showAttackCoin(result,actor){
 document.querySelector('.attack-coin-result')?.remove();window.LBSound?.play('coin-toss',{volume:.7});window.LBSound?.play('coin-land',{volume:.8,delay:700});
 const el=document.createElement('div');el.className='attack-coin-result';el.setAttribute('role','status');
 const coins=result.split(' + ');for(const side of coins){const img=document.createElement('img');img.src=side==='Joop'?'coin/Joop.png':'coin/X.png';img.alt='';el.append(img);if(!motionReduced.matches)img.animate([{transform:'rotateY(0deg)'},{transform:'rotateY(1080deg)'}],{duration:750,easing:'ease-out'});}
 const label=document.createElement('span');label.textContent=LBLocale.translate(actor+' · Монета: '+result);el.append(label);document.body.append(el);
 setTimeout(()=>el.classList.add('leaving'),2400);setTimeout(()=>el.remove(),2650);
}
