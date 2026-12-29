// Телефон, повернутий горизонтально (phoneScreen у game.js): те, чого не зробиш стилями з phone.css. Підключено останнім.
// Довге натискання = права кнопка миші, велика картка в меню, журнал у вікні, шторм у колонці ходу, підказки про дотик, «поверни телефон».
(function(){
 const turnBar=$('phaseBar'),journal=document.querySelector('.action-journal'),storm=$('stormBanner'),arena=document.querySelector('.arena');
 const root=document.documentElement;

 /* ---------- журнал і рахунок: у колонці для них немає місця, тому вони у вікні ---------- */
 const log=make('dialog');log.id='phoneLog';
 const logHead=make('div','dialog-head'),logClose=make('button','','Закрити'),logScore=make('p');logClose.type='button';logClose.onclick=()=>log.close();
 logHead.append(make('h2','','Журнал дій'),logClose);log.append(logHead,logScore);document.body.append(log);
 const logButton=make('button','','Журнал');logButton.id='phoneLogButton';logButton.type='button';document.querySelector('.turn-column').append(logButton);
 function openLog(){
  logScore.replaceChildren(...[...scorePanel.querySelectorAll('.score-totals,small')].map(e=>make('span','',e.textContent)));
  if(!log.open)log.showModal();
 }
 logButton.onclick=openLog;scorePanel.addEventListener('click',()=>{if(phoneScreen.matches)openLog();});

 /* ---------- що стоїть в іншому місці, ніж на ПК ---------- */
 const homes=[[storm,arena.querySelector('.side.opponent'),turnBar,$('endTurn')],[journal,scorePanel,log,null]].map(([el,after,phone,before])=>({el,after,phone,before}));
 function settle(){
  const on=phoneScreen.matches;root.classList.toggle('phone',on);
  for(const {el,after,phone,before} of homes){if(on)phone.insertBefore(el,before);else if(el.parentElement===phone)after.before(el);}
  if(!on&&log.open)log.close();
  swapHints(on);clearTargeting();requestFit();LBHand.fan();
 }

 /* ---------- шторм: у колонці лише назва, опис — дотиком ---------- */
 storm.addEventListener('click',e=>{if(!phoneScreen.matches||e.target.closest('button'))return;e.stopPropagation();smallMenu(storm,$('stormTitle').textContent,$('stormText').textContent,[],'left');});

 /* ---------- меню картки в руці й у Зоні Відпочинку: поруч велика картка, на ній усе видно ---------- */
 const baseActions=openActions;
 openActions=function(id,place){
  baseActions(id,place);
  if(!phoneScreen.matches||weaponPopup.hidden||zones.includes(place))return;
  const c=info(id);if(c.type!=='item'){const lines=c.type==='hero'?[aboutHero(id),bonusText(c)]:aboutWeapon(id);weaponPopup.querySelectorAll(':scope>p').forEach(p=>p.remove());weaponPopup.firstChild.after(...lines.filter(Boolean).map(t=>make('p','',t)));} // БГ і БЗ: плашки під курсором на телефоні немає
  weaponPopup.prepend(cardTile(id,state));weaponPopup.classList.add('with-card');placeWeaponPopup();
 };
 const baseMenu=smallMenu;
 smallMenu=function(){weaponPopup.classList.remove('with-card');baseMenu.apply(this,arguments);};
 const basePlace=placeWeaponPopup;
 placeWeaponPopup=function(){
  if(!phoneScreen.matches)return basePlace();
  if(!popupAnchor||weaponPopup.hidden)return;
  const el=typeof popupAnchor==='string'?$(popupAnchor):popupAnchor;if(!el?.isConnected){weaponPopup.hidden=true;return;}
  // над карткою з руки, під карткою згори, збоку від колонок — завжди в межах екрана
  const r=el.getBoundingClientRect(),w=weaponPopup.offsetWidth,h=weaponPopup.offsetHeight,edge=parseFloat(getComputedStyle(arena).paddingLeft)||8; // не під виріз екрана
  let left=r.left+r.width/2-w/2,top=r.top-h-8;
  if(top<6){top=r.bottom+8;if(top+h>innerHeight-6){top=Math.max(6,Math.min(r.top,innerHeight-h-6));left=r.left+r.width/2<innerWidth/2?r.right+8:r.left-w-8;}}
  weaponPopup.style.left=Math.max(edge,Math.min(left,innerWidth-w-edge))+'px';weaponPopup.style.top=top+'px';
 };

 /* ---------- довге натискання: огляд картки, як права кнопка миші (inspect.js) ---------- */
 const HOLD=380,SLIP=9;let hold=null,shownAt=0,swallow=false; // swallow — дотик, яким відкрили огляд: відпускання пальця не має його закрити
 // Вимкнені картки (хід противника) дотику не отримують (phone.css), тому шукаємо їх за місцем пальця
 const cardAt=e=>e.target.closest?.('.card[data-card-id]')||[...document.querySelectorAll('#gameView button.card:disabled')].findLast(c=>{const r=c.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;});
 const stopHold=()=>{if(hold){clearTimeout(hold.timer);hold=null;}};
 document.addEventListener('pointerdown',e=>{
  stopHold();swallow=false;if(e.pointerType==='mouse'||!e.isPrimary)return;
  if(LBInspect.shown){swallow=true;e.stopImmediatePropagation();LBInspect.close();return;} // дотик лише закриває огляд і нічого під ним не натискає
  const card=!e.target.closest?.('#weaponPopup,#actionRing,#tablePicker,#pickPlate')&&cardAt(e);if(!card)return;
  hold={x:e.clientX,y:e.clientY,timer:setTimeout(()=>{
   const id=e.pointerId;hold=null;if(dragActive||!card.isConnected)return;
   if(dragCandidate)dragCancel();dragSwallow=id; // відпускання пальця після огляду — не дотик по картці
   shownAt=Date.now();swallow=true;navigator.vibrate?.(12);
   LBInspect.open(card);
  },HOLD)};
 },true);
 document.addEventListener('pointermove',e=>{if(hold&&Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>SLIP)stopHold();},true);
 for(const t of ['pointerup','pointercancel'])document.addEventListener(t,stopHold,true);
 window.addEventListener('click',e=>{if(!swallow)return;swallow=false;e.preventDefault();e.stopImmediatePropagation();},true);
 // Android сам надсилає contextmenu після довгого дотику: він закрив би щойно відкритий огляд
 window.addEventListener('contextmenu',e=>{if(e.isTrusted&&(e.pointerType==='touch'||Date.now()-shownAt<1500)){e.preventDefault();e.stopImmediatePropagation();}},true);

 /* ---------- тексти про дотик замість миші ---------- */
 const touch={
  'Колода':'На початку кожного ходу автоматично береш 1, 1 або 2 картки за фазою, поки в руці менше 8. Картки від БЗ та Item можна взяти й понад 8. Стопка ліворуч поступово міліє, число на ній показує, скільки карток лишилось.',
  'Рука':'Перетягни картку на підсвічене місце або торкнись її, щоб побачити дії. За хід виклади до 2 Героїв і 1 Зброї; у перший хід — до 2 Зброї.',
  'Огляд картки':'Тримай палець на будь-якій картці: відкриється вікно з карткою та докладним описом. Закрити — торкнись будь-де.',
  'Атака перетягуванням':'Візьми свого Героя на полі й перетягни на підсвіченого Героя противника. Зброя рухається разом із ним. Хто ходить першим, не атакує у свій перший хід. Торкнись свого Героя — над ним вилетять кружечки: «i» з описом, БГ, атаки й відпочинок. Перший дотик до кружечка показує, що він зробить, другий — виконує; блідий зараз недоступний.',
  'Зброя та БЗ':'Торкнись Зброї на полі: над нею вилетять кружечки — «i» з описом і той, що запускає БЗ. Для БЗ потрібен саме її Герой; доступне 1 БЗ за хід і 1 активація кожної копії за гру. Блідий кружечок означає, що БЗ зараз недоступне; торкнись його, щоб побачити чому.',
  'БГ Героя':'Позначка «+іконка» під назвою — бонус самого Героя. Торкнись Героя на полі, а тоді двічі — кружечка з цією іконкою. БГ доступні з 3-го циклу: один за хід, кожен Герой — раз за гру, до другої атаки. Блідий значок означає, що БГ уже використано.',
  'Класи Героїв':'Кожен Герой має клас: Tank, Attack, Support, Control або Balance. Усі комбінації та схема переваг: кнопка «Класи» ліворуч від руки.',
  'Комбінації класів':'Коли на активному полі рівно два різні класи, вмикається комбінація: з’явиться яскраве сповіщення, а Герої цих класів спалахнуть. Бонус діє, поки вони на полі; Зона Відпочинку не враховується. Якщо ліворуч від руки з’явиться дія комбінації, торкнись її й обери Героя.',
  'Зона Відпочинку':'Торкнись Героя на полі, а тоді двічі — кружечка з ліжком. Перший вхід коштує 5 ХП, наступні — 15. Картку зі ЗВ можна перетягнути назад.',
  'Журнал дій':'Кнопка «Журнал» показує твої дії та дії суперника різними кольорами.'
 };
 const mouse=hints.map(h=>[...h]);
 function swapHints(on){hints.forEach((h,i)=>{h[1]=on&&touch[h[0]]||mouse[i][1];h[2]=on&&h[0]==='Журнал дій'?'#phoneLogButton':mouse[i][2];});showHint();}
 const about='Наведи курсор на картку, щоб побачити її опис.';
 new MutationObserver(()=>{if(!phoneScreen.matches)return;const p=itemDialog.querySelector('.pick-about');if(p?.textContent===about)p.textContent='Тримай палець на картці, щоб побачити її опис.';}).observe(itemDialog,{childList:true});

 /* ---------- пояснення гри: на ПК це рядок під столом ---------- */
 const toast=make('div');toast.id='phoneToast';toast.hidden=true;toast.setAttribute('aria-hidden','true');document.body.append(toast);
 const usual=/^(|Бот .*|Дію виконано\.|Дію збережено в кімнаті\.|Хід передано\. .*|.+: обери вільне місце або картку для заміни\.)$/;let toastTimer=0;
 new MutationObserver(()=>{
  const text=$('status').textContent;if(!phoneScreen.matches||!gameOpen()||usual.test(text.trim()))return;
  clearTimeout(toastTimer);toast.textContent=text;toast.hidden=false;toastTimer=setTimeout(()=>{toast.hidden=true;},2600);
 }).observe($('status'),{childList:true,characterData:true,subtree:true});

 /* ---------- телефон стоїть вертикально ---------- */
 const turn=make('div');turn.id='turnPhone';
 turn.innerHTML=lineIcon('width="72" height="72"','<path d="M5 5a2 2 0 0 1 2 -2h6a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-6a2 2 0 0 1 -2 -2zM9 18h2M18 8a6 6 0 0 1 3 5M21 13l-2 -1.500M21 13l1.200 -2"/>',1.6);
 turn.append(make('strong','','Поверни телефон'),make('span','','Lineborn грають горизонтально. Якщо екран не повертається, вимкни блокування повороту.'));document.body.append(turn);

 phoneScreen.addEventListener('change',settle);
 window.addEventListener('resize',()=>{if(phoneScreen.matches)LBHand.fan();});
 // iOS лишає сторінку зсунутою після клавіатури
 document.addEventListener('focusout',()=>setTimeout(()=>{if(phoneScreen.matches&&!document.activeElement?.matches?.('input,select'))window.scrollTo(0,0);},80));
 settle();
})();
