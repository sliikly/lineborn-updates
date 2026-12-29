// Колекція: «Колекція» — усі картки, «Колода» — полиця збережених колод (decks.js) і редактор однієї з них (каталог ліворуч, deck-panel.js праворуч)
const collectionButton=document.createElement('button');collectionButton.id='collectionButton';collectionButton.textContent='Колекція';$('settingsButton').before(collectionButton);
const collectionView=document.createElement('section');collectionView.id='collectionView';collectionView.hidden=true;
collectionView.innerHTML=`<div class="collection-layout"><section class="collection-catalog"><div class="collection-tools"><div class="collection-tabs"><button type="button" id="cardsTab">Колекція</button><button type="button" id="decksTab">Колода</button></div><input id="collectionSearch" type="search" aria-label="Пошук" placeholder="Назва, номер або тип Героя"><select id="collectionFilter" aria-label="Картки"><option value="all">Усі картки</option><option value="hero">Герої</option><option value="weapon">Зброя</option><option value="item">Item</option></select><button id="closeCollection">До меню</button></div><div id="deckShelf"></div><div id="cardCatalog"><h2 id="colabTitle" class="collection-set-heading"><span class="collection-set-dot" aria-hidden="true"></span>Colab</h2><div id="collectionGrid" aria-labelledby="colabTitle"></div><h2 id="itemTitle" class="collection-set-heading"><span class="collection-set-dot item-dot" aria-hidden="true"></span>Item</h2><div id="itemGrid" aria-labelledby="itemTitle"></div></div></section>
<aside class="deck-builder" id="deckPanel"></aside></div>`;
$('gameView').after(collectionView);
const collectionDialog=document.createElement('dialog');collectionDialog.id='collectionCardDialog';collectionDialog.tabIndex=-1;collectionDialog.setAttribute('aria-label','Огляд картки');document.body.append(collectionDialog);
let collectionPage='cards',editedDeck=null,draftDeck={}; // сторінка: cards, decks або edit; editedDeck — id відкритої колоди, draftDeck — її склад
let inspectedCardKey=null;
function collectionTemplate(template,values={}){let text=tr(template);for(const [key,value] of Object.entries(values))text=text.replaceAll('{'+key+'}',value);return text;}
function countOf(key){return draftDeck[key]||0;}
// Плавна зміна екрана: старий розчиняється в новому, як вікна гри. Рух нового екрана — в кінці unify.css
function swapScreen(change){
 if(motionReduced.matches||!document.startViewTransition)return change();
 const run=document.startViewTransition(change);run.ready.catch(()=>{}); // показ пропущено (вікно згорнуто або вже почався наступний) — сам екран усе одно зміниться
}
function showCollectionPage(page,deckId=null){
 collectionPage=page;editedDeck=deckId;draftDeck=deckId?{...LBDecks.get(deckId).cards}:{};collectionView.dataset.page=page;
 $('cardsTab').setAttribute('aria-pressed',String(page==='cards'));$('decksTab').setAttribute('aria-pressed',String(page!=='cards'));
 const filter=$('collectionFilter');filter.querySelector('[value=deck]')?.remove();if(page==='edit')filter.append(new Option(tr('У колоді'),'deck'));
 $('collectionSearch').value='';filter.value='all';
 resetDeckPanel();renderCollection();
 scrollTo(0,0);collectionView.querySelector('.collection-catalog').scrollTop=0;
}
// «Колода» → «Колекція»: картки розкладаються по нових місцях урозкид — кожна у свій час злітає зі свого місця в редакторі, відхиляється вбік і лягає на нове.
// З полиці колод карток ще не видно, тож вони прилітають з усього екрана. Кадр не розчиняється (swapScreen), бо тоді старі картки лишали б привидів
function dealCollection(){
 const box=e=>e.getBoundingClientRect(),tiles=()=>[...collectionView.querySelectorAll('.collection-tile')],off=n=>(Math.random()<.5?-1:1)*n*(.4+Math.random()*.6);
 const edit=collectionPage==='edit',catalog=collectionView.querySelector('.collection-catalog'),ease='cubic-bezier(.22,1,.36,1)';
 const was=new Map(edit?tiles().map(t=>[t.dataset.key,box(t)]):[]),bar=edit?[...catalog.firstElementChild.children].map(e=>[e,box(e)]):[];
 if(edit){ // панель колоди від'їжджає праворуч
  collectionView.classList.add('panel-leaving');
  $('deckPanel').animate([{opacity:1,translate:'0 0'},{opacity:0,translate:'48px 0'}],{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=e=>{collectionView.classList.remove('panel-leaving');e.target.cancel();};
 }
 showCollectionPage('cards');
 const moved=bar.map(([e,a])=>[e,a,box(e)]),cards=tiles().map(t=>[t,was.get(t.dataset.key),box(t)]); // спершу всі виміри, потім рух: упереміш браузер щоразу перераховував би сторінку
 for(const [e,a,b] of moved){ // пошук ширшає, фільтр і «До меню» їдуть за ним
  const grow=b.width-a.width;
  e.animate(grow>1?[{translate:'0 '+(a.top-b.top)+'px',clipPath:'inset(0 '+grow+'px 0 0 round 12px)'},{translate:'0 0',clipPath:'inset(0 0 0 0 round 12px)'}]:[{translate:(a.left-b.left)+'px '+(a.top-b.top)+'px'},{translate:'0 0'}],{duration:420,easing:ease});
 }
 catalog.classList.add('dealing');let last=null;
 const seen=r=>r&&r.bottom>0&&r.top<innerHeight;
 for(const [tile,a,b] of cards){
  if(!seen(b)&&!seen(a))continue; // ні звідти, ні туди її не видно
  const delay=Math.random()*260,turn=off(20);let frames;
  if(a){
   const x=a.left-b.left,y=Math.max(-b.height-40,Math.min(innerHeight+40,a.top))-b.top;
   frames=[{transform:`translate(${x}px,${y}px) scale(${a.width/b.width})`,easing:'cubic-bezier(.45,0,.55,1)'},{offset:.42,transform:`translate(${x*.55+off(150)}px,${y*.55+off(110)}px) rotate(${turn}deg) scale(1.05)`,easing:ease},{transform:'none'}];
  }else frames=[{opacity:0,transform:`translate(${off(innerWidth*.45)}px,${off(innerHeight*.5)}px) rotate(${turn*2}deg) scale(.8)`,easing:ease},{offset:.3,opacity:1},{opacity:1,transform:'none'}];
  const flight=tile.animate(frames,{duration:760,delay,fill:'backwards'});if(!last||delay>last.delay)last={delay,flight};
 }
 const done=()=>catalog.classList.remove('dealing');if(last)last.flight.finished.then(done,done);else done();
}
// Esc: з колоди — до всіх колод, звідти — в меню
function collectionBack(){if(collectionPage==='edit')swapScreen(()=>showCollectionPage('decks'));else $('closeCollection').click();}
function inspectCard(key,open=true){
 const c=cards[key];inspectedCardKey=key;collectionDialog.replaceChildren();
 const close=document.createElement('button');close.textContent=tr('Закрити');close.onclick=()=>{inspectedCardKey=null;collectionDialog.close();};
 const layout=document.createElement('div');layout.className='collection-detail';
 const preview=document.createElement('div');preview.className='card type-'+c.type;preview.innerHTML=cardFace(c);
 const head=document.createElement('div');head.className='dialog-head';const text=document.createElement('div');const title=document.createElement('h2');title.textContent=tr(c.name);
 const typeLabel=tr(c.type==='hero'?'Герой':c.type==='item'?'Підтримка':'Зброя');
 const meta=document.createElement('p');meta.textContent='#'+c.number+' · '+typeLabel+' · '+tr(c.rarity);
 const stat=document.createElement('p');stat.className='collection-big-stat';stat.textContent=c.type==='item'?tr('Item · одноразова підтримка'):c.type==='hero'?c.hp+' '+tr('ХП')+(c.lives?' × '+c.lives+' '+tr('життя'):''):c.hit+' '+tr('ХіТ')+(c.coinHit?' + '+c.coinHit+' '+tr('при Joop'):'' );
 const description=document.createElement('p');
 if(c.type==='item')description.textContent=tr(c.description);
 else if(c.type==='hero'){const weapon=Object.values(cards).find(w=>w.bondKey===key);description.textContent=collectionTemplate('Клас: {class}. Тип: {types}. Своя Зброя: {weapon}.',{class:tr(c.heroClass),types:c.heroTypes.map(tr).join(' / '),weapon:tr(weapon.name)});}
 else description.textContent=collectionTemplate('БЗ: {bonus}',{bonus:tr(c.bonus)});
 const rule=document.createElement('p');
 if(c.type==='item')rule.textContent=tr('Після використання картка йде у смітник. Не витрачає спеціальну дію чи БЗ.');
 else if(c.bonusUses)rule.textContent=collectionTemplate('БЗ активується лише з Героєм {hero} поруч. Ця копія має {uses} активації за гру, не більше одного БЗ за хід.',{hero:tr(c.bond),uses:c.bonusUses});
 else if(c.type==='weapon')rule.textContent=collectionTemplate('БЗ активується лише з Героєм {hero} поруч. Одна активація цієї копії за гру, не більше одного БЗ за хід.',{hero:tr(c.bond)});
 else if(c.lives)rule.textContent=tr('Одна подія шкоди забирає максимум одне життя. Наступне починається з 35 ХП; надлишкова шкода не переноситься.');
 const ability=c.heroBonus?[make('p','',tr(bonusText(c))),make('p','',tr(LBRules.heroBonuses[c.heroBonus].rare?'Рідкісна здібність':'Проста здібність')+' · '+tr('1 раз за гру'))]:[];
 text.append(meta,stat,description,...ability,...(rule.textContent?[rule]:[]),...(editedDeck?[deckControls(key),deckConflict(key)||'']:[]));layout.append(preview,text);head.append(title,close);collectionDialog.append(head,layout);if(open){collectionDialog.showModal();collectionDialog.focus();}
}
// Картки каталогу робимо один раз і далі переставляємо: нові щоразу малювали б свій малюнок наново й блимали
const catalogCards=new Map();
function catalogCard(key){
 if(!catalogCards.has(key)){
  const c=cards[key],card=document.createElement('button');card.className='card type-'+c.type;card.innerHTML=cardFace(c);card.dataset.cardId=key+':0';card.setAttribute('aria-label','Оглянути '+c.name);card.onclick=()=>inspectCard(key);
  const rarity=card.querySelector('.card-rarity');catalogCards.set(key,[card,...(rarity?[rarity]:[])]); // підпис стоїть під карткою, а не на ній
 }
 return catalogCards.get(key);
}
function renderCollection(){
 if(collectionPage==='decks')return renderDeckShelf();
 const query=$('collectionSearch').value.trim().toLocaleLowerCase('uk'),filter=$('collectionFilter').value;
 const keys=Object.keys(cards).sort((a,b)=>parseInt(String(cards[a].number).replace('i',''))-parseInt(String(cards[b].number).replace('i',''))).filter(key=>{const c=cards[key];return (filter==='all'||filter===c.type||filter==='deck'&&countOf(key)>0)&&[c.name,'#'+c.number,c.heroClass,c.heroBonus?LBRules.heroBonuses[c.heroBonus].name:'',...(c.heroTypes||[])].flatMap(x=>[x,window.LBLocale?.translate(x||'','en')]).join(' ').toLocaleLowerCase('uk').includes(query);});
 for(const [grid,kind] of [['collectionGrid','colab'],['itemGrid','item']])$(grid).replaceChildren(...keys.filter(k=>(cards[k].type==='item')===(kind==='item')).map(key=>{
  const tile=document.createElement('article');tile.className='collection-tile';tile.dataset.key=key;
  tile.append(...catalogCard(key),...(editedDeck?[deckControls(key)]:[]));return tile;
 }));
 $('colabTitle').hidden=!$('collectionGrid').children.length;$('itemTitle').hidden=!$('itemGrid').children.length;
 if(!keys.length){const empty=document.createElement('p');empty.textContent='Карток за цим запитом немає.';$('collectionGrid').append(empty);}
 if(editedDeck)renderDeckPanel();
}
collectionButton.onclick=()=>{stopBot();clearTargeting();swapScreen(()=>{menuOpen();$('mainMenu').hidden=true;collectionView.hidden=false;document.body.classList.add('collection-open');showCollectionPage(collectionPage==='cards'?'cards':'decks');});};
$('closeCollection').onclick=()=>swapScreen(()=>{collectionView.hidden=true;document.body.classList.remove('collection-open');menuOpen();});
$('cardsTab').onclick=()=>{if(collectionPage==='cards')return;if(motionReduced.matches)showCollectionPage('cards');else if(collectionPage==='edit')dealCollection();else swapScreen(dealCollection);};
$('decksTab').onclick=()=>{if(collectionPage!=='decks')swapScreen(()=>showCollectionPage('decks'));}; // з редактора — теж до всіх колод
$('collectionSearch').oninput=renderCollection;$('collectionFilter').onchange=renderCollection;
document.addEventListener('lineborn-language-change',()=>{catalogCards.clear();if(!collectionView.hidden)renderCollection();if(collectionDialog.open&&inspectedCardKey)inspectCard(inspectedCardKey,false);});
// Entering Test starts a fresh game with the selected deck rather than an old menu-time deal.
const collectionStartTest=$('startGame').onclick;
$('startGame').onclick=()=>{reset();collectionStartTest();};

const activeDeckNote=document.createElement('p');$('onlineDialog').append(activeDeckNote);
function updateActiveDeckNote(){
 const deck=LBDecks.chosen(),name=make('span','',deck?.name);name.dataset.noTranslate='';
 activeDeckNote.replaceChildren(...(deck?['Твоя колода: ',name,LBDecks.playing()?' · 50 карток.':' — неповна, тому гратимеш стандартною. Доповни її в Колекції.']:['Твоя колода: стандартна · 50 карток. Власну можна скласти у Колекції.']));
}
updateActiveDeckNote();const collectionOpenOnline=$('onlineButton').onclick;
$('onlineButton').onclick=()=>{updateActiveDeckNote();collectionOpenOnline();};

