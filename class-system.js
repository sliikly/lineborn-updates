const classSet=[
 {key:'Tank',uk:'Танк',color:'tank'},
 {key:'Attack',uk:'Атака',color:'attack'},
 {key:'Support',uk:'Саппорт',color:'support'},
 {key:'Control',uk:'Контроль',color:'control'},
 {key:'Balance',uk:'Баланс',color:'balance'}
];
const classCombos=[
 {a:'Tank',b:'Support',name:'Фортеця',text:'Раз за хід один із цих Героїв може відновити 10 ХП, не вище свого максимуму.',en:'Once per turn, one of these Heroes can restore 10 HP, up to its maximum.'},
 {a:'Tank',b:'Attack',name:'Контрнаступ',text:'Якщо Танк отримав шкоду під час останнього ходу противника, наступна атака союзного Героя класу Атака отримує +5 ХіТ.',en:'If a Tank took damage during the opponent’s last turn, the next allied Attack Hero gets +5 HiT on its next attack.'},
 {a:'Attack',b:'Control',name:'Полювання',text:'Герої класу Атака завдають +5 ХіТ Героям противника з негативними ефектами.',en:'Attack Heroes deal +5 HiT to opposing Heroes with a negative effect.'},
 {a:'Attack',b:'Support',name:'Натхнення',text:'На початку свого ходу активні Герої класу Атака відновлюють 5 ХП.',en:'At the start of your turn, active Attack Heroes restore 5 HP.'},
 {a:'Tank',b:'Control',name:'Блокада',text:'Перша атака по будь-якому Танку кожного ходу противника завдає на 5 ХіТ менше.',en:'The first attack against any Tank Hero during each opponent turn deals 5 less HiT.'},
 {a:'Support',b:'Control',name:'Очищення',text:'Раз за цикл можна зняти один негативний ефект зі свого Героя.',en:'Once per cycle, remove one negative effect from one of your Heroes.'},
 {a:'Balance',b:'Tank',name:'Стійкість',text:'Перша атака по Герою класу Баланс кожного ходу противника завдає на 5 ХіТ менше.',en:'The first attack against a Balance Hero during each opponent turn deals 5 less HiT.'},
 {a:'Balance',b:'Attack',name:'Точність',text:'Перша атака Героя класу Баланс кожного свого ходу отримує +5 ХіТ.',en:'The first attack made by a Balance Hero during your turn gets +5 HiT.'},
 {a:'Balance',b:'Support',name:'Регенерація',text:'На початку кожного нового циклу активні Герої класу Баланс відновлюють 10 ХП.',en:'At the start of each new cycle, active Balance Heroes restore 10 HP.'},
 {a:'Balance',b:'Control',name:'Адаптація',text:'Раз за цикл Герой класу Баланс може проігнорувати один негативний ефект, який на нього накладають.',en:'Once per cycle, a Balance Hero can ignore one negative effect applied to it.'}
];
// два значки класів комбінації — такі самі, як на картках
function classPair(combo){const s=document.createElement('span');s.className='class-pair';s.setAttribute('aria-hidden','true');s.innerHTML=[combo.a,combo.b].map(k=>'<i class="class-disc class-'+k.toLowerCase()+'">'+classGlyph(k)+'</i>').join('');return s;}
const classColors={Tank:'#58d895',Attack:'#f4d34f',Support:'#65b8f3',Control:'#b391f0',Balance:'#fa7886'};
const classesDialog=document.createElement('dialog');classesDialog.id='classInfoDialog';classesDialog.className='class-info-dialog';
document.body.append(classesDialog);
const classButton=document.createElement('button');classButton.id='classInfoButton';classButton.className='class-info-button';classButton.type='button';classButton.textContent='Класи';classButton.hidden=true;
const comboStatus=document.createElement('div');comboStatus.id='comboStatus';comboStatus.className='combo-status';comboStatus.hidden=true;
// Під своєю Зоною Відпочинку: плашка активної комбінації, у її правому верхньому куті — «Класи» (unify.css)
const classCorner=document.createElement('div');classCorner.className='class-corner';classCorner.append(comboStatus,classButton);document.querySelector('.rest-section').append(classCorner);
function activeClassPair(player){const live=Object.values(player?.field||{}).filter(Boolean).map(id=>cards[id.split(':')[0]]?.heroClass).filter(Boolean),set=[...new Set(live)];return set.length===2?classCombos.find(x=>set.includes(x.a)&&set.includes(x.b))||null:null;}
function eligibleTargets(kind){const active=Object.values(state.field||{}).filter(Boolean),rest=(state.rest||[]).filter(Boolean);if(kind==='heal')return active.filter(id=>['Tank','Support'].includes(cards[id.split(':')[0]]?.heroClass)).filter(id=>heroHp(id).hp<heroHp(id).max);return [...active,...rest].filter(id=>['frozen','sleep','shock','phaseShock','poison'].some(k=>state.effects?.[id]?.[k]));}
// Шапка вікна: назва й «Закрити»
function dialogHead(dialog,title){const head=make('div','dialog-head'),close=make('button','',tr('Закрити'));close.onclick=()=>dialog.close();head.append(make('h2','',tr(title)),close);return head;}
function openTargetPicker(kind){
 const heal=kind==='heal',type=heal?'comboHeal':'comboCleanse';
 pickHero({title:heal?'Відновити 10 ХП':'Зняти негативний ефект',text:'Обери Героя.',icon:ringIcon(heal?'heal':'sparkles'),effect:heal?id=>healText(id,10):null,action:targetId=>({type,targetId}),heroes:()=>itemHeroes().filter(h=>eligibleTargets(kind).includes(h.id)),alive:()=>eligibleTargets(kind).length>0});
}
function renderClassUi(){
 const pair=activeClassPair(state),myTurn=phaseState?.myTurn!==false;
 comboStatus.hidden=!pair;
 if(pair){comboStatus.replaceChildren();const names=tr(pair.a)+' + '+tr(pair.b),line=make;const head=line('div','combo-status-head','');head.append(classPair(pair),line('strong','','«'+tr(pair.name)+'»'));const row=line('div','combo-status-row','');row.append(line('span','combo-status-names',names));comboStatus.append(head,row,line('small','combo-status-desc',tr(pair.text)));comboStatus.setAttribute('aria-label',tr('Активна комбінація: ')+names);}
 const canHeal=pair?.a==='Tank'&&pair?.b==='Support'&&myTurn&&!state.comboHealUsed&&phaseState?.storm?.id!=='noHeal'&&eligibleTargets('heal').length>0;
 const canCleanse=pair?.a==='Support'&&pair?.b==='Control'&&myTurn&&state.comboCleanseCycle!==((phaseState?.cycles||0)+1)&&eligibleTargets('cleanse').length>0;
 let actionButton=$('comboActionButton');if(!actionButton){actionButton=document.createElement('button');actionButton.id='comboActionButton';actionButton.className='combo-action-button';(comboStatus.querySelector('.combo-status-row')||comboStatus).append(actionButton);}actionButton.hidden=!(canHeal||canCleanse);if(canHeal){actionButton.textContent=tr('Відновити 10 ХП');actionButton.onclick=()=>openTargetPicker('heal');}else if(canCleanse){actionButton.textContent=tr('Зняти негативний ефект');actionButton.onclick=()=>openTargetPicker('cleanse');}
}
function renderClassDialog(){
 classesDialog.replaceChildren();const head=dialogHead(classesDialog,'Класи й комбінації');
 const note=document.createElement('p');note.className='class-info-note';note.textContent=tr('Клас сам по собі не змінює характеристики. Комбінації рахуються лише за Героями на активному полі; Зона Відпочинку не враховується. Для парної комбінації на полі мають бути рівно два різні класи. Якщо присутні три різні класи, парні бонуси не складаються.');
 const legend=document.createElement('div');legend.className='class-legend';for(const c of classSet){const item=document.createElement('span');item.className='class-chip class-'+c.color;item.innerHTML=classGlyph(c.key)+'<b>'+tr(c.uk)+'</b>';legend.append(item);}
 const advantage=document.createElement('p');advantage.className='class-advantage';advantage.textContent=tr('Схема переваг: Баланс → Танк → Атака → Саппорт → Контроль → Баланс. Стрілка показує клас, який має перевагу. Це схема взаємодії, окремого бонусу в бою сама по собі не дає.');
 const list=document.createElement('div');list.className='class-combo-list';for(const combo of classCombos){const row=document.createElement('article');row.className='class-combo-row';const mark=classPair(combo);const content=document.createElement('div');const label=document.createElement('strong');label.innerHTML='<span class="class-name class-'+combo.a.toLowerCase()+'">'+tr(combo.a)+'</span> + <span class="class-name class-'+combo.b.toLowerCase()+'">'+tr(combo.b)+'</span> — «'+tr(combo.name)+'»';const desc=document.createElement('p');desc.textContent=window.LBLocale?.language==='en'?combo.en:combo.text;content.append(label,desc);row.append(mark,content);list.append(row);}
 classesDialog.append(head,note,legend,advantage,list);
}
classButton.onclick=()=>{renderClassDialog();classesDialog.showModal();};
const renderBeforeClasses=render;render=function(){renderBeforeClasses();renderClassUi();};
render();
document.addEventListener('lineborn-language-change',()=>{renderClassUi();if(classesDialog.open)renderClassDialog();});
