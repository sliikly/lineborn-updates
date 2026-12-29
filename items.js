// Item UI: choices are submitted to the same authoritative rules as ordinary actions.
const itemDialog=document.createElement('dialog');itemDialog.id='itemDialog';document.body.append(itemDialog);
const itemWait=document.createElement('div');itemWait.id='itemWait';itemWait.hidden=true;document.body.append(itemWait);
let itemDialogKey='';
function pendingItemAttack(){return roomId?window.itemPending:testMatch.pendingAttack;}
function itemSend(a){itemDialog.close();itemDialogKey='';return doAction(a);}
function itemUsable(id){return state.hand.includes(id)&&info(id).type==='item'&&info(id).itemEffect!=='redirect'&&phaseState.myTurn&&!phaseState.outcome&&!pendingItemAttack()&&!state.itemChoice&&(!roomId||roomJoined);}
// Item можна кинути на поле (тоді гра спитає, на кого) або одразу на свого Героя
function itemDragChoices(c){
 const field=document.querySelector('.arena');if(!itemUsable(c.id)||!field)return [];
 const direct=heroItems[info(c.id).itemEffect]?itemHeroes().map(h=>({el:heroAnchor(h.id)(),action:{type:'item',id:c.id,targetId:h.id}})).filter(x=>x.el&&canDo(x.action)):[];
 return [...direct,{el:field,action:{type:'itemStart',id:c.id}}];
}
function itemHeroes(p=state){return [...heroZones.map(z=>({id:p.field[z],label:'P'+(Number(z.slice(-1))+1)})),...p.rest.map((id,i)=>({id,label:'ЗВ '+(i+1)}))].filter(x=>x.id);}
// Item, що діють на одного свого Героя: іконка й що з ним станеться
const heroItems={
 helper:['heal',id=>healText(id,30)],cleanse:['sparkles',()=>'Знімає негативний ефект.'],pepper:['pepper',()=>'+10 ХіТ до наступної атаки, після неї −10 ХП.'],
 bomb:['bomb',()=>'Хто перший його атакує, втратить свою Зброю.'],sacrifice:['dice',id=>'Парне на кубику: +30 ХП, непарне: −15 ХП.']
};
function startItem(id){
 if(!itemUsable(id))return;const c=info(id),effect=c.itemEffect;
 if(effect==='soul')return startSoul(id);
 if(!heroItems[effect])return itemSend({type:'item',id});
 const [icon,text]=heroItems[effect];
 pickHero({title:c.name,text:'Обери Героя.',icon:ringIcon(icon),effect:text,action:targetId=>({type:'item',id,targetId}),alive:()=>itemUsable(id)});
}
// Душеносець: хто віддає → хто отримує → скільки
function startSoul(id){
 const c=info(id),spare=x=>Math.floor(Math.min(25,heroHp(x).hp-5)/5)*5,room=x=>Math.floor((heroHp(x).max-heroHp(x).hp)/5)*5,ready=()=>itemUsable(id);
 const receive=donorId=>tablePicker.open(()=>ready()?{title:c.name,text:'Хто отримає ХП?',options:itemHeroes().filter(h=>h.id!==donorId).map(h=>{const n=Math.min(spare(donorId),room(h.id));
  return {at:heroAnchor(h.id),icon:ringIcon('heal'),label:info(h.id).name,text:n>=5?'Отримає до '+n+' ХП.':'',why:n<5?'У цього Героя повне здоров’я.':'',run:()=>amount(donorId,h.id,n)};})}:null);
 const amount=(donorId,targetId,most)=>tablePicker.open(()=>ready()?{title:c.name,text:'Скільки ХП передати?',options:Array.from({length:most/5},(_,i)=>(i+1)*5).map(n=>({
  at:heroAnchor(targetId),arc:true,icon:'<b>'+n+'</b>',label:n+' ХП',text:info(donorId).name+': '+heroHp(donorId).hp+' → '+(heroHp(donorId).hp-n)+' · '+info(targetId).name+': '+heroHp(targetId).hp+' → '+(heroHp(targetId).hp+n),run:()=>itemSend({type:'item',id,donorId,targetId,amount:n})}))}:null);
 tablePicker.open(()=>ready()?{title:c.name,text:'Хто віддасть ХП?',options:itemHeroes().map(h=>{const n=spare(h.id);
  return {at:heroAnchor(h.id),icon:ringIcon('heartShare'),label:info(h.id).name,text:n>=5?'Віддасть до '+n+' ХП.':'',why:n<5?'Донору має залишитися щонайменше 5 ХП.':'',run:()=>receive(h.id)};})}:null);
}
const itemOpenActions=openActions;
openActions=function(id,place){if(info(id).type!=='item'||!phoneScreen.matches)return itemOpenActions(id,place);smallMenu(document.querySelector('#hand [data-card-id="'+id+'"]')||$('trash'),info(id).name,info(id).description,place==='hand'?[{label:info(id).itemEffect==='redirect'?'Чекає на атаку противника':'Використати Item',disabled:!itemUsable(id),run:()=>startItem(id)},{label:'Скинути в смітник',disabled:!canDo({type:'discard',id}),run:()=>discard(id)}]:[],'auto',info(id));};
// Вибір, який гра просить після кубика, Підглядача чи Секрету: без нього партія не йде далі
function renderItemChoice(choice){
 const key=JSON.stringify(choice);
 if(choice.mode==='die'&&choice.face!==2){
  const [icon,text,effect]={3:['heal','+20 ХП одному Герою.',id=>healText(id,20)],4:['swords','+10 ХіТ до наступної атаки одного Героя.',()=>''],5:['heal','Лікування одного Героя.',id=>healText(id,999)]}[choice.face];
  pickHero({title:'Гральний Кубик · випало '+choice.face,text,icon:ringIcon(icon),effect,heroes:()=>itemHeroes().filter(h=>choice.cards.includes(h.id)),action:id=>({type:'itemChoice',order:[id]}),must:true,id:key});return;
 }
 if(itemDialogKey===key&&itemDialog.open)return;itemDialogKey=key;
 const send=order=>itemSend({type:'itemChoice',order});
 if(choice.mode==='die'){const seen=new Set();pickCards({title:'Гральний Кубик · випало 2',text:'Монстр зі своєї колоди.',groups:[{cards:choice.cards.filter(id=>!seen.has(info(id).name)&&seen.add(info(id).name)),owner:state}],locked:true,pick:id=>send([id])});}
 else if(choice.mode==='hand')pickCards({title:'Секрет · рука противника',text:'Ці картки бачиш тільки ти.',groups:[{cards:choice.cards,owner:enemyNow()}],locked:true,done:()=>send([])});
 else if(choice.mode==='seek')orderCards({title:'Підглядач',text:'Натисни картку, яку хочеш узяти. Решта піде під низ колоди.',list:choice.cards,owner:state,places:['В руку','Під низ'],done:send});
 else orderCards({title:'Секрет · колода противника',text:'Натисни картку, яку противник візьме першою.',list:choice.cards,owner:enemyNow(),places:['Верхня','Друга','Третя'],done:send});
}
// «Переворот»: противник оголосив атаку. Кружечок на іншому Герої переводить удар на нього, на обраному — лишає як є
function renderItemReaction(pending){
 const at=pending.action.target,accept=()=>itemSend({type:'react'});
 tablePicker.open(()=>{
  const card=state.hand.find(x=>info(x).itemEffect==='redirect');
  return {title:'Переворот',text:'Противник атакує. Хто прийме удар?',buttons:[{label:'Прийняти атаку',main:true,run:accept}],options:heroZones.filter(z=>state.field[z]).map(z=>z===at
   ?{at:heroAnchor(state.field[z]),icon:ringIcon('swords'),label:info(state.field[z]).name,text:'Ціль атаки. Залишити без змін.',run:accept}
   :{at:heroAnchor(state.field[z]),icon:ringIcon('redirect'),label:info(state.field[z]).name,text:'Перевести удар на цього Героя.',run:()=>itemSend({type:'react',id:card,target:z})})};
 },{must:true,id:JSON.stringify(pending)});
}
const itemRender=render;
render=function(){
 itemRender();if($('gameView').hidden){itemDialog.close();itemDialogKey='';itemWait.hidden=true;tablePicker.close();return;}
 const pending=pendingItemAttack();
 itemWait.hidden=!pending||pending.seat!==0;itemWait.textContent='Атаку оголошено · противник обирає реакцію';
 if(pending||state.itemChoice)$('endTurn').disabled=true;
 const ask=!phaseState.outcome;
 if(ask&&pending?.seat===1)renderItemReaction(pending);
 else if(ask&&state.itemChoice)renderItemChoice(state.itemChoice);
 else{if(itemDialogKey){itemDialog.close();itemDialogKey='';}if(tablePicker.forced())tablePicker.close();else tablePicker.refresh();}
 document.querySelectorAll('#hand .type-item').forEach(el=>{el.disabled=!phaseState.myTurn||!!phaseState.outcome||!!state.lastChanceCard;el.classList.toggle('action-ready',itemUsable(el.dataset.cardId));});
};
