// Шапка меню: назва, а справа номер картки (на самій картці його немає)
function popupHead(title,card){const h=make('strong','',title);if(card)h.append(make('span','popup-number','#'+card.number));return h;}
// Плашка біля картки з кнопками дій: картки в руці та ЗВ, Item, смітник
function smallMenu(anchor,title,description,actions,preferredSide='auto',card=null){
 clearTargeting();weaponPopup.setAttribute('aria-label','Дії картки');popupAnchor=anchor;weaponPopup.replaceChildren(popupHead(title,card));
 weaponPopup.dataset.preferredSide=preferredSide;if(description)weaponPopup.append(make('p','',description));
 for(const action of actions){
  const b=document.createElement('button');b.textContent=action.label;b.disabled=!!action.disabled;
  b.onclick=()=>{clearTargeting();action.run();};weaponPopup.append(b);
 }
 const close=document.createElement('button');close.textContent='Закрити';close.onclick=()=>clearTargeting();weaponPopup.append(close);
 weaponPopup.hidden=false;placeWeaponPopup();
}
const aboutHero=id=>(info(id).lives?'Життів: '+(state.effects?.[id]?.lives??info(id).lives)+'. Кожне нове життя має 35 ХП; один удар забирає максимум одне життя. ':'')+(info(id).heroTypes?'Тип: '+info(id).heroTypes.join(' / ')+'. ':'');
// Дії Героя на полі: кожна — кружечок (action-ring.js). why — чому зараз не можна
function heroCircles(id,place){
 const weapon=state.field['weapon'+place.slice(-1)],targets=targetsNow(),bonus=heroBonusOf(id),penalty=state.restVisits?.[id]?15:5,list=[];
 if(bonus)list.push({icon:bonusGlyph(info(id).heroBonus),label:'Застосувати БГ «'+bonus.name+'»',text:bonus.text,why:heroBonusBan(id,place),run:()=>startHeroBonus(id,place)});
 for(const {zone,id:targetId} of targets){
  const a={type:'attack',zone:place,target:zone,targetId},repeat=(state.targetHits?.[targetId]||0)>0;
  list.push({art:info(targetId).art,badge:ringIcon('swords'),label:tr('Атакувати ')+info(targetId).name+(weapon?' · '+shownHit(id,weapon,targetId)+tr(' ХіТ'):'')+(repeat?tr(' · повторна атака: ціль уже атакована'):''),text:enemyNow()?.effects?.[targetId]?.sleep?'Удар розбудить цього Героя.':'',why:whyNot(a),run:()=>doAction(a)});
 }
 if(!targets.length)list.push({icon:ringIcon('swords'),label:'Атака',why:'На полі противника немає Героїв'});
 for(const withWeapon of weapon?[true,false]:[false]){
  const a={type:'rest',zone:place,...(withWeapon?{}:{withWeapon})};
  list.push({icon:ringIcon('bed'),badge:weapon?ringIcon(withWeapon?'sword':'swordOff'):'',label:(withWeapon?'У ЗВ зі Зброєю · −':'У ЗВ без Зброї · −')+penalty+' ХП',why:whyNot(a),run:()=>doAction(a)});
 }
 return list;
}
// Дія Зброї на полі — її БЗ, один кружечок. Мечі в кутку: БЗ готується, а спрацює разом з атакою
const abilityCircles={
 freeze:['snowflake','БЗ · Заморозити Героя'],poison:['droplet','БЗ · Отруїти Героя'],sleep:['','БЗ · Приспати Героя'],shock:['','БЗ · Шокувати Героя'],
 upgrade:['upgrade','БЗ · Підвищити ХП і зцілити Героя'],heal:['heal','БЗ · Повністю зцілити Героя'],extraLife:['hearts','БЗ · Додати 1 життя'],drawTwo:['cards','БЗ · Взяти до 2 карток'],pickaxeSweep:['pick','БЗ · Ударити всіх Героїв'],
 burst:['target'],coinStrike:['coin'],coinBoost:['coin'],multiCoinStrike:['coin'],clawStrike:['paw'],windStrike:['wind'],fireStrike:['flame'],diceStrike:['dice'],fearEye:['eye']
};
const selfAbilities=['upgrade','heal','extraLife','drawTwo','pickaxeSweep'];
function aboutWeapon(id){const c=info(id);return ['БЗ: '+c.bonus,'Герой: '+c.bond+(/[?.]$/.test(c.bond)?'':'.')+(c.bonusUses?' Залишилось використань: '+Math.max(0,c.bonusUses-(state.usedBonuses||[]).filter(x=>x===id).length)+'.':'')];}
// Чому БЗ зараз не застосувати. Порожньо — можна
function weaponBan(id,place){
 const c=info(id),n=place.slice(-1),ts=targetsNow(),fire=c.ability==='fireStrike';
 if(state.field['hero'+n]?.split(':')[0]!==c.bondKey)return 'БЗ активується лише зі своїм героєм поруч.';
 if(!selfAbilities.includes(c.ability)&&!ts.length)return 'На полі противника немає Героїв';
 if(fire&&ts.length<2)return 'Для БЗ Вогняного Елемента потрібні два активні Герої противника.';
 const list=selfAbilities.includes(c.ability)?[{type:'bonus',zone:place}]
  :fire?ts.flatMap(a=>ts.filter(b=>b!==a).map(b=>({type:'attack',zone:'hero'+n,target:a.zone,targetId:a.id,target2:b.zone,targetId2:b.id,useBonus:true})))
  :ts.map(t=>actionForTarget({type:LBRules.attackBonus(c.ability)?'burst':'bonus',zone:place},t));
 return list.some(canDo)?'':whyNot(list[0]);
}
function weaponCircles(id,place){
 const {ability}=info(id),prepare=LBRules.attackBonus(ability),[icon,label]=abilityCircles[ability]||[];
 return [{
  icon:ability==='sleep'?bonusGlyph('dream'):ability==='shock'?bonusGlyph('shock'):ringIcon(icon||'target'),badge:prepare?ringIcon('swords'):'',
  label:prepare?'Підготувати БЗ до атаки':label||'БЗ · Активувати здібність',text:info(id).bonus,why:weaponBan(id,place),
  run:()=>{if(ability==='fireStrike')beginFireTargetSelection(place,id);else if(prepare)armBurst(place,id);else if(selfAbilities.includes(ability))doAction({type:'bonus',zone:place});else chooseMode('bonus',place,id);}
 }];
}
// Усі кружечки картки на полі: спершу «i» з описом. У чужий хід діяти не можна, тож лишається тільки він
function cardCircles(id,place){
 const hero=place.startsWith('hero'),acts=phaseState.myTurn&&!phaseState.outcome;
 return [{icon:ringIcon('info'),card:info(id),lines:hero?[aboutHero(id),bonusText(info(id))].filter(Boolean):aboutWeapon(id)},...(acts?hero?heroCircles(id,place):weaponCircles(id,place):[])];
}
// Після перемалювання столу відкриті кружечки оновлюються, а якщо картки на місці вже немає — ховаються
function refreshRing(){
 const at=actionRing.at();if(!at)return;
 if(state.field[at.place]!==at.id||$('gameView').hidden)actionRing.close();else actionRing.open($(at.place),at.id,cardCircles(at.id,at.place),true);
}
// Меню картки: на полі — кружечки, у руці та ЗВ — плашка з кнопками. Item має своє меню (items.js)
// Скільки ХіТ завдасть удар: із підготовленими бонусами Героя та захистом БГ на цілі. Монети, комбінації та Камінь тут не враховано
function shownHit(heroId,weaponId,targetId,extra=0){
 const e=state.effects?.[heroId]||{},t=enemyNow()?.effects?.[targetId]||{},five=n=>Math.ceil(n/5)*5;
 let hit=five(((info(weaponId).hit||0)+extra+(e.powerHit||0)+(e.diceBoost||0)+(e.eyeBoost?20:0)+(e.pepper?10:0))/((state.targetHits?.[targetId]||0)>0?2:1));
 if(t.rod)hit=Math.max(0,hit-20);return t.shield?five(hit/2):hit;
}
function openActions(id,place){
 const anchor=zones.includes(place)?$(place):document.querySelector('[data-card-id="'+id+'"]')||$('trash');
 if(zones.includes(place)){
  if(actionRing.isOpen(place,id))return; // курсор повернувся з кружечка на картку: нічого не починаємо спочатку
  clearTargeting();actionRing.open(anchor,id,cardCircles(id,place));return;
 }
 const actions=[];
 if(place==='hand'||place==='rest'){
  actions.push({label:'Обрати місце на полі',disabled:!zones.some(zone=>canDo({type:'play',id,zone})),run:()=>select(id)});
  if(place==='hand')actions.push({label:'Скинути в смітник',disabled:!canDo({type:'discard',id}),run:()=>discard(id)});
 }
 smallMenu(anchor,info(id).name,aboutHero(id),actions,'auto',info(id));
}
let hoverTimer=0;
function closeHover(){clearTimeout(hoverTimer);hoverTimer=setTimeout(()=>{if(!targetChoice&&!fireTargetSelection&&!weaponPopup.matches(':hover')&&!actionRing.box.matches(':hover')&&!document.querySelector('.player .formation .slot:hover .card'))clearTargeting();},220);}
// Esc сховав кружечки: доки курсор не зійде з цієї картки, знову вони не вилітають
let quietSlot='';
window.addEventListener('keydown',e=>{if(e.key==='Escape')quietSlot=actionRing.at()?.place||'';},true);
document.addEventListener('pointerover',e=>{
 if(e.pointerType!=='mouse')return;
 if(tablePicker.isOpen())return; // зараз обирають Героя просто на столі (picker.js)
 if(quietSlot&&e.target.closest?.('.slot')?.id===quietSlot)return;
 quietSlot='';
 // Closing the weapon popup after selecting a targeted BZ can reveal an allied
 // Hero underneath the pointer. Do not let that hover reopen the Hero menu and
 // cancel the pending target selection.
 if(targetChoice||fireTargetSelection)return;
 const card=e.target.closest?.('.player .formation .slot .card');if(!card||card.contains(e.relatedTarget))return;
 clearTimeout(hoverTimer);const slot=card.closest('.slot');if(slot&&card.dataset.cardId)openActions(card.dataset.cardId,slot.id);
});
document.addEventListener('pointerout',e=>{const card=e.target.closest?.('.player .formation .slot .card');if(card&&!card.contains(e.relatedTarget))closeHover();});
for(const el of [weaponPopup,actionRing.box]){el.addEventListener('pointerenter',()=>clearTimeout(hoverTimer));el.addEventListener('pointerleave',closeHover);}
document.addEventListener('focusin',e=>{if(targetChoice||fireTargetSelection||tablePicker.isOpen())return;const card=e.target.closest?.('.player .formation .slot .card');if(card){const slot=card.closest('.slot');if(slot)openActions(card.dataset.cardId,slot.id);}});
weaponPopup.addEventListener('focusout',()=>setTimeout(()=>{if(!weaponPopup.contains(document.activeElement))closeHover();},0));
function showTrash(anchor,title,ids){
 smallMenu(anchor,title,ids.length+' '+cardsWord(ids.length),[]);
 const list=document.createElement('div');list.className='popup-trash-list';
 for(const id of ids){const p=document.createElement('p');p.textContent=info(id).name+' · #'+info(id).number;list.append(p);}
 weaponPopup.insertBefore(list,weaponPopup.lastChild);placeWeaponPopup();
}
$('trash').onclick=()=>showTrash($('trash'),'Смітник',state.trash);
// Блок противника перебудовується щоразу, тому натискання на його смітник ловить саме поле
{const side=document.querySelector('.side.opponent'),open=e=>{const pile=e.target.closest('.pile[role=button]');if(pile)showTrash(pile,'Смітник противника',enemyNow()?.trash||[]);return pile;};
 side.addEventListener('click',open);side.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&open(e))e.preventDefault();});}
