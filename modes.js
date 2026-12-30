// «Обери режим» за кнопкою «Грати»: одна плашка, поділена блискавками на три режими зі своїми краєвидами, — бот, онлайн, сюжет (скоро); під ними навчальна гра.
// Режим під курсором розширюється й розсуває сусідів, а його краєвид оживає (відео). Самі режими запускають coin.js, online.js і tutorial.js. Вигляд — unify.css, телефон — phone.css.
(function(){
 const dlg=$('modeDialog'),stage=dlg.querySelector('.mode-stage');

 // Плашка W×H; сусідні режими мають спільну межу-блискавку. Точка: [x, y, заокруглення]; зубці блискавок гострі
 const W=1560,H=905,[TL,TR,BR,BL]=[[12,67,18],[1440,7,18],[1546,843,18],[58,894,18]];
 // Лівий злам — угорі, під написами, правий — унизу. Лівий зубець правої блискавки не далі від 876: розширений «Сюжет» показав би край свого краєвиду
 const BOLTS=[[[562,43.9],[453,379],[575,256],[482,879.5]],[[1070,22.5],[876,682],[1002,554],[937,863.9]]];
 const LEAN=[1.3,.95,1.05,.7]; // верх блискавки зсувається більше за низ, тож вона ще й нахиляється
 const back=list=>[...list].reverse(),MODES={
  botGame:{points:(a,b)=>[TL,...a,BL],shift:(a,b)=>a/2,push:[88,44],art:'mode-bot.webp'},
  onlineButton:{points:(a,b)=>[...b,...back(a)],shift:(a,b)=>(a+b)/2,push:[-62,62],art:'mode-online.webp'},
  storyGame:{points:(a,b)=>[TR,BR,...back(b)],shift:(a,b)=>b/2,push:[-44,-88],art:'mode-story.webp'}};
 function round(points){
  const n=points.length,unit=(a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y);return [x/l,y/l,l];};
  return points.flatMap((p,i)=>{
   if(!p[2])return [p];
   const [ax,ay,al]=unit(p,points[(i+n-1)%n]),[bx,by,bl]=unit(p,points[(i+1)%n]);
   const cut=Math.min(p[2]/Math.tan(Math.acos(ax*bx+ay*by)/2),al/3,bl/3),from=[p[0]+ax*cut,p[1]+ay*cut],to=[p[0]+bx*cut,p[1]+by*cut];
   return Array.from({length:9},(_,k)=>{const t=k/8,q=1-t;return [0,1].map(j=>q*q*from[j]+2*q*t*p[j]+t*t*to[j]);});});
 }
 // Верх і низ плашки похилі: кінець блискавки, зсуваючись, лишається на краю
 const rim=(a,b,x)=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 const bolts=at=>BOLTS.map((list,n)=>list.map(([x,y],i)=>{const nx=x+at[n]*LEAN[i];return [nx,i===0?rim(TL,TR,nx):i===3?rim(BL,BR,nx):y];}));
 const shapeOf=(id,at)=>round(MODES[id].points(...bolts(at)));
 const dots=list=>list.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
 const clip=list=>'polygon('+list.map(([x,y])=>(x/W*100).toFixed(3)+'% '+(y/H*100).toFixed(3)+'%').join()+')';

 const svg=(tag,cls)=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);if(cls)e.setAttribute('class',cls);return e;};
 const lines=svg('svg','mode-lines');lines.setAttribute('viewBox',`0 0 ${W} ${H}`);lines.setAttribute('preserveAspectRatio','none');lines.setAttribute('aria-hidden','true');
 lines.innerHTML=`<polygon points="${dots(round([TL,TR,BR,BL]))}"/>`;
 const boltLines=BOLTS.map(()=>svg('polyline'));lines.append(...boltLines);
 for(const [id,m] of Object.entries(MODES)){
  // view — видима частина з краєвидом, що змінює форму; hit — невидима зона натискання
  m.button=$(id);m.view=make('span','mode-view');m.hit=make('span','mode-hit');m.button.prepend(m.view,m.hit);
  m.edge=svg('polygon','mode-pick');m.edge.dataset.mode=id;lines.append(m.edge);
  const img=make('img');img.src=''+m.art;img.alt='';img.draggable=false;m.view.append(img);
 }
 stage.append(lines);

 // at — наскільки зараз зсунуто кожну блискавку. Рух — пружина без розгойдування: курсор можна перевести будь-якої миті, і вона поїде з того місця, де є
 const STIFF=15;let at=[0,0],speed=[0,0],goal=[0,0],frame=0,last=0,picked=null;
 function paint(){
  const now=bolts(at),px=stage.clientWidth/W;
  boltLines.forEach((l,i)=>l.setAttribute('points',dots(now[i])));
  for(const m of Object.values(MODES)){
   const edge=round(m.points(...now));
   m.view.style.clipPath=clip(edge);m.edge.setAttribute('points',dots(edge));m.button.style.setProperty('--dx',(m.shift(...at)*px).toFixed(2)+'px');
  }
 }
 function tick(time){
  const dt=Math.min(.034,(time-last)/1000);last=time;
  at=at.map((x,i)=>{const d=x-goal[i],c=speed[i]+STIFF*d,e=Math.exp(-STIFF*dt);speed[i]=(speed[i]-STIFF*c*dt)*e;return goal[i]+(d+c*dt)*e;});
  const done=at.every((x,i)=>Math.abs(x-goal[i])<.15&&Math.abs(speed[i])<2);if(done){at=[...goal];speed=[0,0];}
  paint();frame=done?0:requestAnimationFrame(tick);
 }
 // Відео з'являється поверх картинки лише в режимі під курсором; картинка — його перший кадр, тому переходу не видно.
 // Елементи створюємо, коли вікно відкрили вперше, і лише там, де є курсор: на телефоні відео не вантажиться
 const mouse=matchMedia('(hover:hover) and (pointer:fine)'),FADE=450;
 function addVideos(){
  if(!mouse.matches||MODES.botGame.video)return;
  for(const m of Object.values(MODES)){
   const v=m.video=make('video'),src=m.art.replace('.webp','.mp4');
   v.muted=v.loop=v.playsInline=true;v.preload='auto';v.tabIndex=-1;v.src=''+src;m.view.append(v);
  }
 }
 function play(id,on,instant){
  const {video:v,view}=MODES[id],m=MODES[id];if(!v)return;
  if(on){
   clearTimeout(m.timer);m.timer=0;
   v.play().then(()=>{if(picked===id)view.classList.add('live');}).catch(()=>{}); // показуємо, коли відео справді пішло
  }else if(!v.paused||view.classList.contains('live')){
   view.classList.remove('live');
   const rest=()=>{m.timer=0;v.pause();v.currentTime=0;}; // спершу згасає, тоді повертається на перший кадр
   clearTimeout(m.timer);if(instant)rest();else m.timer=setTimeout(rest,FADE);
  }
 }
 function pick(id,instant=false){
  picked=id;goal=id?[...MODES[id].push]:[0,0];
  for(const [key,m] of Object.entries(MODES)){
   // Обраний режим ловить курсор і там, де був, і там, куди розширився, — інакше біля зубців вибір перескакував би сам
   const rest=shapeOf(key,[0,0]),wide=key===id?shapeOf(key,goal):null;
   m.hit.style.clipPath=clip(wide?[...rest,rest[0],...wide,wide[0]]:rest);m.button.classList.toggle('picked',key===id);play(key,key===id,instant);
  }
  if(instant||motionReduced.matches){cancelAnimationFrame(frame);frame=0;at=[...goal];speed=[0,0];paint();}
  else if(!frame){last=performance.now();frame=requestAnimationFrame(tick);}
 }
 for(const [id,{button,hit}] of Object.entries(MODES)){
  // слухаємо зону, а не кнопку: закритий «Сюжет» — вимкнена кнопка, але розширюється так само
  hit.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')pick(id);});
  hit.addEventListener('pointerleave',()=>{if(picked===id)pick(null);});
  button.addEventListener('focus',()=>{if(button.matches(':focus-visible'))pick(id);});
  button.addEventListener('blur',()=>{if(picked===id)pick(null);});
 }

 $('playButton').onclick=()=>{addVideos();dlg.showModal();pick(null,true);};
 dlg.addEventListener('close',()=>pick(null,true));
 $('modeClose').onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close();}); // вікно на весь екран, тож «клік поруч» — це клік повз панелі
 // Режим обрано: вікно закриваємо до того, як режим відкриє своє
 for(const id of ['botGame','onlineButton','startGame','tutorialGame'])$(id).addEventListener('click',()=>dlg.close(),true);
})();
