/* Полиця колод (Колекція → «Колода»): стандартна, збережені колоди гравця й «Нова колода». Обрана йде в нові партії.
   Дані — LBDecks (deck-store.js), редактор — deck-panel.js, вигляд — розділ «Колекція» в unify.css. */
(function(){
const shelf=$('deckShelf'),FULL=Object.values(LBRules.deckSize).reduce((a,b)=>a+b,0);
const icons={
 copy:'<path d="M7 9.667A2.667 2.667 0 0 1 9.667 7h8.666A2.667 2.667 0 0 1 21 9.667v8.666A2.667 2.667 0 0 1 18.333 21H9.667A2.667 2.667 0 0 1 7 18.333zM4.012 16.737A2.005 2.005 0 0 1 3 15V5c0-1.1.9-2 2-2h10c.75 0 1.158.385 1.5 1"/>',
 remove:'<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12l5 5L20 7"/>'};
const FULL_SHELF='Можна мати не більше 20 колод. Видали одну, щоб додати нову.';
const count=cards=>Object.values(cards).reduce((a,b)=>a+b,0);
function button(text,run,cls=''){const b=make('button',cls,text);b.type='button';b.onclick=run;return b;}
function iconButton(icon,label,run){const b=button('',run,'deck-tile-icon');b.innerHTML=lineIcon('width="20" height="20"',icons[icon]);b.title=label;b.setAttribute('aria-label',label);return b;}

const editDeck=id=>swapScreen(()=>showCollectionPage('edit',id));
function choose(id){LBDecks.choose(id);renderDeckShelf();}

// Віяло: три картки, яких у колоді найбільше; у стандартної та порожньої — рубашки
function fan(cards){
 const box=make('span','deck-fan'),keys=Object.keys(cards||{});box.setAttribute('aria-hidden','true');
 const best=keys.filter(k=>LBRules.cards[k].type==='hero').sort((a,b)=>cards[b]-cards[a]).concat(keys.filter(k=>LBRules.cards[k].type==='item')).slice(0,3);
 for(let i=0;i<3;i++){
  const c=LBRules.cards[best[i]],card=make('span','card '+(c?'type-'+c.type:'deck-fan-back'+(i===2&&!cards?' item-back':'')));
  if(c)card.innerHTML=cardFace(c);card.style.setProperty('--i',i-1);box.append(card);
 }
 return box;
}
function tile(deck){
 const playing=(LBDecks.playing()?.id||'')===(deck?.id||''),ready=!deck||!!LBDecks.full(deck.cards),el=make('article','deck-tile'+(playing?' is-playing':''));
 const name=make('h3','',deck?deck.name:'Стандартна');if(deck)name.dataset.noTranslate='';
 const state=make('p','deck-tile-state '+(ready?'is-ok':'is-warn'),!deck?'Щопартії новий склад':count(deck.cards)+' / '+FULL+' · '+(ready?'Готова до гри':playing?'Неповна, діє попередній склад':'Неповна'));
 const picture=deck?button('',()=>editDeck(deck.id),'deck-open'):make('div','deck-open');picture.append(fan(deck?.cards));if(deck)picture.setAttribute('aria-label','Редагувати');
 const actions=make('div','deck-tile-actions');
 if(playing){const mark=make('span','deck-tile-mark');mark.innerHTML=lineIcon('width="18" height="18"',icons.check,2.6);mark.append(make('span','','Обрана'));actions.append(mark);}
 else if(ready)actions.append(button('Обрати',()=>choose(deck?.id||''),'win-main'));
 if(deck)actions.append(button('Редагувати',()=>editDeck(deck.id)));
 el.append(picture,name,state,actions);
 if(deck){const corner=make('div','deck-tile-corner'),copy=iconButton('copy','Зробити копію',()=>{LBDecks.copy(deck.id);renderDeckShelf();});copy.dataset.cursor='copy';if(!LBDecks.room()){copy.disabled=true;copy.title=FULL_SHELF;}corner.append(copy,iconButton('remove','Видалити колоду…',()=>removeDeck(deck.id)));el.append(corner);}
 return el;
}
window.renderDeckShelf=function(){
 const add=button('',()=>openNew(),'deck-tile deck-new');add.innerHTML=lineIcon('width="44" height="44"',icons.plus,1.8);add.append(make('span','','Нова колода'),make('small','',LBDecks.list().length+' / '+LBDecks.MAX));if(!LBDecks.room()){add.disabled=true;add.title=FULL_SHELF;}
 shelf.replaceChildren(tile(null),...LBDecks.list().map(tile),add);
};

/* ---------- нова колода: назва й з чого почати ---------- */
const newDlg=make('dialog');newDlg.id='deckNewDialog';newDlg.setAttribute('aria-label','Нова колода');
newDlg.innerHTML=`<div class="dialog-head"><h2>Нова колода</h2><button type="button" id="deckNewClose">Закрити</button></div>
<label class="deck-new-name"><span>Назва</span><input type="text" id="deckNewName" maxlength="${LBDecks.NAME}" autocomplete="off" spellcheck="false"></label>
<h3>З чого почати</h3><div class="deck-starts"></div>`;
document.body.append(newDlg);
const starts=[['Порожня','Обери всі 50 карток на свій смак.',()=>({})],['Випадкова','Гра збере готову колоду, а ти зміниш, що захочеш.',()=>randomDeckCounts()],['Стандартна','16 видів Героїв зі своєю Зброєю та 10 різних Item.',()=>defaultDeckCounts()]];
newDlg.querySelector('.deck-starts').append(...starts.map(([title,text,cards])=>{
 const b=button('',()=>{const deck=LBDecks.create($('deckNewName').value,cards());newDlg.close();if(deck)editDeck(deck.id);},'deck-start');b.append(make('strong','',title),make('span','',text));return b;
}));
$('deckNewClose').onclick=()=>newDlg.close();
function openNew(){$('deckNewName').value=LBDecks.freeName();newDlg.showModal();}

/* ---------- видалення ---------- */
const dropDlg=make('dialog');dropDlg.id='deckRemoveDialog';dropDlg.setAttribute('aria-label','Видалити колоду?');
dropDlg.innerHTML='<h2>Видалити колоду?</h2><p><b data-no-translate></b></p><p id="deckRemoveText"></p><div class="win-actions"><button type="button" id="deckRemoveCancel">Скасувати</button><button type="button" id="deckRemoveOk" class="danger">Видалити</button></div>';
document.body.append(dropDlg);
let dropping=null;
window.removeDeck=id=>{
 dropping=id;const deck=LBDecks.get(id);dropDlg.querySelector('b').textContent=deck.name;
 $('deckRemoveText').textContent=LBDecks.chosen()===deck?'Повернути її не можна. Нові партії підуть зі стандартною колодою.':'Повернути її не можна.';
 dropDlg.showModal();
};
$('deckRemoveCancel').onclick=()=>dropDlg.close();
$('deckRemoveOk').onclick=()=>{dropDlg.close();swapScreen(()=>{LBDecks.remove(dropping);showCollectionPage('decks');});};
})();
