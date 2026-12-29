// Анімації інтерфейсу: добір карток, викладання, куля фази, банер ходу, сповіщення про комбо.
(function(){
 const $=id=>document.getElementById(id);
 const EASE='cubic-bezier(.23,1,.32,1)';

 /* ---------- фаза: куля перекочується 1 → 2 → 3 → 1 (вигляд — unify.css, «Лічильник фаз») ---------- */
 function initPhase(){
  const tok=$('phaseToken'),num=$('phaseNumber');
  const track=document.createElement('span');track.className='phase-track';tok.prepend(track);
  const stations=[0,1,2].map(i=>{const s=document.createElement('span');s.className='phase-station';s.style.setProperty('--i',i);s.textContent=i+1;s.setAttribute('aria-hidden','true');tok.insertBefore(s,num);return s;});
  const read=()=>{const n=parseInt(num.textContent,10);return n>=1&&n<=3?n:0;};
  let cur=read()||1,turn=0,busy=false;
  const mark=n=>{tok.dataset.phase=n;stations.forEach((s,i)=>s.classList.toggle('passed',i<n-1));};
  const place=n=>{num.style.setProperty('--i',n-1);num.style.setProperty('--turn',turn+'deg');};
  mark(cur);place(cur);
  function go(n){
   const from=cur;cur=n;
   if(motionReduced.matches||!gameOpen()){mark(n);place(n);return;}
   if(!(from===3&&n===1)){turn+=360*(n-from);mark(n);place(n);return;} // повний оберт на крок: цифра приїжджає рівно
   // 3 → 1: куля викочується праворуч за край і заїжджає зліва на місце «1»
   busy=true;num.textContent='3';
   const W=tok.clientWidth,d=num.offsetWidth,at=(x,r)=>({transform:'translateX('+x+'px) rotate('+r+'deg)'});
   const out=num.animate([at(W-d,0),at(W+6,120)],{duration:380,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});
   turn=0;num.style.transition='none';place(1); // справжнє місце — вже «1», до кінця руху його закриває анімація
   out.onfinish=()=>{
    num.textContent='1';mark(1);
    const back=num.animate([at(-d-6,-180),at(0,0)],{duration:520,easing:'cubic-bezier(.2,.8,.25,1)',fill:'forwards'});
    back.onfinish=()=>{
     out.cancel();back.cancel();void num.offsetWidth;num.style.transition='';busy=false;
     const now=phaseState?.phase; // поки куля котилась, фаза могла змінитися ще раз
     if(now&&now!==cur){num.textContent=now;go(now);}
    };
   };
  }
  new MutationObserver(()=>{const n=read();if(!busy&&n&&n!==cur)go(n);}).observe(num,{childList:true,characterData:true,subtree:true});
 }

 /* ---------- банер ходу ---------- */
 function initBanner(){
  const owner=$('turnOwner');let last=owner.textContent;
  new MutationObserver(()=>{
   const t=owner.textContent.trim();if(!t||t===last)return;last=t;
   if(!gameOpen()||prefs.banner===false||phaseState?.waitStart)return; // з вимкненими анімаціями напис просто з'являється й зникає
   document.querySelectorAll('.turn-banner').forEach(b=>b.remove());
   const b=document.createElement('div');b.className='turn-banner';b.setAttribute('aria-hidden','true');const s=document.createElement('span');s.textContent=t;b.append(s);document.body.append(b);
   setTimeout(()=>b.remove(),1600);
  }).observe(owner,{childList:true,characterData:true,subtree:true});
 }

 /* ---------- вхід на стіл ---------- */
 function initBoardEnter(){
  const gv=$('gameView');
  new MutationObserver(()=>{
   if(gv.hidden||motionReduced.matches)return;
   document.querySelectorAll('.slot').forEach((s,i)=>s.style.setProperty('--n',i));
   document.body.classList.add('board-enter');setTimeout(()=>document.body.classList.remove('board-enter'),1100);
  }).observe(gv,{attributes:true,attributeFilter:['hidden']});
 }

 /* ---------- підказки: з'являються з рухом ---------- */
 function wrapHints(){
  const base=showHint;
  showHint=function(){const b=$('gameHints'),wasHidden=b.hidden;base();if(!motionReduced.matches&&!b.hidden&&wasHidden)b.animate([{opacity:0,transform:'translateY(8px) scale(.96)'},{opacity:1,transform:'none'}],{duration:260,easing:EASE});};
 }

 /* ---------- добір і викладання ---------- */
 const flying=new Map();let snap=null,dealt=null,dealTimer=0; // flying: картка → її копія в польоті й місце, куди та летить
 const handCard=id=>document.querySelector('#hand [data-card-id="'+CSS.escape(id)+'"]');
 const spot=el=>LBHand.rect(el);
 // рубашки вантажимо заздалегідь: інакше перша картка роздачі летить лицем
 for(const s of ['item','colab'])new Image().src='backs/'+s+'.png';
 function backFor(id){return info(id).type==='item'?'backs/item.png':'backs/colab.png';}
 // Копії всіх карток готуємо до першого польоту: якщо знімати вигляд по черзі, браузер щоразу перераховує весь стіл і роздача смикається
 function ready(el){const r=spot(el);return r.width?{r,clone:motionTwin(el,r),radius:parseFloat(getComputedStyle(el).borderTopLeftRadius)*r.width/(el.offsetWidth||r.width)}:null;}
 // Політ із колоди в руку: картка піднімається дугою, у повітрі перевертається із сорочки на лице й лягає на своє місце
 function fly(el,from,delay,id,ms=900,twin=ready(el)){
  if(!twin||!from.width)return;
  const {r,clone,radius}=twin;clone.classList.add('fly-card');clone.style.zIndex=520;clone.style.transition='translate .26s '+EASE;
  const back=document.createElement('span');back.className='fly-back';back.style.setProperty('--fb','url('+backFor(id)+')');back.style.borderRadius=radius+'px';
  const flip=document.createElement('div'),face=document.createElement('div');flip.className='fly-flip';face.className='fly-face';face.append(...clone.childNodes);flip.append(face,back);clone.append(flip);
  flying.get(id)?.clone.remove();document.body.append(clone);el.style.visibility='hidden';const mine={clone,r};flying.set(id,mine);
  if(delay){clone.style.visibility='hidden';setTimeout(()=>{clone.style.visibility='';},delay);} // чекає черги — ще в колоді
  const dx=from.left+from.width/2-(r.left+r.width/2),dy=from.top+from.height/2-(r.top+r.height/2),sc=Math.max(.3,from.width/r.width);
  const lift=Math.max(50,r.height*.5),path=[];
  for(let i=0;i<=16;i++){const t=i/16,e=1-Math.pow(1-t,2.3),up=Math.sin(Math.PI*e),left=1-e; // e — пройдена частка шляху, up — висота дуги
   path.push({transform:'translate('+(dx*left).toFixed(1)+'px,'+(dy*left-lift*up).toFixed(1)+'px) scale('+((sc*left+e)*(1+.16*up)).toFixed(3)+') rotate('+(6*up).toFixed(2)+'deg)'});}
  const anim=clone.animate(path,{duration:ms,delay,easing:'linear',fill:'both'});
  flip.animate([{transform:'rotateY(180deg)'},{transform:'rotateY(180deg)',offset:.08,easing:'cubic-bezier(.4,.1,.35,1)'},{transform:'rotateY(0deg)',offset:.8},{transform:'rotateY(0deg)'}],{duration:ms,delay,fill:'both'});
  window.LBSound?.play('card-draw',{delay:delay+ms*.36-125,at:from.left+(r.left-from.left)*.5});window.LBSound?.play('card-land',{delay:delay+ms*.86,at:r.left+r.width/2}); // ляск — у мить розвороту, стук — коли лягла
  const done=()=>{clone.remove();if(flying.get(id)!==mine)return;flying.delete(id);const now=handCard(id);if(now)now.style.visibility='';};
  anim.onfinish=done;anim.oncancel=done;
 }
 // Рендер створює картки заново, а рука могла зсунутись: копії в польоті їдуть за новими місцями, самі картки лишаються схованими
 function follow(){
  flying.forEach((f,id)=>{
   const el=handCard(id);if(!el){f.clone.remove();flying.delete(id);return;} // картку вже зіграли
   el.style.visibility='hidden';const r=spot(el);f.clone.style.translate=(r.left-f.r.left)+'px '+(r.top-f.r.top)+'px';
  });
 }
 const ids=s=>new Set((s||[]).filter(Boolean));
 function takeSnap(){
  return {hand:ids(state.hand),deck:ids(state.deck),field:ids(Object.values(state.field||{}))};
 }
 function afterRender(){
  if(!gameOpen())return;
  const key=roomId||testMatch;
  if(key!==dealt){dealt=key;deal();} // нова партія: роздача з колоди
  follow();
  const now=takeSnap();
  if(snap&&!motionReduced.matches&&!document.body.classList.contains('lb-dealing')){
   const deck=$('deck'),from=deck?deck.getBoundingClientRect():null;
   let k=0;
   if(from&&from.width){
    const drawn=[];for(const id of now.hand){if(snap.hand.has(id)||!snap.deck.has(id)||flying.has(id))continue;const el=handCard(id);if(el)drawn.push([el,id,ready(el)]);}
    for(const [el,id,twin] of drawn)fly(el,from,(k++)*120,id,900,twin);
    if(k&&deck){deck.classList.remove('deck-bump');void deck.offsetWidth;deck.classList.add('deck-bump');setTimeout(()=>deck.classList.remove('deck-bump'),500);}
   }
   for(const id of now.field){if(snap.field.has(id))continue;
    const el=document.querySelector('.player .slot [data-card-id="'+CSS.escape(id)+'"]');
    if(!el)continue;
    const land=()=>{window.LBSound?.play('card-place',{at:el});el.classList.add('just-placed');if(motionWasDropped(id))el.classList.add('from-drag');setTimeout(()=>el.classList.remove('just-placed','from-drag'),450);};
    const move=el.getAnimations().find(a=>a.id==='lb-move');if(move)move.finished.then(land,()=>{});else land();}
  }
  snap=now;
 }
 function initRenderHook(){
  const base=render;
  render=function(){base.apply(this,arguments);try{afterRender();comboWatch();lateWatch();}catch(e){}};
  snap=takeSnap();
  // нова роздача на початку гри
  const gv=$('gameView');
  if(gv)new MutationObserver(deal).observe(gv,{attributes:true,attributeFilter:['hidden']});
 }
 // Рука схована (body.lb-dealing), доки стіл стає на місце й картки розкладаються; потім кожна летить із колоди одразу на своє місце
 function deal(){
  clearTimeout(dealTimer);flying.forEach((f,id)=>{f.clone.remove();const el=handCard(id);if(el)el.style.visibility='';});flying.clear();
  const on=gameOpen()&&!motionReduced.matches;document.body.classList.toggle('lb-dealing',on);if(!on)return;
  dealTimer=setTimeout(()=>{
   const deck=$('deck');document.body.classList.remove('lb-dealing');if(!deck||!gameOpen())return;
   LBHand.fan();const from=deck.getBoundingClientRect();
   const dealing=[...document.querySelectorAll('#hand .card[data-card-id]')].map(el=>[el,ready(el)]);
   dealing.forEach(([el,twin],i)=>fly(el,from,i*85,el.dataset.cardId,820,twin));
   snap=takeSnap();
  },300);
 }

 /* ---------- комбінації класів ---------- */
 let lastCombo=null;
 function comboWatch(){
  const pair=activeClassPair(state),name=pair?pair.name:null;
  if(name===lastCombo)return;
  const was=lastCombo;lastCombo=name;
  if(!pair||motionReduced.matches||!gameOpen()||prefs.combo===false)return;
  comboNotify(pair);
 }
 function comboNotify(pair){
  const ca=classColors[pair.a],cb=classColors[pair.b];
  document.querySelectorAll('.combo-toast').forEach(n=>n.remove());
  const t=document.createElement('div');t.className='combo-toast';t.setAttribute('role','status');t.style.setProperty('--ca',ca);t.style.setProperty('--cb',cb);
  const mark=classPair(pair); // class-system.js
  const box=document.createElement('div');const s=document.createElement('strong');s.textContent=tr('Комбінація')+' «'+tr(pair.name)+'»';
  const sub=document.createElement('span');sub.textContent=tr(pair.a)+' + '+tr(pair.b);box.append(s,sub);t.append(mark,box);document.body.append(t);
  setTimeout(()=>t.classList.add('leaving'),3200);setTimeout(()=>t.remove(),3600);
  const cs=document.getElementById('comboStatus');if(cs){cs.classList.remove('combo-flash');void cs.offsetWidth;cs.classList.add('combo-flash');}
  document.querySelectorAll('.player .slot .card.type-hero').forEach(el=>{
   const cls=info(el.dataset.cardId).heroClass;
   if(cls===pair.a||cls===pair.b){el.style.setProperty('--ca',classColors[cls]);el.style.setProperty('--cb',cls===pair.a?cb:ca);el.classList.add('combo-pulse');setTimeout(()=>el.classList.remove('combo-pulse'),2400);}
  });
 }

 /* ---------- 3-й цикл: відкрилися БГ (і місце P1, щойно в грі з'являться Герої зі 110+ ХП) ---------- */
 let lateMatch=null,lateTold=false;
 function lateWatch(){
  const match=roomId||testMatch,open=LBRules.lateGame(phaseState)&&phaseState.storm?.id!=='noBonus'&&!phaseState.outcome&&!phaseState.waitStart;
  if(match!==lateMatch){lateMatch=match;lateTold=open;return;} // нова партія або повернення туди, де БГ уже відкрито
  if(!open||lateTold)return;
  lateTold=true;setTimeout(()=>{if(gameOpen()&&(roomId||testMatch)===match&&!phaseState.outcome)lateNotify();},prefs.banner===false?300:1700); // після банера ходу
 }
 function lateNotify(){
  document.querySelectorAll('.late-notice').forEach(n=>n.remove());
  const t=make('div','late-notice'),mark=make('div','late-mark'),box=make('div');t.setAttribute('role','status');mark.innerHTML=bonusGlyph('power');
  box.append(make('strong','',tr('БГ Героїв доступні!')),make('span','',tr('Один за хід, кожен Герой — раз за гру.')));
  if(Object.values(cards).some(c=>c.type==='hero'&&c.hp>=110))box.append(make('span','',tr('Герої зі 110+ ХП тепер стають на місце P1.')));
  t.append(mark,box);document.body.append(t);window.LBSound?.play('combo');
  document.querySelectorAll('.player .slot .card.type-hero:not(.bonus-spent)').forEach(el=>{el.classList.add('bonus-call');setTimeout(()=>el.classList.remove('bonus-call'),3400);});
  setTimeout(()=>t.classList.add('leaving'),3400);setTimeout(()=>t.remove(),3750);
 }

 initPhase();initBanner();initBoardEnter();wrapHints();initRenderHook();
})();
