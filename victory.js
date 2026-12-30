const scorePanel=document.createElement('div');scorePanel.id='scorePanel';scorePanel.setAttribute('aria-label','Рахунок знищених Героїв');document.querySelector('.side.player').append(scorePanel);
const resultDialog=document.createElement('dialog');resultDialog.id='resultDialog';resultDialog.innerHTML='<h2 id="resultTitle"></h2><p id="resultReason"></p><p id="resultScore"></p><div class="win-actions"><button id="resultMenu" class="win-main">До меню</button><button id="resultClose">Переглянути поле</button></div>';document.body.append(resultDialog);
$('resultClose').onclick=()=>resultDialog.close();$('resultMenu').onclick=()=>{resultDialog.close();$('menuButton').click();};
const chanceDialog=document.createElement('dialog');chanceDialog.id='chanceDialog';chanceDialog.innerHTML='<h2>Last Chance — Героя врятовано!</h2><p id="chanceText"></p><div id="chanceChoices" class="pick-cards"></div>';document.body.append(chanceDialog);chanceDialog.addEventListener('cancel',e=>e.preventDefault());
let lastResultMatch=null,lastResultKey='';
// Кінець партії для акаунта (points.js). online — код кімнати: таку партію записує сервер. Режим «Тест» не рахується.
function announceResult(won,kills,enemy){if(botMode||roomId)document.dispatchEvent(new CustomEvent('lineborn-match-end',{detail:roomId?{online:roomId}:{won:!!won,kills,enemy,level:LBBotLevel.playing}}));}
function showRestWeapon(card,hero,p){
 if(!card)return;const wid=p.restWeapons?.[hero];card.classList.add('resting-card');
 const visits=p.restVisits?.[hero]||0;card.title='ЗВ: ефекти на паузі. Наступний вхід: −'+(visits?15:5)+' ХП.';
 if(wid){const c=info(wid),tag=document.createElement('span');tag.className='rest-weapon';tag.dataset.bonus=c.name+': '+c.bonus;tag.innerHTML='<img src="'+c.art+'" alt="'+c.name+'"><span style="--word:'+longestWord(shownText(c.name))+'">'+c.name+'</span>';tag.title=c.name+' · '+c.hit+' ХіТ. БЗ: '+c.bonus;card.append(tag);card.setAttribute('aria-description','Відпочиває разом зі Зброєю '+c.name);}
}
function victoryUI(){
 const enemy=enemyNow(),own=state.kills||0,other=enemy?.kills||0,out=phaseState.outcome;
 scorePanel.replaceChildren();
 const heading=document.createElement('strong');heading.textContent='Знищені Герої';
 const totals=document.createElement('div');totals.className='score-totals';totals.textContent='Ти '+own+' : '+other+' Суперник';
 const goal=document.createElement('small');goal.textContent='До 9 або перевага 4';
 const chance=document.createElement('small');chance.textContent='Last Chance: '+(state.lastChanceUsed?'використано':'1')+' / '+(enemy?.lastChanceUsed?'використано':'1');
 scorePanel.append(heading,totals,goal,chance);
 const pending=state.lastChanceCard||enemy?.lastChanceCard,locked=!!out||!!pending;
 if(locked){$('endTurn').disabled=true;$('endTurn').classList.remove('action-ready');document.querySelectorAll('#hand .card,#rest .card,.player .slot button').forEach(b=>{b.disabled=true;b.draggable=false;});clearTargeting();}
 if(out){clearTimeout(botTimer);botTimer=null;$('turnOwner').textContent=out.won?'Перемога!':'Поразка';$('endTurn').textContent='Гру завершено';
  const matchKey=roomId||testMatch,key=String(out.won)+out.reason;
  if(lastResultMatch!==matchKey||lastResultKey!==key){lastResultMatch=matchKey;lastResultKey=key;$('resultTitle').textContent=out.won?'Ти переміг!':'Ти програв';$('resultReason').textContent=out.reason;$('resultScore').textContent='Знищено Героїв: '+own+' : '+other;if(!resultDialog.open)resultDialog.showModal();window.LBSound?.play(out.won?'win':'lose',{delay:450});announceResult(out.won,own,other);}
 }else{lastResultKey='';if(resultDialog.open)resultDialog.close();}
 if(state.lastChanceCard&&!out){
  $('chanceText').textContent='Випав '+info(state.lastChanceCard).name+'. Рука повна: '+state.hand.length+' '+cardsWord(state.hand.length)+'. Одна з них піде у смітник.';
  const row=make('div','pick-row');row.append(...state.hand.map(id=>cardTile(id,state,()=>doAction({type:'resolveLastChance',id}))));$('chanceChoices').replaceChildren(row);$('chanceChoices').classList.toggle('pick-many',state.hand.length>5);
  if(!chanceDialog.open)chanceDialog.showModal();
 }else if(chanceDialog.open)chanceDialog.close();
 for(const id of state.rest.filter(Boolean)){const card=document.querySelector('#rest [data-card-id="'+id+'"]');card?.querySelector('.rest-weapon')?.remove();showRestWeapon(card,id,state);}
 document.querySelectorAll('.opponent-rest .card').forEach((card,i)=>{card.querySelector('.rest-weapon')?.remove();const id=enemy?.rest.filter(Boolean)[i];if(id)showRestWeapon(card,id,enemy);});
 requestFit();
}
const victoryRender=render;render=function(){victoryRender();victoryUI();};
const victoryOpponent=opponentRender;opponentRender=function(o){victoryOpponent(o);victoryUI();};
document.addEventListener('pointerover',e=>{const el=e.target.closest('.rest-weapon');if(el)showBonus(el);});
