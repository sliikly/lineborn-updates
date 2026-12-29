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
  if(next&&!next.once)remember({nick:next.profile.nick,avatar:next.profile.avatar,token:next.token});
  changed();
 }
 // Акаунти, у які заходили на цьому комп'ютері: повернутися можна без пароля. token:'' — вхід застарів, потрібен пароль
 const known=()=>read(KNOWN,[]);
 const without=nick=>known().filter(x=>x.nick.toLowerCase()!==nick.toLowerCase());
 const remember=x=>write(KNOWN,[x,...without(x.nick)].slice(0,6));
 const expire=token=>write(KNOWN,known().map(x=>x.token===token?{...x,token:''}:x));
 if(saved&&!saved.once)remember({nick:saved.profile.nick,avatar:saved.profile.avatar,token:saved.token});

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
  try{const d=await call(fn,args,token);if(saved?.token===token&&d.profile)store({...saved,profile:d.profile});return d;}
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
 document.addEventListener('lineborn-match-end',e=>{
  if(!saved)return;
  write(QUEUE,[...read(QUEUE,[]),{nick:saved.profile.nick,match:{id:crypto.randomUUID(),at:new Date().toISOString(),...e.detail}}].slice(-100));
  (flushing||Promise.resolve()).then(flush);
 });
 window.addEventListener('online',()=>{if(saved)flush();});
 if(saved&&base)mine('me').then(flush,()=>{}); // при запуску: оновити профіль і продовжити дію входу

 // рівень L починається з 50·L·(L−1) досвіду: 0, 100, 300, 600, 1000…
 function level(xp){const n=Math.floor((1+Math.sqrt(1+xp/12.5))/2),from=50*n*(n-1);return {n,into:xp-from,need:100*n};}
 return {
  get ready(){return !!base;},get token(){return saved?.token||'';},get profile(){return saved?.profile||null;},get waiting(){return saved?mineQueued().length:0;},
  register:enter('register'),login:enter('login'),
  refresh:async()=>{await mine('me');await flush();},
  setAvatar:a=>mine('avatar',{avatar:a}),
  top:offset=>call('top',{offset},saved?.token||''),
  get known(){return known();},resume,forget,
  // запам'ятований акаунт лишається в списку для швидкого входу; тимчасовий вхід скасовуємо й на сервері
  async logout(){await flush();const old=saved;store(null);if(old?.once)try{await call('logout',{},old.token);}catch{}},
  level
 };
})();
