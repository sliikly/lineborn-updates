let onlineOpponent=null;
let roomId=null,roomRevision=-1,roomJoined=false,actionBusy=false,pollBusy=false,pollTimer=null,localState=null,netGeneration=0,roomHasState=false;
const memoryTokens=new Map();
const localRender=render;
const opponentOriginal=document.querySelector('.opponent').innerHTML;
function readSession(id){try{return localStorage.getItem('lineborn-session-'+id)||memoryTokens.get(id)||'';}catch{return memoryTokens.get(id)||'';}}
function saveSession(id,token){if(!token)return;memoryTokens.set(id,token);try{localStorage.setItem('lineborn-session-'+id,token);}catch{}}
// Онлайн іде через спільний сервер (supabase/functions/game), тож грати можна з різних комп'ютерів.
async function api(path,body){if(!window.LBServer)throw Error('Онлайн-сервер ще не підключено.');const headers=body===undefined?{}:{'Content-Type':'application/json'},room=path.match(/^\/api\/rooms\/(\w{6})/);if(room){const token=readSession(room[1]);if(token)headers['X-Lineborn-Session']=token;}if(window.LBAccount?.token)headers['X-Lineborn-Account']=LBAccount.token;let res,data;try{res=await fetch(window.LBServer+'/functions/v1/game'+path,{method:body===undefined?'GET':'POST',headers,body:body===undefined?undefined:JSON.stringify(body),signal:AbortSignal.timeout(12000)});data=await res.json();}catch{throw Error('Немає зв’язку із сервером. Перевір інтернет.');}if(!res.ok)throw Error(data.error||'Помилка з’єднання.');return data;}
// Дешеве «чи змінилося щось?» прямо в базі: сама функція викликається лише на ходи, щоб не витрачати її місячний ліміт
async function roomChanged(){const res=await fetch(window.LBServer+'/rest/v1/rpc/room_revision',{method:'POST',headers:{'Content-Type':'application/json',apikey:window.LBServerKey},body:JSON.stringify({p_room:roomId,p_session:readSession(roomId)}),signal:AbortSignal.timeout(12000)});if(!res.ok)throw Error('Помилка з’єднання.');return await res.json()!==roomRevision;}
let opponentNick='',opponentAway=false,waitingForMe=true,lastMoveAt=Date.now(),idleLimit=3*60e3,netLost=false;
const claimButton=document.createElement('button');claimButton.id='claimWin';claimButton.type='button';claimButton.textContent='Забрати перемогу';claimButton.hidden=true;$('onlineStatus').setAttribute('data-no-translate','');claimButton.onclick=()=>sendAction({type:'claim'});$('exitOnline').before(claimButton);
const clock=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');};
// Скільки ще має той, на кого чекає партія; далі його суперник може забрати перемогу
const idleLeft=()=>lastMoveAt+idleLimit-Date.now();
function onlineText(){
 const t=LBLocale.t;
 if(netLost)return t('Зв’язок перервано. Повторюємо підключення…','Connection lost. Reconnecting…');
 if(!roomJoined)return t('Код кімнати: ','Room code: ')+roomId+t(' · очікуємо другого гравця',' · waiting for the second player');
 const base=t('Онлайн · суперник: ','Online · opponent: ')+(opponentNick||t('Гість','Guest')),left=idleLeft();
 if(phaseState?.outcome)return base;
 const away=opponentAway?t(' · вийшов із партії',' · left the match'):'';
 if(waitingForMe)return base+away+(left<60e3?t(' · ходи, інакше суперник зможе забрати перемогу',' · move, or your opponent can claim the win')+(left>0?': '+clock(left):''):'');
 if(left<=0)return base+away+t(' · не ходить понад 3 хвилини',' · no move for over 3 minutes');
 return base+away+(opponentAway||left<120e3?t(' · чекаємо ще ',' · waiting ')+clock(left):'');
}
function showOnline(){if(!roomId)return;const text=onlineText();if($('onlineStatus').textContent!==text)$('onlineStatus').textContent=text;claimButton.hidden=!roomJoined||!!phaseState?.outcome||waitingForMe||netLost||idleLeft()>-1000;}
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
 if(roomHasState&&data.revision===roomRevision&&data.joined===roomJoined)return;
 if(onlineCoin(data))return; // спершу монета покаже, хто ходить першим (coin.js)
 roomHasState=true;window.roomLog=(data.log||[]).map(e=>({...e,text:String(e.text??'').replaceAll('Кремеч','Крімер').replaceAll('повне лікування','лікування')}));window.itemPending=data.pendingAttack;onlineOpponent=data.opponent;state=data.self;phaseState={phase:data.phase,cycles:data.cycles,myTurn:data.myTurn,waitStart:!!data.toss,first:data.first,specialUsed:data.specialUsed,drawn:data.drawn,storm:data.storm,stormEnabled:data.stormEnabled,outcome:data.outcome};roomRevision=data.revision;roomJoined=data.joined;opponentAway=!!data.away;waitingForMe=data.waiting===undefined?data.myTurn:!data.waiting;lastMoveAt=Date.now()-(data.idle||0);idleLimit=data.idleLimit||idleLimit;if(selected&&!state.hand.includes(selected)&&!state.rest.includes(selected))selected=null;render();opponentRender(data.opponent);opponentNick=data.opponentNick||'';showOnline();$('copyInvite').hidden=roomJoined;
}
// Поки ходиш ти, суперник нічого не змінює: питаємо сервер рідше
function startPoll(){clearTimeout(pollTimer);const quiet=roomJoined&&(phaseState?.outcome||phaseState?.myTurn&&!window.itemPending);pollTimer=setTimeout(async()=>{const gen=netGeneration;if(!roomId)return;if(!pollBusy&&!actionBusy){pollBusy=true;try{const data=await roomChanged()&&gen===netGeneration?await api('/api/rooms/'+roomId):null;if(gen===netGeneration){netLost=false;if(data)applyRoom(data);showOnline();}}catch(e){if(gen===netGeneration){netLost=true;showOnline();}}finally{if(gen===netGeneration)pollBusy=false;}}if(gen===netGeneration)startPoll();},quiet?4000:1500);}
async function enterRoom(data){if(!roomId)localState=structuredClone(state);if(data.sessionToken)saveSession(data.id,data.sessionToken);roomId=data.id;netGeneration++;actionBusy=false;pollBusy=false;roomHasState=false;roomRevision=-1;netLost=false;selected=null;$('onlineDialog').close();$('mainMenu').hidden=true;$('gameView').hidden=false;$('onlineBar').hidden=false;$('reset').hidden=true;$('helpButton').hidden=false;$('menuButton').hidden=false;$('classInfoButton').hidden=false;try{localStorage.setItem('lineborn-last-room',roomId);}catch{}setTimeout(()=>window.LBShell?.saveData?.(),150);applyRoom(data);showHint();startPoll();}
function leaveRoom(){
 closeOnlineCoin();
 if(!phaseState?.outcome)api('/api/rooms/'+roomId+'/leave',{}).catch(()=>{}); // суперник одразу побачить, що ми вийшли
 netGeneration++;clearTimeout(pollTimer);roomId=null;actionBusy=false;pollBusy=false;roomHasState=false;roomRevision=-1;selected=null;if(localState)state=localState;localState=null;document.querySelector('.opponent').innerHTML=opponentOriginal;$('onlineBar').hidden=true;claimButton.hidden=true;syncTest();localRender();menuOpen();}
