let targetChoice=null,popupAnchor=null,fireTargetSelection=null;
const weaponPopup=document.createElement('section');
weaponPopup.id='weaponPopup';weaponPopup.hidden=true;weaponPopup.setAttribute('aria-label','Дії зброї');
document.body.append(weaponPopup);
const targetPrompt=document.createElement('div');
targetPrompt.id='targetPrompt';targetPrompt.hidden=true;targetPrompt.setAttribute('role','status');
document.body.append(targetPrompt);
function placeTargetPrompt(){
 if(targetPrompt.hidden||!targetChoice)return;
 const anchor=$(targetChoice.zone);if(!anchor?.isConnected){clearTargeting();return;}
 const r=anchor.getBoundingClientRect(),w=targetPrompt.offsetWidth,h=targetPrompt.offsetHeight;
 const left=r.right+w+12<=innerWidth-8?r.right+12:r.left-w-12;
 targetPrompt.style.left=Math.max(8,Math.min(left,innerWidth-w-8))+'px';
 targetPrompt.style.top=Math.max(8,Math.min(r.top,innerHeight-h-8))+'px';
}
function releaseSlot(slot){for(const a of ['role','tabindex','aria-label'])slot.removeAttribute(a);slot.onclick=slot.onkeydown=null;}
function clearTargeting(){
 actionRing.close();
 targetChoice=null;popupAnchor=null;fireTargetSelection=null;weaponPopup.hidden=true;weaponPopup.dataset.preferredSide='auto';targetPrompt.hidden=true;
 document.querySelectorAll('.target-ready,.source-active,.target-chosen').forEach(e=>e.classList.remove('target-ready','source-active','target-chosen'));
 document.querySelectorAll('.target-hit').forEach(e=>e.remove());
 document.querySelectorAll('.opponent .slot').forEach(releaseSlot);
}
function placeWeaponPopup(){
 if(!popupAnchor||weaponPopup.hidden)return;
 const el=typeof popupAnchor==='string'?$(popupAnchor):popupAnchor;if(!el?.isConnected){weaponPopup.hidden=true;return;}const r=el.getBoundingClientRect(),w=weaponPopup.offsetWidth,h=weaponPopup.offsetHeight;
 const preferred=weaponPopup.dataset.preferredSide;let left=preferred==='left'?r.left-w-10:r.right+10;
 if(preferred==='left'&&left<8)left=r.right+10;else if(preferred!=='left'&&left+w>innerWidth-8)left=r.left-w-10;
 weaponPopup.style.left=Math.max(8,Math.min(left,innerWidth-w-8))+'px';
 weaponPopup.style.top=Math.max(8,Math.min(r.top,innerHeight-h-8))+'px';
}
function actionForTarget(choice,t){
 return {type:choice.type==='burst'?'attack':choice.type,useBonus:choice.type==='burst',zone:choice.type==='attack'||choice.type==='burst'?'hero'+choice.zone.slice(-1):choice.zone,target:t.zone,targetId:t.id};
}
// Плашка вибору цілі: назва, лічильник (якщо є) і «Скасувати»
function showTargetPrompt(text,...extra){const cancel=make('button','','Скасувати');cancel.onclick=()=>{clearTargeting();render();};targetPrompt.hidden=false;targetPrompt.replaceChildren(make('span','',text),...extra,cancel);}
function beginFireTargetSelection(place,id){
 clearTargeting();
 const choices=targetsNow();
 if(choices.length<2){say(tr('Для БЗ Вогняного Елемента потрібні два активні Герої противника.'));return;}
 fireTargetSelection={place,id,revision:roomRevision,choices,selected:[]};
 const count=make('strong','','Обрано: 0 / 2');showTargetPrompt('БЗ · '+info(id).name,count);
 const anchor=$(place),r=anchor.getBoundingClientRect(),w=targetPrompt.offsetWidth,h=targetPrompt.offsetHeight;
 targetPrompt.style.left=Math.max(8,Math.min(r.right+12,innerWidth-w-8))+'px';targetPrompt.style.top=Math.max(8,Math.min(r.top,innerHeight-h-8))+'px';
 document.querySelectorAll('.opponent .slot').forEach((slot,i)=>{
  const t=choices.find(t=>t.zone===zones[i]);if(!t)return;
  slot.classList.add('target-ready');
  pressable(slot,()=>{
   if(!fireTargetSelection)return;
   const current=fireTargetSelection,idx=current.selected.findIndex(x=>x.zone===t.zone);
   if(idx>=0)current.selected.splice(idx,1);else if(current.selected.length<2)current.selected.push(t);
   slot.classList.toggle('target-chosen',current.selected.some(x=>x.zone===t.zone));
   count.textContent='Обрано: '+current.selected.length+' / 2';
   if(current.selected.length===2){const selected=current.selected.map(x=>({zone:x.zone,id:x.id}));clearTargeting();armBurst(place,id,selected);}
  });
 });
}
function chooseMode(type,zone,id){
 clearTargeting();selected=null;
 targetChoice={type,zone,id,hero:state.field['hero'+zone.slice(-1)],revision:roomRevision};
 weaponPopup.hidden=true;
 refreshTargets();
}
function refreshTargets(){
 if(!targetChoice)return;
 const c=targetChoice;
 if(!phaseState.myTurn||state.field[c.zone]!==c.id||state.field['hero'+c.zone.slice(-1)]!==c.hero||(roomId&&c.revision!==roomRevision)||$('gameView').hidden){clearTargeting();return;}
 const targets=targetsNow().filter(t=>canDo(actionForTarget(c,t)));
 if(!targets.length){clearTargeting();say('Зараз немає доступних цілей для цієї дії.');return;}
 document.querySelectorAll('.action-ready,.available,.place-ready').forEach(el=>el.classList.remove('action-ready','available','place-ready'));
 $(c.zone).classList.add('source-active');
 showTargetPrompt((c.type==='bonus'?'БЗ · ':c.type==='heroBonus'?'БГ · ':'')+info(c.id).name);
 placeTargetPrompt();
 document.querySelectorAll('.opponent .slot').forEach((slot,i)=>{
  slot.classList.remove('target-ready');slot.querySelector('.target-hit')?.remove();releaseSlot(slot);
  const t=targets.find(t=>t.zone===zones[i]);if(!t)return;
  slot.classList.add('target-ready');
  const badge=document.createElement('span');badge.className='target-hit';badge.textContent=c.type==='bonus'?'БЗ':c.type==='heroBonus'?'БГ':shownHit(c.hero,c.id,t.id,c.type==='burst'&&info(c.id).ability==='burst'?35:0)+' ХіТ';slot.append(badge);
  slot.setAttribute('aria-label',info(t.id).name+' — '+badge.textContent);
  pressable(slot,()=>{const a=actionForTarget(c,t);if(!targetChoice||!canDo(a))return;clearTargeting();doAction(a);});
 });
}
const targetBaseRender=render;
render=function(){targetBaseRender();refreshRing();if(!weaponPopup.hidden){weaponPopup.hidden=true;popupAnchor=null;}refreshTargets();};
const targetOpponentRender=opponentRender;
opponentRender=function(o){targetOpponentRender(o);refreshTargets();};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){clearTargeting();render();}});
document.addEventListener('click',e=>{
 if(weaponPopup.hidden&&!actionRing.isOpen()||weaponPopup.contains(e.target)||e.target.closest('#actionRing,.player .slot,#hand .card,#rest .card,#trash,.opponent .pile'))return;
 clearTargeting();
});
document.addEventListener('click',e=>{
 if(targetChoice&&e.target.closest('#hand,.player,#rest,header,#endTurn,#mainMenu')){
  clearTargeting();render();
 }
},true);
new ResizeObserver(()=>placeWeaponPopup()).observe(weaponPopup); // після перекладу текст довший: меню не має вилазити за край
window.addEventListener('resize',placeWeaponPopup);
window.addEventListener('scroll',placeWeaponPopup,true);
window.addEventListener('resize',placeTargetPrompt);
window.addEventListener('scroll',placeTargetPrompt,true);
