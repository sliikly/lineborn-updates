// Обов'язкове оновлення. Найменша дозволена версія лежить у базі (app_version, supabase/ЗАПУСК.md); наша старіша — вікно закриває меню, доки гру не оновлять.
// Розпочату партію не обриваємо: вікно з'явиться в меню. Завантажує й ставить updater.js, на сайті — web.js. Звичайні, необов'язкові оновлення показує game-update.js.
window.LBRequired=(function(){
 const EVERY=10*60e3,KEY='lineborn-required',shell=window.LBShell,T=(uk,en)=>window.LBLocale?.t(uk,en)??uk;
 const older=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number),i=x.findIndex((n,k)=>n!==y[k]);return i>=0&&x[i]<y[i];};
 // Пам'ятаємо відповідь: без інтернету перевірку не обійти. Зв'язок є — діє те, що сказав сервер
 let required='0.0.0';try{required=localStorage.getItem(KEY)||required;}catch{}
 let update={status:'off'},searching=false;
 const needed=()=>older(window.LBVersion,required);

 const dlg=make('dialog');dlg.id='updateDialog';dlg.dataset.noTranslate='';
 const title=make('h2'),text=make('p'),state=make('p','update-state'),bar=make('progress'),actions=make('div','win-actions');state.setAttribute('role','status');bar.max=100;
 dlg.append(title,text,state,bar,actions);document.body.append(dlg);
 const button=(name,run,cls='')=>{const b=make('button',cls,name);b.type='button';b.onclick=run;return b;};
 function draw(){
  const {status,percent=0}=update,page=!shell?.checkUpdate; // page — сайт або вікно другого гравця: оновлення бере сама сторінка
  title.textContent=T('Потрібне оновлення','Update required');
  text.textContent=T('Вийшла нова версія Lineborn. Із твоєю, '+window.LBVersion+', грати вже не можна. Акаунт і колоди залишаться.','A new version of Lineborn is out. You can no longer play on yours, '+window.LBVersion+'. Your account and decks will stay.');
  bar.hidden=status!=='downloading';bar.value=percent;
  state.textContent=page?'':status==='downloading'?T('Завантажується: ','Downloading: ')+percent+'%':status==='ready'?T('Усе готово. Гра перезапуститься сама.','Everything is ready. The game will restart itself.')
   :status==='installing'?T('Встановлюється, гра відкриється сама.','Installing, the game will reopen itself.'):status==='manual'?T('Завантаж і ще раз перетягни Lineborn у «Програми».','Download it and drag Lineborn to Applications again.')
   :searching?T('Шукаємо оновлення…','Looking for the update…'):T('Не вдалося завантажити саме. Перевір інтернет або завантаж інсталятор.','Could not download it automatically. Check your internet or get the installer.');
  const main=page?button(T('Оновити','Update'),()=>window.LBWebUpdate?LBWebUpdate():location.reload(),'win-main'):status==='ready'?button(T('Оновити зараз','Update now'),()=>shell.installUpdate(),'win-main'):status==='manual'?button(T('Завантажити','Download'),()=>shell.installUpdate(),'win-main')
   :['downloading','installing'].includes(status)||searching?null:button(T('Спробувати ще раз','Try again'),find,'win-main');
  const site=main&&!page&&!['ready','manual'].includes(status)?button(T('Завантажити інсталятор','Get the installer'),()=>shell.openUpdatePage()):null;
  actions.replaceChildren(...[main,site,shell?.quit&&status!=='installing'?button(T('Вийти з гри','Quit the game'),()=>shell.quit()):null].filter(Boolean));
 }
 // Попросити updater.js перевірити зараз, а не за пів години
 async function find(){
  if(!shell?.checkUpdate||searching)return;searching=true;draw();
  try{await shell.checkUpdate();update=await shell.getUpdate();}catch{}
  searching=false;draw();
 }
 function sync(){
  if(!needed()){if(dlg.open)dlg.close();return;}
  if(gameOpen()||dlg.open)return;
  window.LBWindows.closeAll();dlg.showModal();draw();find();
 }
 async function check(){
  try{const v=await rpc('required_version');if(/^\d+\.\d+\.\d+$/.test(v)){required=v;try{localStorage.setItem(KEY,v);}catch{}}}catch{}
  sync();
 }
 dlg.addEventListener('cancel',e=>e.preventDefault());
 dlg.addEventListener('close',sync); // другий Esc поспіль браузер не дає скасувати: відкриваємо знову
 new MutationObserver(sync).observe($('gameView'),{attributes:true,attributeFilter:['hidden']});
 shell?.onUpdate?.(s=>{update=s;if(dlg.open)draw();});
 document.addEventListener('lineborn-language-change',()=>{if(dlg.open)draw();});
 addEventListener('online',check);setInterval(check,EVERY);
 sync();if(window.LBServer)check();
 return {check};
})();
