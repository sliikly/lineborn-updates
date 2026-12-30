// Вигляд гравця: портрет, рамка, фон, титул і значки-картки. Що кому відкрито й за що — server/progress.js (window.LBProgress), вигляд — unify.css.
// Спільне для профілю (profile.js), «Топу гравців», онлайну (lobby.js), монети й кінця партії (points.js).
window.LBLooks=(()=>{
 const P=window.LBProgress,cards=LBRules.cards,T=(uk,en)=>window.LBLocale?.t(uk,en)??uk;
 const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props))if(k in e)e[k]=v;else e.setAttribute(k,v);e.append(...kids.filter(x=>x!=null));return e;};
 const heroes=Object.keys(cards).filter(k=>cards[k].type==='hero');

 // Чорно-білий портрет: де на малюнку картки обличчя. [x, y, збільшення]; x і y — у частках ширини малюнка
 const FOCUS={frost:[.41,.385,2.1],stickman:[.48,.52,1.5],sadboy:[.37,.29,2.2],icecream:[.56,.27,2.1],azo:[.47,.42,2.3],hunter:[.48,.32,1.9],tornadori:[.47,.42,1.3],keykeeper:[.7,.3,2.1],cloud:[.53,.345,1.06],slime:[.49,.44,.92],badcat:[.64,.41,1.5],miner:[.48,.235,2.6],bat:[.62,.62,1.65],farmer:[.45,.25,2],golem:[.48,.49,1.16],what:[.467,.17,2.5],mrwhy:[.505,.25,2],owl:[.48,.38,1.35],tennisball:[.44,.52,1.42]};
 function portrait(id){
  if(P.find('avatar',id))return el('img',{src:'looks/'+id+'.webp',alt:'',draggable:false});
  const c=cards[id],[x,y,z]=FOCUS[id]||[.5,.5,1],img=el('img',{className:'ink-face',src:''+c.art,alt:'',draggable:false}); // без кадру (новий Герой) показуємо середину малюнка
  img.style.cssText=`width:${z*100}%;left:${50-x*z*100}%;top:${50-y*z*100}%`;return img;
 }

 // ---------- рамки ----------
 // Намальовано в стилі Героїв: товстий чорнильний контур і рівний колір. Коло портрета — радіус 70 із 100; back — за портретом, front — поверх
 const INK='#10152f',at=(a,r)=>[(Math.sin(a*Math.PI/180)*r).toFixed(1),(-Math.cos(a*Math.PI/180)*r).toFixed(1)];
 const around=(list,draw)=>list.map((a,i)=>`<g transform="rotate(${a})">${draw(i)}</g>`).join('');
 const every=(n,from=0,to=360)=>Array.from({length:n},(_,i)=>from+(to-from)*i/(to-from===360?n:n-1));
 const shape=(d,fill,w=5)=>`<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const line=(d,color,w)=>`<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
 const ring=(color,w=7)=>`<circle r="74" fill="none" stroke="${INK}" stroke-width="${w+7}"/><circle r="74" fill="none" stroke="${color}" stroke-width="${w}"/>`;
 const mirror=s=>s+`<g transform="scale(-1 1)">${s}</g>`;
 const FRAMES={
  leaves:()=>({back:around(every(12,8,368),i=>shape(`M0 -58C-${17-i%2*3} -70 -17 -88 ${i%2?-4:5} -${i%2?95:106}C17 -90 16 -70 0 -58Z`,['#6fbf4a','#3f8f4f','#97cf4d'][i%3],4.5)+line(`M0 -74L${i%2?-2:2} -${i%2?84:93}`,INK,2.5))}),
  cat:()=>({back:mirror(shape('M-62 -38C-70 -66 -68 -88 -62 -97C-48 -92 -28 -80 -20 -66Z','#f39a3d')+shape('M-54 -52C-59 -66 -58 -78 -55 -84C-47 -80 -36 -72 -31 -64Z','#ffcfb0',3.5))+ring('#f39a3d'),
   front:line('M38 66C58 88 88 82 90 60C91 48 82 42 76 48',INK,19)+line('M38 66C58 88 88 82 90 60C91 48 82 42 76 48','#f39a3d',11)+line('M66 81L70 72M82 76L77 68',INK,4)}),
  cloud:()=>{const c=every(11,0,360).map((a,i)=>{const [x,y]=at(a,75);return [x,y,i%3?18:22];});return {back:c.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="10"/>`).join('')+c.map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff1d9"/>`).join('')+c.map(([x,y,r],i)=>i%2?'':`<path d="M${x-r*.5} ${+y+r*.45}a${r*.55} ${r*.55} 0 0 0 ${r*.95} 0" fill="none" stroke="#e8cfae" stroke-width="4" stroke-linecap="round"/>`).join('')};},
  ice:()=>({back:around(every(15),i=>{const h=[110,92,102,88,106][i%5],x=[-4,4,-2,3,0][i%5];return shape(`M-17 -60L${x} -${h}L17 -60Z`,'#c9f6ff',4.5)+`<path d="M3 -62L${x} -${h-7}L14 -62Z" fill="#74cdea"/>`;})}),
  swirl:()=>({back:ring('#5a3aa8',5)+around(every(7),i=>{const [a,b,c,d]=[at(-6,68),at(24,106),at(62,i%2?108:98),at(30,78)];return shape(`M${a}Q${b} ${c}Q${d} ${a}Z`  ,i%2?'#c9a8ff':'#8f5fe0',4);})}),
  wings:()=>({back:mirror(shape('M-56 -34C-66 -58 -84 -70 -101 -70C-95 -56 -103 -40 -99 -22C-92 -26 -86 -22 -87 -8C-80 -12 -74 -8 -76 8C-70 4 -62 6 -62 16Z','#a678d8')+line('M-62 -26C-74 -46 -88 -58 -96 -65M-62 -16C-74 -22 -86 -24 -94 -26M-62 -4C-70 -6 -78 -8 -83 -8',INK,3)+shape('M-46 -56C-50 -74 -46 -88 -40 -96C-30 -88 -22 -78 -20 -66Z','#c79be6'))+ring('#a678d8')}),
  horns:()=>({back:mirror(shape('M-66 -30C-88 -50 -92 -78 -80 -99C-72 -82 -56 -72 -34 -64Z','#ef7a6a')+line('M-80 -76C-76 -66 -68 -60 -60 -56','#ffb9ac',5))+ring('#ef7a6a')}),
  fire:()=>({back:around(every(13),i=>{const top=Math.abs(180-i*360/13)/180,h=86+28*top-(i%2)*9*top;return shape(`M-18 -56C-25 -76 -9 -${h-16} -9 -${h}C6 -${h-8} 6 -${h-20} 13 -${h-22}C23 -76 20 -64 17 -56Z`,i%2?'#ff9a3a':'#ff6f24',4.5)+`<path d="M-8 -60C-12 -72 -3 -76 -3 -${h-14}C7 -78 10 -68 8 -60Z" fill="#ffd24a"/>`;})}),
  bolts:()=>({back:ring('#3b55c9'),front:around([0,58,122,180,238,302],i=>`<g transform="translate(0 -78) scale(${i%3?1.25:1.6})">${shape('M5 -19L-11 3L-2 3L-6 19L12 -4L2 -4Z','#ffd24a',5)}</g>`)}),
  owl:()=>({back:around(every(17,52,308),i=>shape(`M-15 -58C-18 -76 -10 -90 0 -${i%2?103:94}C10 -90 18 -76 15 -58Z`,i%2?'#c99a62':'#8f5f3c',4.5)+line(`M0 -74L0 -${i%2?90:83}`,INK,2.5))+mirror(shape('M-64 -40C-78 -58 -88 -74 -91 -92C-70 -90 -46 -82 -26 -64Z','#8f5f3c')+shape('M-58 -50C-66 -60 -74 -70 -78 -80C-62 -78 -48 -72 -38 -66Z','#e0b983',3.5))+ring('#c99a62',5)}),
  crown:()=>({back:ring('#ffc23d'),front:`<g transform="rotate(-9)">${shape('M-37 -58L-46 -88L-21 -76L0 -104L21 -76L46 -88L37 -58Q0 -68 -37 -58Z','#ffc23d')}<circle cx="0" cy="-78" r="6" fill="#ff6b6b" stroke="${INK}" stroke-width="3.5"/><circle cx="-24" cy="-69" r="4" fill="#5fe0ee" stroke="${INK}" stroke-width="3"/><circle cx="24" cy="-69" r="4" fill="#5fe0ee" stroke="${INK}" stroke-width="3"/></g>`})
 };
 const drawn={};
 function frame(id,layer){
  if(!Object.hasOwn(FRAMES,id))return null;
  const art=(drawn[id]??=FRAMES[id]())[layer];if(!art)return null;
  const box=el('span',{className:'avatar-frame frame-'+layer,'aria-hidden':'true'});box.innerHTML=`<svg viewBox="-100 -100 200 200">${art}</svg>`;return box;
 }
 // p — {nick, avatar, look}: свій профіль, гравець із топу, суперник чи запам'ятований акаунт
 function avatar(p,cls=''){
  const look=p.look||{},known=heroes.includes(p.avatar)||P.find('avatar',p.avatar||'-'),face=el('span',{className:'avatar-face'}),ink=!known||heroes.includes(p.avatar),hex=ink&&P.find('color',look.color)?.hex;
  if(known){face.append(portrait(p.avatar));face.classList.add('has-art');}else{face.textContent=(p.nick||'?')[0].toUpperCase();if(hex)face.classList.add('on-color');}
  if(hex)face.style.setProperty('--paper',hex);
  return el('span',{className:'profile-avatar '+cls+(look.frame&&FRAMES[look.frame]?' framed':'')},frame(look.frame,'back'),face,frame(look.frame,'front'));
 }

 // ---------- фон, титул, значки ----------
 const name=x=>T(x.uk,x.en);
 function banner(node,id){const on=!!id&&!!P.find('banner',id);node.classList.toggle('has-banner',on);node.style.backgroundImage=on?`url("looks/bg-${id}.webp")`:'';return node;}
 const titleOf=p=>p.look?.title&&P.find('title',p.look.title)?name(P.find('title',p.look.title)):'';
 // Іконки — Tabler, як і решта в грі. Колір — фон картки на другому й третьому ступенях
 const ICONS={
  wins:['#ffc23d','<path d="M8 21h8M12 17v4M7 4h10M17 4v8a5 5 0 0 1-10 0V4"/><circle cx="5" cy="9" r="2"/><circle cx="19" cy="9" r="2"/>'],
  kills:['#ff8f8a','<path d="M12 4c4.418 0 8 3.358 8 7.5c0 1.901-.755 3.637-2 4.96l0 2.54a1 1 0 0 1-1 1h-10a1 1 0 0 1-1-1v-2.54c-1.245-1.322-2-3.058-2-4.96c0-4.142 3.582-7.5 8-7.5"/><path d="M10 17v3M14 17v3M8 11a1 1 0 1 0 2 0a1 1 0 1 0-2 0M14 11a1 1 0 1 0 2 0a1 1 0 1 0-2 0"/>'],
  online:['#8fd0ff','<circle cx="12" cy="12" r="9"/><path d="M3.6 9h16.8M3.6 15h16.8M11.5 3a17 17 0 0 0 0 18M12.5 3a17 17 0 0 1 0 18"/>'],
  streak:['#ff9a4a','<path d="M12 12c2-2.96 0-7-1-8c0 3.038-1.773 4.741-3 6c-1.226 1.26-2 3.24-2 5a6 6 0 1 0 12 0c0-1.532-1.056-3.94-2-5c-1.786 3-2.791 3-4 2z"/>'],
  clean:['#7ff0dc','<path d="M12 3a12 12 0 0 0 8.5 3a12 12 0 0 1-8.5 15a12 12 0 0 1-8.5-15a12 12 0 0 0 8.5-3"/><path d="M9 12l2 2l4-4"/>'],
  expert:['#c9a8ff','<path d="M12 6l4 6l5-4l-2 10h-14l-2-10l5 4z"/>'],
  games:['#a9dd72','<path d="M3.604 7.197l7.138-3.109a.96.96 0 0 1 1.27.527l4.924 11.902a1 1 0 0 1-.514 1.304l-7.137 3.109a.96.96 0 0 1-1.271-.527l-4.924-11.903a1 1 0 0 1 .514-1.304z"/><path d="M15 4h1a1 1 0 0 1 1 1v3.5M20 6c.264.112.52.217.768.315a1 1 0 0 1 .53 1.311L19 13"/>']
 };
 const ROMAN=['','I','II','III'];
 const awardOf=id=>P.awards.find(a=>a.id===id);
 // Значок — маленька картка: перший ступінь — чорнило на папері, як картки гри, другий — кольорова, третій — кольорова з подвійним контуром. Крапки — ступінь
 function badge(id,t,cls=''){
  const [color,icon]=ICONS[id],b=el('span',{className:'badge badge-'+t+' '+cls,role:'img','aria-label':name(awardOf(id))+(t?' '+ROMAN[t]:''),title:name(awardOf(id))+(t?' '+ROMAN[t]:'')});
  b.style.setProperty('--tone',color);b.innerHTML=lineIcon('class="badge-icon"',icon,2.2)+'<i class="badge-pips">'+'<i></i>'.repeat(t)+'</i>';return b;
 }
 const badges=p=>P.badges(p).map(id=>badge(id,P.tier(p,id)));
 // За що відкривається: «Рівень 5» або «Нагорода «Суха перемога» II»; short — без слова «Нагорода», для вузьких місць
 const need=(x,short)=>!x.need?'':Array.isArray(x.need)?(short?T('«','“'):T('Нагорода «','Award “'))+name(awardOf(x.need[0]))+T('» ','” ')+ROMAN[x.need[1]]:T('Рівень ','Level ')+x.need;
 const KIND={avatar:['Портрет','Portrait'],frame:['Рамка','Frame'],banner:['Фон','Background'],title:['Титул','Title']};
 const kind=k=>T(...KIND[k]);
 // «Рамка «Крига»»
 const label=x=>kind(x.kind)+T(' «',' “')+name(x)+T('»','”');
 // Зменшений вигляд речі: для списків нагород і вікна «Партію завершено»
 function preview(item,p){
  if(item.kind==='banner')return banner(el('span',{className:'look-banner'}),item.id);
  if(item.kind==='title')return el('span',{className:'look-title',textContent:'Аа'});
  return avatar(item.kind==='avatar'?{nick:p.nick,avatar:item.id}:{nick:p.nick,avatar:p.avatar,look:{color:p.look?.color,frame:item.id}},'small');
 }
 return {T,el,heroes,avatar,banner,titleOf,badge,badges,awardOf,name,need,label,preview,ROMAN,FRAMES:Object.keys(FRAMES)};
})();
