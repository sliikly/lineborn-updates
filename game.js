// «картка / картки / карток» за числом
const turnsWord=n=>n===1?'хід':n<5?'ходи':'ходів';
function cardsWord(n){n=Math.abs(Number(n)||0);const d=n%10,h=n%100;return d===1&&h!==11?'картка':d>=2&&d<=4&&(h<10||h>=20)?'картки':'карток';}
const cards=LBRules.cards;
const zones=['hero0','weapon0','hero1','weapon1','hero2','weapon2'],heroZones=zones.filter(z=>z.startsWith('hero'));
const $=id=>document.getElementById(id);let state,selected=null;
const info=id=>cards[id.split(':')[0]];
const tr=text=>window.LBLocale?.translate(text)||text;
// Телефон, повернутий горизонтально: своя розкладка (phone.css, phone.js). Та сама умова — у phone.css
const phoneScreen=matchMedia('(orientation:landscape) and (max-height:520px)');
const gameOpen=()=>!$('gameView').hidden;
const handLimit=()=>phaseState?.storm?.id==='hand5'?5:8;
// ХП Героя зараз і його межа
function heroHp(id,p=state){const c=info(id),e=p.effects?.[id]||{};return {hp:e.hp??c.hp,max:e.maxHp??c.hp};}
// Елемент, який натискають мишею або клавішами Enter і Пробіл
function pressable(el,run){el.setAttribute('role','button');el.tabIndex=0;el.onclick=()=>run();el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();run();}};}
const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
// Іконка в стилі Tabler: контур 24×24 кольором тексту
const lineIcon=(attrs,paths,width=2)=>`<svg ${attrs} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;
function say(t){$('status').textContent=t;}
function select(id){selected=id;render();say(info(id).name+': обери вільне місце або картку для заміни.');}
const classGlyphs={Tank:'<path d="M12 2 20 6v5c0 5-3.5 8.5-8 11-4.5-2.5-8-6-8-11V6z"/>',Attack:'<path d="m4 4 16 16M20 4 4 20M4 4l5 1-4 4M20 20l-5-1 4-4M20 4l-5 1 4 4M4 20l5-1-4-4"/>',Support:'<path d="M20.8 8.6c0 5-8.8 10-8.8 10s-8.8-5-8.8-10a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z"/><path d="M12 9v6m-3-3h6"/>',Control:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 1v4m0 14v4M1 12h4m14 0h4"/>',Balance:'<path d="M12 3v17M6 21h12M5 6h14M5 6l-3 7h6L5 6Zm14 0-3 7h6l-3-7Z"/>'};
const classGlyph=kind=>lineIcon('class="class-glyph"',classGlyphs[kind]||'',1.8);
// Іконки БГ — Tabler (disc, fish-hook, shield-plus, hand-grab, bolt, zzz, hourglass, magnet)
const bonusGlyphs={
 block:'<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M7 12a5 5 0 0 1 5 -5M12 17a5 5 0 0 0 5 -5"/>',
 rod:'<path d="M16 9v6a5 5 0 0 1 -10 0v-4l3 3M14 7a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M16 5v-2"/>',
 shield:'<path d="M12.462 20.87c-.153 .047 -.307 .09 -.462 .13a12 12 0 0 1 -8.5 -15a12 12 0 0 0 8.5 -3a12 12 0 0 0 8.5 3a12 12 0 0 1 .11 6.37M16 19h6M19 16v6"/>',
 power:'<path d="M8 11v-3.5a1.5 1.5 0 0 1 3 0v2.5M11 9.5v-3a1.5 1.5 0 0 1 3 0v3.5M14 7.5a1.5 1.5 0 0 1 3 0v2.5M17 9.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1 -6 6h-2h.208a6 6 0 0 1 -5.012 -2.7l-.196 -.3c-.312 -.479 -1.407 -2.388 -3.286 -5.728a1.5 1.5 0 0 1 .536 -2.022a1.867 1.867 0 0 1 2.28 .28l1.47 1.47"/>',
 shock:'<path d="M13 3l0 7l6 0l-8 11l0 -7l-6 0l8 -11"/>',
 dream:'<path d="M4 12h6l-6 8h6M14 4h6l-6 8h6"/>',
 time:'<path d="M6.5 7h11M6.5 17h11M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1 -1 1h-10a1 1 0 0 1 -1 -1M6 4v2a6 6 0 1 0 12 0v-2a1 1 0 0 0 -1 -1h-10a1 1 0 0 0 -1 1"/>',
 magnet:'<path d="M4 13v-8a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v8a2 2 0 0 0 6 0v-8a2 2 0 0 1 2 -2h1a2 2 0 0 1 2 2v8a8 8 0 0 1 -16 0M4 8l5 0M15 8l4 0"/>'
};
const bonusGlyph=kind=>lineIcon('class="bonus-glyph"',bonusGlyphs[kind]||'',2.4);
const bonusMark=kind=>'<span class="hero-bonus" role="img" aria-label="БГ «'+LBRules.heroBonuses[kind].name+'»">+'+bonusGlyph(kind)+'</span>';
const bonusText=c=>{const b=LBRules.heroBonuses[c.heroBonus];return b?'БГ «'+b.name+'»: '+b.text:'';};
// --word: ширина найдовшого слова назви в «середніх літерах» (.68 кегля), щоб назва вміщалась без розриву (visual.css, game-ui.css). Поки шрифт вантажиться — за кількістю літер
const wordWidths=new Map(),wordPen=document.createElement('canvas').getContext('2d');
function wordWidth(w){
 if(wordWidths.has(w))return wordWidths.get(w);
 if(!document.fonts.check('20px "Lineborn Display"'))return w.length;
 wordPen.font='100px "Lineborn Display"';const v=+(wordPen.measureText(w).width/68*1.02).toFixed(2);wordWidths.set(w,v);return v;
}
// --sw: ширина напису ХП чи ХіТ у тих самих одиницях, щоб «105 / 125 ХП» не вилазило за картку (visual.css)
const longestWord=name=>Math.max(...name.split(' ').map(wordWidth));
const shownText=t=>window.LBLocale?.language==='en'?LBLocale.translate(t):t; // розмір напису рахуємо за тим текстом, який побачить гравець
const descFit=t=>Math.min(.115,.98/Math.sqrt(t.length)).toFixed(4); // descFit — кегль опису Item у частках ширини картки: довший опис дрібніший
function refitCards(){for(const [sel,name,fit] of [['.card-title-stack>strong,.rest-weapon>span,.pile-top>strong','--word',longestWord],['.card .stat','--sw',wordWidth],['.item-description','--df',descFit]])document.querySelectorAll(sel).forEach(e=>(e.closest('.card-heading:has(>.card-title-stack>strong)')&&name==='--word'?e.closest('.card-heading'):e).style.setProperty(name,fit(e.textContent)));}
document.addEventListener('lineborn-language-change',refitCards);document.fonts.load('20px "Lineborn Display"').then(refitCards,()=>{});
function cardFace(c,effect={}){
 const name=shownText(c.name); // номер картки й тип Героя — у меню картки та в огляді
 const heading=(under='',side='')=>`<span class="card-heading" style="--word:${longestWord(name)}"><span class="card-title-stack${(c.name+name).includes(' ')?' two':''}"><strong>${c.name}</strong>${under}</span>${side}</span>`;
 if(c.type==='item')return heading()+`<span class="hero-traits">Підтримка</span><span class="item-symbol" aria-hidden="true">◇</span><span class="item-description" style="--df:${descFit(shownText(c.description))}">${c.description}</span><span class="card-rarity">Підтримка • Item</span>`;
 const hero=c.type==='hero',kind=hero?'Герой':'Зброя',lives=effect.lives??c.lives,tag=(key,text)=>effect[key]?`<span class="effect-tag effect-${key}">${text}</span>`:'';
 const heroClass=hero&&c.heroClass?`<span class="hero-class-line class-${c.heroClass.toLowerCase()}" title="${c.heroClass}">${classGlyph(c.heroClass)}</span>`:'';
 const stat=hero?(effect.hp??c.hp)+(effect.maxHp?' / '+effect.maxHp:'')+' ХП':c.hit+(c.coinHit?' +'+c.coinHit+' Joop':'')+' ХіТ';
 return heading(hero&&c.heroBonus?bonusMark(c.heroBonus):'',heroClass)
  +`<span class="card-art"><img src="${c.art}" alt="Малюнок: ${c.name}" draggable="false"></span>`
  +(c.bonus?`<span class="weapon-bonus"><b>БЗ</b> ${c.bonus}<small>Тільки з героєм: ${c.bond}</small></span>`:'')
  +`<span class="stat${c.coinHit?' stat-long':effect.maxHp?' stat-max':''}" style="--sw:${wordWidth(shownText(stat)+(c.lives?'♥ '+lives:''))}">${stat}${c.lives?`<small class="life-count" data-lives="${lives}" aria-label="Залишилось життів: ${lives}">♥ ${lives}</small>`:''}</span>`
  +tag('poison','Отрута · 5 ХіТ')+tag('frozen','Заморожений')+tag('sleep','Сон · '+effect.sleep+' '+turnsWord(effect.sleep))+tag('shock','Шок · '+effect.shock+' '+turnsWord(effect.shock))+(effect.phaseShock?'<span class="effect-tag effect-shock">Шок · фаза 2</span>':'')
  +`<img class="type-icon card-type-icon" src="${hero?'hero':'weapon'}-icon-w.png" alt="${kind}"><span class="card-rarity">${kind} • ${c.rarity}</span>`
  +(hero&&(effect.bomb||effect.pepper||effect.rod||effect.shield||effect.powerHit)?`<span class="item-status">${effect.bomb?'<b>Бомбочка</b>':''}${effect.pepper?'<b>Перчик +10</b>':''}${effect.powerHit?'<b class="bonus-on">'+bonusGlyph(c.heroBonus)+'+'+effect.powerHit+'</b>':''}${effect.shield?'<b class="bonus-on">'+bonusGlyph('shield')+'½</b>':''}${effect.rod?'<b class="bonus-on">'+bonusGlyph('rod')+'−20</b>':''}</span>`:'');
}
function pileFace(el,count,label,top,next){const layers=Math.min(9,Math.ceil(count/5));el.classList.add('card-pile');el.dataset.count=count;if(label==='Колода')el.dataset.back=next&&info(next).type==='item'?'item':'colab';else delete el.dataset.back;el.style.setProperty('--pile-depth',Math.max(0,layers-1));el.innerHTML=Array.from({length:layers},(_,i)=>`<span class="pile-layer" aria-hidden="true" style="--layer:${i}"></span>`).join('')+`<span class="pile-top">${top?`<strong style="--word:${longestWord(shownText(info(top).name))}">${info(top).name}</strong>`:'<span class="pile-brand">Lineborn</span>'}<b>${count}</b><span>${label}</span></span>`;el.setAttribute('aria-label',label+': '+count+' '+cardsWord(count));}
// Картка на екрані: кнопка — своя, div — картка противника (нею не можна ходити)
function cardElement(tag,id,effect,owner){
 const c=info(id),el=document.createElement(tag),spent=owner?.usedHeroBonuses?.includes(id),bonus=c.type==='item'?c.description:c.bonus?'БЗ: '+c.bonus+' Тільки з героєм: '+c.bond:bonusText(c)+(spent?' Уже використано.':'');
 if(bonus)el.dataset.bonus=bonus;if(c.type!=='item'&&bonus)el.setAttribute('aria-description',bonus);
 el.dataset.cardId=id;el.dataset.kind=id.split(':')[0];el.className='card type-'+c.type+' '+c.tone+(spent?' bonus-spent':'');el.innerHTML=cardFace(c,effect);return el;
}
function cardNode(id,place){
 const c=info(id),el=cardElement('button',id,state.effects?.[id],state),inHand=place==='hand'||place==='rest';
 if(zones.includes(place)||!phoneScreen.matches)delete el.dataset.bonus; // БГ і БЗ описано в кружечку «i»: на полі він з’являється під курсором, у руці й ЗВ — за натисканням
 // БГ противника «Блок» і «Магніт»: чому Зброю з руки зараз не поставити
 const lock=place==='hand'&&c.type==='weapon'&&(state.lockedWeapons?.includes(id)?'magnet':state.weaponBlock&&'block');
 if(lock)el.insertAdjacentHTML('beforeend','<span class="effect-tag effect-lock">'+LBRules.heroBonuses[lock].name+'</span>');
 el.classList.toggle('selected',selected===id);el.draggable=false; // картки тягне drag.js
 el.setAttribute('aria-label',c.name+', '+(c.type==='item'?c.description:c.hp!==undefined?c.hp+' ХП':c.hit+' ХіТ')+', '+(place==='hand'?'вибрати':'дії'));
 el.onclick=()=>{if(selected&&!inHand)play(selected,place);else openActions(id,place);};
 return el;
}
// Чотири місця Зони Відпочинку: картка або порожнє місце з номером
const restCells=list=>[0,1,2,3].map(i=>{if(list[i])return list[i];const e=document.createElement('div');e.className='rest-empty';e.textContent='Відпочинок '+(i+1);return e;});
const emptyLabel=hero=>hero?'<span>Герой<img class="type-icon" alt="" src="hero-icon-w.png"></span>':'<span>Зброя<img class="type-icon" alt="" src="weapon-icon-w.png"></span>';
function render(){for(const z of zones){const root=$(z),hero=z.startsWith('hero');root.replaceChildren();if(state.field[z])root.append(cardNode(state.field[z],z));else{const b=document.createElement('button');b.className='empty';b.innerHTML=emptyLabel(hero)+'<small>'+(z==='hero0'?'110+ ХП':hero?'5–105 ХП':'')+'</small>'+(z==='hero0'&&phaseState&&!LBRules.lateGame(phaseState)&&phaseState.storm?.id!=='wideP1'?'<small>з 3-го циклу</small>':'');b.onclick=()=>selected?play(selected,z):say('Обери картку в руці або Зоні Відпочинку.');root.append(b);}}
$('rest').replaceChildren(...restCells(state.rest.map(id=>id&&cardNode(id,'rest'))));
const heroHand=state.hand.filter(id=>info(id).type==='hero'),supportHand=[...state.hand.filter(id=>info(id).type==='weapon'),...state.hand.filter(id=>info(id).type==='item')]; /* Item-и завжди разом у кінці руки */
const handGroups=[];for(const [label,ids] of [['Герої',heroHand],['Зброя та Item',supportHand]]){const group=document.createElement('section');group.className='hand-group';group.setAttribute('aria-label',label);const title=document.createElement('h3');title.className='hand-group-title';title.textContent=label+' · '+ids.length;const cards=document.createElement('div');cards.className='hand-group-cards';cards.append(...ids.map(id=>cardNode(id,'hand')));if(!ids.length){const empty=document.createElement('span');empty.className='hand-group-empty';empty.textContent='—';cards.append(empty);}group.append(title,cards);handGroups.push(group);}
 $('hand').replaceChildren(...handGroups);$('handCount').textContent=state.hand.length+' / '+handLimit();pileFace($('deck'),state.deck.length,'Колода',null,state.deck[0]);pileFace($('trash'),state.trash.length,'Смітник',state.trash.at(-1));$('selectedActions').hidden=!selected;$('selection').textContent=selected?info(selected).name+' → обери місце':'Обери картку → місце на полі';phaseRender();}
$('cancel').onclick=()=>{selected=null;render();};
