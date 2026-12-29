// Вікна гри. Вкладене вікно ховає те, з якого його відкрили, а коли закривається — повертає його: «Закрити» завжди веде на крок назад.
// Клік поруч закриває лише верхнє вікно й лише тоді, коли натиснули теж поруч: не під час вибору зі списку й не коли повзунок відпустили за краєм.
// Тут же вікна з розділами ліворуч (split): Налаштування (ui15.js) і Правила (rules-i18n.js). Вигляд — unify.css.
window.LBWindows=(function(){
 const opened=[]; // верхнє — останнє
 function sync(){
  for(let i=opened.length;i--;)if(!opened[i].open)opened.splice(i,1);
  opened.forEach((d,i)=>d.classList.toggle('window-under',i<opened.length-1));
 }
 const {showModal,close}=HTMLDialogElement.prototype;
 HTMLDialogElement.prototype.showModal=function(){
  this.classList.toggle('window-nested',opened.some(d=>d!==this&&d.open));
  showModal.apply(this,arguments);
  this.tabIndex=-1;this.focus({preventScroll:true}); // фокус на саме вікно, щоб «Закрити» не підкреслювалась одразу
  if(!opened.includes(this)){opened.push(this);this.addEventListener('close',()=>{this.classList.remove('window-under');sync();},{once:true});}
  sync();
 };
 HTMLDialogElement.prototype.close=function(){close.apply(this,arguments);this.classList.remove('window-under');sync();};
 const closeAll=()=>{for(const d of [...opened].reverse())d.close();}; // партія почалася чи закінчилася: повертатися вже нікуди

 const beside=(d,e)=>{const r=d.getBoundingClientRect();return e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom;};
 let pressed=null;
 document.addEventListener('pointerdown',e=>{const d=opened.at(-1);pressed=d&&e.target===d&&beside(d,e)&&!document.querySelector('select:open')?d:null;},true);
 document.addEventListener('click',e=>{
  const d=pressed;pressed=null;if(!d?.open||e.target!==d||d!==opened.at(-1)||!beside(d,e))return;
  const stay={exitConfirm:'exitStay',endConfirm:'endStay',deckRemoveDialog:'deckRemoveCancel'}[d.id];if(stay){document.getElementById(stay).click();return;}
  [...d.querySelectorAll('button')].find(b=>/^(Закрити|Close)$/.test(b.textContent.trim()))?.click();
 });

 // Розділи ліворуч, обраний — праворуч. pages: [{el, title, group}]; group — заголовок над першим розділом групи
 function split(nav,pages,at=0){
  const buttons=pages.map(({title})=>{const b=document.createElement('button');b.type='button';b.className='split-tab';b.textContent=title;return b;});
  const pick=i=>{at=i;pages.forEach((p,k)=>p.el.classList.toggle('current',k===i));buttons.forEach((b,k)=>b.setAttribute('aria-current',String(k===i)));const body=pages[i].el.closest('.split-body');if(body)body.scrollTop=0;};
  buttons.forEach((b,i)=>{b.onclick=()=>pick(i);});
  nav.replaceChildren(...pages.flatMap((p,i)=>{if(!p.group)return [buttons[i]];const h=document.createElement('h3');h.textContent=p.group;return [h,buttons[i]];}));
  pick(Math.min(at,pages.length-1));return {pick,get at(){return at;}};
 }
 return {closeAll,split};
})();
