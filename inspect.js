// Огляд картки (права кнопка миші, на телефоні — довге натискання): вікно, як у Колекції — картка ліворуч, опис праворуч.
// Картка вилітає у вікно зі свого місця, а після огляду повертається (fly). На столі її тим часом не видно: вона одна.
(function(){
 const el=make,dlg=el('dialog');dlg.id='cardInspect';dlg.setAttribute('aria-label','Огляд картки');
 dlg.tabIndex=-1;
 document.body.append(dlg);
 let st=null,way=null; // way — політ, що триває: {box, end}, а дорогою назад ще й картка на столі: {card, id, side}

 // У гравця й противника бувають картки з однаковим id, тому ХП і ефекти беремо в того, на чиїй частині столу картка
 const area=card=>card.closest('.opponent')?'opponent':card.closest('#gameView')?'own':'other';
 const ownerOf=place=>(place==='opponent'?onlineOpponent:place==='own'?state:null)||{};

 function build(id,c,owner){
  const effect=owner.effects?.[id]||{};
  const title=el('h2','',tr(c.name)),shut=el('button','',tr('Закрити'));shut.type='button';shut.onclick=()=>close();
  const head=el('div','dialog-head');head.append(title,shut);
  const preview=el('div','card type-'+c.type);preview.innerHTML=cardFace(c,effect);
  const box=el('div','inspect-info'),add=(cls,text)=>box.append(el('p',cls,text));
  const kind=c.type==='hero'?'Герой':c.type==='weapon'?'Зброя':'Item';
  add('','#'+c.number+' · '+tr(kind)+(c.rarity&&c.rarity!==kind?' · '+tr(c.rarity):''));
  if(c.type==='hero'){
   const {hp,max}=heroHp(id,owner),lives=effect.lives??c.lives;
   add('collection-big-stat',hp+(max!==hp?' / '+max:'')+' '+tr('ХП')+(c.lives?' · ♥ '+lives:''));
   const kinds=el('p',''),types=(c.heroTypes||[]).map(tr).join(' / ');
   if(c.heroClass){const k=el('span','class-name class-'+String(c.heroClass).toLowerCase());k.innerHTML=classGlyph(c.heroClass);k.append(tr(c.heroClass));kinds.append(k,types?' · ':'');}
   kinds.append(types);box.append(kinds);
   if(c.heroBonus){add('',tr(bonusText(c)));add('inspect-sub',tr(LBRules.heroBonuses[c.heroBonus].rare?'Рідкісна здібність':'Проста здібність')+' · '+tr('1 раз за гру'));}
  }
  if(c.type==='weapon'){add('collection-big-stat',(c.hit||0)+' '+tr('ХіТ'));if(c.bond)add('',tr('Герой: ')+tr(c.bond));}
  if(c.bonus)add('',tr('БЗ: ')+tr(c.bonus));
  if(c.description)add('',tr(c.description));
  if(c.type==='hero'&&c.heroClass){
   const list=classCombos.filter(x=>x.a===c.heroClass||x.b===c.heroClass).map(x=>'«'+tr(x.name)+'» ('+tr(x.a===c.heroClass?x.b:x.a)+')');
   if(list.length)add('inspect-sub',tr('Комбінації: ')+list.join(', '));
  }
  const layout=el('div','collection-detail');layout.append(preview,box);
  dlg.replaceChildren(head,layout);
 }

 // ---------- політ ----------
 const same=(id,side)=>[...document.querySelectorAll('.card[data-card-id="'+id+'"]')].find(c=>area(c)===side&&!c.closest('.motion-ghost,.inspect-fly'));
 const preview=()=>dlg.querySelector('.collection-detail>.card'),hide=(e,on)=>{if(e)e.style.visibility=on?'hidden':'';};
 const canFly=()=>!motionReduced.matches&&!document.hidden&&!!HTMLElement.prototype.showPopover;
 const look=(e,rect=motionRect(e))=>({twin:motionTwin(e,rect),rect});
 const drop=()=>{way?.box.remove();way=null;},land=()=>{const w=way;drop();w?.end();};
 // Яку частку картки в руці закриває сусідня праворуч: копія показує її лише в дорозі, тож картка не «пірнає» під сусідку стрибком
 function covered(card){
  const hand=card.closest('#hand');if(!hand)return 0;
  const list=[...hand.querySelectorAll('.card')],next=list[list.indexOf(card)+1],r=LBHand.rect(card);
  return next?Math.max(0,Math.min(1,(r.right-LBHand.rect(next).left)/r.width)):0;
 }
 // Копія картки летить над усім (popover — вище за вікно) з місця from туди, де b. Два вигляди, a і b, накладено один на одного: дорогою перший тане.
 // under — яка частка прихована під сусідкою на початку й у кінці
 function fly(from,a,b,ms,easing,under,end){
  const to=b.rect,box=make('div','inspect-fly');box.popover='manual';box.setAttribute('aria-hidden','true');
  Object.assign(box.style,{position:'fixed',inset:'auto',left:to.left+'px',top:to.top+'px',width:to.width+'px',height:to.height+'px',margin:0,padding:0,border:0,background:'none',overflow:'visible',pointerEvents:'none'});
  for(const {twin,rect} of [b,a]){Object.assign(twin.style,{position:'absolute',left:0,top:0,transformOrigin:'0 0',transform:'scale('+to.width/rect.width+','+to.height/rect.height+')'});box.append(twin);}
  document.body.append(box);box.showPopover();
  const p=motionCenter(from),q=motionCenter(to),x=p.x-q.x,y=p.y-q.y,sx=from.width/to.width,sy=from.height/to.height,tilt=Math.max(-7,Math.min(7,x/70));
  const anim=box.animate([{transform:`translate(${x}px,${y}px) scale(${sx},${sy})`},{transform:`translate(${x/2}px,${y/2}px) scale(${(1+sx)/2},${(1+sy)/2}) rotate(${tilt}deg)`},{transform:'none'}],{duration:ms,easing,fill:'both'});
  a.twin.animate([{opacity:1},{opacity:0,offset:.7},{opacity:0}],{duration:ms,easing:'ease-in-out',fill:'both'});
  const clip=part=>'inset(-60px '+(part?part*to.width:-60)+'px -60px -60px)';
  if(under[0])box.animate([{clipPath:clip(under[0])},{clipPath:clip(0)}],{duration:ms*.3,easing:'ease-out'});
  if(under[1])box.animate([{clipPath:clip(0)},{clipPath:clip(under[1])}],{duration:ms*.45,delay:ms*.55,easing:'ease-in',fill:'forwards'});
  const mine=way={box,end};anim.finished.then(()=>{if(way===mine)land();},()=>{});
 }

 function open(card){
  const id=card.dataset.cardId,c=id&&info(id);if(!c)return false;
  const again=dlg.open;let from=null,a=null; // again — стіл перемалювався, поки вікно відкрите: міняється лише опис
  if(!again){
   if(way?.card===card){from=motionRect(way.box);drop();hide(card,false);}else land(); // знову відкрили, доки картка верталася, — летить звідти, де вона є
   if(canFly())a=look(card);
  }
  // відкрите меню дій картки закриваємо: після огляду воно стояло б біля неактуальної картки
  const wp=document.getElementById('weaponPopup');if(wp&&!wp.hidden||actionRing.isOpen())clearTargeting();
  st={card,id,area:area(card)};
  build(id,c,ownerOf(st.area));
  if(again){hide(card,canFly());hide(preview(),!!way);return true;}
  dlg.showModal();dlg.focus(); // фокус — на саме вікно, щоб «Закрити» не підкреслювалась одразу
  if(a?.rect.width){hide(card,true);const b=look(preview());hide(preview(),true);fly(from||a.rect,a,b,440,'cubic-bezier(.22,1,.36,1)',[from||card.matches(':hover')?0:covered(card),0],()=>hide(preview(),false));}
  return true;
 }
 function close(){
  if(!st)return;
  const {card,id,area:side}=st,p=preview(),from=way&&motionRect(way.box);st=null;drop();hide(p,false);
  const a=dlg.open&&canFly()?look(p):null;
  if(dlg.open)dlg.close();
  hide(card,false);
  if(!a||!card.isConnected||card.checkVisibility&&!card.checkVisibility({visibilityProperty:true}))return; // картки на столі вже немає: вертатися нікуди, вікно просто згасає
  const b=look(card,card.closest('#hand')?LBHand.rect(card):undefined);if(!b.rect.width)return;
  hide(p,true);hide(card,true);
  fly(from||a.rect,a,b,360,'cubic-bezier(.32,.72,0,1)',[0,covered(card)],()=>hide(same(id,side)||card,false));Object.assign(way,{card,id,side});
 }
 dlg.addEventListener('close',()=>{if(st&&!dlg.open){hide(st.card,false);st=null;land();}}); // закрили не звідси (LBWindows.closeAll)
 dlg.addEventListener('cancel',e=>{e.preventDefault();close();}); // Esc

 // Після ходу гра малює картки заново. Якщо картка лишилась на тому самому боці, оновлюємо опис (ХП могли змінитись), інакше закриваємо.
 new MutationObserver(()=>{
  if(way?.card&&!way.card.isConnected){const next=same(way.id,way.side);if(next){way.card=next;hide(next,true);}else land();}
  if(!st||st.card.isConnected)return;
  const card=same(st.id,st.area);
  if(card)open(card);else close();
 }).observe(document.body,{childList:true,subtree:true});

 document.addEventListener('contextmenu',e=>{
  if(st){e.preventDefault();close();return;}
  const card=e.target.closest?.('.card[data-card-id]');
  if(card&&open(card))e.preventDefault();
 });
 // Клік будь-де закриває огляд і нічого під ним не натискає
 document.addEventListener('click',e=>{if(!st)return;e.preventDefault();e.stopPropagation();close();},true);
 // Для дотику (phone.js)
 window.LBInspect={open,close,get shown(){return !!st;}};
})();
