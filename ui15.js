// v1.5: закриття вікон кліком поруч, розширені налаштування, переклад підказок, статичне тло.
(function(){
 const $=id=>document.getElementById(id);

 /* ---------- клік поруч із вікном закриває його ---------- */
 document.addEventListener('click',e=>{
  const d=e.target;if(!(d instanceof HTMLDialogElement)||!d.open||d.classList.contains('inspect'))return;
  const r=d.getBoundingClientRect();
  if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)return;
  if(d.id==='exitConfirm'){$('exitStay')?.click();return;}
  const btn=[...d.querySelectorAll('button')].find(b=>/^(Закрити|Close)$/.test(b.textContent.trim()));
  if(btn)btn.click();
 });

 /* ---------- підказки: заголовок і мова ---------- */
 document.addEventListener('lineborn-language-change',()=>showHint());

 /* ---------- налаштування ---------- */
 const DEF={anim:true,combo:true,banner:true,pos:true,size:'m',field:'meadow',menuBg:'sky',sound:true,volume:70,music:true,musicVolume:50};
 for(const k in DEF)if(prefs[k]===undefined)prefs[k]=DEF[k];
 function apply(){
  window.LBSound?.level();window.LBMusic?.level();
  document.body.classList.toggle('no-anim',!prefs.anim);
  document.body.classList.toggle('hide-pos',!prefs.pos);
  document.documentElement.dataset.cardSize=prefs.size;
  document.documentElement.dataset.field=prefs.field;
  // фон головного меню: відео обраної теми
  const MB={sky:['bg-sky.mp4','bg-sky.webp'],gate:['bg-menu-gate.mp4','bg-menu-gate.webp']};
  const mb=MB[prefs.menuBg]?prefs.menuBg:'sky';document.documentElement.dataset.menuBg=mb;
  let mv=document.getElementById('menuVideo');
  if(mv&&mv.dataset.bg!==mb){
   // при зміні фону беремо СВІЖИЙ елемент <video>: старий після зміни src відкидає всі кадри і малює статичну картинку
   if(mv.dataset.bg){const nv=document.createElement('video');for(const a of mv.attributes)if(!['src','poster','data-bg'].includes(a.name))nv.setAttribute(a.name,a.value);nv.muted=true;mv.replaceWith(nv);mv=nv;}
   mv.dataset.bg=mb;mv.poster=MB[mb][1];mv.src=MB[mb][0];
   if(!document.getElementById('mainMenu')?.hidden){const p=mv.play();if(p&&p.catch)p.catch(()=>{});}
  }
 }
 const dlg=$('settingsDialog');
 if(dlg){
  const wrap=document.createElement('div');wrap.className='settings-extra';
  const syncs=[];
  const h=t=>{const e=document.createElement('h3');e.textContent=t;return e;};
  const check=(key,label)=>{const l=document.createElement('label');l.className='setting';l.dataset.pref=key;const i=document.createElement('input');i.type='checkbox';
   i.onchange=()=>{prefs[key]=i.checked;savePrefs();apply();};syncs.push(()=>{i.checked=!!prefs[key];});l.append(i,' '+label);return l;};
  const select=(key,label,opts)=>{const l=document.createElement('label');l.className='setting setting-select';l.dataset.pref=key;const s=document.createElement('select');
   for(const [v,t] of opts){const o=document.createElement('option');o.value=v;o.textContent=t;s.append(o);}
   s.onchange=()=>{prefs[key]=s.value;savePrefs();apply();};syncs.push(()=>{s.value=prefs[key];});
   const sp=document.createElement('span');sp.textContent=label;l.append(sp,s);return l;};
  const range=(key,label)=>{const l=document.createElement('label');l.className='setting setting-range';const i=document.createElement('input');i.type='range';i.min=0;i.max=100;i.step=5;const sp=document.createElement('span'),out=document.createElement('output');sp.textContent=label;
   const show=()=>{i.value=prefs[key];i.style.setProperty('--v',prefs[key]+'%');out.textContent=prefs[key]+'%';};
   i.oninput=()=>{prefs[key]=Number(i.value);savePrefs();apply();show();};if(key==='volume')i.onchange=()=>window.LBSound?.play('turn');syncs.push(show);l.append(sp,i,out);return l;};
  const reset=document.createElement('button');reset.type='button';reset.className='settings-reset';reset.textContent='Скинути налаштування';
  reset.onclick=()=>{Object.assign(prefs,{hints:true,large:false,storm:false},DEF);savePrefs();apply();syncs.forEach(f=>f());settingsApply();};
  // повноекранний режим: лише в застосунку (є міст LBShell з preload.js); джерело істини — оболонка, F11 теж перемикає
  const fsRow=(()=>{if(!window.LBShell)return null;
   const l=document.createElement('label');l.className='setting';const i=document.createElement('input');i.type='checkbox';i.dataset.fs='1';
   i.onchange=()=>{window.LBShell.setFullscreen(i.checked);};
   window.LBShell.onFullscreenChange?.(v=>{i.checked=v;});
   syncs.push(()=>{window.LBShell.getFullscreen().then(v=>{i.checked=!!v;});});
   l.append(i,' Повноекранний режим (F11)');return l;})();
  wrap.append(h('Звук'),
   check('sound','Звуки в грі'),
   range('volume','Гучність звуків'),
   check('music','Музика'),
   range('musicVolume','Гучність музики'),
   h('Геймплей'),
   check('combo','Сповіщення про комбо'),
   check('banner','Банер зміни ходу'),
   check('pos','Позначки місць (P1, P2…)'),
   h('Вигляд'),
   check('anim','Анімації в грі'),
   ...(fsRow?[fsRow]:[]),
   select('menuBg','Фон головного меню',[['sky','Небесні руїни'],['gate','Небесна брама']]),
   select('size','Розмір карток',[['s','Малі'],['m','Звичайні'],['l','Великі']]),
   select('field','Тема поля',[['meadow','Класична'],['grass','Луг'],['night','Ніч'],['sand','Пісок'],['ocean','Море'],['sky','Небесні руїни'],['gate','Небесна брама']]),
   reset);
  syncs.forEach(f=>f());
  const note=[...dlg.querySelectorAll(':scope > p')].pop();
  dlg.insertBefore(wrap,note||null);
 }
 document.getElementById('headerSettings')?.addEventListener('click',()=>{if(dlg){dlg.showModal();if(window.LBShell)window.LBShell.getFullscreen().then(v=>{const c=dlg.querySelector('.settings-extra input[type=checkbox][data-fs]');if(c)c.checked=!!v;});}});
 /* колекція не лишається відкритою, коли показано меню або гру (вихід через логотип / «Меню») */
 (function(){const cv=document.getElementById('collectionView');if(!cv)return;
  const close=()=>{if(!cv.hidden){cv.hidden=true;document.body.classList.remove('collection-open');}};
  for(const id of ['mainMenu','gameView']){const el=document.getElementById(id);if(el)new MutationObserver(()=>{if(!el.hidden)close();}).observe(el,{attributes:true,attributeFilter:['hidden']});}
 })();
 /* картки в руці мають той самий розмір, що й картки на полі (береться з реального слота героя) */
 (function(){const hand=document.getElementById('hand');if(!hand)return;
  const sync=()=>{const s=document.querySelector('.player .formation .slot');if(!s||!s.offsetWidth)return;
   const w=Math.round(s.offsetWidth*1.0625)+'px',h=Math.round(s.offsetHeight*1.0625)+'px';if(hand.style.getPropertyValue('--hw')===w&&hand.style.getPropertyValue('--hh')===h)return;
   hand.style.setProperty('--hw',w);hand.style.setProperty('--hh',h);LBHand.fan();}; // картки змінили розмір — рука розкладається заново
  window.addEventListener('resize',sync);
  const s=document.querySelector('.player .formation .slot');if(s&&window.ResizeObserver)new ResizeObserver(sync).observe(s);
  document.addEventListener('lineborn-language-change',sync);
  sync();setTimeout(sync,300);
 })();
 apply();
})();
