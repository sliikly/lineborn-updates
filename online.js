let onlineOpponent=null;
let roomId=null,roomRevision=-1,actionBusy=false,pollBusy=false,pollTimer=null,localState=null,netGeneration=0,roomHasState=false;
const memoryTokens=new Map();
const localRender=render;
const opponentOriginal=document.querySelector('.opponent').innerHTML;
function readSession(id){try{return localStorage.getItem('lineborn-session-'+id)||memoryTokens.get(id)||'';}catch{return memoryTokens.get(id)||'';}}
function saveSession(id,token){if(!token)return;memoryTokens.set(id,token);try{localStorage.setItem('lineborn-session-'+id,token);}catch{}}
// Код останньої кімнати: незавершену партію вікно «Онлайн» запропонує продовжити (lobby.js). Завершену забуваємо разом із ключем
const lastRoom=()=>{try{return localStorage.getItem('lineborn-last-room')||'';}catch{return '';}};
function keepRoom(id){try{localStorage.setItem('lineborn-last-room',id);}catch{}setTimeout(()=>window.LBShell?.saveData?.(),150);}
function forgetRoom(id){memoryTokens.delete(id);try{localStorage.removeItem('lineborn-session-'+id);if(lastRoom()===id)localStorage.removeItem('lineborn-last-room');}catch{}}
// Онлайн іде через спільний сервер (supabase/functions/game), тож грати можна з різних комп'ютерів.
// room — кімната, ключ якої додати до запиту; зазвичай вона вже є в адресі. Помилка сервера має status і code, без зв'язку їх немає
async function api(path,body,room=path.match(/^\/api\/rooms\/(\w{6})/)?.[1]){
 if(!window.LBServer)throw Error('Онлайн-сервер ще не підключено.');
 const headers={'X-Lineborn-Version':window.LBVersion},token=room&&readSession(room);
 if(body!==undefined)headers['Content-Type']='application/json';if(token)headers['X-Lineborn-Session']=token;if(window.LBAccount?.token)headers['X-Lineborn-Account']=LBAccount.token;
 let res,data;
 try{res=await fetch(window.LBServer+'/functions/v1/game'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});data=await res.json();}
 catch{throw Error('Немає зв’язку із сервером. Перевір інтернет.');}
 if(data.code==='update')window.LBRequired?.check();
 if(!res.ok)throw Object.assign(Error(data.error||'Помилка з’єднання.'),{status:res.status,code:data.code});
 return data;
}
// Прямий запит до бази (функції в supabase/migrations): дешевий, місячного ліміту сервера не витрачає. Сам сервер кличемо лише на дії
async function rpc(name,args={}){
 const res=await fetch(window.LBServer+'/rest/v1/rpc/'+name,{method:'POST',headers:{'Content-Type':'application/json',apikey:window.LBServerKey},body:JSON.stringify(args),signal:AbortSignal.timeout(12000)});
 if(!res.ok)throw Error('Помилка з’єднання.');return res.json();
}
const roomChanged=async()=>await rpc('room_revision',{p_room:roomId,p_session:readSession(roomId)})!==roomRevision;
// Таймер, якого не сповільнює згорнуте вікно: сховану сторінку браузер будить раз на хвилину, а гравець, що чекає, має озиватися щосекунди-дві. У потоці (Worker) цього обмеження немає
const later=(()=>{
 let worker=null,n=0;const jobs=new Map();
 try{worker=new Worker(URL.createObjectURL(new Blob(['onmessage=e=>setTimeout(()=>postMessage(e.data[0]),e.data[1])'],{type:'text/javascript'})));worker.onmessage=e=>{const run=jobs.get(e.data);jobs.delete(e.data);run?.();};worker.onerror=()=>{worker=null;for(const run of jobs.values())setTimeout(run);jobs.clear();};}catch{}
 return (run,ms)=>{if(!worker){const id=setTimeout(run,ms);return ()=>clearTimeout(id);}const id=++n;jobs.set(id,run);worker.postMessage([id,ms]);return ()=>jobs.delete(id);}; // повертає «скасувати»
})();
let opponentNick='',opponentAway=false,waitingForMe=true,lastMoveAt=Date.now(),idleLimit=3*60e3,netLost=false;
const claimButton=document.createElement('button');claimButton.id='claimWin';claimButton.type='button';claimButton.textContent='Забрати перемогу';claimButton.hidden=true;$('onlineStatus').setAttribute('data-no-translate','');claimButton.onclick=()=>sendAction({type:'claim'});$('exitOnline').before(claimButton);
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
// Скільки ще має той, на кого чекає партія; далі його суперник може забрати перемогу
const idleLeft=()=>lastMoveAt+idleLimit-Date.now();
function onlineText(){
 const t=LBLocale.t;
 if(netLost)return t('Зв’язок перервано. Повторюємо підключення…','Connection lost. Reconnecting…');
 const base=t('Онлайн · суперник: ','Online · opponent: ')+(opponentNick||t('Гість','Guest')),left=idleLeft();
 if(phaseState?.outcome)return base;
 const away=opponentAway?t(' · вийшов із партії',' · left the match'):'';
 if(waitingForMe)return base+away+(left<60e3?t(' · ходи, інакше суперник зможе забрати перемогу',' · move, or your opponent can claim the win')+(left>0?': '+clock(left):''):'');
 if(left<=0)return base+away+t(' · не ходить понад 3 хвилини',' · no move for over 3 minutes');
 return base+away+(opponentAway||left<120e3?t(' · чекаємо ще ',' · waiting ')+clock(left):'');
}
// Портрет суперника в рядку над столом (looks.js)
let faceShown='';
function onlineFace(p){const key=JSON.stringify([opponentNick,p]);if(key===faceShown)return;faceShown=key;$('onlineFace').replaceChildren(LBLooks.avatar({nick:opponentNick||'?',avatar:p?.avatar,look:p?.look}));}
function showOnline(){if(!roomId)return;const text=onlineText();if($('onlineStatus').textContent!==text)$('onlineStatus').textContent=text;claimButton.hidden=!!phaseState?.outcome||waitingForMe||netLost||idleLeft()>-1000;}
setInterval(showOnline,1000);
const opponentCard=id=>cardElement('div',id,onlineOpponent?.effects?.[id],onlineOpponent);
function opponentRender(o){
 const root=document.querySelector('.opponent');root.innerHTML=opponentOriginal;
 root.querySelectorAll('.slot').forEach((slot,i)=>{if(o.field[zones[i]])slot.replaceChildren(opponentCard(o.field[zones[i]]));});
 const piles=root.querySelectorAll('.pile');pileFace(piles[0],o.deckCount,'Колода');pileFace(piles[1],o.trash.length,'Смітник',o.trash.at(-1));
 const resting=o.rest.filter(Boolean);root.querySelector('.opponent-rest>span').textContent='Відпочинок: '+resting.length+' / 4';root.querySelector('.rest-grid').replaceChildren(...restCells(resting.map(opponentCard)));
}
function applyRoom(data){
 // Polls can overlap a just-completed move. Never roll the board back, and do not
 // rebuild an unchanged board: replacing the hand DOM every 1.5 seconds cancels
 // pointer capture and makes drag-to-play / drag-to-attack feel broken.
 if(roomHasState&&data.revision<roomRevision)return;
 if(roomHasState&&data.revision===roomRevision)return;
 if(onlineCoin(data))return; // спершу монета покаже, хто ходить першим (coin.js)
 roomHasState=true;window.roomLog=data.log||[];window.itemPending=data.pendingAttack;onlineOpponent=data.opponent;state=data.self;phaseState={phase:data.phase,cycles:data.cycles,myTurn:data.myTurn,waitStart:!!data.toss,first:data.first,specialUsed:data.specialUsed,drawn:data.drawn,storm:data.storm,stormEnabled:data.stormEnabled,outcome:data.outcome};roomRevision=data.revision;opponentAway=!!data.away;waitingForMe=data.waiting===undefined?data.myTurn:!data.waiting;lastMoveAt=Date.now()-(data.idle||0);idleLimit=data.idleLimit||idleLimit;if(selected&&!state.hand.includes(selected)&&!state.rest.includes(selected))selected=null;render();opponentRender(data.opponent);opponentNick=data.opponentNick||'';onlineFace(data.opponentFace);showOnline();
}
// Поки ходиш ти, суперник нічого не змінює: питаємо сервер рідше
function startPoll(){pollTimer?.();const quiet=phaseState?.outcome||phaseState?.myTurn&&!window.itemPending;pollTimer=later(async()=>{const gen=netGeneration;if(!roomId)return;if(!pollBusy&&!actionBusy){pollBusy=true;try{const data=await roomChanged()&&gen===netGeneration?await api('/api/rooms/'+roomId):null;if(gen===netGeneration){netLost=false;if(data)applyRoom(data);showOnline();}}catch(e){if(gen===netGeneration){netLost=true;showOnline();}}finally{if(gen===netGeneration)pollBusy=false;}}if(gen===netGeneration)startPoll();},quiet?4000:1500);}
// Двоє вже в кімнаті: відкрити стіл. Чекають на суперника у вікні «Онлайн» (lobby.js)
function enterRoom(data){if(!roomId)localState=structuredClone(state);if(data.sessionToken)saveSession(data.id,data.sessionToken);roomId=data.id;netGeneration++;actionBusy=false;pollBusy=false;roomHasState=false;roomRevision=-1;netLost=false;selected=null;LBWindows.closeAll();$('mainMenu').hidden=true;$('gameView').hidden=false;$('onlineBar').hidden=false;$('reset').hidden=true;$('helpButton').hidden=false;$('menuButton').hidden=false;$('classInfoButton').hidden=false;keepRoom(roomId);applyRoom(data);showHint();startPoll();}
function leaveRoom(){
 closeOnlineCoin();
 if(phaseState?.outcome)forgetRoom(roomId);else api('/api/rooms/'+roomId+'/leave',{}).catch(()=>{}); // суперник одразу побачить, що ми вийшли
 netGeneration++;pollTimer?.();roomId=null;actionBusy=false;pollBusy=false;roomHasState=false;roomRevision=-1;selected=null;if(localState)state=localState;localState=null;document.querySelector('.opponent').innerHTML=opponentOriginal;$('onlineBar').hidden=true;claimButton.hidden=true;syncTest();localRender();menuOpen();}
