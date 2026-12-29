// Гра з ботом: чия черга, коли боту ходити, вихід у меню. Хід робить bot-levels.js, думає bot-brain.js
let botMode=false,botTimer=null,botMove=()=>{};
function stopBot(){clearTimeout(botTimer);botTimer=null;botMode=false;}
const botBaseRender=render;
render=function(){
 botBaseRender();if(tooltip.owner&&!tooltip.owner.isConnected){tooltip.hidden=true;tooltip.owner=null;} // картки, яку описувала підказка, вже немає (наприклад, Героя знищено)
if(!botMode)return;
 const m=testMatch,bot=m.players[1],myTurn=m.turn===0;
 onlineOpponent=bot;opponentRender({...bot,handCount:bot.hand.length,deckCount:bot.deck.length});
 $('endTurn').disabled=!myTurn;$('endTurn').textContent=myTurn?'Завершити хід':'Бот думає…';
 const waits=m.pendingAttack?m.pendingAttack.seat===0:!myTurn||bot.lastChanceCard; // його хід, відповідь на атаку або картка Last Chance
 if(waits&&m.winner===null&&!m.players[0].lastChanceCard&&!botTimer)botTimer=setTimeout(()=>botMove(),550);
};
const startTest=$('startGame').onclick;$('startGame').onclick=()=>{stopBot();document.querySelector('.opponent').innerHTML=opponentOriginal;startTest();render();};
const exitMenu=$('menuButton').onclick;$('menuButton').onclick=()=>{stopBot();exitMenu();};
const openOnline=$('onlineButton').onclick;$('onlineButton').onclick=()=>{stopBot();openOnline();};
const tooltip=document.createElement('div');tooltip.id='bonusTooltip';tooltip.setAttribute('role','tooltip');tooltip.hidden=true;document.body.append(tooltip);
let bonusTimer=0;function showBonus(el,again){const text=el?.dataset?.bonus;if(!text)return;if(!again&&el.closest('#hand')){clearTimeout(bonusTimer);tooltip.hidden=true;bonusTimer=setTimeout(()=>{if(el.isConnected&&el.matches(':hover,:focus'))showBonus(el,true);},240);return;}if(!again)clearTimeout(bonusTimer);tooltip.textContent=text;tooltip.hidden=false;tooltip.owner=el;const r=el.getBoundingClientRect(),w=tooltip.offsetWidth,h=tooltip.offsetHeight;let x=r.right+12;if(x+w>innerWidth-8)x=r.left-w-12;tooltip.style.left=Math.max(8,x)+'px';tooltip.style.top=Math.max(8,Math.min(r.top,innerHeight-h-8))+'px';}
document.addEventListener('pointerover',e=>showBonus(e.target.closest('.card')));document.addEventListener('focusin',e=>showBonus(e.target.closest('.card')));document.addEventListener('pointerout',e=>{if(e.target.closest('.card')&&!e.target.closest('.card').contains(e.relatedTarget)){clearTimeout(bonusTimer);tooltip.hidden=true;}});document.addEventListener('focusout',()=>tooltip.hidden=true);window.addEventListener('scroll',()=>tooltip.hidden=true,true);document.addEventListener('keydown',e=>{if(e.key==='Escape')tooltip.hidden=true;});

// Touch users can read a weapon bonus without relying on hover.
document.addEventListener('pointerup',e=>{
 if(e.pointerType!=='touch')return;
 const card=e.target.closest('.card');
 if(card?.dataset.bonus)showBonus(card);else tooltip.hidden=true;
});
window.addEventListener('resize',()=>tooltip.hidden=true);
