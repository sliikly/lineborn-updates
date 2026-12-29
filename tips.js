// Спливні підказки (атрибут title) у вигляді гри: системну підказку малює Windows своїм шрифтом, і змінити його не можна.
// Поки курсор на елементі, title знято, щоб не з'явилися обидві. Вигляд — unify.css (#titleTip).
(function(){
 const tip=document.createElement('div');tip.id='titleTip';tip.popover='manual';tip.setAttribute('role','tooltip');document.body.append(tip);
 let owner=null,text='',timer=0,x=0,y=0;
 function hide(){
  clearTimeout(timer);if(tip.matches(':popover-open'))tip.hidePopover();
  if(owner&&!owner.hasAttribute('title'))owner.setAttribute('title',text);
  owner=null;
 }
 function show(){
  if(!owner?.isConnected)return hide();
  tip.textContent=text;tip.showPopover(); // popover — поверх відкритих вікон
  const r=tip.getBoundingClientRect(),below=y+22+r.height<innerHeight-8;
  tip.style.left=Math.max(8,Math.min(x+12,innerWidth-r.width-8))+'px';tip.style.top=(below?y+22:Math.max(8,y-r.height-10))+'px';
 }
 document.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch')return;
  const el=e.target.closest?.('[title]');
  if(owner&&(owner===el||owner.contains(e.target)&&!(el&&owner.contains(el))))return;
  hide();if(!el||!el.title.trim())return;
  owner=el;text=el.title;el.removeAttribute('title');x=e.clientX;y=e.clientY;timer=setTimeout(show,450);
 });
 document.addEventListener('pointermove',e=>{if(!tip.matches(':popover-open')){x=e.clientX;y=e.clientY;}},{passive:true});
 document.documentElement.addEventListener('pointerleave',hide);
 for(const type of ['pointerdown','wheel','keydown'])document.addEventListener(type,hide,{capture:true,passive:true});
})();