// Вікно обов'язкового вибору (кубик, Підглядач, Секрет, «Переворот») закривається, щойно гравець обрав. Якщо дія не дійшла до сервера, стан кімнати той самий
// і стіл не перемальовується, тому повертаємо вікно самі: без нього партія не йде далі
function askAgain(){if(state.itemChoice||window.itemPending)render();}
async function sendAction(action){
 if(actionBusy){say('Дію вже надсилаємо. Зачекай мить.');askAgain();return;}
 if(!roomJoined){say('Зачекай на другого гравця.');return;}
 actionBusy=true;const gen=netGeneration;let failed='';
 try{const data=await api('/api/rooms/'+roomId+'/action',{revision:roomRevision,action});if(gen===netGeneration){selected=null;applyRoom(data);say(action.type==='surrender'||action.type==='claim'?'':'Дію збережено в кімнаті.');}}
 catch(e){failed=e.message;}
 finally{if(gen===netGeneration)actionBusy=false;}
 if(!failed||gen!==netGeneration)return;
 say(failed);askAgain();
 try{const fresh=await api('/api/rooms/'+roomId);if(gen===netGeneration)applyRoom(fresh);}catch{}
}
render=function(){localRender();$('endTurn').disabled=false;if(roomId){$('reset').hidden=true;$('endTurn').disabled=!roomJoined||!phaseState.myTurn;$('endTurn').textContent=phaseState.myTurn||phaseState.waitStart?'Завершити хід':'Хід ворога';}};
// Створити кімнату або увійти в неї: кнопка чекає, стан і помилка — під формою
async function lobby(button,text,request){button.disabled=true;$('lobbyStatus').textContent=text;try{await enterRoom(await request());$('lobbyStatus').textContent='';}catch(e){$('lobbyStatus').textContent=e.message;}finally{button.disabled=false;}}
$('onlineButton').onclick=()=>{try{$('inviteInput').value||=localStorage.getItem('lineborn-last-room')||'';}catch{}$('lobbyStatus').textContent=window.LBServer?'':'Онлайн-сервер ще не підключено.';$('onlineDialog').showModal();};$('closeOnline').onclick=()=>$('onlineDialog').close();$('createRoom').onclick=()=>lobby($('createRoom'),'Створюємо кімнату…',()=>api('/api/rooms',{deck:getActiveDeck(),stormEnabled:stormSettingEnabled(),coin:true}));
$('joinForm').onsubmit=e=>{e.preventDefault();lobby(e.submitter,'Приєднуємося…',()=>{const id=$('inviteInput').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(id.length!==6)throw Error('Код кімнати — 6 літер і цифр.');return api('/api/rooms/'+id+'/join',{deck:getActiveDeck(),coin:true});});};
$('copyInvite').onclick=async()=>{try{await navigator.clipboard.writeText(roomId);say('Код скопійовано. Надішли його другові.');}catch{say(onlineText());}};$('exitOnline').onclick=leaveRoom;const previousMenu=$('menuButton').onclick;$('menuButton').onclick=()=>roomId?leaveRoom():previousMenu();
document.addEventListener('lineborn-language-change',showOnline);
