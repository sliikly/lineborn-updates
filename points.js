// Очки за партію: вікно «Партію завершено» показує, скільки отримано чи втрачено, рух рівня й щойно відкрите. Рахує сервер (server/progress.js), надсилає account.js.
// Тут же поразка за покинуту партію з ботом і картки обох гравців біля монети на початку онлайн-партії.
window.LBPoints=(()=>{
 const A=window.LBAccount,P=window.LBProgress,L=window.LBLooks,{el,T}=L;
 const box=el('div',{id:'resultPoints','data-no-translate':'','aria-live':'polite'});$('resultScore').after(box);
 let last=null,run=0; // last — що показано: щоб перемалювати іншою мовою
 function level(xp){const l=P.level(xp);return [T('Рівень ','Level ')+l.n,l.into+' / '+l.need,l];}
 function show(r){
  last=r;const {match,before,after}=r,up=P.level(after.xp).n-P.level(before.xp).n,had=new Set(P.earned(before).map(x=>x.kind+x.id)),fresh=P.earned(after).filter(x=>!had.has(x.kind+x.id)),most=phoneScreen.matches?1:innerHeight<720?2:3; // більше не влізе без прокрутки
  const name=el('b',{}),count=el('span',{}),bar=el('progress',{'aria-label':T('Очки до наступного рівня','Points to the next level')});
  const set=xp=>{const [n,c,l]=level(xp);name.textContent=n;count.textContent=c;bar.max=l.need;bar.value=l.into;};
  box.replaceChildren(
   el('strong',{className:match.xp<0?'loss':'gain',textContent:(match.xp<0?'−':'+')+Math.abs(match.xp)+' '+T('очок','points')}),
   el('div',{className:'profile-level'},name,count),bar,
   ...(up>0?[el('p',{className:'gain',textContent:T('Новий рівень!','New level!')})]:up<0?[el('p',{className:'loss',textContent:T('Рівень знизився. Усе здобуте лишається.','Your level went down. Everything you earned stays.')})]:[]),
   ...fresh.slice(0,most).map(x=>{
    const wear=el('button',{type:'button',textContent:T('Обрати','Use it'),onclick:()=>{try{A.wear({[x.kind]:x.id});A.sendLook();wear.disabled=true;wear.textContent=T('Обрано','In use');}catch{}}});
    return el('div',{className:'pf-gift'},L.preview(x,after),el('div',{},el('b',{textContent:L.label(x)}),el('small',{textContent:L.need(x)})),wear);}),
   ...(fresh.length>most?[el('p',{textContent:T('І ще відкрито: ','Also unlocked: ')+(fresh.length-most)})]:[]));
  // смуга й рівень доїжджають від старих очок до нових
  const id=++run,from=after.xp-match.xp,start=performance.now(),time=motionReduced.matches||r.still?0:900;r.still=true;
  (function step(now){if(id!==run)return;const t=time?Math.min(1,Math.max(0,(now-start-350)/time)):1;set(Math.round(from+(after.xp-from)*(1-(1-t)**3)));if(t<1)requestAnimationFrame(step);})(start);
 }
 const note=(uk,en)=>{last={note:[uk,en]};box.replaceChildren(el('p',{textContent:T(uk,en)}));};
 document.addEventListener('lineborn-match-end',async e=>{
  run++;last=null;box.replaceChildren();if(!A.profile)return;
  const {online,...result}=e.detail;let r;
  try{r=online?await A.outcome(online):await A.report(result);}catch{r=undefined;}
  if(!resultDialog.open)return;
  if(r)show(r);else if(r===undefined)note('Очки зарахуємо, коли з’явиться зв’язок із сервером.','Points will be added once the server is reachable.');
 });
 document.addEventListener('lineborn-language-change',()=>{if(last?.note)note(...last.note);else if(last)show(last);});

 // Партію з ботом покинуто (меню чи «Нова гра»): після першого циклу це поразка, як і здача онлайн. Без цього очки можна було б не втрачати, виходячи перед програшем
 const counted=new WeakSet();
 const atStake=()=>!!A.profile&&botMode&&!roomId&&!window.LBTutorial?.on()&&testMatch.winner===null&&testMatch.cycles>=1&&!counted.has(testMatch);
 function abandon(){
  if(!atStake())return;
  counted.add(testMatch);A.report({won:false,gaveUp:true,level:LBBotLevel.playing,kills:testMatch.players[0].kills||0,enemy:testMatch.players[1].kills||0}).catch(()=>{});
 }

 // Біля монети: ти ліворуч, суперник праворуч, кожен у своєму оформленні
 function versus(data){
  coinDialog.querySelectorAll('.coin-player').forEach(e=>e.remove());if(!data)return;
  const card=(p,nick,side)=>L.banner(el('div',{className:'coin-player coin-'+side,'data-no-translate':''},L.avatar({nick:nick||'?',avatar:p?.avatar,look:p?.look},'big'),el('b',{textContent:nick||T('Гість','Guest')}),el('small',{textContent:p?L.titleOf(p):''}),p?el('small',{textContent:T('Рівень ','Level ')+P.level(p.xp).n}):null),p?.look?.banner);
  coinDialog.append(card(A.profile,A.profile?.nick,'me'),card(data.opponentFace,data.opponentNick,'foe'));
 }
 return {atStake,abandon,versus};
})();
