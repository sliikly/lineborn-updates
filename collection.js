const collectionButton=document.createElement('button');collectionButton.id='collectionButton';collectionButton.textContent='Колекція';$('onlineButton').after(collectionButton);
const collectionView=document.createElement('section');collectionView.id='collectionView';collectionView.hidden=true;
collectionView.innerHTML=`<div class="collection-layout"><section class="collection-catalog" aria-label="Усі картки"><div class="collection-tools"><h1>Твоя колода</h1><input id="collectionSearch" type="search" aria-label="Пошук" placeholder="Назва, номер або тип Героя"><select id="collectionFilter" aria-label="Картки"><option value="all">Усі картки</option><option value="hero">Герої</option><option value="weapon">Зброя</option><option value="item">Item</option><option value="deck">У колоді</option></select><button id="closeCollection">До меню</button></div><h2 id="colabTitle" class="collection-set-heading"><span class="collection-set-dot" aria-hidden="true"></span>Colab</h2><div id="collectionGrid" aria-labelledby="colabTitle"></div><h2 id="itemTitle" class="collection-set-heading"><span class="collection-set-dot item-dot" aria-hidden="true"></span>Item</h2><div id="itemGrid" aria-labelledby="itemTitle"></div></section>
<aside class="deck-builder" id="deckPanel"></aside></div>`;
$('gameView').after(collectionView);
const collectionDialog=document.createElement('dialog');collectionDialog.id='collectionCardDialog';collectionDialog.tabIndex=-1;collectionDialog.setAttribute('aria-label','Огляд картки');document.body.append(collectionDialog);
let draftDeck=getDraftDeck();
let inspectedCardKey=null;
function collectionTemplate(template,values={}){let text=tr(template);for(const [key,value] of Object.entries(values))text=text.replaceAll('{'+key+'}',value);return text;}
function countOf(key){return draftDeck[key]||0;}
function collectionMessage(message){$('collectionStatus').textContent=message;}
function persistDraft(){try{localStorage.setItem('lineborn-draft-deck',JSON.stringify(draftDeck));return true;}catch{collectionMessage('Не вдалося зберегти чернетку.');return false;}}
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
 text.append(meta,stat,description,...ability,...(rule.textContent?[rule]:[]),deckControls(key),deckConflict(key)||'');layout.append(preview,text);head.append(title,close);collectionDialog.append(head,layout);if(open){collectionDialog.showModal();collectionDialog.focus();}
}
function renderCollection(){
 const query=$('collectionSearch').value.trim().toLocaleLowerCase('uk'),filter=$('collectionFilter').value;
 const keys=Object.keys(cards).sort((a,b)=>parseInt(String(cards[a].number).replace('i',''))-parseInt(String(cards[b].number).replace('i',''))).filter(key=>{const c=cards[key];return (filter==='all'||filter===c.type||filter==='deck'&&countOf(key)>0)&&[c.name,'#'+c.number,c.heroClass,c.heroBonus?LBRules.heroBonuses[c.heroBonus].name:'',...(c.heroTypes||[])].flatMap(x=>[x,window.LBLocale?.translate(x||'','en')]).join(' ').toLocaleLowerCase('uk').includes(query);});
 for(const [grid,kind] of [['collectionGrid','colab'],['itemGrid','item']])$(grid).replaceChildren(...keys.filter(k=>(cards[k].type==='item')===(kind==='item')).map(key=>{
  const c=cards[key],tile=document.createElement('article');tile.className='collection-tile';tile.dataset.key=key;
  const card=document.createElement('button');card.className='card type-'+c.type;card.innerHTML=cardFace(c);card.dataset.cardId=key+':0';card.setAttribute('aria-label','Оглянути '+c.name);card.onclick=()=>inspectCard(key);
  const rarity=card.querySelector('.card-rarity');tile.append(card,...(rarity?[rarity]:[]),deckControls(key));return tile;
 }));
 $('colabTitle').hidden=!$('collectionGrid').children.length;$('itemTitle').hidden=!$('itemGrid').children.length;
 if(!keys.length){const empty=document.createElement('p');empty.textContent='Карток за цим запитом немає.';$('collectionGrid').append(empty);}
 renderDeckPanel();
}
collectionButton.onclick=()=>{stopBot();clearTargeting();menuOpen();$('mainMenu').hidden=true;collectionView.hidden=false;document.body.classList.add('collection-open');draftDeck=getDraftDeck();collectionMessage('');renderCollection();};
$('closeCollection').onclick=()=>{persistDraft();collectionView.hidden=true;document.body.classList.remove('collection-open');menuOpen();};
$('collectionSearch').oninput=renderCollection;$('collectionFilter').onchange=renderCollection;
document.addEventListener('lineborn-language-change',()=>{if(!collectionView.hidden)renderCollection();if(collectionDialog.open&&inspectedCardKey)inspectCard(inspectedCardKey,false);});
// Entering Test starts a fresh game with the selected deck rather than an old menu-time deal.
const collectionStartTest=$('startGame').onclick;
$('startGame').onclick=()=>{reset();collectionStartTest();};

const activeDeckNote=document.createElement('p');$('onlineDialog').append(activeDeckNote);
function updateActiveDeckNote(){const deck=getActiveDeck();const old=!deck&&localStorage.getItem('lineborn-active-deck');activeDeckNote.textContent=deck?'Твоя колода: збережена у Колекції · 50 карток.':old?'Збережена колода не підходить: треба 24 Герої, 16 Зброї та 10 Item. Виправ її у Колекції, а поки гратимеш стандартною.':'Твоя колода: стандартна · 50 карток. Власну можна скласти у Колекції.';}
updateActiveDeckNote();const collectionOpenOnline=$('onlineButton').onclick;
$('onlineButton').onclick=()=>{updateActiveDeckNote();collectionOpenOnline();};

