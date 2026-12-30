// «Топ гравців»: кнопка-кубок біля версії в головному меню. Усі зареєстровані за очками; натиснеш на гравця — його профіль (profile.js). Дані — сервер (supabase/functions/game, top), по 100 гравців за раз.
(function(){
 const A=window.LBAccount,P=window.LBProgress,L=window.LBLooks,{el,avatar,T}=L;
 const menuButton=el('button',{id:'leadersButton',type:'button',title:'Топ гравців','aria-label':'Топ гравців'}),news=document.getElementById('releaseNotes'),menu=news.parentElement,corner=el('div',{id:'menuCorner'},menuButton); // сюди ж nav.js додає «Вийти з гри»
 // іконка Tabler «trophy»
 menuButton.innerHTML=lineIcon('width="30" height="30"','<path d="M8 21h8M12 17v4M7 4h10M17 4v8a5 5 0 0 1-10 0V4"/><circle cx="5" cy="9" r="2"/><circle cx="19" cy="9" r="2"/>');
 news.after(corner);
 // Новини згорнуто — кнопки одразу за версією; відкрито — праворуч за краєм плашки (рух — unify.css). Рядок версії малює changelog.js, заново при зміні мови
 function dock(){
  const head=news.querySelector('.release-toggle');if(!head||!news.offsetWidth)return;
  const x=news.classList.contains('collapsed')?news.clientLeft+head.offsetLeft+head.offsetWidth+12:news.offsetWidth+14;
  corner.style.setProperty('--x',news.offsetLeft+x+'px');
  corner.style.setProperty('--y',news.offsetTop+news.clientTop+head.offsetTop+head.offsetHeight/2-corner.offsetHeight/2+'px');
 }
 const sizes=new ResizeObserver(dock);
 const watch=()=>{sizes.disconnect();for(const e of [menu,news,news.querySelector('.release-toggle')])if(e)sizes.observe(e);dock();};
 new MutationObserver(r=>r.some(m=>m.type==='childList')?watch():dock()).observe(news,{childList:true,attributes:true,attributeFilter:['class']});watch();
 const dlg=el('dialog',{id:'leadersDialog','data-no-translate':'','aria-labelledby':'leadersTitle'}),title=el('h2',{id:'leadersTitle'}),close=el('button',{type:'button',className:'profile-close'}),body=el('div',{id:'leadersBody'});
 dlg.append(el('div',{className:'dialog-head'},title,close),body);document.body.append(dlg);
 close.onclick=()=>dlg.close();

 let players=[],total=0,place=null,loading=false,error='',request=0;
 // more: дочитати наступних; інакше — весь список заново (старий лишається на екрані, доки не прийде новий)
 async function load(more){
  const id=++request;loading=true;error='';draw();
  try{
   const d=await A.top(more?players.length:0);if(id!==request)return;
   const seen=new Set(more?players.map(p=>p.nick):[]); // хтось міг піднятися, поки список відкритий: двічі не показуємо
   players=[...(more?players:[]),...d.players.filter(p=>!seen.has(p.nick))];total=d.players.length?d.total:players.length;place=d.place;
  }catch(e){if(id!==request)return;error=window.LBLocale?.translate(e.message)||e.message;}
  loading=false;draw();
 }
 function row(p,i){
  const me=p.nick===A.profile?.nick;
  return el('tr',{className:(me?'me ':'')+(i<3&&p.xp?'podium':'')},
   el('td',{className:'place',textContent:i+1}),
   el('th',{scope:'row'},el('button',{type:'button',className:'leader profile-pick','aria-label':T('Профіль: ','Profile: ')+p.nick,onclick:()=>visit(p.nick)},avatar(p,'small'),el('span',{},el('b',{textContent:p.nick}),me||L.titleOf(p)?el('small',{textContent:[me?T('це ти','you'):'',L.titleOf(p)].filter(Boolean).join(' · ')}):null))),
   ...[P.level(p.xp).n,p.wins,p.games,p.xp].map(n=>el('td',{textContent:n.toLocaleString(T('uk-UA','en-GB'))})));
 }
 async function visit(nick){error='';try{await LBProfile.visit(nick);}catch(e){error=window.LBLocale?.translate(e.message)||e.message;draw();}}
 function draw(){
  title.textContent=T('Топ гравців','Top players');close.textContent=T('Закрити','Close');
  const head=[T('Місце','Place'),T('Гравець','Player'),T('Рівень','Level'),T('Перемоги','Wins'),T('Партії','Games'),T('Очки','Points')];
  const table=()=>el('table',{className:'profile-stats leaders'},el('thead',{},el('tr',{},...head.map(t=>el('th',{scope:'col',textContent:t})))),el('tbody',{},...players.map(row)));
  body.setAttribute('aria-busy',String(loading));
  body.replaceChildren(...[
   players.length?el('p',{},T('Гравців: ','Players: '),el('b',{textContent:total}),...(place?[T(' · твоє місце: ',' · your place: '),el('b',{textContent:place})]:[])):null,
   error?el('p',{className:'profile-error',role:'alert',textContent:error}):null,
   error?el('button',{type:'button',className:'profile-main',textContent:T('Спробувати ще раз','Try again'),onclick:()=>load(false)}):null,
   players.length?table():!loading&&!error?el('p',{textContent:T('Ще ніхто не зареєструвався. Стань першим: «Профіль».','No one has signed up yet. Be the first: “Profile”.')}):null,
   loading&&!players.length?el('p',{role:'status',textContent:T('Завантаження…','Loading…')}):null,
   players.length&&players.length<total&&!error?el('button',{type:'button',className:'profile-main',disabled:loading,textContent:loading?T('Завантаження…','Loading…'):T('Показати ще','Show more'),onclick:()=>load(true)}):null
  ].filter(Boolean));
 }
 menuButton.onclick=()=>{menuButton.blur();dlg.showModal();dlg.scrollTop=0;dlg.tabIndex=-1;dlg.focus();/* щоб «Закрити» не підсвічувалась одразу при відкритті */load(false);};
 document.addEventListener('lineborn-language-change',()=>{if(dlg.open)draw();});
})();