// Вікно обов'язкового вибору (кубик, Підглядач, Секрет, «Переворот») закривається, щойно гравець обрав. Якщо дія не дійшла до сервера, стан кімнати той самий
// і стіл не перемальовується, тому повертаємо вікно самі: без нього партія не йде далі
function askAgain(){if(state.itemChoice||window.itemPending)render();}
async function sendAction(action){
 if(actionBusy){say('Дію вже надсилаємо. Зачекай мить.');askAgain();return;}
 actionBusy=true;const gen=netGeneration;let failed='';
 try{const data=await api('/api/rooms/'+roomId+'/action',{revision:roomRevision,action});if(gen===netGeneration){selected=null;applyRoom(data);say(action.type==='surrender'||action.type==='claim'?'':'Дію збережено в кімнаті.');}}
 catch(e){failed=e.message;}
 finally{if(gen===netGeneration)actionBusy=false;}
 if(!failed||gen!==netGeneration)return;
 say(failed);askAgain();
 try{const fresh=await api('/api/rooms/'+roomId);if(gen===netGeneration)applyRoom(fresh);}catch{}
}
render=function(){localRender();$('endTurn').disabled=false;if(roomId){$('reset').hidden=true;$('endTurn').disabled=!phaseState.myTurn;$('endTurn').textContent=phaseState.myTurn||phaseState.waitStart?'Завершити хід':'Хід ворога';}};
$('onlineButton').onclick=()=>LBLobby.open();$('exitOnline').onclick=leaveRoom;const previousMenu=$('menuButton').onclick;$('menuButton').onclick=()=>roomId?leaveRoom():previousMenu();
document.addEventListener('lineborn-language-change',showOnline);
