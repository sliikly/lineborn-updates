// Акаунт гравця: вхід, запам'ятовані на цьому комп'ютері акаунти й надсилання результатів партій на спільний сервер (supabase/functions/game).
// Вікно «Профіль» — у profile.js. Без акаунта або без інтернету гра працює як раніше.
window.LBAccount=(()=>{
 const base=window.LBServer?window.LBServer+'/functions/v1/game':'';
 const SAVED='lineborn-account',KNOWN='lineborn-accounts',QUEUE='lineborn-account-queue';
 const read=(k,d,from=localStorage)=>{try{return JSON.parse(from.getItem(k))??d;}catch{return d;}};
 // Дані живуть у папці користувача, а не гри, тож переживають оновлення. saveData одразу пише їх на диск (main.js)
 let toDisk=0;
 const write=(k,v,to=localStorage)=>{try{if(v===null)to.removeItem(k);else to.setItem(k,JSON.stringify(v));}catch{}clearTimeout(toDisk);toDisk=setTimeout(()=>window.LBShell?.saveData?.(),150);};
 // saved = {token, profile, once}. once — «не запам'ятовувати»: вхід лише до закриття гри (sessionStorage)
 let saved=read(SAVED,null)||read(SAVED,null,sessionStorage),flushing=null;
 const changed=()=>document.dispatchEvent(new CustomEvent('lineborn-account-change'));
 const fail=(message,code)=>Object.assign(Error(message),{code});
 function store(next){
  saved=next;write(SAVED,next?.once?null:next);write(SAVED,next?.once?next:null,sessionStorage);
  if(next&&!next.once)remember(entry(next));
  changed();
 }
 const entry=({profile:p,token})=>({nick:p.nick,avatar:p.avatar,look:p.look,token});
 // Акаунти, у які заходили на цьому комп'ютері: повернутися можна без пароля. token:'' — вхід застарів, потрібен пароль
 const known=()=>read(KNOWN,[]);
 const without=nick=>known().filter(x=>x.nick.toLowerCase()!==nick.toLowerCase());
 const remember=x=>write(KNOWN,[x,...without(x.nick)].slice(0,6));
 const expire=token=>write(KNOWN,known().map(x=>x.token===token?{...x,token:''}:x));
 if(saved&&!saved.once)remember(entry(saved));

 async function call(fn,args={},token=''){
  if(!base)throw fail('Сервер ще не підключено.','setup');
  let res,data;
  try{res=await fetch(base+'/api/account/'+fn,{method:'POST',headers:{'Content-Type':'application/json',...(token?{'X-Lineborn-Account':token}:{})},body:JSON.stringify(args),signal:AbortSignal.timeout(12000)});}
  catch{throw fail('Немає зв’язку із сервером. Перевір інтернет.','network');}
  try{data=await res.json();}catch{}
  if(!data||res.status>=500)throw fail('Сервер не відповідає. Спробуй пізніше.','network');
  if(data.error)throw fail(data.error,data.code||'app');
  return data;
 }
 // виклик від імені гравця: оновлює профіль, а якщо сеанс закінчився — виходить з акаунта
 async function mine(fn,args={}){
  const token=saved?.token;if(!token)throw fail('Увійди в акаунт ще раз.','session');
  try{const d=await call(fn,args,token);if(saved?.token===token&&d.profile)store({...saved,profile:look?{...d.profile,avatar:saved.profile.avatar,look:saved.profile.look}:d.profile});return d;}
  catch(e){if(e.code==='session'){expire(token);if(saved?.token===token)store(null);}throw e;}
 }
 // Пароль не залишає комп'ютер: надсилаємо лише ключ, повільно обчислений із пароля й ніка (PBKDF2)
 async function passKey(nick,pass){
  const enc=new TextEncoder(),raw=await crypto.subtle.importKey('raw',enc.encode(pass.normalize('NFC')),'PBKDF2',false,['deriveBits']);
  const bits=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:enc.encode('lineborn:'+nick.toLowerCase()),iterations:600000},raw,256);
  return [...new Uint8Array(bits)].map(b=>b.toString(16).padStart(2,'0')).join('');
 }
 const enter=fn=>async(nick,pass,keep=true)=>{
  if(fn==='register'&&pass.length<8)throw fail('Пароль: щонайменше 8 символів.','app');
  const d=await call(fn,{nick,key:await passKey(nick,pass)});store({token:d.token,profile:d.profile,...(keep?{}:{once:true})});flush();};
 async function resume(nick){
  const token=known().find(x=>x.nick===nick)?.token;
  try{if(!token)throw fail('','session');const d=await call('me',{},token);store({token,profile:d.profile});flush();}
  catch(e){if(e.code!=='session')throw e;if(token)expire(token);throw fail('Вхід застарів. Введи пароль ще раз.','password');}
 }
 async function forget(nick){const token=known().find(x=>x.nick===nick)?.token;write(KNOWN,without(nick));changed();if(token)try{await call('logout',{},token);}catch{}}

 // Оформлення міняється на екрані одразу, а сервер дізнається одним запитом, коли гравець перестане обирати. look — ще не надіслане
 let look=null,lookTimer=0;
 function wear(change){
  if(!saved)return;
  const p=saved.profile,next=LBProgress.dress(p,change,Object.keys(LBRules.cards).filter(k=>LBRules.cards[k].type==='hero'));
  look={token:saved.token,was:look?.was||{avatar:p.avatar,look:p.look},change:{...look?.change,...change}};
  store({...saved,profile:{...p,...next}});clearTimeout(lookTimer);lookTimer=setTimeout(sendLook,900);
 }
 async function sendLook(){
  const x=look;clearTimeout(lookTimer);if(!x)return;look=null;
  try{await mine('look',x.change);}
  catch(e){ // не вдалося: повертаємо, як було
   if(saved?.token===x.token){if(look)look.was=x.was;else store({...saved,profile:{...saved.profile,...x.was}});}
   document.dispatchEvent(new CustomEvent('lineborn-look-failed',{detail:e.message}));
  }
 }

 // Результати партій з ботом спершу кладемо в чергу на диску: партія не загубиться, якщо інтернету немає або гру закрили
 const mineQueued=()=>read(QUEUE,[]).filter(x=>x.nick===saved?.profile.nick);
 const drop=id=>write(QUEUE,read(QUEUE,[]).filter(x=>x.match.id!==id));
 function flush(){
  return flushing??=(async()=>{
   for(let x;saved&&(x=mineQueued()[0]);){
    try{await mine('match',x.match);drop(x.match.id);}
    catch(e){if(e.code==='bad')drop(x.match.id);else break;} // немає зв'язку чи сеансу — надішлемо пізніше
   }
  })().finally(()=>{flushing=null;changed();});
 }
 // Партія скінчилася (points.js): {match, before, after} — скільки очок і профіль до й після. undefined — ще не зараховано, немає зв'язку
 async function report(result){
  if(!saved)return null;
  const id=crypto.randomUUID(),before=saved.profile;
  write(QUEUE,[...read(QUEUE,[]),{nick:before.nick,match:{id,at:new Date().toISOString(),...result}}].slice(-100));
  await (flushing||Promise.resolve());await flush();return settled(m=>m.id===id,before);
 }
 // Онлайн-партію записав сервер. null — коротка, не зарахована
 async function outcome(room){if(!saved)return null;const before=saved.profile;await mine('me');return settled(m=>m.id.startsWith(room+'-'),before)||null;}
 function settled(is,before){const after=saved?.profile,match=after?.nick===before.nick&&after.matches.find(is);return match?{match,before,after}:undefined;}
 window.addEventListener('online',()=>{if(saved)flush();});
 if(saved&&base)mine('me').then(flush,()=>{}); // при запуску: оновити профіль і продовжити дію входу

 return {
  get ready(){return !!base;},get token(){return saved?.token||'';},get profile(){return saved?.profile||null;},get waiting(){return saved?mineQueued().length:0;},
  register:enter('register'),login:enter('login'),
  refresh:async()=>{await mine('me');await flush();},
  wear,sendLook,report,outcome,
  card:async nick=>(await call('card',{nick})).player,
  top:offset=>call('top',{offset},saved?.token||''),
  get known(){return known();},resume,forget,
  // запам'ятований акаунт лишається в списку для швидкого входу; тимчасовий вхід скасовуємо й на сервері
  async logout(){await sendLook();await flush();const old=saved;store(null);if(old?.once)try{await call('logout',{},old.token);}catch{}},
 };
})();
