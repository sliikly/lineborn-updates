// Відеофони поля для тем «Небесні руїни» і «Небесна брама»: грає лише відео обраної теми, поки видно ігровий екран.
(function(){
 const videos=[...document.querySelectorAll('.arena>video[data-theme]')];if(!videos.length)return;
 const root=document.documentElement;
 function sync(){
  const gv=document.getElementById('gameView');
  const visible=gv&&!gv.hidden&&!document.hidden;
  videos.forEach(v=>{
   if(visible&&root.dataset.field===v.dataset.theme){v.preload='auto';const p=v.play();if(p&&p.catch)p.catch(()=>{});}
   else if(!v.paused)v.pause();
  });
 }
 new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['data-field']});
 const gv=document.getElementById('gameView');
 if(gv)new MutationObserver(sync).observe(gv,{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',sync);
 sync();
})();

// Рука: сусідні карти одного типу («Герой • Colab», «Зброя • Colab»…) об'єднані білою дужкою з одним підписом під групою.
(function(){
 const hand=document.getElementById('hand'),sec=document.querySelector('.hand-section');if(!hand||!sec)return;
 const layer=document.createElement('div');layer.id='handGroups';layer.setAttribute('aria-hidden','true');sec.append(layer);
 let raf=0;const req=()=>{if(!raf)raf=requestAnimationFrame(draw);};
 function draw(){
  raf=0;layer.replaceChildren();
  const cards=[...hand.querySelectorAll('.card')].filter(c=>!c.classList.contains('ip-live')&&!c.classList.contains('drag-away')&&c.offsetParent);
  if(!cards.length)return;
  const sr=sec.getBoundingClientRect(),k=sr.width/(sec.offsetWidth||1)||1;
  const groups=[];
  for(const c of cards){
   const t=(c.querySelector('.card-rarity')?.textContent||'').trim();if(!t)continue;
   const r=LBHand.rect(c);const last=groups[groups.length-1];
   if(last&&last.t===t){last.r=Math.max(last.r,r.right);last.b=Math.max(last.b,r.bottom);}
   else groups.push({t,l:r.left,r:r.right,b:r.bottom});
  }
  // карти перекриваються: межа між групами — посередині перекриття, з проміжком 8px, тож дужки йдуть одна за одною в одну лінію
  for(let i=1;i<groups.length;i++){const mid=(groups[i-1].r+groups[i].l)/2;groups[i-1].r=Math.min(groups[i-1].r,mid-4*k);groups[i].l=Math.max(groups[i].l,mid+4*k);}
  const top=Math.max(...groups.map(g=>g.b));
  groups.forEach(g=>{
   const el=document.createElement('div');el.className='hand-type-bracket';
   el.style.left=((g.l-sr.left)/k)+'px';el.style.width=Math.max(0,(g.r-g.l)/k)+'px';el.style.top=((top-sr.top)/k+3)+'px';
   const s=document.createElement('span');s.textContent=g.t;el.append(s);layer.append(el);
  });
 }
 LBHand.brackets=req; // рука зімкнулася під час перетягування (drag.js)
 new MutationObserver(req).observe(hand,{childList:true,subtree:true,characterData:true});
 new MutationObserver(()=>requestAnimationFrame(req)).observe(hand,{attributes:true,attributeFilter:['style']}); // розмір карток змінили в налаштуваннях
 window.addEventListener('resize',req);
 new ResizeObserver(req).observe(sec);
 document.addEventListener('lineborn-language-change',req);
 req();
})();
