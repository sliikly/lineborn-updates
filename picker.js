// Вибір для Item, БГ, кубика, «Перевороту», комбінацій класів, «Шторму» та Last Chance.
// Кого обрати — tablePicker: кружечок на кожній картці просто на столі. Яку картку обрати — pickCards і orderCards: вікно зі справжніми картками.
// Чи можна дію, вирішують правила (whyNot, updates.js); вигляд і рух — unify.css.
const tablePicker=(function(){
 const box=make('div'),plate=make('div');box.id='tablePicker';plate.id='pickPlate';plate.hidden=true;plate.setAttribute('role','status');document.body.append(box,plate);
 let layer=null,spec=null,build=null,forced=false,key='',shown=null;
 const spots=()=>[...layer.children];
 function place(){
  if(!spec)return;
  spots().forEach((b,i)=>{
   const r=b.pick.at()?.getBoundingClientRect();b.hidden=!r?.width;if(b.hidden)return;
   if(b.pick.arc){const arc=ringArc(r,spec.options.length),p=arc.at(i);b.style.cssText='left:'+(p.x-arc.d/2)+'px;top:'+(p.y-arc.d/2)+'px;width:'+arc.d+'px;height:'+arc.d+'px;--d:'+arc.d+'px;--i:'+i;return;}
   b.style.cssText='left:'+(r.left-3)+'px;top:'+(r.top-3)+'px;width:'+(r.width+6)+'px;height:'+(r.height+6)+'px;--d:'+Math.max(32,Math.min(54,r.width*.52))+'px;--i:'+i;
  });
  // Плашка — між своїм полем і рукою: не закриває ні карток, ні кружечків та підказок над ними
  const f=document.querySelector('.side.player .formation').getBoundingClientRect(),o={left:f.left,right:f.right,bottom:$('hero1').getBoundingClientRect().bottom},first=document.querySelector('#hand .card'),hand=first?LBHand.rect(first):{top:innerHeight-60};
  plate.style.left=Math.max(8,Math.min((o.left+o.right-plate.offsetWidth)/2,innerWidth-plate.offsetWidth-8))+'px';plate.style.top=Math.max(8,Math.min(phoneScreen.matches?hand.top+8:Math.max(o.bottom+4,(o.bottom+hand.top-plate.offsetHeight)/2),innerHeight-plate.offsetHeight-8))+'px'; // на телефоні проміжку немає: плашка лягає на руку
  if(shown)tell(shown);
 }
 function tell(b){shown=b;const r=b.getBoundingClientRect();ringTip.show(b.pick,r.left+r.width/2,r.top);}
 function hush(){if(!shown)return;shown=null;ringTip.hide();}
 function drop(old,still){
  const list=[...old.children],n=list.length;old.classList.add('pick-closing');
  if(still||motionReduced.matches)return old.remove();
  list.forEach((b,i)=>b.animate([{},{opacity:0,scale:.6}],{duration:150,delay:i*25,easing:'ease-in',fill:'both'}));setTimeout(()=>old.remove(),160+n*25);
 }
 function draw(still){
  const next=build();if(!next)return close();
  const was=still&&shown&&layer?spots().indexOf(shown):-1,old=layer;hush();spec=next;layer=make('div','pick-layer'+(still?' pick-still':''));box.append(layer);if(old)drop(old,still);
  layer.append(...spec.options.map(o=>{
   const b=make('button','pick-spot'+(o.arc?' pick-arc':''));b.type='button';b.pick=o;b.innerHTML='<span class="pick-circle">'+o.icon+'</span>';
   b.setAttribute('aria-label',[o.label,o.text,o.why].filter(Boolean).join('. '));if(o.why)b.setAttribute('aria-disabled','true');
   b.onpointerenter=()=>tell(b);b.onpointerleave=()=>{if(shown===b)hush();};b.onfocus=()=>{if(b.matches(':focus-visible'))tell(b);};b.onblur=()=>{if(shown===b)hush();};
   b.onclick=()=>{if(o.why)return tell(b);close();o.run();};
   return b;
  }));
  const buttons=[...(spec.buttons||[]),...(forced?[]:[{label:'Скасувати',run:()=>{}}])].map(x=>{const b=make('button',x.main?'win-main':'',tr(x.label));b.type='button';b.onclick=()=>{close();x.run();};return b;});
  plate.replaceChildren(make('strong','',tr(spec.title)),...(spec.text?[make('span','',tr(spec.text))]:[]),...buttons);plate.hidden=false;place();requestAnimationFrame(place); // наступні обгортки render ще можуть посунути стіл
  if(was>=0&&spots()[was])tell(spots()[was]);
 }
 function close(){if(!spec)return;hush();spec=build=null;key='';forced=false;plate.hidden=true;const old=layer;layer=null;drop(old);}
 // build повертає, з кого обирати зараз; викликається й після кожного перемалювання столу. null — вибір уже не потрібен.
 // must — вибір обов'язковий (кубик, «Переворот»): скасувати не можна
 function open(fn,{must=false,id=''}={}){if(must&&spec&&id===key)return draw(true);clearTargeting();if(spec)close();build=fn;forced=must;key=id;draw(false);}
 document.addEventListener('pointerdown',e=>{if(spec&&!forced&&!e.target.closest('#tablePicker,#pickPlate'))close();},true);
 window.addEventListener('keydown',e=>{
  if(!spec)return;
  if(e.key==='Escape'&&!forced){e.preventDefault();e.stopImmediatePropagation();close();return;}
  const step={ArrowLeft:-1,ArrowRight:1}[e.key],list=spots().filter(b=>!b.hidden);if(!step||!list.length||document.querySelector('dialog[open]'))return;
  e.preventDefault();const at=list.indexOf(document.activeElement);list[at<0?0:(at+step+list.length)%list.length].focus();
 },true);
 window.addEventListener('resize',place);window.addEventListener('scroll',place,true);
 return {open,close,refresh:()=>{if(spec)draw(true);},isOpen:()=>!!spec,forced:()=>forced};
})();

