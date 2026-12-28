// Продуктивність: пауза фонового відео поза меню, лічильник FPS (Налаштування → Вигляд, клавіша F3).
(function(){
 /* відео фону меню грає лише коли видно меню й вікно в фокусі; інакше воно даремно навантажує декодер */
 const menu=document.getElementById('mainMenu');
 if(document.getElementById('menuVideo')&&menu){
  const want=()=>!menu.hidden&&!document.hidden;
  // елемент відео може бути замінений при зміні фону меню, тому шукаємо його щоразу
  const sync=()=>{const v=document.getElementById('menuVideo');if(!v)return;if(want()){const p=v.play();if(p&&p.catch)p.catch(()=>{});}else v.pause();};
  new MutationObserver(sync).observe(menu,{attributes:true,attributeFilter:['hidden']});
  document.addEventListener('visibilitychange',sync);sync();
 }

 /* картинки колекції: декодуються асинхронно й лише біля екрана (інакше 50+ великих файлів декодуються разом) */
 const cvw=document.getElementById('collectionView');
 if(cvw){const fix=r=>r.querySelectorAll('img:not([data-perf])').forEach(i=>{i.dataset.perf='1';i.decoding='async';i.loading='lazy';});
  new MutationObserver(()=>fix(cvw)).observe(cvw,{childList:true,subtree:true});fix(cvw);}

 /* лічильник FPS: працює (і займає кадри) лише коли увімкнений */
 const KEY='lineborn-fps';let on=false,box=null,raf=0,last=0,frames=0,worst=0,tick=0,hist=[];
 try{on=localStorage.getItem(KEY)==='1';}catch{}
 function loop(t){
  raf=requestAnimationFrame(loop);
  if(last){const d=t-last;frames++;if(d>worst)worst=d;}
  last=t;
  if(!tick)tick=t;
  if(t-tick>=500){
   const fps=Math.round(frames*1000/(t-tick));
   hist.push(fps);if(hist.length>10)hist.shift();
   const low=Math.min(...hist);
   box.textContent=fps+' FPS\nмін '+low+' · пік кадру '+Math.round(worst)+' мс';
   box.dataset.level=fps>=55?'ok':fps>=30?'mid':'low';
   frames=0;worst=0;tick=t;
  }
 }
 function apply(){
  if(on&&!raf){box=box||Object.assign(document.createElement('div'),{id:'fpsMeter'});document.body.append(box);last=0;tick=0;frames=0;hist=[];raf=requestAnimationFrame(loop);}
  if(!on&&raf){cancelAnimationFrame(raf);raf=0;box&&box.remove();}
  document.querySelectorAll('input[data-fps]').forEach(i=>{i.checked=on;});
 }
 function set(v){on=!!v;try{localStorage.setItem(KEY,on?'1':'0');}catch{}apply();}
 document.addEventListener('keydown',e=>{if(e.key==='F3'){e.preventDefault();set(!on);}});

 /* прапорець у налаштуваннях (рядок додається в блок «Вигляд») */
 const dlg=document.getElementById('settingsDialog');
 if(dlg){
  const add=()=>{
   const extra=dlg.querySelector('.settings-extra');if(!extra||extra.querySelector('input[data-fps]'))return;
   const l=document.createElement('label');l.className='setting';const i=document.createElement('input');i.type='checkbox';i.dataset.fps='1';i.checked=on;
   i.onchange=()=>set(i.checked);l.append(i,' Лічильник FPS (F3)');
   const reset=extra.querySelector('.settings-reset');extra.insertBefore(l,reset||null);
  };
  add();setTimeout(add,0);
 }
 apply();
})();
