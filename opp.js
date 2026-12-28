// Противник: колода, смітник і рука виглядають як у гравця; добір, скидання й викладання картки анімуються.
(function(){
 const $=id=>document.getElementById(id);
 function data(){
  const o=enemyNow();if(!o)return null;
  return {hand:o.handCount??o.hand.length,deck:o.deckCount??o.deck.length,trash:o.trash,field:o.field,rest:[...o.rest,...Object.values(o.restWeapons||{})].filter(Boolean)};
 }

 function ensureHand(root,n){
  let h=root.querySelector('.opp-hand');
  if(!h){h=document.createElement('div');h.className='opp-hand';h.setAttribute('role','img');(root.querySelector('.side-label')||root).append(h);}
  const shown=Math.min(n,8);
  h.setAttribute('aria-label','Рука противника: '+n);
  h.style.setProperty('--n',shown);
  if(h.children.length!==shown+1){
   h.replaceChildren();
   for(let i=0;i<shown;i++){const c=document.createElement('span');c.className='opp-hand-card';c.style.setProperty('--i',i);h.append(c);}
   const b=document.createElement('b');b.textContent=n+' / '+handLimit();h.append(b);
  }else h.lastChild.textContent=n+' / '+handLimit();
  return h;
 }

 function backCard(rect){
  const el=document.createElement('div');el.className='opp-fly';
  el.style.cssText=boxAt(rect)+'z-index:520;pointer-events:none';
  document.body.append(el);return el;
 }
 // Картка рубашкою летить із руки; копія одразу має розмір місця призначення, тож не розпливається від збільшення
 function fly(from,to,delay,opts={}){
  const land=opts.land||(()=>{});
  if(!from||!to||!from.width||!to.width)return land();
  const el=backCard(to);
  const dx=from.left+from.width/2-(to.left+to.width/2),dy=from.top+from.height/2-(to.top+to.height/2),sc=from.width/to.width;
  const a=el.animate([
   {transform:'translate('+dx+'px,'+dy+'px) scale('+sc+') rotate(0deg)',opacity:1},
   {transform:'translate('+dx*.5+'px,'+(dy*.5-40)+'px) scale('+(1+(sc-1)*.5)+') rotate('+opts.spin+'deg)',offset:.5,opacity:1},
   ...(opts.fade?[{transform:'translate('+dx*.12+'px,'+dy*.12+'px) scale('+(1+(sc-1)*.12)+') rotate(0deg)',offset:.88,opacity:1}]:[]),
   {transform:'translate(0,0) scale(1) rotate(0deg)',opacity:opts.fade?0:1}
  ],{duration:opts.ms,delay,easing:'cubic-bezier(.45,.05,.3,1)',fill:'both'});
  a.onfinish=()=>{el.remove();land();};a.oncancel=()=>el.remove();
 }
 // Що ще в польоті: картки, які не можна показувати до приземлення. Блок противника перебудовує кожен рендер, тому ховаємо їх щоразу заново
 const landing=new Set();let incoming=0,epoch=0;
 const slotCard=id=>document.querySelector('.opponent .slot [data-card-id="'+CSS.escape(id)+'"]');
 function veil(){
  const h=[...document.querySelectorAll('.opponent .opp-hand-card')];h.forEach((c,i)=>{c.style.opacity=i>=h.length-incoming?'0':'';});
  landing.forEach(id=>{const el=slotCard(id);if(el)el.style.opacity='0';});
 }
 function clearFlights(){epoch++;incoming=0;landing.clear();prev=null;document.querySelectorAll('.opp-fly').forEach(e=>e.remove());}
 function placeCard(id,from,delay){
  const slot=slotCard(id)?.closest('.slot');if(!slot)return;
  const run=epoch;landing.add(id);
  fly(from,rectOf(slot),delay,{ms:460,spin:-10,land:()=>{
   if(run!==epoch)return;landing.delete(id);const el=slotCard(id);if(!el)return;
   window.LBSound?.play('card-place',{volume:.8,rate:.94,at:el});el.style.opacity='';el.classList.add('just-placed');setTimeout(()=>el.classList.remove('just-placed'),450);
  }});
 }
 // Добір: картка летить із колоди в конкретне місце в руці, плавно зменшуючись і повертаючись; у руці вона з'являється лише після приземлення
 function flyDraw(from,card,delay,ms){
  if(!from||!card||!from.width)return;
  const r=card.getBoundingClientRect();if(!r.width)return;
  const m=new DOMMatrixReadOnly(getComputedStyle(card).transform);
  const rot=Math.atan2(m.b,m.a)*180/Math.PI,w=card.offsetWidth||r.width,h=card.offsetHeight||r.height;
  const dx=r.left+r.width/2-(from.left+from.width/2),dy=r.top+r.height/2-(from.top+from.height/2);
  const sx=w/from.width,sy=h/from.height,lift=Math.min(60,Math.abs(dy)*.25+20);
  incoming++;const run=epoch,el=backCard(from);window.LBSound?.play('card-draw',{delay:delay+ms*.2,volume:.45,rate:.92,at:r.left});
  const done=()=>{el.remove();if(run===epoch){incoming--;veil();}};
  const a=el.animate([
   {transform:'translate(0,0) scale(1,1) rotate(0deg)'},
   {transform:'translate('+dx*.5+'px,'+(dy*.5-lift)+'px) scale('+(1+(sx-1)*.5)+','+(1+(sy-1)*.5)+') rotate('+rot*.5+'deg)',offset:.5},
   {transform:'translate('+dx+'px,'+dy+'px) scale('+sx+','+sy+') rotate('+rot+'deg)'}
  ],{duration:ms,delay,easing:'cubic-bezier(.45,.05,.25,1)',fill:'both'});
  a.onfinish=a.oncancel=done;
 }
 const rectOf=el=>el?el.getBoundingClientRect():null;
 const handSpot=h=>{const last=h&&h.querySelector('.opp-hand-card:last-of-type');return rectOf(last||h);};

 let prev=null,match=null;
 function after(){
  if(!gameOpen())return;
  const now=roomId||testMatch;if(now!==match){match=now;clearFlights();} // нова партія: нічого не порівнюємо зі старою
  const root=document.querySelector('.opponent');if(!root)return;
  const d=data();if(!d)return;
  // колода й смітник — такі самі стопки, як у гравця
  const piles=root.querySelectorAll('.piles .pile');
  pileFace(piles[0],d.deck,'Колода');pileFace(piles[1],d.trash.length,'Смітник',d.trash.at(-1));
  const hand=ensureHand(root,d.hand);
  const ids=Object.values(d.field).filter(Boolean);
  if(prev&&!motionReduced.matches){
   const deckEl=piles[0],trashEl=piles[1];
   const drew=prev.deck-d.deck;
   if(drew>0&&d.hand>prev.hand){
    const n=Math.min(drew,4,d.hand-prev.hand),from=rectOf(deckEl),cards=[...hand.querySelectorAll('.opp-hand-card')];
    for(let i=0;i<n;i++)flyDraw(from,cards[cards.length-n+i],i*160,720);
    if(deckEl){deckEl.classList.remove('deck-bump');void deckEl.offsetWidth;deckEl.classList.add('deck-bump');setTimeout(()=>deckEl.classList.remove('deck-bump'),500);}
   }
   const placed=ids.filter(id=>!prev.ids.includes(id));
   placed.filter(id=>!prev.rest.includes(id)).forEach((id,i)=>placeCard(id,handSpot(hand),i*160)); // із Зони Відпочинку картку переносить motion.js
   if(d.trash.length>prev.trash){
    // знищену картку зі столу відносить motion.js; тут лише те, що пішло з руки (Item, скидання)
    const fromHand=d.trash.slice(prev.trash).filter(id=>!prev.ids.includes(id)&&!prev.rest.includes(id));
    fromHand.slice(0,4).forEach((id,i)=>fly(handSpot(hand),rectOf(trashEl),i*140,{ms:520,fade:true,spin:-16}));if(fromHand.length)window.LBSound?.play('card-discard',{volume:.7,at:trashEl});
    if(trashEl){trashEl.classList.remove('deck-bump');void trashEl.offsetWidth;trashEl.classList.add('deck-bump');setTimeout(()=>trashEl.classList.remove('deck-bump'),500);}
   }
  }
  prev={deck:d.deck,hand:d.hand,trash:d.trash.length,ids,rest:d.rest};
  veil();
 }
 // в онлайні/з ботом opponentRender перебудовує блок сам — підхоплюємо й його
 function hook(){
  const base=render;
  render=function(){base.apply(this,arguments);try{after();}catch(e){}};
  const baseO=opponentRender;
  opponentRender=function(){baseO.apply(this,arguments);try{after();}catch(e){}};
  const gv=$('gameView');
  if(gv)new MutationObserver(()=>{clearFlights();setTimeout(()=>{try{after();}catch{}},60);}).observe(gv,{attributes:true,attributeFilter:['hidden']});
 }
 hook();
})();
