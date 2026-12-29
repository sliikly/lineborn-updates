/* Редактор колоди (Колекція → «Колода»): назва, статистика й перевірка, прокручуваний список груп Герой → Зброя, футер з діями.
   Склад — draftDeck (collection.js), правила — LBRules. Кожна зміна зберігається одразу (deck-store.js). */
(function(){
const LS={get(k,d){try{const v=localStorage.getItem(k);return v===null?d:v;}catch{return d;}},set(k,v){try{localStorage.setItem(k,v);}catch{}}};
const KEY_VIEW='lineborn-deck-view',KEY_FILTER='lineborn-deck-filter',KEY_COLLAPSED='lineborn-deck-collapsed';
let mode=LS.get(KEY_VIEW,'compact')==='visual'?'visual':'compact';
let filter=['all','hero','weapon','item'].includes(LS.get(KEY_FILTER,'all'))?LS.get(KEY_FILTER,'all'):'all';
let collapsed=new Set();try{collapsed=new Set(JSON.parse(LS.get(KEY_COLLAPSED,'[]')));}catch{}
let pending=null,suggestion=null,undo=null,message=''; // undo — склад до «Випадкова», «Стандартна» чи «Очистити»
const panel=document.getElementById('deckPanel');
const el=make;
const t=tr;
const MAX=c=>c.type==='item'?2:3;
const weaponOf=heroKey=>Object.keys(cards).find(k=>cards[k].bondKey===heroKey);
const sum=pred=>Object.entries(draftDeck).reduce((n,[k,v])=>n+(pred(cards[k])?v:0),0);
const SIZE=LBRules.deckSize,FULL=SIZE.hero+SIZE.weapon+SIZE.item;
const totals=()=>{const n=type=>sum(c=>c.type===type),hero=n('hero'),weapon=n('weapon'),item=n('item');return {hero,weapon,item,total:hero+weapon+item};};

/* ---------- розмітка ---------- */
panel.innerHTML=`
<div class="db-head">
 <div class="db-top"><button type="button" id="deckBack" class="db-link">‹ Усі колоди</button>
  <button type="button" id="deckRulesBtn" class="db-link">Правила колоди</button>
  <button type="button" id="deckSheetClose" class="db-sheet-close" aria-label="Закрити панель колоди">×</button></div>
 <input type="text" id="deckName" maxlength="${LBDecks.NAME}" autocomplete="off" spellcheck="false" aria-label="Назва колоди" title="Назва колоди: натисни, щоб змінити">
 <div class="db-stats">
  <div class="db-stat" data-stat="total"><span>Усього</span><b></b><i class="db-bar"><u></u></i></div>
  <div class="db-stat" data-stat="hero"><span>Герої</span><b></b><i class="db-bar"><u></u></i></div>
  <div class="db-stat" data-stat="weapon"><span>Зброя</span><b></b><i class="db-bar"><u></u></i></div>
  <div class="db-stat" data-stat="item"><span>Item</span><b></b><i class="db-bar"><u></u></i></div>
 </div>
 <ul id="builderValidation" class="db-valid" role="status"></ul>
 <div id="builderSuggest" class="db-suggest" hidden></div>
</div>
<div class="db-toolbar">
 <div class="db-seg" id="dbFilter" role="group" aria-label="Фільтр складу"><button type="button" data-f="all">Усі</button><button type="button" data-f="hero">Герої</button><button type="button" data-f="weapon">Зброя</button><button type="button" data-f="item">Item</button></div>
 <div class="db-seg" id="dbMode" role="group" aria-label="Вигляд списку"><button type="button" data-m="compact" title="Щільні рядки для швидкого редагування">Компакт</button><button type="button" data-m="visual" title="Більші мініатюри й більше інформації">Візуал</button></div>
</div>
<div id="builderList" class="db-list"></div>
<div class="db-foot">
 <button type="button" id="saveDeck">Обрати цю колоду</button>
 <div class="db-foot-row">
  <button type="button" id="randomDeck" title="Замінити склад випадковим">Випадкова</button>
  <button type="button" id="defaultDeck" title="Замінити склад стандартним">Стандартна</button>
  <div class="db-more"><button type="button" id="moreBtn" aria-haspopup="menu" aria-expanded="false" aria-label="Більше дій" title="Більше дій"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="5" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="19" cy="12" r="1.8" fill="currentColor"/></svg></button>
   <div class="db-menu" id="moreMenu" role="menu" hidden><button type="button" id="clearDeck" role="menuitem">Очистити колоду</button><button type="button" id="copyDeck" role="menuitem">Зробити копію</button><button type="button" id="removeDeck" role="menuitem" class="danger">Видалити колоду…</button></div></div>
 </div>
 <div class="db-status"><p id="collectionStatus" role="status" aria-live="polite"></p><button type="button" id="deckUndo" class="db-link" hidden>Повернути</button></div>
</div>`;
const fab=el('button','db-fab');fab.type='button';fab.id='deckFab';fab.innerHTML='Колода <b id="fabCount"></b>';
collectionView.append(fab);

/* ---------- правила ---------- */
const rulesDlg=el('dialog');rulesDlg.id='deckRulesDialog';rulesDlg.setAttribute('aria-label','Правила колоди');
rulesDlg.innerHTML=`<div class="dialog-head"><h2>Правила колоди</h2><button type="button" id="deckRulesClose">Закрити</button></div>
<ul class="db-rules-list"><li>Рівно 50 карток: 24 Герої, 16 Зброї та 10 Item.</li><li>До 3 копій кожного Героя.</li><li>До 2 копій кожного Item.</li><li>Кожна Зброя потребує свого Героя в колоді.</li><li>Копій Зброї не більше, ніж копій її Героя; для кожного Героя потрібна хоча б 1 Зброя.</li><li>Приклад: 3 Інії → 1–3 Льодяні Мечі.</li></ul>
<p>Колоди зберігаються на цьому пристрої. Обрана колода діє в нових партіях з ботом та онлайн. Поточна гра не змінюється.</p>`;
document.body.append(rulesDlg);
document.getElementById('deckRulesBtn').onclick=()=>rulesDlg.showModal();
document.getElementById('deckRulesClose').onclick=()=>rulesDlg.close();

/* ---------- збереження й повідомлення ---------- */
window.persistDraft=()=>{if(!LBDecks.update(editedDeck,draftDeck))collectionMessage('Не вдалося зберегти колоду.');};
window.collectionMessage=text=>{message=text;renderStatus();};
// Відкрито іншу колоду або сторінку: від попередньої нічого не лишається
window.resetDeckPanel=()=>{pending=suggestion=undo=null;message='';closeMenu();if(editedDeck)$('deckName').value=LBDecks.get(editedDeck).name;};
function renderStatus(){
 const deck=LBDecks.get(editedDeck);if(!deck)return;
 $('collectionStatus').textContent=message||(LBDecks.chosen()!==deck?'Зміни зберігаються одразу.':LBDecks.full(draftDeck)?'Ця колода діє в усіх нових партіях.':deck.ready?'Поки колода неповна, у партіях діє її попередній склад.':'Поки колода неповна, у партіях діє стандартна.');
 $('deckUndo').hidden=!undo;$('collectionStatus').parentElement.classList.toggle('is-calm',!message); // на телефоні для сталого рядка немає місця
}
// Замінити весь склад; попередній можна повернути, доки не зроблено іншої зміни
function refill(next,text){undo=Object.keys(draftDeck).length?draftDeck:null;draftDeck=next;pending=suggestion=null;collectionMessage(text);persistDraft();renderCollection();}

/* ---------- обмеження плюса/мінуса з поясненням ---------- */
window.plusBlock=function(key){
 const c=cards[key],n=countOf(key),have=totals();
 if(n>=MAX(c))return c.type==='item'?'Максимум 2 копії цього Item.':'Максимум 3 копії цієї картки.';
 if(c.type==='weapon'){const h=countOf(c.bondKey);if(!h)return 'Спочатку додай Героя '+c.bond+'.';if(n>=h)return 'Зброї не може бути більше, ніж Героя '+c.bond+' (зараз '+h+'). Додай ще одну копію Героя.';}
 if(have[c.type]>=SIZE[c.type])return {hero:'У колоді вже 24 Герої.',weapon:'У колоді вже 16 карток Зброї.',item:'У колоді вже 10 Item.'}[c.type];
 if(have.total>=FULL)return 'У колоді вже 50 карток.';
 return '';
};
window.minusBlock=key=>countOf(key)?'':'У колоді немає цієї картки.';

/* ---------- зміна кількості (з поясненням конфліктів) ---------- */
window.changeDeck=function(key,delta){
 const focusLabel=document.activeElement?.getAttribute('aria-label'); // кнопки малюються заново: повертаємо фокус на ту саму
 const refocus=()=>{if(focusLabel){const root=collectionDialog.open?collectionDialog:collectionView;[...root.querySelectorAll('button[aria-label]')].find(b=>b.getAttribute('aria-label')===focusLabel&&!b.disabled)?.focus({preventScroll:true});}};
 const c=cards[key],next=countOf(key)+delta;
 if(delta>0){const why=plusBlock(key);if(why){collectionMessage(why);return;}}
 else if(next<0)return;
 pending=suggestion=undo=null;
 if(c.type==='hero'&&delta<0){
  const wk=weaponOf(key);
  if(wk&&countOf(wk)>next){pending={hero:key,weapon:wk,next};collectionMessage('');refresh(key);refocus();collectionDialog.querySelector('.db-suggest')?.scrollIntoView({block:'nearest'});return;}
 }
 if(next)draftDeck[key]=next;else delete draftDeck[key];
 if(c.type==='hero'&&delta>0){const wk=weaponOf(key);if(wk&&!countOf(wk)&&!plusBlock(wk))suggestion={weapon:wk,hero:key};}
 collectionMessage('');persistDraft();refresh(key);refocus();
};

/* ---------- «Героя менше, ніж його Зброї»: питання в панелі, а якщо відкрито вікно картки — ще й у ньому, бо панель воно закриває ---------- */
function refresh(key){renderCollection();if(collectionDialog.open)inspectCard(key,false);}
function conflictBox(){
 const {hero:h,weapon:w,next}=pending,hero=cards[h],weapon=cards[w],box=el('div','db-suggest is-conflict'),act=el('div','db-suggest-actions');
 const ok=el('button',null,'Зменшити обидва');ok.type='button';ok.onclick=()=>{pending=null;if(next){draftDeck[h]=next;draftDeck[w]=next;}else{delete draftDeck[h];delete draftDeck[w];}persistDraft();refresh(h);};
 const no=el('button',null,'Скасувати');no.type='button';no.onclick=()=>{pending=null;refresh(h);};
 act.append(ok,no);box.append(el('p',null,'Зброї '+weapon.name+' не може бути більше, ніж Героя '+hero.name+'. Якщо зменшити Героя до '+next+', Зброю теж буде зменшено до '+next+'.'),act);return box;
}
window.deckConflict=key=>pending?.hero===key?conflictBox():null;

/* ---------- кнопки кількості ---------- */
window.deckControls=function(key){
 const c=cards[key],controls=el('div','deck-controls');
 const minus=el('button');minus.type='button';minus.textContent='−';minus.setAttribute('aria-label','Прибрати '+c.name);
 const why1=minusBlock(key);minus.disabled=!!why1;minus.title=why1||('Прибрати одну копію: '+c.name);minus.onclick=()=>changeDeck(key,-1);
 const quantity=el('span',null,countOf(key)+' / '+MAX(c));quantity.setAttribute('aria-label','У колоді '+countOf(key));
 const plus=el('button');plus.type='button';plus.textContent='+';plus.setAttribute('aria-label','Додати '+c.name);
 const why2=plusBlock(key);plus.disabled=!!why2;plus.title=why2||('Додати одну копію: '+c.name);plus.onclick=()=>changeDeck(key,1);
 controls.append(minus,quantity,plus);return controls;
};

/* ---------- наведення на рядок: картки пари світяться в каталозі; потримати курсор на назві 2 секунди — каталог прокрутиться до картки ---------- */
const HOLD=2000; // стільки ж назва стає бірюзовою (.db-seek у deck-panel.css)
let seekName=null,seekTimer=0;
const tileOf=key=>collectionView.querySelector('.collection-tile[data-key="'+key+'"]');
function highlight(keys){collectionView.querySelectorAll('.collection-tile').forEach(tile=>tile.classList.toggle('linked-hl',keys.includes(tile.dataset.key)));}
function linkedKeys(node){const g=node.closest('.db-group'),r=node.closest('.db-row');return g?[g.dataset.hero,weaponOf(g.dataset.hero)]:r?[r.dataset.key]:[];}
function wholeInView(tile){const r=tile.firstElementChild.getBoundingClientRect(),head=collectionView.querySelector('.collection-tools').getBoundingClientRect();return r.top>=Math.max(0,head.bottom)&&r.bottom<=innerHeight;}
function stopSeek(){clearTimeout(seekTimer);seekName?.classList.remove('db-seek');seekName=null;}
function seek(name){
 if(name===seekName)return;stopSeek();
 const key=name?.closest('.db-row').dataset.key,tile=key&&tileOf(key);
 if(!tile||wholeInView(tile))return; // сховано пошуком чи фільтром або й так перед очима
 seekName=name;name.classList.add('db-seek');
 seekTimer=setTimeout(()=>{stopSeek();tileOf(key)?.scrollIntoView({block:'center',behavior:motionReduced.matches?'auto':'smooth'});},HOLD);
}

/* ---------- рядок картки ---------- */
function thumb(c){if(c.art){const i=el('img','db-thumb');i.src=''+c.art;i.alt='';i.loading='lazy';i.draggable=false;return i;}return el('span','db-thumb db-glyph','◇');}
function subLine(c){
 if(c.type==='hero')return c.hp+' '+t('ХП')+' · '+[c.heroClass,...(c.heroTypes||[])].filter(Boolean).map(t).join(' / ');
 if(c.type==='weapon')return c.hit+' '+t('ХіТ')+(c.coinHit?' +'+c.coinHit+' Joop':'');
 return t(c.description||'');
}
function row(key,kind){
 const c=cards[key],r=el('div','db-row db-'+kind);r.dataset.key=key;if(!countOf(key))r.classList.add('db-zero');
 const label=el('button','db-name');label.type='button';label.onclick=()=>inspectCard(key);label.title='Оглянути картку';
 const name=el('span','db-name-t',t(c.name));label.append(name);
 if(mode==='visual')label.append(el('span','db-sub',subLine(c)));
 r.append(thumb(c),label,deckControls(key));
 return r;
}

/* ---------- групи Герой + Зброя ---------- */
function group(heroKey){
 const wk=weaponOf(heroKey),g=el('div','db-group');g.dataset.hero=heroKey;
 const open=!collapsed.has(heroKey),hRow=el('div','db-grouprow');
 const tog=el('button','db-toggle');tog.type='button';tog.setAttribute('aria-expanded',String(open));tog.setAttribute('aria-label',(open?'Згорнути ':'Розгорнути ')+cards[heroKey].name);
 tog.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9 6l6 6l-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
 tog.onclick=()=>{if(collapsed.has(heroKey))collapsed.delete(heroKey);else collapsed.add(heroKey);LS.set(KEY_COLLAPSED,JSON.stringify([...collapsed]));renderCollection();};
 hRow.append(tog,row(heroKey,'hero'));g.append(hRow);
 if(filter!=='hero'&&wk){
  if(open)g.append(row(wk,'weapon'));
  else if(countOf(wk)){const badge=el('span','db-badge','+ '+t(cards[wk].name)+' × '+countOf(wk));g.append(badge);}
 }
 if(wk&&countOf(wk)>countOf(heroKey))g.classList.add('db-bad');
 else if(countOf(heroKey)&&wk&&!countOf(wk))g.classList.add('db-warn');
 return g;
}

/* ---------- перевірка з конкретними підказками ---------- */
function analyse(){
 const have=totals(),bad=[],todo=[];
 for(const k of Object.keys(cards)){const c=cards[k];
  if(c.type==='weapon'){const w=countOf(k),h=countOf(c.bondKey);
   if(w>h){const need=w-h;bad.push(c.name+' потребує '+(h?'ще '+need+' '+(need===1?'копію':'копії'):need+' '+(need===1?'копію':'копії'))+' Героя '+c.bond+'.');}
   else if(h>0&&w<1)todo.push('Додай Зброю '+c.name+' до Героя '+c.bond+'.');}
 }
 const units={hero:n=>plural(n,'Героя','Героїв','Героїв'),weapon:n=>plural(n,'картку','картки','карток')+' Зброї',item:()=>'Item'};
 for(const type of Object.keys(SIZE)){
  const extra=have[type]-SIZE[type],n=Math.abs(extra);
  if(extra)(extra>0?bad:todo).push((extra>0?'Прибери ':'Додай ще ')+n+' '+units[type](n)+'.');
 }
 let rule='';try{LBRules.validateDeck(draftDeck);}catch(e){rule=e.message;}
 const state=bad.length?'invalid':(todo.length?'incomplete':(rule?'invalid':'valid'));
 if(state==='invalid'&&!bad.length&&rule)bad.push(rule);
 return {...have,bad,todo,state};
}
function plural(n,one,few,many){const a=n%10,b=n%100;return a===1&&b!==11?one:(a>=2&&a<=4&&(b<10||b>=20)?few:many);}

/* ---------- відображення ---------- */
function setStat(name,n,max){
 const s=panel.querySelector('[data-stat="'+name+'"]');s.querySelector('b').textContent=n+'/'+max;
 s.querySelector('u').style.width=Math.min(100,n/max*100)+'%';
 s.dataset.state=n===max?'ok':(n>max?'bad':'warn');
}
function renderHead(a){
 setStat('total',a.total,FULL);for(const type of Object.keys(SIZE))setStat(type,a[type],SIZE[type]);
 panel.dataset.state=a.state;
 const list=$('builderValidation');list.replaceChildren();
 const lines=a.state==='valid'?['Колода готова до гри.']:[...a.bad,...a.todo];
 for(const line of lines.slice(0,3))list.append(el('li',null,t(line)));
 if(lines.length>3)list.append(el('li','db-more-issues','… і ще '+(lines.length-3)));
 list.className='db-valid '+(a.state==='valid'?'is-ok':a.state==='incomplete'?'is-warn':'is-bad');
 const use=$('saveDeck'),chosen=LBDecks.chosen()?.id===editedDeck&&a.state==='valid';
 use.disabled=chosen||a.state!=='valid';use.classList.toggle('is-chosen',chosen);use.textContent=chosen?'Обрана колода':'Обрати цю колоду';use.title=chosen?'':a.state==='valid'?'Грати цією колодою в нових партіях':(lines[0]||'');
 $('fabCount').textContent=a.total+'/50';
 fab.dataset.state=a.state;
}
function renderSuggest(){
 const box=$('builderSuggest');box.replaceChildren();box.hidden=true;
 if(pending){
  box.hidden=false;box.className='db-suggest is-conflict';box.append(...conflictBox().children);return;
 }
 if(suggestion&&countOf(suggestion.hero)&&!countOf(suggestion.weapon)){
  const weapon=cards[suggestion.weapon];box.hidden=false;box.className='db-suggest';
  box.append(el('p',null,'Додати Зброю героя — '+weapon.name+'?'));
  const act=el('div','db-suggest-actions');
  const yes=el('button',null,'Додати');yes.type='button';yes.onclick=()=>{const w=suggestion.weapon;suggestion=null;changeDeck(w,1);};
  const no=el('button',null,'Не зараз');no.type='button';no.onclick=()=>{suggestion=null;renderCollection();};
  act.append(yes,no);box.append(act);
 }
}
function renderToolbar(){
 panel.querySelectorAll('#dbFilter button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.f===filter)));
 panel.querySelectorAll('#dbMode button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===mode)));
 panel.dataset.mode=mode;
}
function renderList(){
 const list=$('builderList');stopSeek();list.replaceChildren();
 const heroKeys=Object.keys(cards).filter(k=>cards[k].type==='hero'&&(countOf(k)||countOf(weaponOf(k))));
 const itemKeys=Object.keys(cards).filter(k=>cards[k].type==='item'&&countOf(k));
 const weaponKeys=Object.keys(cards).filter(k=>cards[k].type==='weapon'&&countOf(k));
 if(filter==='all'||filter==='hero')for(const k of heroKeys)list.append(group(k));
 if(filter==='weapon')for(const k of weaponKeys)list.append(row(k,'weapon-flat'));
 if(filter==='all'||filter==='item'){
  if(itemKeys.length){if(filter==='all')list.append(el('h3','db-section','Item'));for(const k of itemKeys)list.append(row(k,'item'));}
 }
 if(!list.children.length){
  const e=el('p','db-empty',Object.keys(draftDeck).length?'За цим фільтром карток немає.':'Колода порожня. Додай картки з колекції ліворуч.');list.append(e);
 }
}
window.renderDeckPanel=function(){const a=analyse();renderHead(a);renderSuggest();renderToolbar();renderList();renderStatus();};

/* ---------- події ---------- */
panel.querySelectorAll('#dbFilter button').forEach(b=>b.onclick=()=>{filter=b.dataset.f;LS.set(KEY_FILTER,filter);renderDeckPanel();});
panel.querySelectorAll('#dbMode button').forEach(b=>b.onclick=()=>{mode=b.dataset.m;LS.set(KEY_VIEW,mode);renderDeckPanel();});
const listBox=$('builderList');wheelInside(listBox,listBox); // гортає лише сам список
panel.addEventListener('wheel',e=>{if(!e.ctrlKey&&!listBox.contains(e.target))e.preventDefault();},{passive:false}); // шапка й низ панелі не гортають ні списку, ні сторінки під ними
listBox.addEventListener('scroll',stopSeek,{passive:true}); // назва під курсором уже інша
listBox.onpointerover=e=>{highlight(linkedKeys(e.target));seek(e.pointerType==='mouse'?e.target.closest('.db-name'):null);};
listBox.onpointerleave=()=>{highlight([]);stopSeek();};
listBox.addEventListener('focusin',e=>highlight(linkedKeys(e.target)));listBox.addEventListener('focusout',()=>highlight([]));
const moreBtn=$('moreBtn'),moreMenu=$('moreMenu');
const closeMenu=()=>{moreMenu.hidden=true;moreBtn.setAttribute('aria-expanded','false');};
moreBtn.onclick=e=>{e.stopPropagation();const open=moreMenu.hidden;moreMenu.hidden=!open;moreBtn.setAttribute('aria-expanded',String(open));};
document.addEventListener('click',e=>{if(!moreMenu.hidden&&!e.target.closest('.db-more'))closeMenu();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!moreMenu.hidden){closeMenu();moreBtn.focus();}});
const nameField=$('deckName');
nameField.onchange=()=>{LBDecks.rename(editedDeck,nameField.value);nameField.value=LBDecks.get(editedDeck).name;};
nameField.onkeydown=e=>{if(e.key==='Enter')nameField.blur();else if(e.key==='Escape'){e.preventDefault();e.stopPropagation();nameField.value=LBDecks.get(editedDeck).name;nameField.blur();}}; // Esc скасовує лише назву, а не веде з редактора
$('deckBack').onclick=()=>collectionBack();
$('deckUndo').onclick=()=>{draftDeck=undo;undo=null;persistDraft();collectionMessage('Попередній склад повернуто.');renderCollection();};
$('clearDeck').onclick=()=>{closeMenu();if(Object.keys(draftDeck).length)refill({},'Колоду очищено.');};
$('copyDeck').onclick=()=>{const twin=LBDecks.copy(editedDeck);if(!twin){closeMenu();collectionMessage('Можна мати не більше 20 колод. Видали одну, щоб додати нову.');return;}swapScreen(()=>{showCollectionPage('edit',twin.id);collectionMessage('Це копія. Попередня колода не змінюється.');});};
$('removeDeck').onclick=()=>{closeMenu();removeDeck(editedDeck);};
$('saveDeck').onclick=()=>{message='';undo=null;LBDecks.choose(editedDeck);renderDeckPanel();};
$('randomDeck').onclick=()=>{try{refill(randomDeckCounts(cards),'Зібрано випадкову колоду.');}catch(e){collectionMessage('Не вдалося зібрати колоду: '+e.message);}};
$('defaultDeck').onclick=()=>refill(defaultDeckCounts(),'Узято стандартний склад.');
fab.onclick=()=>{panel.classList.toggle('open');fab.setAttribute('aria-expanded',String(panel.classList.contains('open')));};
$('deckSheetClose').onclick=()=>{panel.classList.remove('open');fab.setAttribute('aria-expanded','false');};
fab.setAttribute('aria-expanded','false');fab.setAttribute('aria-controls','deckPanel');
})();
