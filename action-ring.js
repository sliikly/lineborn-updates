// Кружечки дій картки: на полі — під курсором, у руці й Зоні Відпочинку — за натисканням. Вилітають по черзі з її центру й стають над нею, а коли меню закривається — по черзі ховаються назад.
// Наведеш на кружечок — підказка каже, що він зробить або чому зараз не можна; кружечок «i» показує опис картки. Самі кружечки — card-ui.js (cardCircles),
// вигляд і виліт — unify.css. Підключено перед targeting.js: clearTargeting закриває й кружечки.
const ringIcons={ // Tabler: назви ті самі, крім info (info-small), heal (heart-plus), upgrade (heart-up), dice (dice-5)
 place:'<path d="M5 5a2 2 0 0 1 2 -2h10a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2zM12 16v-8M9 11l3 -3l3 3"/>',trash:'<path d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3"/>',
 info:'<path d="M12 9h.01M11 12h1v4h1"/>',
 swords:'<path d="M21 3v5l-11 9l-4 4l-3 -3l4 -4l9 -11l5 0M5 13l6 6M14.32 17.32l3.68 3.68l3 -3l-3.365 -3.365M10 5.5l-2 -2.5h-5v5l3 2.5"/>',
 bed:'<path d="M5 9a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M22 17v-3h-20M2 8v9M12 14h10v-2a3 3 0 0 0 -3 -3h-7v5"/>',
 sword:'<path d="M20 4v5l-9 7l-4 4l-3 -3l4 -4l7 -9l5 0M6.5 11.5l6 6"/>',
 swordOff:'<path d="M11.938 7.937l3.062 -3.937h5v5l-3.928 3.055m-2.259 1.757l-2.813 2.188l-4 4l-3 -3l4 -4l2.19 -2.815M6.5 11.5l6 6M3 3l18 18"/>',
 snowflake:'<path d="M10 4l2 1l2 -1M12 2v6.5l3 1.72M17.928 6.268l.134 2.232l1.866 1.232M20.66 7l-5.629 3.25l.01 3.458M19.928 14.268l-1.866 1.232l-.134 2.232M20.66 17l-5.629 -3.25l-2.99 1.738M14 20l-2 -1l-2 1M12 22v-6.5l-3 -1.72M6.072 17.732l-.134 -2.232l-1.866 -1.232M3.34 17l5.629 -3.25l-.01 -3.458M4.072 9.732l1.866 -1.232l.134 -2.232M3.34 7l5.629 3.25l2.99 -1.738"/>',
 droplet:'<path d="M7.502 19.423c2.602 2.105 6.395 2.105 8.996 0c2.602 -2.105 3.262 -5.708 1.566 -8.546l-4.89 -7.26c-.42 -.625 -1.287 -.803 -1.936 -.397a1.376 1.376 0 0 0 -.41 .397l-4.893 7.26c-1.695 2.838 -1.035 6.441 1.567 8.546"/>',
 heal:'<path d="M12 20l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.96 6.053M16 19h6M19 16v6"/>',
 upgrade:'<path d="M12 20l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.893 6.139M19 22v-6M22 19l-3 -3l-3 3"/>',
 hearts:'<path d="M14.017 18l-2.017 2l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 0 1 8.153 5.784M15.99 20l4.197 -4.223a2.81 2.81 0 0 0 0 -3.948a2.747 2.747 0 0 0 -3.91 -.007l-.28 .282l-.279 -.283a2.747 2.747 0 0 0 -3.91 -.007a2.81 2.81 0 0 0 -.007 3.948l4.182 4.238"/>',
 cards:'<path d="M3.604 7.197l7.138 -3.109a.96 .96 0 0 1 1.27 .527l4.924 11.902a1 1 0 0 1 -.514 1.304l-7.137 3.109a.96 .96 0 0 1 -1.271 -.527l-4.924 -11.903a1 1 0 0 1 .514 -1.304M15 4h1a1 1 0 0 1 1 1v3.5M20 6c.264 .112 .52 .217 .768 .315a1 1 0 0 1 .53 1.311l-2.298 5.374"/>',
 pick:'<path d="M13 8l-9.383 9.418a2.091 2.091 0 0 0 0 2.967a2.11 2.11 0 0 0 2.976 0l9.407 -9.385M9 3h4.586a1 1 0 0 1 .707 .293l6.414 6.414a1 1 0 0 1 .293 .707v4.586a2 2 0 1 1 -4 0v-3l-5 -5h-3a2 2 0 1 1 0 -4"/>',
 target:'<path d="M11 12a1 1 0 1 0 2 0a1 1 0 1 0 -2 0M7 12a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0"/>',
 wind:'<path d="M5 8h8.5a2.5 2.5 0 1 0 -2.34 -3.24M3 12h15.5a2.5 2.5 0 1 1 -2.34 3.24M4 16h5.5a2.5 2.5 0 1 1 -2.34 3.24"/>',
 flame:'<path d="M12 10.941c2.333 -3.308 .167 -7.823 -1 -8.941c0 3.395 -2.235 5.299 -3.667 6.706c-1.43 1.408 -2.333 3.294 -2.333 5.588c0 3.704 3.134 6.706 7 6.706c3.866 0 7 -3.002 7 -6.706c0 -1.712 -1.232 -4.403 -2.333 -5.588c-2.084 3.353 -3.257 3.353 -4.667 2.235"/>',
 dice:'<path d="M3 5a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2v-14M8 8.5a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0M15 8.5a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0M15 15.5a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0M8 15.5a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0M11.5 12a.5 .5 0 1 0 1 0a.5 .5 0 1 0 -1 0"/>',
 eye:'<path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6"/>',
 coin:'<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0 -18 0M14.8 9a2 2 0 0 0 -1.8 -1h-2a2 2 0 1 0 0 4h2a2 2 0 1 1 0 4h-2a2 2 0 0 1 -1.8 -1M12 7v10"/>',
 paw:'<path d="M14.7 13.5c-1.1 -2 -1.441 -2.5 -2.7 -2.5c-1.259 0 -1.736 .755 -2.836 2.747c-.942 1.703 -2.846 1.845 -3.321 3.291c-.097 .265 -.145 .677 -.143 .962c0 1.176 .787 2 1.8 2c1.259 0 3 -1 4.5 -1s3.241 1 4.5 1c1.013 0 1.8 -.823 1.8 -2c0 -.285 -.049 -.697 -.146 -.962c-.475 -1.451 -2.512 -1.835 -3.454 -3.538M20.188 8.082a1.039 1.039 0 0 0 -.406 -.082h-.015c-.735 .012 -1.56 .75 -1.993 1.866c-.519 1.335 -.28 2.7 .538 3.052c.129 .055 .267 .082 .406 .082c.739 0 1.575 -.742 2.011 -1.866c.516 -1.335 .273 -2.7 -.54 -3.052M9.474 9c.055 0 .109 0 .163 -.011c.944 -.128 1.533 -1.346 1.32 -2.722c-.203 -1.297 -1.047 -2.267 -1.932 -2.267c-.055 0 -.109 0 -.163 .011c-.944 .128 -1.533 1.346 -1.32 2.722c.204 1.293 1.048 2.267 1.933 2.267M16.456 6.733c.214 -1.376 -.375 -2.594 -1.32 -2.722a1.164 1.164 0 0 0 -.162 -.011c-.885 0 -1.728 .97 -1.93 2.267c-.214 1.376 .375 2.594 1.32 2.722c.054 .007 .108 .011 .162 .011c.885 0 1.73 -.974 1.93 -2.267M5.69 12.918c.816 -.352 1.054 -1.719 .536 -3.052c-.436 -1.124 -1.271 -1.866 -2.009 -1.866c-.14 0 -.277 .027 -.407 .082c-.816 .352 -1.054 1.719 -.536 3.052c.436 1.124 1.271 1.866 2.009 1.866c.14 0 .277 -.027 .407 -.082"/>'
};
Object.assign(ringIcons,{ // sparkles — Античар, heartShare (heart-share) — Душеносець, redirect (arrow-ramp-right) — Переворот, swap (arrows-exchange)
 pepper:'<path d="M13 11c0 2.21 -2.239 4 -5 4s-5 -1.79 -5 -4a8 8 0 1 0 16 0a3 3 0 0 0 -6 0M16 8c0 -2 2 -4 4 -4"/>',
 bomb:'<path d="M15.349 5.349l3.301 3.301a1.2 1.2 0 0 1 0 1.698l-.972 .972a7.5 7.5 0 1 1 -5 -5l.972 -.972a1.2 1.2 0 0 1 1.698 0M17 7l1.293 -1.293a2.414 2.414 0 0 0 .707 -1.707a1 1 0 0 1 1 -1h1M7 13a3 3 0 0 1 3 -3"/>',
 sparkles:'<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2m-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6"/>',
 heartShare:'<path d="M19.5 12.572l-.468 .464m-6.077 6.019l-.955 .945l-7.5 -7.428a5 5 0 1 1 7.5 -6.566a5 5 0 1 1 7.5 6.572M16 22l5 -5M21 21.5v-4.5h-4.5"/>',
 redirect:'<path d="M7 3l0 8.707M11 7l-4 -4l-4 4M17 14l4 -4l-4 -4M7 21a11 11 0 0 1 11 -11h3"/>',
 swap:'<path d="M7 10h14l-4 -4M17 14h-14l4 4"/>'
});
const ringIcon=name=>lineIcon('class="ring-icon"',ringIcons[name],2.2);
// Підказка над кружечком: опис картки або що зробить дія й чому зараз не можна. Спільна з вибором на столі (picker.js)
const ringTip=(function(){
 const tip=make('div'),line=t=>make('p','',tr(t));tip.id='ringTip';tip.hidden=true;tip.setAttribute('role','tooltip');document.body.append(tip);
 return {hide(){tip.hidden=true;},show(a,x,top){
  tip.hidden=false;tip.replaceChildren(...(a.card?[popupHead(tr(a.card.name),a.card),...a.body()]:[make('b','',tr(a.label)),...(a.text?[line(a.text)]:[]),...(a.why?[make('span','',tr(a.why))]:[])]));
  tip.style.left=Math.max(8,Math.min(x-tip.offsetWidth/2,innerWidth-tip.offsetWidth-8))+'px';tip.style.top=Math.max(8,top-tip.offsetHeight-12)+'px';
 }};
})();
// Де стоять n кружечків над карткою r: невисока дуга, посередині вище
function ringArc(r,n){
 const d=Math.max(phoneScreen.matches?43:38,Math.min(54,$('hero1').getBoundingClientRect().width*.5)),step=d+8,span=(n-1)*step,rise=n>1?d*.36:0;
 const first=Math.max(8+d/2,Math.min(r.left+r.width/2-span/2,innerWidth-8-d/2-span)),base=Math.max(8+d/2+rise,r.top-10-d/2);
 return {d,span,rise,first,base,at:i=>{const t=n>1?i/(n-1)*2-1:0;return {x:first+i*step,y:base-rise*(1-t*t)};}};
}
const actionRing=(function(){
 const box=make('div');box.id='actionRing';document.body.append(box);
 let layer=null,anchor=null,at=null,shown=null; // layer — кружечки відкритого меню; ті, що ховаються, доживають у своєму шарі
 const buttons=()=>[...layer.querySelectorAll('button')];
 // Картка в руці під курсором піднята: рахуємо від місця, де вона зупиниться, а не де застав її рух
 function spotOf(card){
  if(!card.closest('#hand'))return card.getBoundingClientRect();
  const r=LBHand.rect(card),k=r.width/(card.offsetWidth||r.width),w=r.width*.04,h=r.height*.04,top=r.top-37*k-h;
  return {left:r.left-w,top,width:r.width+2*w,height:r.height+2*h};
 }
 function place(){
  if(!layer)return;if(!anchor?.isConnected)return close();
  const r=spotOf(anchor),list=buttons(),{d,span,rise,first,base,at:spot}=ringArc(r,list.length),cx=r.left+r.width/2,cy=r.top+r.height/2;
  list.forEach((b,i)=>{const {x,y}=spot(i);b.style.cssText='left:'+(x-d/2)+'px;top:'+(y-d/2)+'px;width:'+d+'px;height:'+d+'px;--i:'+i+';--dx:'+(cx-x)+'px;--dy:'+(cy-y)+'px';});
  // Невидимий місток між карткою й кружечками: дорогою до них меню не закривається
  layer.firstChild.style.cssText='left:'+(first-d/2)+'px;top:'+(base-rise)+'px;width:'+(span+d)+'px;height:'+Math.max(0,r.top+4-base+rise)+'px';
  if(shown)show(shown);
 }
 function show(b){shown=b;ringTip.show(b.ring,parseFloat(b.style.left)+parseFloat(b.style.width)/2,parseFloat(b.style.top));}
 function hide(){if(!shown)return;shown=null;ringTip.hide();} // підказка спільна з вибором на столі (picker.js): чужу не чіпаємо
 // Згортання: кружечки повертаються в центр картки, останній — першим. Рух починається з того місця, де кружечок зараз, навіть якщо він ще летів
 function fold(old){
  const list=[...old.querySelectorAll('button')],n=list.length;old.classList.add('ring-closing');old.setAttribute('aria-hidden','true');
  if(motionReduced.matches)return old.remove();
  const from=list.map(b=>{const c=getComputedStyle(b);return {opacity:c.opacity,translate:c.translate,scale:c.scale};});
  list.forEach((b,i)=>{
   b.getAnimations().forEach(a=>a.cancel());
   b.animate([from[i],{opacity:1,offset:.55},{opacity:0,translate:b.style.getPropertyValue('--dx')+' '+b.style.getPropertyValue('--dy'),scale:.2}],{duration:240,delay:(n-1-i)*45,easing:'cubic-bezier(.5,-.15,.8,.5)',fill:'both'});
  });
  setTimeout(()=>old.remove(),260+(n-1)*45);
 }
 function close(){anchor?.classList.remove('ring-source');at=anchor=null;hide();if(layer){const old=layer;layer=null;fold(old);}}
 // still — стіл перемалювали, а меню лишилося відкритим: кружечки оновлюються на місці, без нового вильоту
 function open(slot,id,actions,still=false,where=slot.id){
  const was=still&&layer&&shown?buttons().indexOf(shown):-1;if(still&&layer){layer.remove();layer=null;}
  close();anchor=slot;anchor.classList.add('ring-source');at={place:where,id};let touch=false;
  layer=make('div','ring-layer'+(still?' ring-still':''));layer.setAttribute('role','toolbar');layer.setAttribute('aria-label','Дії картки');box.append(layer);
  layer.append(make('i','ring-bridge'),...actions.map(a=>{
   const b=make('button',a.art?'ring-target':a.card?'ring-info':'');b.type='button';b.ring=a;b.innerHTML=(a.art?'<img src="'+a.art+'" alt="" draggable="false">':a.icon)+(a.badge?'<span class="ring-badge">'+a.badge+'</span>':'');
   b.setAttribute('aria-label',a.card?a.card.name+'. '+a.lines.join(' '):a.label+(a.why?'. '+a.why:''));if(a.why)b.setAttribute('aria-disabled','true');if(a.cursor)b.dataset.cursor=a.cursor;
   b.onpointerdown=e=>{touch=e.pointerType==='touch';};b.onpointerenter=e=>{if(e.pointerType!=='touch')show(b);};b.onpointerleave=e=>{if(e.pointerType!=='touch'&&shown===b)hide();};
   b.onfocus=()=>{if(b.matches(':focus-visible'))show(b);};b.onblur=()=>{if(shown===b)hide();};
   // Пальцем: перший дотик показує підказку, другий виконує дію
   b.onclick=()=>{if(a.card||touch&&shown!==b||a.why){show(b);return;}clearTargeting();a.run();};
   return b;
  }));
  place();if(was>=0&&buttons()[was])show(buttons()[was]);
 }
 // З клавіатури: стрілки переходять між кружечками
 document.addEventListener('keydown',e=>{
  const move={ArrowLeft:-1,ArrowRight:1,ArrowUp:1,ArrowDown:-1}[e.key];if(!move||!layer)return;
  const list=buttons(),at=list.indexOf(document.activeElement);if(at<0&&!anchor?.contains(document.activeElement))return;
  e.preventDefault();list[at<0?0:(at+move+list.length)%list.length].focus();
 });
 window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
 return {box,open,close,at:()=>at,isOpen:(place,id)=>!!layer&&(!place||at.place===place&&at.id===id)};
})();
