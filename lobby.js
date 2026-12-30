// Вікно «Онлайн»: пошук суперника, кімнати (відкриті й під паролем), вхід за кодом, повернення в незавершену партію. Саму партію веде online.js.
// Список кімнат і «чи хтось зайшов?» питаємо прямо в бази (rpc): це не витрачає місячний ліміт сервера. Вигляд — unify.css, телефон — phone.css.
window.LBLobby=(function(){
 const {el,avatar,T}=window.LBLooks,P=window.LBProgress,A=window.LBAccount,said=text=>window.LBLocale?.translate(text)||text;
 const named=nick=>nick||T('Гість','Guest'),face=(p,cls='small')=>avatar({nick:named(p.nick),avatar:p.avatar,look:p.look},cls);
 const LIST=3000,WAIT=1500; // як часто оновлюємо список і питаємо, чи хтось зайшов
 const lockIcon=()=>{const s=el('span',{className:'room-lock',title:T('Під паролем','Password required')});s.innerHTML=lineIcon('width="20" height="20"','<path d="M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM11 16a1 1 0 1 0 2 0 1 1 0 0 0-2 0M8 11V7a4 4 0 1 1 8 0v4"/>');return s;};

 // тексти малюємо самі обома мовами (T), тож автоперекладач сюди не заходить і не чіпає ніки
 const dlg=el('dialog',{id:'onlineDialog','data-no-translate':'','aria-labelledby':'onlineTitle'}),title=el('h2',{id:'onlineTitle'}),close=el('button',{id:'closeOnline',type:'button'}),body=el('div',{id:'onlineBody'});
 dlg.append(el('div',{className:'dialog-head'},title,close),body);document.body.append(dlg);

 let page='lobby',error='',busy=false,parts={};
 let rooms=null,searching=0,offline=false,listRun=0; // список кімнат; null — ще не завантажено
 let back=null;       // незавершена партія, у яку можна повернутися
 let asked=null;      // кімната, пароль якої питаємо: {id, nick}
 let draft={code:'',locked:false,pass:'',storm:false}; // введене в полях: помилка не має його стирати
 let waiting=null;    // чекаємо на суперника: {kind:'search'|'room', id, pass, from, stop, lost, wake}

 const move=()=>({deck:getActiveDeck(),coin:true});
 const button=(text,onclick,props={})=>el('button',{type:'button',textContent:text,onclick,disabled:busy,...props});
 const errorLine=()=>parts.error=el('p',{className:'online-error',role:'alert',textContent:error?said(error):''});
 function setError(text){error=text;if(parts.error)parts.error.textContent=text?said(text):'';}
 // Кнопка чекає на сервер, решта вікна теж; що далі — вирішує job
 async function run(job){if(busy)return;busy=true;setError('');for(const b of body.querySelectorAll('button,input'))b.disabled=true;try{await job();}catch(e){error=e.message;}busy=false;if(dlg.open&&!waiting)draw();}

 // ---------- сторінки ----------
 const pages={
  lobby(){
   const code=parts.code=el('input',{id:'inviteInput',type:'text',required:true,autocomplete:'off',maxLength:12,spellcheck:false,placeholder:'K7QF2M',value:draft.code,oninput:()=>{draft.code=code.value;},'aria-label':T('Код кімнати','Room code'),disabled:busy});
   parts.back=el('div',{className:'online-back'});parts.searching=el('p',{className:'online-searching'});parts.list=el('ul',{className:'room-list'});parts.empty=el('p',{className:'room-empty',role:'status'});parts.shown='';
   const deck=LBDecks.chosen(),mine=deck&&!LBDecks.playing();
   const out=[parts.back,el('div',{className:'online-hall'},
    el('div',{className:'online-side'},
     el('section',{},el('h3',{textContent:T('Швидка гра','Quick match')}),el('p',{textContent:T('Гра сама знайде того, хто теж шукає суперника.','The game finds someone who is also looking for an opponent.')}),button(T('Знайти гру','Find a match'),search,{id:'findMatch',className:'win-main'}),parts.searching),
     el('form',{id:'joinForm',onsubmit:e=>{e.preventDefault();byCode(code.value);}},el('h3',{textContent:T('Є код кімнати?','Got a room code?')}),el('div',{className:'online-field'},code,el('button',{type:'submit',textContent:T('Увійти','Join'),disabled:busy}))),
     el('p',{className:'online-deck'+(mine?' online-warn':'')},T('Твоя колода: ','Your deck: '),deck?el('b',{textContent:deck.name}):T('стандартна','standard'),mine?T(' — неповна, тому гратимеш стандартною. Доповни її в Колекції.',' — incomplete, so you will play the standard one. Finish it in Collection.'):null)),
    el('section',{className:'online-rooms'},
     el('div',{className:'online-rooms-head'},el('h3',{textContent:T('Кімнати','Rooms')}),button(T('Створити кімнату','Create a room'),()=>{draft.storm=stormSettingEnabled();show('create');},{id:'newRoom'})),
     parts.list,parts.empty)),
    errorLine()];
   drawBack();drawRooms();return [T('Онлайн','Online'),out];
  },
  create(){
   const pass=el('input',{id:'roomPassword',type:'text',autocomplete:'off',spellcheck:false,minLength:3,maxLength:20,required:true,value:draft.pass,disabled:busy,oninput:()=>{draft.pass=pass.value;}});
   const storm=el('input',{type:'checkbox',checked:draft.storm,disabled:busy,onchange:()=>{draft.storm=storm.checked;}});
   const kind=(locked,text)=>button(text,()=>{draft.locked=locked;setError('');draw();if(locked)$('roomPassword').focus();},{'aria-pressed':String(draft.locked===locked)});
   return [T('Нова кімната','New room'),[el('form',{className:'online-form',onsubmit:e=>{e.preventDefault();create();}},
    el('div',{className:'online-tabs',role:'group','aria-label':T('Хто може увійти','Who can join')},kind(false,T('Відкрита','Open')),kind(true,T('Під паролем','With a password'))),
    el('p',{textContent:draft.locked?T('Кімнату видно всім, але ввійти можна лише з паролем. Скажи його другові.','Everyone sees the room, but only those with the password can join. Tell it to your friend.'):T('Увійти зможе будь-хто зі списку кімнат.','Anyone can join from the room list.')}),
    draft.locked?el('label',{className:'online-label'},T('Пароль, від 3 до 20 символів','Password, 3 to 20 characters'),pass):null,
    el('label',{className:'online-check'},storm,T('Режим «Шторм»','Storm mode')),
    errorLine(),
    el('div',{className:'win-actions'},el('button',{type:'submit',id:'createRoom',textContent:T('Створити','Create'),disabled:busy}),button(T('Назад','Back'),()=>show('lobby'))))]];
  },
  password(){
   const pass=el('input',{id:'joinPassword',type:'text',autocomplete:'off',spellcheck:false,maxLength:20,required:true,disabled:busy});
   return [T('Кімната під паролем','Password-protected room'),[el('form',{className:'online-form',onsubmit:e=>{e.preventDefault();join(asked,pass.value);}},
    el('p',{},T('Господар: ','Host: '),el('b',{textContent:named(asked.nick)})),
    el('label',{className:'online-label'},T('Пароль','Password'),pass),errorLine(),
    el('div',{className:'win-actions'},el('button',{type:'submit',className:'win-main',textContent:T('Увійти','Join'),disabled:busy}),button(T('Назад','Back'),()=>show('lobby'))))]];
  },
  wait(){
   const w=waiting,me=A.profile||{nick:'',avatar:''},room=w.kind==='room';
   parts.clock=el('span',{className:'wait-clock'});parts.note=el('p',{className:'wait-note',role:'status'});
   parts.stop=button(room?T('Закрити кімнату','Close the room'):T('Скасувати пошук','Cancel search'),()=>stop(w),{id:'stopWaiting',disabled:w.stop});
   parts.code=el('strong',{className:'wait-code'});parts.copy=button(T('Копіювати код','Copy code'),copy,{className:'win-main',id:'copyCode'});
   const seat=(who,name,cls='')=>el('div',{className:'wait-seat '+cls},who,el('b',{textContent:name}));
   const out=[el('div',{className:'wait-seats'},seat(face(me,'big'),named(me.nick)),parts.clock,seat(avatar({nick:'?'},'big'),T('Суперник','Opponent'),'wait-empty')),
    room?el('div',{className:'wait-room'},el('p',{textContent:T('Код кімнати','Room code')}),parts.code,w.pass?el('p',{},T('Пароль: ','Password: '),el('b',{textContent:w.pass})):null):null,
    parts.note,el('div',{className:'win-actions'},room?parts.copy:null,parts.stop)];
   drawWait();return [room?T('Чекаємо на суперника','Waiting for an opponent'):T('Шукаємо суперника','Looking for an opponent'),out.filter(Boolean)];
  }
 };
 function draw(){
  parts={};const [name,kids]=pages[page]();title.textContent=name;dlg.dataset.page=page;close.textContent=T('Закрити','Close');close.hidden=!!waiting;
  body.replaceChildren(...kids);
 }
 function show(next){page=next;error='';draw();if(next==='password')$('joinPassword').focus();if(next==='lobby')refresh();}

 function drawBack(){
  parts.back.hidden=!back;if(!back)return;
  parts.back.replaceChildren(el('p',{},el('b',{textContent:T('Партія ще триває','Your match is still on')}),T(' · суперник: ',' · opponent: ')+named(back.opponentNick)),button(T('Повернутися','Return'),()=>run(()=>enter(back.id,{})),{className:'win-main'}));
 }
 function drawRooms(){
  if(page!=='lobby'||!parts.list)return;
  parts.searching.textContent=searching?T('Зараз шукають: ','Searching now: ')+searching:'';
  parts.empty.textContent=offline?T('Немає зв’язку із сервером. Пробуємо ще раз…','No connection to the server. Trying again…'):rooms===null?T('Завантаження…','Loading…'):rooms.length?'':T('Поки жодної кімнати. Створи свою або натисни «Знайти гру».','No rooms yet. Create one or press “Find a match”.');
  const list=rooms||[],key=JSON.stringify([list,busy]);if(key===parts.shown)return;parts.shown=key; // той самий список не перемальовуємо: кнопка під курсором не блимає
  parts.list.replaceChildren(...list.map(r=>{
   const about=[r.xp===null?'':T('рівень ','level ')+P.level(r.xp).n,r.storm?T('Шторм','Storm'):''].filter(Boolean).join(' · ');
   return el('li',{},face(r),el('div',{},el('b',{textContent:named(r.nick)}),about?el('small',{textContent:about}):null),r.locked?lockIcon():null,
    button(T('Увійти','Join'),()=>{if(r.locked){asked=r;show('password');}else join(r);},{'aria-label':T('Увійти до кімнати: ','Join the room of ')+named(r.nick)}));}));
 }
 async function refresh(){
  const id=++listRun;
  try{const d=await rpc('open_rooms');if(id!==listRun)return;rooms=d.rooms;searching=d.searching;offline=false;}catch{if(id!==listRun)return;offline=true;}
  drawRooms();later(()=>{if(id===listRun&&dlg.open&&page==='lobby')refresh();},LIST);
 }

 // ---------- увійти ----------
 const enter=async(id,args)=>enterRoom(await api('/api/rooms/'+id+'/join',{...move(),...args}));
 const join=(room,password)=>run(async()=>{
  try{await enter(room.id,{password});}
  catch(e){
   if(e.code==='password'&&page!=='password'){asked=room;page='password';if(password===undefined)return;} // код правильний, але кімната під паролем
   else if(e.code==='gone'){page='lobby';refresh();}
   throw e;
  }
 }).then(()=>{if(dlg.open&&page==='password')$('joinPassword').focus();});
 function byCode(text){
  const id=text.toUpperCase().replace(/[^A-Z0-9]/g,'');
  if(id.length!==6)return setError(T('Код кімнати — 6 літер і цифр.','A room code is 6 letters and digits.'));
  join({id,nick:rooms?.find(r=>r.id===id)?.nick||''});
 }

 // ---------- чекати на суперника ----------
 const search=()=>wait({kind:'search'},()=>api('/api/rooms/find',move()));
 const create=()=>wait({kind:'room',pass:draft.locked?draft.pass:''},()=>api('/api/rooms',{...move(),open:true,password:draft.locked?draft.pass:null,stormEnabled:draft.storm}));
 // Один цикл від початку очікування до кінця. Скасування теж іде через нього: якщо суперник зайшов тієї ж миті, партія починається, а не лишає його самого
 async function wait(w,request){
  if(waiting||busy)return;
  const from=page;Object.assign(w,{id:'',from:Date.now(),stop:false,lost:false,wake(){}});waiting=w;listRun++;show('wait');
  let data=null,problem='';
  const keep=d=>{data=d;w.id=d.id;if(d.sessionToken)saveSession(d.id,d.sessionToken);if(!d.joined)keepRoom(d.id);drawWait();};
  try{
   keep(await request());
   while(!data.joined){
    if(w.stop){const end=await api('/api/rooms/'+w.id+'/close',{});if(end.closed)break;data=end;continue;}
    await new Promise(done=>{const cancel=later(done,WAIT);w.wake=()=>{cancel();done();};});
    if(w.stop)continue;
    try{
     const n=await rpc('room_wait',{p_room:w.id,p_session:readSession(w.id)});w.lost=false;
     if(n>0)data=await api('/api/rooms/'+w.id);
     else if(n===-1||n===null&&w.kind==='search'){const old=w.id;keep(await api('/api/rooms/find',{...move(),room:old},old));if(w.id!==old)forgetRoom(old);} // у черзі є хтось раніший, або наше місце згоріло, поки не було зв'язку
     else if(n===null)throw Object.assign(Error('Кімнату закрито: надто довго не було зв’язку.'),{status:410});
    }catch(e){if(e.status<500)throw e;w.lost=true;}
    drawWait();
   }
  }catch(e){if(!w.stop)problem=e.message;}
  waiting=null;
  if(data?.joined&&!gameOpen()){window.LBSound?.play('turn');window.LBShell?.attention?.();enterRoom(data);return;}
  if(data?.joined)api('/api/rooms/'+data.id+'/leave',{}).catch(()=>{}); // уже грає щось інше
  else if(w.id)forgetRoom(w.id);
  if(dlg.open){show(problem&&from==='create'?'create':'lobby');setError(problem);}
 }
 function stop(w){if(!w||w.stop)return;w.stop=true;w.wake();drawWait();}
 function drawWait(){
  const w=waiting;if(!w||page!=='wait'||!parts.clock)return;
  const s=Math.floor((Date.now()-w.from)/1000);parts.clock.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
  parts.stop.disabled=w.stop;parts.code.textContent=w.kind==='room'?w.id||'······':'';parts.copy.disabled=!w.id;
  const note=w.stop?T('Скасовуємо…','Cancelling…'):w.lost?T('Немає зв’язку. Пробуємо ще раз…','No connection. Trying again…')
   :w.kind==='room'?T('Кімната у списку. Щойно хтось зайде, партія почнеться сама.','The room is on the list. The match starts as soon as someone joins.')
   :s>=40?T('Поки що ніхто більше не шукає. Можна чекати далі або створити кімнату й дати другові її код.','Nobody else is searching yet. Keep waiting, or create a room and give a friend its code.')
   :T('Партія почнеться сама, щойно хтось знайдеться.','The match starts as soon as someone is found.')+(window.LBShell?.attention?T(' Вікно можна згорнути: гра блимне на панелі завдань.',' You can minimise the window: the game will flash in the taskbar.'):'');
  if(parts.note.textContent!==note)parts.note.textContent=note;
 }
 setInterval(drawWait,1000);
 async function copy(){try{await navigator.clipboard.writeText(waiting.id);parts.copy.textContent=T('Скопійовано','Copied');}catch{}}

 // ---------- незавершена партія ----------
 async function checkLast(){
  back=null;const id=lastRoom();if(!id||!readSession(id))return;
  let d;try{d=await api('/api/rooms/'+id);}catch(e){if(e.status===403||e.status===404)forgetRoom(id);return;}
  if(waiting?.id===id)return;
  if(!d.joined){forgetRoom(id);return;} // чекали на суперника, а гру закрили: такої кімнати вже ніхто не бачить
  if(d.outcome){forgetRoom(id);return;}
  back=d;if(dlg.open&&page==='lobby')drawBack();
 }

 close.onclick=()=>{if(!waiting)dlg.close();}; // клік поруч теж приходить сюди (windows.js): випадковий не має скасувати пошук
 dlg.addEventListener('cancel',e=>{if(page==='lobby')return;e.preventDefault();if(waiting)stop(waiting);else if(!busy)show('lobby');}); // Esc — на крок назад
 dlg.addEventListener('close',()=>{listRun++;stop(waiting);});
 return {open(){
  back=null;rooms=null;searching=0;offline=false;if(waiting){page='wait';draw();dlg.showModal();return;}
  dlg.showModal();show('lobby');if(!window.LBServer){setError('Онлайн-сервер ще не підключено.');listRun++;return;}
  checkLast();
 }};
})();
