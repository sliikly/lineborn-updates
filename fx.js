// Рух і «сік»: нахил і блиск картки під курсором у бою, струс столу від сильного удару. Підйом картки під курсором — стилі (кінець unify.css, рука — table.css).
// Лише ефекти — логіку гри не змінює. Відкат: прибрати <script src="fx.js"> з index.html.
(function(){
 const fine=!!(window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches);

 // --- картка «дивиться» на курсор, як за гіроскопом, а блиск іде за ним ---
 const MAX=10; // градусів біля краю картки
 let cur=null,raf=0,px=0,py=0;
 function clear(){
  if(!cur)return;
  cur.classList.remove('fx-shine');
  for(const k of ['--rx','--ry','--gx','--gy','--ga'])cur.style.removeProperty(k);
  cur=null;
 }
 function apply(){
  raf=0;if(!cur||!cur.isConnected){clear();return;}
  const r=cur.getBoundingClientRect();if(!r.width)return;
  const x=Math.min(1,Math.max(0,(px-r.left)/r.width)),y=Math.min(1,Math.max(0,(py-r.top)/r.height));
  cur.style.setProperty('--ry',((x-.5)*2*MAX).toFixed(2)+'deg');
  cur.style.setProperty('--rx',((.5-y)*2*MAX).toFixed(2)+'deg');
  cur.style.setProperty('--gx',(x*100).toFixed(1)+'%');
  cur.style.setProperty('--gy',(y*100).toFixed(1)+'%');
  cur.style.setProperty('--ga',((x-.5)*60).toFixed(1)+'deg');
 }
 if(fine){
  document.addEventListener('pointermove',e=>{
   if(motionReduced.matches||e.pointerType==='touch'){clear();return;}
   const card=e.target.closest?.('#hand .card,.slot .card,#rest .card,.opponent-rest .card');
   const ok=card&&!card.classList.contains('ip-live')&&!card.classList.contains('drag-source')&&!card.disabled&&!document.body.classList.contains('dragging');
   if(!ok){clear();return;}
   if(card!==cur){clear();cur=card;cur.classList.add('fx-shine');}
   px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(apply);
  },{passive:true});
  document.addEventListener('pointerdown',clear,true);
  document.addEventListener('pointerleave',clear);
  window.addEventListener('blur',clear);
 }

 // --- Колекцію гортають: під курсором уже інша картка, а браузер зважає на це лише після зупинки, тож стара висіла б піднятою. Доки гортають, не піднято жодну ---
 let idle=0;
 document.addEventListener('scroll',e=>{
  if(e.target!==document&&!e.target.closest?.('.collection-catalog'))return;
  document.body.classList.add('scrolling');clearTimeout(idle);idle=setTimeout(()=>document.body.classList.remove('scrolling'),140);
 },{capture:true,passive:true});

 // --- струс столу: лише від відчутної шкоди, не від кожного дотику ---
 function shake(){
  if(motionReduced.matches)return;
  const a=document.querySelector('.arena');if(!a)return;
  a.classList.remove('fx-shake');void a.offsetWidth;a.classList.add('fx-shake');
  setTimeout(()=>a.classList.remove('fx-shake'),360);
 }
 const base=motionHit;
 motionHit=function(card,healed,amount){base.apply(this,arguments);if(!healed&&Number(amount)>=30)shake();};
})();
