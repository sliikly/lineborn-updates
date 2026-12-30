// Навігація: клік на логотип веде в головне меню; вихід із гри потребує підтвердження.
(function(){
 const $=id=>document.getElementById(id);
 const dlg=document.createElement('dialog');dlg.id='exitConfirm';dlg.className='exit-confirm';
 dlg.innerHTML='<h2>Вийти в головне меню?</h2><p>Поточну гру буде завершено. Прогрес не зберігається.</p><div class="exit-confirm-actions win-actions"><button type="button" id="exitStay">Залишитись у грі</button><button type="button" id="exitSurrender" hidden>Здатися</button><button type="button" id="exitLeave" class="danger">Вийти з гри</button></div>';
 document.body.append(dlg);
 let pending=null;
 const TEXT={
  match:['Вийти в головне меню?','Поточну гру буде завершено. Прогрес не зберігається.','Залишитись у грі'],
  online:['Вийти з онлайн-партії?','Партія не зникне: повернутися можна у вікні «Онлайн». Якщо не ходити 3 хвилини, суперник зможе забрати перемогу.','Залишитись у грі'],
  app:['Закрити Lineborn?','Гру буде закрито повністю.','Залишитись']
 };
 function confirmExit(kind,action){
  const [title,text,stay]=TEXT[kind],lose=kind==='match'&&LBPoints.atStake(),give=kind==='online'&&LBAccount.profile&&phaseState?.cycles>=1;
  dlg.querySelector('h2').textContent=title;dlg.querySelector('p').textContent=lose?'Партія зарахується як поразка: −50 очок.':give?text+' Здатися — це поразка й −50 очок.':text;$('exitStay').textContent=stay;$('exitSurrender').hidden=kind!=='online';
  pending=action;if(!dlg.open)dlg.showModal();dlg.tabIndex=-1;dlg.focus();/* щоб «Залишитись» не підсвічувалась одразу при відкритті */
 }
 function ask(action){if(!gameOpen()||phaseState?.outcome){action();return;}confirmExit(roomId?'online':'match',()=>{LBPoints.abandon();action();});} // партію завершено — питати нема про що
 $('exitStay').onclick=()=>{pending=null;dlg.close();};
 $('exitLeave').onclick=()=>{const a=pending;pending=null;LBWindows.closeAll();if(a)a();};
 $('exitSurrender').onclick=()=>{pending=null;LBWindows.closeAll();sendAction({type:'surrender'});};
 dlg.addEventListener('cancel',()=>{pending=null;});
 const menuAction=$('menuButton').onclick;
 $('menuButton').onclick=()=>ask(()=>menuAction());
 const exitOnline=$('exitOnline');if(exitOnline){const leave=exitOnline.onclick;exitOnline.onclick=()=>ask(()=>leave());}
 const logo=document.querySelector('.header-logo');
 if(logo){
  logo.setAttribute('role','button');logo.setAttribute('tabindex','0');logo.setAttribute('aria-label','Повернутись у головне меню');logo.title='Повернутись у головне меню';
  const go=()=>{if(!$('mainMenu').hidden)return;ask(()=>menuAction());};
  logo.addEventListener('click',go);
  logo.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
 }
 // «Вийти з гри» біля кубка (leaders.js): те саме, що Esc у головному меню. У браузері вкладку закрити не можна, тож кнопки там немає. Іконка Tabler «door-exit»
 const quit=()=>confirmExit('app',()=>window.LBShell.quit());
 if(window.LBShell?.quit){
  const b=document.createElement('button');b.type='button';b.id='quitGame';b.title='Вийти з гри';b.setAttribute('aria-label','Вийти з гри');b.onclick=()=>{b.blur();quit();}; // blur: після закриття вікна кнопка не лишається вибраною
  b.innerHTML=lineIcon('width="30" height="30"','<path d="M13 12v.01M3 21h18M5 21V5a2 2 0 0 1 2-2h7.5M17 13.5V21M14 7h7M18 4l3 3-3 3"/>');
  $('menuCorner').append(b);
 }
 /* Esc: з партії — у головне меню (з підтвердженням), з редактора колоди — до всіх колод, з колекції — одразу в меню; закрити гру (з підтвердженням) можна лише з головного меню.
    Якщо щось відкрито (вікно, випадне меню, огляд картки, вибір цілі), Esc закриває лише це. Стан запам'ятовуємо
    на фазі capture, бо інші обробники Esc встигають усе закрити раніше. */
 const shown=id=>{const e=$(id);return !!e&&!e.hidden;};
 let busy=false;
 window.addEventListener('keydown',e=>{if(e.key==='Escape')busy=!!document.querySelector('dialog[open]')||shown('moreMenu')||shown('weaponPopup')||actionRing.isOpen()||shown('targetPrompt');},true);
 window.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.repeat||e.defaultPrevented||busy)return;
  if(gameOpen()){e.preventDefault();const online=shown('onlineBar')&&$('exitOnline');if(online)online.click();else ask(()=>menuAction());}
  else if(shown('collectionView')){e.preventDefault();collectionBack();}
  else if(shown('mainMenu')&&window.LBShell?.quit){e.preventDefault();quit();}
 });
})();
// Рахунок: переносимо під журнал дій, щоб не перекривав поле й колоду.
(function(){const s=document.getElementById('scorePanel'),j=document.querySelector('.action-journal');if(s&&j){j.after(s);s.classList.add('score-docked');}})();
