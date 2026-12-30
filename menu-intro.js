// Стартовий екран (раз на запуск гри): лише логотип; клік по ньому відкриває меню. Стилі — menu-intro.css.
(function(){
 const menu=document.getElementById('mainMenu'),logo=menu?.querySelector('.menu-logo'),h1=menu?.querySelector('h1'),box=menu?.querySelector('.menu-buttons');
 if(!logo||!box||!menu.classList.contains('intro'))return;
 const label='Відкрити меню',name=logo.getAttribute('aria-label');
 // offset* не враховують translate/scale, тож це справжні місця елементів у відкритому меню
 const mid=e=>[e.offsetLeft+e.offsetWidth/2,e.offsetTop+e.offsetHeight/2];
 function place(){
  if(menu.hidden)return;
  const [lx,ly]=mid(h1);
  menu.style.setProperty('--intro-x',menu.clientWidth/2-lx+'px');menu.style.setProperty('--intro-y',menu.clientHeight/2-ly+'px');
  [...box.children].filter(b=>!b.hidden).forEach((b,i)=>b.style.setProperty('--d',220+i*90+'ms'));
 }
 const ro=new ResizeObserver(place);ro.observe(menu);ro.observe(box);ro.observe(h1);
 logo.setAttribute('role','button');logo.tabIndex=0;logo.setAttribute('aria-label',label);box.inert=true;
 place();
 const show=()=>{place();requestAnimationFrame(()=>requestAnimationFrame(()=>menu.classList.add('intro-ready')));};
 show();

 let opened=false;
 function open(){
  if(opened)return;opened=true;
  const byKey=document.activeElement===logo;
  place();ro.disconnect();
  document.removeEventListener('keydown',onKey);logo.removeEventListener('click',open);watch.disconnect();
  logo.setAttribute('role','img');logo.removeAttribute('tabindex');logo.setAttribute('aria-label',name);box.inert=false;
  menu.classList.add('intro-ready','intro-opening');menu.classList.remove('intro');
  if(byKey)box.querySelector('button:not([hidden])')?.focus();
  menu.classList.add('intro-done');
  if(!menu.hidden)setTimeout(()=>window.LBLogo?.play(),140); // логотип іде на місце, і картки на ньому розкриваються (menu-logo.js)
  setTimeout(()=>menu.classList.remove('intro-ready','intro-opening'),1500); // далі працюють звичайні ефекти наведення
  // intro-done тримаємо, доки меню на екрані: інакше стара анімація появи кнопок зіграла б удруге
  const settle=()=>{if(!menu.hidden)return;menu.classList.remove('intro-opening','intro-done');end.disconnect();};
  const end=new MutationObserver(settle);end.observe(menu,{attributes:true,attributeFilter:['hidden']});settle();
 }
 function onKey(e){if((e.key==='Enter'||e.key===' ')&&!menu.hidden&&!document.querySelector('dialog[open]')){e.preventDefault();open();}}
 // якщо меню сховали інакше (наприклад, вхід за посиланням у кімнату) — стартовий екран більше не потрібен
 const watch=new MutationObserver(()=>{if(menu.hidden)open();});watch.observe(menu,{attributes:true,attributeFilter:['hidden']});
 logo.addEventListener('click',open);document.addEventListener('keydown',onKey);
 if(menu.hidden)open();
})();
