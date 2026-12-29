// Рука гравця: наскільки картки заходять одна на одну (--ov) і в якому порядку лежать (--fan-z). Розкладка — duel.css.
(function(){
 const hand=document.getElementById('hand');let raf=0;
 function fan(){
  raf=0;const cards=[...hand.querySelectorAll('.card:not(.drag-away)')],n=cards.length;/* без картки, яку саме тягнуть (drag.js) */if(!n)return;
  const w=cards[0].offsetWidth||128,avail=Math.max(200,(hand.parentElement.clientWidth||hand.getBoundingClientRect().width)-(phoneScreen.matches?4:120));
  const step=n>1?Math.min(w*0.78*Math.min(1,7/(n-1)),(avail-w)/(n-1)):0; // понад 8 карток (їх дають ефекти): рука лишається завширшки як із 8, інакше накриє «Класи»
  hand.style.setProperty('--ov',(w-step)+'px');cards.forEach((c,i)=>{c.style.setProperty('--fan-z',String(i+1));c.classList.toggle('fan-first',i===0);});
 }
 // Місце картки в руці за розкладкою, без урахування анімацій і підйому під курсором (motion.js, anim.js, game-ui.js)
 function rect(c){
  if(c.offsetParent!==hand)return c.getBoundingClientRect();
  const h=hand.getBoundingClientRect(),k=h.width/(hand.offsetWidth||1)||1,left=h.left+c.offsetLeft*k,top=h.top+c.offsetTop*k,width=c.offsetWidth*k,height=c.offsetHeight*k;
  return {left,top,width,height,right:left+width,bottom:top+height};
 }
 window.LBHand={fan,rect};
 const queue=()=>{if(!raf)raf=requestAnimationFrame(fan);};
 new MutationObserver(queue).observe(hand,{childList:true,subtree:true});
 window.addEventListener('resize',queue);
 queue();
})();
