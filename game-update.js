// Рядок про оновлення гри в головному меню. Завантажує й встановлює updater.js (лише гра, встановлена інсталятором).
(function(){
 const menu=document.getElementById('mainMenu'),shell=window.LBShell;
 if(!menu||!shell?.getUpdate)return;
 const en=()=>window.LBLocale?.language==='en';
 const box=document.createElement('div');box.className='game-update';box.hidden=true;box.setAttribute('role','status');box.setAttribute('data-no-translate','');
 const title=document.createElement('strong'),note=document.createElement('span'),btn=document.createElement('button');
 btn.type='button';btn.addEventListener('click',()=>shell.installUpdate());
 box.append(title,note,btn);menu.append(box);
 let state={status:'off'};
 function draw(){
  const {status,version,percent=0}=state,v=version||'';
  const act=status==='ready'||status==='manual';
  box.hidden=!['downloading','ready','manual','installing'].includes(status);
  box.dataset.status=status;btn.hidden=note.hidden=!act;
  if(status==='downloading')title.textContent=(en()?'Downloading update '+v:'Завантажується оновлення '+v)+' · '+percent+'%';
  if(status==='ready')title.textContent=en()?'Update '+v+' is ready':'Оновлення '+v+' готове';
  if(status==='installing')title.textContent=en()?'Installing, the game will reopen itself':'Встановлюється, гра відкриється сама';
  if(status==='manual')title.textContent=en()?'Update '+v+' is out':'Вийшло оновлення '+v; // Mac, коли гра не може підмінити себе сама
  note.textContent=status==='manual'?(en()?'Download it and drag Lineborn to Applications again.':'Завантаж і ще раз перетягни Lineborn у «Програми».'):en()?'Or it installs itself when you close the game.':'Або встановиться саме, коли закриєш гру.';
  btn.textContent=status==='manual'?(en()?'Download':'Завантажити'):en()?'Update now':'Оновити зараз';
 }
 const set=s=>{state=s||state;draw();};
 shell.onUpdate(set);shell.getUpdate().then(set).catch(()=>{});
 document.addEventListener('lineborn-language-change',draw);
})();
