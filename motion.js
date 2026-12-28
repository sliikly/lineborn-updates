// Motion is a view of confirmed game state. It never changes the match or delays input.
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
// Рухи вимкнено в системі або в Налаштуваннях («Анімації в грі»). Так само питають drag.js, coin.js і attack-coin.js
const motionReduced={get matches(){return motionMedia.matches||document.body.classList.contains('no-anim');}};
let motionDepth=0,motionFrame=null,motionMatch=null;
const motionGhosts=new Set();
const motionSkipMoves=new Map();
// Картку принесли на місце мишею: зайвий політ не потрібен. from — де її відпустили (звідти вона летить у смітник, якщо це Item)
let motionDropped=null;
function motionHandledMove(id,from=null){motionSkipMoves.set('player:'+id,Date.now()+5000);motionDropped={id,from,until:Date.now()+1500};}
const motionWasDropped=id=>motionDropped?.id===id&&motionDropped.until>Date.now();
function motionRect(el){const r=el.getBoundingClientRect();return {left:r.left,top:r.top,width:r.width,height:r.height,right:r.right,bottom:r.bottom};}
function motionCenter(r){return {x:r.left+r.width/2,y:r.top+r.height/2};}
function motionCapture(){
 const cards=new Map();
 const add=(side,location,el)=>{
  const id=el?.dataset.cardId;if(!id)return;
  const r=location==='hand'?LBHand.rect(el):motionRect(el);if(!r.width||!r.height)return;
  cards.set(side+':'+id,{side,id,location,el,rect:r,hp:Number.parseInt(el.querySelector('.stat')?.textContent||'',10),lives:Number(el.querySelector('[data-lives]')?.dataset.lives||1),effects:[...el.querySelectorAll('.effect-tag')].map(e=>e.textContent).join('|')});
 };
 for(const side of ['player','opponent']){
  const root=document.querySelector('.side.'+side);
  root.querySelectorAll('.formation .slot').forEach((slot,i)=>add(side,'field:'+zones[i],slot.querySelector('.card')));
  if(side==='player'){
   document.querySelectorAll('#hand .card').forEach(el=>add(side,'hand',el));
   document.querySelectorAll('#rest>.card').forEach(el=>add(side,'rest',el));
  }else root.querySelectorAll('.opponent-rest .rest-grid>.card,.opponent-rest>.card').forEach(el=>add(side,'rest',el));
  const p=side==='player'?state:enemyNow();
  for(const [hero,weapon] of Object.entries(p?.restWeapons||{})){
   const card=cards.get(side+':'+hero),el=card?.el.querySelector('.rest-weapon');
   if(el){el.dataset.cardId=weapon;add(side,'rest-weapon',el);}
  }
 }
 const playerPile=$('deck'),enemyPiles=document.querySelectorAll('.opponent .piles .pile');
 const entries=roomId?(window.roomLog||[]):(testMatch?.log||[]).map(e=>({...e,actor:e.seat===0?'Ти':'Бот'}));
 return {cards,piles:{player:motionRect(playerPile),opponent:enemyPiles[0]?motionRect(enemyPiles[0]):null},trash:{player:motionRect($('trash')),opponent:enemyPiles[1]?motionRect(enemyPiles[1]):null},deckCounts:{player:state.deck.length,opponent:roomId?onlineOpponent?.deckCount:testMatch?.players[1]?.deck.length},trashCounts:{player:state.trash.length,opponent:roomId?onlineOpponent?.trash.length:testMatch?.players[1]?.trash.length},lastLog:entries.at(-1),logLength:entries.length,revision:roomId?roomRevision:null};
}
function motionRun(el,frames,duration=360,delay=0){if(!el?.isConnected)return null;return el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.75,.25,1)',fill:'none'});}
function motionImpact(rect,amount=0,healed=false,delay=0){
 if(motionReduced.matches||!rect?.width||document.visibilityState==='hidden')return;
 const x=rect.left+rect.width/2,y=rect.top+rect.height/2;
 const parts=[['hit-flash',420,[{opacity:0,transform:'translate(-50%,-50%) scale(.25)'},{opacity:1,offset:.24,transform:'translate(-50%,-50%) scale(.8)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.55)'}]]];
 if(!healed)parts.push(['hit-sparks',440,[{opacity:0,transform:'translate(-50%,-50%) scale(.3) rotate(-25deg)'},{opacity:1,offset:.32,transform:'translate(-50%,-50%) scale(1) rotate(0deg)'},{opacity:0,transform:'translate(-50%,-50%) scale(1.7) rotate(20deg)'}]]);
 if(amount>0)parts.push(['hit-number'+(healed?' heal':''),820,[{opacity:0,transform:'translate(-50%,-50%) translateY(6px) scale(.8)'},{opacity:1,offset:.18,transform:'translate(-50%,-50%) translateY(-8px) scale(1)'},{opacity:0,transform:'translate(-50%,-50%) translateY(-53px) scale(1.05)'}]]);
 for(const [cls,duration,frames] of parts){
  const el=document.createElement('div');el.className=cls;el.style.left=x+'px';el.style.top=y+'px';el.style.setProperty('--hit-size',Math.min(140,Math.max(65,rect.width*1.2))+'px');
  if(cls.startsWith('hit-number'))el.textContent=(healed?'+':'−')+amount+' ХП';
  if(healed)el.classList.add('heal');
  document.body.append(el);motionGhosts.add(el);
  el.animate(frames,{duration,delay,easing:'ease-out',fill:'both'}).finished.catch(()=>{}).then(()=>{el.remove();motionGhosts.delete(el);});
 }
}
// Картка їде зі старого місця на нове. host — рух картки, всередині якої лежить цей елемент (зброя на Герої в ЗВ): його шлях віднімаємо
function motionMove(from,to,host=null){
 const {el,rect:end}=to,a=motionCenter(from.rect),b=motionCenter(end),x=a.x-b.x,y=a.y-b.y;
 const flight=from.location!==to.location; // інакше сусіди просто розсуваються
 const still=from.lifted?12:3; // піднята під курсором картка нікуди не їхала
 if(!flight&&Math.abs(x)<still&&Math.abs(y)<still)return null;
 const k=end.width/(el.offsetWidth||end.width),shift=`translate(${(x-(host?.x||0))/k}px, ${(y-(host?.y||0))/k}px)`;
 const ms=flight?410:260,origin={transformOrigin:'50% 50%',...(flight?{zIndex:60}:{})};
 const run=motionRun(el,[{...origin,transform:flight?`${shift} scale(${from.rect.width/end.width}, ${from.rect.height/end.height})`:shift},{...origin,transform:'translate(0, 0) scale(1)'}],ms);
 if(run&&flight)run.id='lb-move'; // anim.js: «приземлення» грає після польоту
 return {x,y,ms:flight?ms:0};
}
// Точна копія картки для польоту поверх столу. Стилі столу (.fit-content, #gameView…) на неї там не діють, тому весь вигляд знімаємо зі справжньої картки
// й записуємо прямо в копію. Картка має свій природний розмір і зменшена так само, як стіл, — тож у польоті нічого не зсувається.
const twinProps=['display','position','top','right','bottom','left','box-sizing','width','height','min-width','min-height','max-width','max-height','margin','padding','border','border-radius','overflow','flex','flex-direction','flex-wrap','gap','align-items','align-content','align-self','justify-content','justify-items','justify-self','grid-template-rows','grid-template-columns','grid-row','grid-column','font-size','font-weight','line-height','letter-spacing','word-spacing','text-align','text-indent','text-overflow','text-shadow','text-transform','white-space','overflow-wrap','color','opacity','background','box-shadow','object-fit','transform','z-index'];
const boxAt=r=>'position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;';
function motionTwin(source,rect,host){
 const box=document.createElement('div');box.setAttribute('aria-hidden','true');
 box.style.cssText=boxAt(rect)+'margin:0;pointer-events:none;transform-origin:center';
 const card=source.cloneNode(true);card.removeAttribute('id');card.style.visibility='';box.append(card);
 // Після рендера старої картки на столі вже немає: на мить кладемо її на те саме місце, щоб зняти вигляд (на екрані це не з'являється)
 const probe=!source.isConnected&&host?host.appendChild(source.cloneNode(true)):null,model=probe||source;
 if(model.isConnected&&model.offsetWidth){
  const from=[model,...model.querySelectorAll('*')],to=[card,...card.querySelectorAll('*')],scale=rect.width/model.offsetWidth;
  const seen=getComputedStyle(model).visibility!=='hidden'; // схований на столі напис (підпис під карткою в руці) не з'являється й у польоті
  const looks=from.map(el=>{const css=getComputedStyle(el);return twinProps.map(p=>{const v=css.getPropertyValue(p);return v?p+':'+v+'!important':'';}).join(';')+(seen&&css.visibility==='hidden'?';visibility:hidden!important':'');});
  looks.forEach((look,i)=>{to[i].style.cssText=look+';transition:none!important;animation:none!important';});
  for(const [p,v] of Object.entries({position:'absolute',left:'0',top:'0',right:'auto',bottom:'auto',margin:'0',transform:'scale('+scale+')','transform-origin':'0 0'}))card.style.setProperty(p,v,'important');
 }else Object.assign(card.style,{width:'100%',height:'100%',margin:'0'});
 probe?.remove();
 return box;
}
function motionPlace(from){ // де на столі лежала картка
 const side=document.querySelector('.side.'+from.side);
 if(from.location==='hand')return document.querySelector('#hand .hand-group-cards');
 if(from.location==='rest')return from.side==='player'?$('rest'):side.querySelector('.rest-grid');
 if(from.location.startsWith('field:'))return side.querySelectorAll('.formation .slot')[zones.indexOf(from.location.slice(6))];
 return null;
}
function motionDisappear(from,destination){
 if(!destination||!from.el?.isConnected&&from.rect.width===0)return;
 const r=from.rect,to=motionCenter(destination),origin=motionCenter(r),ghost=motionTwin(from.el,r,motionPlace(from));
 ghost.classList.add('motion-ghost');
 document.body.append(ghost);motionGhosts.add(ghost);
 const anim=ghost.animate([{transform:'translate(0,0) scale(1)',opacity:.9},{transform:`translate(${to.x-origin.x}px,${to.y-origin.y}px) scale(.12)`,opacity:0}],{duration:460,easing:'cubic-bezier(.25,.65,.35,1)',fill:'forwards'});
 anim.finished.catch(()=>{}).then(()=>{ghost.remove();motionGhosts.delete(ghost);});
}
function motionHit(card,healed=false,amount=0,delay=0){
 motionImpact(card.rect,amount,healed,delay);
 motionRun(card.el,healed?
  [{filter:'brightness(1)',boxShadow:'0 0 0 #81f7bb',transform:'scale(1)'},{filter:'brightness(1.35)',boxShadow:'0 0 26px #81f7bb',transform:'scale(1.035)'},{filter:'brightness(1)',boxShadow:'0 0 0 #81f7bb',transform:'scale(1)'}]:
  [{filter:'brightness(1)',transform:'translateX(0)'},{filter:'brightness(1.8) sepia(.5)',transform:'translateX(-5px)'},{filter:'brightness(1.3)',transform:'translateX(4px)'},{filter:'brightness(1)',transform:'translateX(0)'}],390,delay);
}
function motionBeam(source,target,kind){
 if(!source||!target)return;
 const a=motionCenter(source.rect),b=motionCenter(target.rect),length=Math.hypot(b.x-a.x,b.y-a.y);
 if(length<10)return;
 const beam=document.createElement('div');beam.className='motion-beam motion-'+kind;
 Object.assign(beam.style,{left:a.x+'px',top:a.y+'px',width:length+'px',transform:'rotate('+Math.atan2(b.y-a.y,b.x-a.x)+'rad) scaleX(0)'});
 document.body.append(beam);motionGhosts.add(beam);
 const anim=beam.animate([{opacity:0,transform:`rotate(${Math.atan2(b.y-a.y,b.x-a.x)}rad) scaleX(0)`},{opacity:1,transform:`rotate(${Math.atan2(b.y-a.y,b.x-a.x)}rad) scaleX(1)`,offset:.55},{opacity:0,transform:`rotate(${Math.atan2(b.y-a.y,b.x-a.x)}rad) scaleX(1)`}],{duration:360,fill:'forwards'});
 anim.finished.catch(()=>{}).then(()=>{beam.remove();motionGhosts.delete(beam);});
}
function motionEvent(before,after){
 const a=after.lastLog,b=before.lastLog;
 if(!a||a.text===b?.text&&a.cycle===b.cycle&&a.phase===b.phase&&a.actor===b.actor&&after.logLength===before.logLength&&after.revision===before.revision)return;
 const coinResult=a.text.match(/Монета: ((?:Joop|X)(?: \+ (?:Joop|X))*)/);if(coinResult&&/атакує|БГ «/.test(a.text))showAttackCoin(coinResult[1],a.actor);
 window.LBDice?.show(a.text,a.actor);
 const actor=a.actor==='Ти'?'player':'opponent',targetSide=actor==='player'?'opponent':'player';
 let sourceZone,targetZone,kind='attack';
 const attack=a.text.match(/\[P([123])\] атакує .*?\[P([123])\]/);
 const bonus=a.text.match(/\[P([123])w\]:.*→.*\[P([123])\]/),heroShock=a.text.match(/\[P([123])\]: БГ .*→.*\[P([123])\]/);
 if(attack){sourceZone='weapon'+(Number(attack[1])-1);targetZone='hero'+(Number(attack[2])-1);kind=a.text.includes('(БЗ:')?'burst':'attack';}
 else if(heroShock){sourceZone='hero'+(Number(heroShock[1])-1);targetZone='hero'+(Number(heroShock[2])-1);kind='shock';}
 else if(bonus){sourceZone='weapon'+(Number(bonus[1])-1);targetZone='hero'+(Number(bonus[2])-1);kind=a.text.includes('замороження')?'freeze':a.text.includes('сон')?'sleep':a.text.includes('шок')?'shock':'poison';}
 if(!sourceZone)return;
 const source=after.cards.get(actor+':'+(actor==='player'?state:enemyNow())?.field[sourceZone])||[...before.cards.values()].find(c=>c.side===actor&&c.location==='field:'+sourceZone);
 const target=[...after.cards.values(),...before.cards.values()].find(c=>c.side===targetSide&&c.location==='field:'+targetZone);
 motionBeam(source,target,kind);
}
function motionChanges(before,after){
 if(motionReduced.matches||document.visibilityState==='hidden'||$('gameView').hidden)return;
 const moved=new Map();
 for(const [key,current] of after.cards){
  const previous=before.cards.get(key);
  if(previous){
   const skip=motionSkipMoves.get(key);let move=null;
   if(skip&&previous.location!==current.location){motionSkipMoves.delete(key);if(skip<Date.now())move=motionMove(previous,current);}
   else move=motionMove(previous,current,current.location==='rest-weapon'?moved.get(current.el.closest('.card')):null);
   if(move)moved.set(current.el,move);
   const delay=move?.ms||0; // удар (−5 ХП у Зоні Відпочинку) — коли картка вже долетіла, інакше він перебиває політ
   if(previous.lives>current.lives){const hit=after.lastLog?.text.match(/— (\d+) ХіТ/);motionHit(current,false,hit?Number(hit[1]):previous.hp,delay);}
   else if(Number.isFinite(previous.hp)&&Number.isFinite(current.hp)&&previous.hp!==current.hp)motionHit(current,current.hp>previous.hp,Math.abs(current.hp-previous.hp),delay);
   else if(previous.effects!==current.effects&&current.effects)motionRun(current.el,[{filter:'brightness(1.7)'},{filter:'brightness(1)'}],450);
  }else if(current.location==='hand'&&before.deckCounts.player>after.deckCounts.player||current.side==='opponent'&&current.location.startsWith('field:'))continue; // добір показує anim.js, картку противника з руки — opp.js
  else motionRun(current.el,[{opacity:.25,transform:'scale(.86)'},{opacity:1,transform:'scale(1)'}],300);
 }
 for(const [key,previous] of before.cards){
  if(after.cards.has(key))continue;
  const drop=previous.side==='player'&&motionWasDropped(previous.id)&&motionDropped.from;if(drop)previous.rect=drop;
  if(previous.location==='hand'||previous.location.startsWith('field:')||previous.location==='rest'||previous.location==='rest-weapon'){
   const side=previous.id.endsWith('~')?previous.side==='player'?'opponent':'player':previous.side; // «~» — картка противника, взята БГ «Час»: летить у його смітник
   const pile=after.trash[side];if(after.trashCounts[side]>before.trashCounts[side]){
    if(previous.location.startsWith('field:hero')){
     const hit=after.lastLog?.text.match(/— (\d+) ХіТ/);
     motionImpact(previous.rect,hit?Number(hit[1]):previous.effects.includes('Отрута')?5:0);
    }
    motionDisappear(previous,pile);if(previous.location==='hand'&&info(previous.id).type!=='item')window.LBSound?.play('card-discard',{at:pile.left});
   }
  }
 }
 for(const side of ['player','opponent'])if(before.deckCounts[side]>after.deckCounts[side]){
  const pile=side==='player'?$('deck'):document.querySelector('.opponent .piles .pile');
  motionRun(pile,[{filter:'brightness(1)'},{filter:'brightness(1.7)'},{filter:'brightness(1)'}],350);
 }
 motionEvent(before,after);
}
// Після попереднього рендеру стіл міг змінити масштаб чи розкладку, а картка — ще летіти: беремо її справжнє місце саме зараз
function motionRefresh(frame){
 for(const c of frame?.cards.values()||[]){
  if(!c.el.isConnected||c.el.classList.contains('ip-live'))continue;
  const r=c.location==='hand'?LBHand.rect(c.el):motionRect(c.el);if(r.width)c.rect=r;
  c.lifted=c.el.matches(':hover');
 }
 return frame;
}
function motionObserve(fn){return function(...args){
 const key=roomId||testMatch;
 if(motionMatch!==key){motionMatch=key;motionFrame=null;motionSkipMoves.clear();for(const el of motionGhosts)el.remove();motionGhosts.clear();}
 const outer=motionDepth++===0,before=outer?motionRefresh(motionFrame):null;
 try{return fn.apply(this,args);}finally{
  motionDepth--;
  if(outer){LBHand.fan();const after=motionCapture(); /* рука вже розкладена: міряємо кінцеві місця */motionFrame=after;if(before)motionChanges(before,after);}
 }
};}
render=motionObserve(render);
opponentRender=motionObserve(opponentRender);
motionFrame=motionCapture();motionMatch=roomId||testMatch;