// Де на столі стоїть картка: своя — на полі чи в ЗВ, чужа — за назвою місця
const heroAnchor=id=>()=>{const c=document.querySelector('.player .formation [data-card-id="'+id+'"],#rest [data-card-id="'+id+'"]');return c?.closest('.slot')||c;};
const foeAnchor=zone=>()=>document.querySelectorAll('.opponent .slot')[zones.indexOf(zone)];
const healText=(id,n)=>{const {hp,max}=heroHp(id);return 'ХП: '+hp+' → '+Math.max(hp,Math.min(max,hp+n));};
// Обрати свого Героя: action(id) — дія для правил, effect(id) — що з Героєм станеться. alive — чи вибір ще має сенс
function pickHero({title,text,icon,action,effect,heroes=itemHeroes,alive=()=>true,must,id}){
 tablePicker.open(()=>alive()?{title,text,options:heroes().map(h=>({at:heroAnchor(h.id),icon,label:info(h.id).name,...(why=>({why,text:why?'':effect?.(h.id)}))(whyNot(action(h.id))),run:()=>doAction(action(h.id))}))}:null,{must,id});
}

// ---------- вікно з картками ----------
const cardAbout=c=>c.type==='hero'?'Тип: '+c.heroTypes.join(' / ')+'. '+bonusText(c):c.type==='weapon'?'БЗ: '+c.bonus+' Герой: '+c.bond:c.description;
// Справжня картка у вікні. owner — чия вона: видно, якщо її БГ чи БЗ уже використано
function cardTile(id,owner,run,note=''){
 const c=info(id),tile=make(run?'button':'div','pick-card'),card=cardElement('div',id,undefined,owner);delete card.dataset.bonus;
 if(c.type==='weapon'&&(owner?.usedBonuses||[]).filter(x=>x===id).length>=(c.bonusUses??1))card.insertAdjacentHTML('beforeend','<span class="effect-tag effect-lock">БЗ використано</span>');
 tile.append(card);if(note)tile.append(make('span','pick-place',tr(note)));tile.dataset.pick=id;
 if(run){tile.type='button';tile.onclick=run;tile.setAttribute('aria-label',c.name+(note?'. '+note:''));}
 return tile;
}
// Вікно: заголовок, пояснення, картки й рядок з описом тієї картки, на яку наведено курсор
function cardPanel(title,text,locked){
 const cards=make('div','pick-cards'),about=make('p','pick-about'),actions=make('div','win-actions');
 itemDialog.replaceChildren(make('h2','',title),make('p','',text),cards,about,actions);itemDialog.oncancel=e=>{if(locked)e.preventDefault();else itemDialogKey='';};
 const tell=e=>{const id=e.target.closest?.('.pick-card')?.dataset.pick;if(id)about.textContent=info(id).name+' — '+cardAbout(info(id));};
 cards.onpointerover=cards.onfocusin=tell;
 if(!locked){const b=make('button','','Скасувати');b.onclick=()=>{itemDialog.close();itemDialogKey='';};actions.append(b);}
 if(!itemDialog.open)itemDialog.showModal();
 return {cards,about,actions};
}
// Обрати одну картку: натиснув — обрано. groups: [{label, cards, owner}]; без pick — лише подивитися
function pickCards({title,text,groups,locked=false,pick,done}){
 const {cards,about,actions}=cardPanel(title,text,locked),total=groups.reduce((n,g)=>n+g.cards.length,0);
 cards.classList.toggle('pick-many',total>8);
 for(const g of groups){if(!g.cards.length)continue;if(g.label)cards.append(make('h3','',g.label));const row=make('div','pick-row');row.append(...g.cards.map(id=>cardTile(id,g.owner,pick&&(()=>pick(id,g)))));cards.append(row);}
 about.textContent=total?'Наведи курсор на картку, щоб побачити її опис.':'Карток немає.';
 if(done){const b=make('button','win-main','Зрозуміло');b.onclick=done;actions.prepend(b);}
}
// Розкласти картки: натиснута стає першою, кружечок між сусідніми міняє їх місцями
function orderCards({title,text,list,owner,places,done}){
 const {cards,about,actions}=cardPanel(title,text,true),row=make('div','pick-row');let order=[...list];cards.append(row);
 about.textContent=list.length?'Наведи курсор на картку, щоб побачити її опис.':'Карток немає.';
 function draw(){
  const from=new Map([...row.querySelectorAll('.pick-card')].map(t=>[t.dataset.pick,t.getBoundingClientRect().left])),focus=document.activeElement?.closest?.('.pick-card')?.dataset.pick;
  row.replaceChildren(...order.flatMap((id,i)=>{
   const tile=cardTile(id,owner,()=>{order=[id,...order.filter(x=>x!==id)];draw();},places[i]||places.at(-1));tile.classList.toggle('pick-first',i===0);
   if(i===order.length-1)return [tile];
   const swap=make('button','pick-swap');swap.type='button';swap.innerHTML=ringIcon('swap');swap.title='Поміняти місцями';swap.setAttribute('aria-label','Поміняти місцями');
   swap.onclick=()=>{[order[i],order[i+1]]=[order[i+1],order[i]];draw();};return [tile,swap];
  }));
  if(focus)row.querySelector('[data-pick="'+focus+'"]')?.focus({preventScroll:true});
  if(!motionReduced.matches)for(const t of row.querySelectorAll('.pick-card')){const x=from.get(t.dataset.pick)-t.getBoundingClientRect().left;if(x)t.animate([{translate:x+'px 0'},{translate:'0 0'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});}
 }
 draw();const ok=make('button','win-main','Готово');ok.onclick=()=>done(order);actions.append(ok);
}
