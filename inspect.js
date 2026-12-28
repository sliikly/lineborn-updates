// Огляд картки: права кнопка миші — сама картка збільшується й розвертається (без копій), на звороті арт на всю картку та опис.
(function(){
 const TW=272,PERSP='perspective(2800px) ';
 let st=null,busy=false,closeNext=false; // closeNext — дотик, доки картка ще відкривається: закриється, щойно відкриється

 const el=make;
 function build(id,c){
  const face=el('div','ip-face'+(c.type==='item'?' is-item':''));
  if(c.art){const img=el('img','ip-art');img.alt=tr('Малюнок: ')+tr(c.name);img.draggable=false;img.src=''+c.art;face.append(img);}
  else face.append(el('div','ip-art ip-noart','◆'));
  const box=el('div','ip-info');
  box.append(el('h3','',tr(c.name)));
  const kind=c.type==='hero'?'Герой':c.type==='weapon'?'Зброя':'Item';
  box.append(el('p','ip-sub',tr(kind)+' · '+tr(c.rarity||'')+' · #'+c.number));
  const stat=t=>box.append(el('p','ip-stat',t));
  if(c.type==='hero'){
   const {hp,max}=heroHp(id),lives=state.effects?.[id]?.lives??c.lives;
   stat(hp+(max!==hp?' / '+max:'')+' '+tr('ХП')+(c.lives?' · ♥ '+lives:''));
   const kinds=el('p',''),types=(c.heroTypes||[]).map(tr).join(' / ');
   if(c.heroClass){const k=el('span','class-name class-'+String(c.heroClass).toLowerCase());k.innerHTML=classGlyph(c.heroClass);k.append(tr(c.heroClass));kinds.append(k,types?' · ':'');}
   kinds.append(types);box.append(kinds);
   if(c.heroBonus)box.append(el('p','ip-bonus',tr(bonusText(c))),el('p','ip-sub',tr(LBRules.heroBonuses[c.heroBonus].rare?'Рідкісна здібність':'Проста здібність')+' · '+tr('1 раз за гру')));
  }
  if(c.type==='weapon'){stat((c.hit||0)+' '+tr('ХіТ'));if(c.bond)box.append(el('p','',tr('Герой: ')+tr(c.bond)));}
  if(c.bonus)box.append(el('p','',tr('БЗ: ')+tr(c.bonus)));
  if(c.description)box.append(el('p','',tr(c.description)));
  if(c.type==='hero'&&c.heroClass){
   const list=classCombos.filter(x=>x.a===c.heroClass||x.b===c.heroClass).map(x=>'«'+tr(x.name)+'» ('+tr(x.a===c.heroClass?x.b:x.a)+')');
   if(list.length)box.append(el('p','ip-combos',tr('Комбінації: ')+list.join(', ')));
  }
  face.append(box);return face;
 }

 // Сама картка виводиться з потоку (position:fixed) на тому ж місці; на її місці стоїть порожній заповнювач, щоб решта карток не зсунулась.
 function lift(card,r){
  const ph=document.createElement('div');ph.className='card-ph';
  const cs=getComputedStyle(card);
  ph.style.cssText='width:'+card.offsetWidth+'px;height:'+card.offsetHeight+'px;margin:'+cs.margin+';flex:0 0 auto;visibility:hidden';
  card.before(ph);card.classList.add('ip-live');
  const saved=card.getAttribute('style')||'';
  card.style.transition='none';card.style.position='fixed';card.style.margin='0';card.style.zIndex='900';card.style.transformOrigin='50% 50%';
  card.style.left=r.left+'px';card.style.top=r.top+'px';const imp=(k,v)=>card.style.setProperty(k,v,'important');imp('width',r.width+'px');imp('height',r.height+'px');imp('min-width','0');imp('max-width','none');imp('min-height','0');imp('max-height','none');card.style.flex='none';
  // ефект наведення (збільшення/підйом картки в руці) не має впливати на замір
  ['transform','translate','scale','rotate'].forEach(p=>imp(p,'none'));
  // якщо предок масштабований (екран «вписується» у вікно), підправляємо розміри та позицію
  let m=card.getBoundingClientRect();const k=m.width/r.width||1;
  if(Math.abs(k-1)>0.01){imp('width',(r.width/k)+'px');imp('height',(r.height/k)+'px');m=card.getBoundingClientRect();}
  // Верхній шар браузера (popover): картку не перекривають рука й інші картки і не обрізає край столу.
  // Масштаб столу там не діє, тому повторюємо його властивістю scale, навколо центру картки.
  card.popover='manual';card.showPopover?.(); // iOS до 17 верхнього шару не має
  card.style.right=card.style.bottom='auto';card.style.left=(r.left+r.width/2-m.width/k/2)+'px';card.style.top=(r.top+r.height/2-m.height/k/2)+'px';
  ['transform','translate','scale','rotate'].forEach(p=>card.style.removeProperty(p));
  // інлайн без !important: CSS-ефекти наведення не діють, а анімація огляду — діє
  card.style.translate='none';card.style.scale=k;card.style.rotate='none';
  return {ph,saved,k};
 }
 function drop(s){
  const card=s.card;
  card.getAnimations().forEach(a=>a.cancel());
  card.classList.remove('inspected','ip-live');card.querySelector(':scope > .ip-face')?.remove();
  card.removeAttribute('popover'); // разом з атрибутом картка виходить із верхнього шару
  if(s.saved)card.setAttribute('style',s.saved);else card.removeAttribute('style');
  card.style.transition='none';
  s.ph.remove();
  requestAnimationFrame(()=>requestAnimationFrame(()=>{card.style.transition='';}));
 }
 function geometry(r,fromHand,anchor){
  // картка лишається всередині області застосунку: нижче верхньої панелі, у межах вікна
  const hb=document.querySelector('header')?.getBoundingClientRect().bottom||0;
  const left=8,right=innerWidth-8,top=Math.max(8,hb+8),bottom=innerHeight-8;
  const aw=right-left,ah=bottom-top;
  let s=TW/r.width;s=Math.min(s,aw/r.width,ah/r.height);
  const W=r.width*s,H=r.height*s;
  // центр по горизонталі — від місця картки в руці/на полі (заповнювач), а не від піднятої під курсором картки: летить рівно вгору
  const a=anchor||r;
  let x=a.left+a.width/2-W/2,y=r.top+r.height/2-H/2;
  x=Math.max(left,Math.min(right-W,x));y=Math.max(top,Math.min(bottom-H,y));
  if(fromHand)y=Math.max(top,y-14); // карта з руки «випригує» трохи вище
  return {s,dx:(x+W/2)-(r.left+r.width/2),dy:(y+H/2)-(r.top+r.height/2)};
 } const tf=(g,k,f,ry)=>PERSP+'translate('+(g.dx*f/k)+'px,'+(g.dy*f/k)+'px) scale('+(1+(g.s-1)*f)+') rotateY('+ry+'deg)';

 // Після ходу гра малює картки заново. Якщо картка, яку оглядають, лишилась на столі чи в руці, показуємо її далі.
 // У гравця й противника бувають картки з однаковим id, тому шукаємо в тій самій частині екрана.
 const area=card=>card.closest('.opponent')?'opponent':card.closest('#gameView')?'own':'other';
 new MutationObserver(()=>{
  const s=st;if(!s||s.card.isConnected)return;
  st=null;busy=false;s.card.getAnimations().forEach(a=>a.cancel());s.ph.remove();
  const card=[...document.querySelectorAll('.card[data-card-id="'+s.id+'"]')].find(c=>area(c)===s.area&&!c.closest('.motion-ghost'));
  if(card&&card.getBoundingClientRect().width)open(card,true);
 }).observe(document.body,{childList:true,subtree:true});

 function open(card,instant=false){
  const id=card.dataset.cardId;if(!id||busy)return false;
  const c=info(id);if(!c)return false;
  if(st)close(true);
  // відкрите меню дій картки закриваємо, щоб воно не лягало поверх збільшеної картки
  const wp=document.getElementById('weaponPopup');if(wp&&!wp.hidden||actionRing.isOpen())clearTargeting();
  busy=true;closeNext=false;
  const r=card.getBoundingClientRect(),L=lift(card,r),g=geometry(r,!!L.ph.closest('#hand'),L.ph.getBoundingClientRect());
  const lw=parseFloat(card.style.width),lh=parseFloat(card.style.height);
  const me=st={card,g,k:L.k,ph:L.ph,saved:L.saved,id,area:area(card)};
  const attach=()=>{
   const face=build(id,c);
   const bw=parseFloat(getComputedStyle(card).borderLeftWidth)||0;face.style.cssText='position:absolute;left:'+(-bw)+'px;top:'+(-bw)+'px;width:'+(lw*g.s)+'px;height:'+(lh*g.s)+'px;transform:scale('+(1/g.s)+');transform-origin:0 0';
   card.style.setProperty('--ip-s',g.s); // заокруглення картки ділимо на збільшення (unify.css), щоб кути збігалися з лицьовим боком
   card.append(face);card.classList.add('inspected');
  };
  const fin=()=>{if(st!==me)return;card.getAnimations().forEach(a=>a.cancel());card.style.transform=tf(g,L.k,1,0);busy=false;if(closeNext)close();};
  if(instant||motionReduced.matches||!card.animate){attach();fin();return true;}
  const A=card.animate([{transform:PERSP+'translate(0,0) scale(1) rotateY(0deg)'},{transform:tf(g,L.k,.45,90)}],{duration:230,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});
  A.onfinish=()=>{
   if(st!==me)return;
   attach();
   const B=card.animate([{transform:tf(g,L.k,.45,-90)},{transform:tf(g,L.k,1,0)}],{duration:380,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'});
   B.onfinish=fin;
  };
  return true;
 }
 function close(instant){
  const s=st;if(!s)return;
  st=null;closeNext=false;
  const {card,g,k}=s;
  if(instant||motionReduced.matches||!card.animate||!card.isConnected){busy=false;drop(s);return;}
  busy=true;card.style.pointerEvents='none';
  card.getAnimations().forEach(a=>a.cancel());
  const A=card.animate([{transform:tf(g,k,1,0)},{transform:tf(g,k,.45,90)}],{duration:260,easing:'cubic-bezier(.5,0,.9,.6)',fill:'forwards'});
  A.onfinish=()=>{
   card.classList.remove('inspected');card.querySelector(':scope > .ip-face')?.remove();
   const B=card.animate([{transform:tf(g,k,.45,-90)},{transform:PERSP+'translate(0,0) scale(1) rotateY(0deg)'}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'});
   B.onfinish=()=>{busy=false;drop(s);};
  };
 }
 document.addEventListener('contextmenu',e=>{
  const card=e.target.closest?.('.card[data-card-id]');
  if(st&&card===st.card){e.preventDefault();close();return;}
  if(!card)return;
  if(open(card))e.preventDefault();
 });
 document.addEventListener('click',e=>{if(st&&!busy)close();},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&st){e.preventDefault();close();}});
 window.addEventListener('resize',()=>{if(st)close(true);});
 // Для дотику (phone.js)
 window.LBInspect={open,close(){if(!st)return;if(busy)closeNext=true;else close();},get shown(){return !!st;}};
})();
