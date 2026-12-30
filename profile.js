// Вікно «Профіль»: вхід і реєстрація, а в акаунті — розділи «Огляд», «Оформлення», «Нагороди», «Партії». Тут же відкривається профіль іншого гравця («Топ гравців»).
// Портрети, рамки, фони й значки малює looks.js; що за що відкривається — server/progress.js; вигляд — unify.css.
(function(){
 const A=window.LBAccount,P=window.LBProgress,L=window.LBLooks,{el,avatar,T}=L;
 const menuButton=el('button',{id:'profileButton',type:'button',textContent:'Профіль'});
 document.getElementById('settingsButton').before(menuButton);

 // тексти вікна перемальовуються при зміні мови самі (T), тож автоперекладач сюди не заходить і не зачіпає ніки
 const dlg=el('dialog',{id:'profileDialog','data-no-translate':'','aria-labelledby':'profileTitle'}),title=el('h2',{id:'profileTitle'}),close=el('button',{type:'button',className:'profile-close'}),body=el('div',{id:'profileBody'});
 dlg.append(el('div',{className:'dialog-head'},title,close),body);document.body.append(dlg);
 close.onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{A.sendLook();who=null;});

 let tab='login',busy=false,error='',draftNick='',focusPass=false,keep=true;
 let who=null,page='about',part='avatar'; // who — чужий профіль; page — розділ, part — що саме оформлюємо
 const text=(uk,en)=>(window.LBLocale?.translate(uk))||en||uk,number=n=>n.toLocaleString(T('uk-UA','en-GB')),signed=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
 async function run(job){
  if(busy)return;busy=true;error='';draw();
  try{await job();}catch(e){error=e.message;}
  busy=false;draw();
  if(focusPass){focusPass=false;dlg.querySelector('[name=pass]')?.focus();}
 }
 const alertLine=()=>el('p',{className:'profile-error',role:'alert',textContent:error?text(error):''});

 // ---------- вхід ----------
 // акаунти, запам'ятовані на цьому комп'ютері: вхід одним натисканням
 function knownList(){
  if(!A.known.length)return null;
  return el('div',{className:'profile-known'},el('h3',{textContent:T('Збережені акаунти','Saved accounts')}),el('ul',{},...A.known.map(x=>el('li',{},
   el('button',{type:'button',className:'profile-pick',disabled:busy,'aria-label':T('Увійти як ','Log in as ')+x.nick,onclick:()=>run(async()=>{
    try{await A.resume(x.nick);page='about';}catch(e){if(e.code==='password'){draftNick=x.nick;focusPass=true;}throw e;}})},avatar(x,'small'),el('b',{textContent:x.nick})),
   el('button',{type:'button',className:'danger',disabled:busy,textContent:T('Забути','Forget'),'aria-label':T('Забути акаунт ','Forget account ')+x.nick,title:T('Прибрати з цього пристрою. Сам акаунт залишиться.','Remove from this device. The account itself is kept.'),onclick:()=>{A.forget(x.nick);error='';draw();}})))));
 }
 function authForm(){
  const reg=tab==='register';
  const tabs=el('div',{className:'profile-tabs',role:'group','aria-label':T('Вхід або реєстрація','Log in or sign up')},
   ...[['login',T('Вхід','Log in')],['register',T('Реєстрація','Sign up')]].map(([id,label])=>el('button',{type:'button',textContent:label,'aria-pressed':String(tab===id),disabled:busy,onclick:()=>{draftNick=nick.value;tab=id;error='';draw();dlg.querySelector('[name=nick]').focus();}})));
  const nick=el('input',{name:'nick',type:'text',required:true,minLength:3,maxLength:16,autocomplete:'username',spellcheck:false,value:draftNick,disabled:busy});
  const pass=el('input',{name:'pass',type:'password',required:true,autocomplete:reg?'new-password':'current-password',disabled:busy});if(reg)pass.minLength=8;
  const show=el('input',{type:'checkbox',onchange:()=>{pass.type=show.checked?'text':'password';}});
  const form=el('form',{className:'profile-form'},
   el('label',{},T('Нік','Nickname'),nick),
   reg?el('small',{textContent:T('3–16 символів: літери, цифри, «-» і «_».','3–16 characters: letters, digits, “-” and “_”.')}):null,
   el('label',{},T('Пароль','Password'),pass),
   reg?el('small',{textContent:T('Щонайменше 8 символів. Запиши його: відновлення пароля поки немає.','At least 8 characters. Write it down: there is no password recovery yet.')}):null,
   el('label',{className:'profile-show'},show,T('Показати пароль','Show password')),
   el('label',{className:'profile-show'},el('input',{type:'checkbox',name:'keep',checked:keep,onchange:e=>{keep=e.target.checked;}}),phoneScreen.matches?T('Запам’ятати мене','Remember me'):T('Запам’ятати мене на цьому пристрої','Remember me on this device')),
   alertLine(),
   el('button',{type:'submit',className:'profile-main',disabled:busy,textContent:busy?T('Зачекай…','Please wait…'):reg?T('Створити акаунт','Create account'):T('Увійти','Log in')}));
  form.onsubmit=e=>{e.preventDefault();draftNick=nick.value.trim();const p=pass.value;run(async()=>{await (reg?A.register:A.login)(draftNick,p,keep);keep=true;draftNick='';page='about';});};
  return [reg?null:knownList(),tabs,form];
 }

 // ---------- шапка профілю ----------
 const button=(label,onclick,props={})=>el('button',{type:'button',textContent:label,onclick,...props});
 function top(p){
  const l=P.level(p.xp),face=avatar(p,'big'),cards=L.badges(p),title=L.titleOf(p);
  const box=el('div',{className:'pf-top'},
   who?face:el('button',{type:'button',className:'profile-face','aria-label':T('Змінити портрет','Change portrait'),title:T('Змінити портрет','Change portrait'),onclick:()=>{part='avatar';go('style');}},face),
   el('div',{className:'profile-who'},
    el('strong',{className:'profile-nick',textContent:p.nick}),
    title?el('span',{className:'profile-title',textContent:title}):null,
    el('div',{className:'profile-level'},el('b',{textContent:T('Рівень ','Level ')+l.n}),el('span',{textContent:number(l.into)+' / '+number(l.need)+' '+T('очок','points')})),
    el('progress',{max:l.need,value:l.into,'aria-label':T('Очки до наступного рівня','Points to the next level')})),
   cards.length?el('div',{className:'pf-badges'},...cards):null);
  return L.banner(box,p.look?.banner);
 }

 // ---------- огляд ----------
 function statsTable(p){
  const rows=[[T('Проти бота','Versus bot'),p.bot],[T('Онлайн','Online'),p.online],[T('Разом','Total'),{wins:p.bot.wins+p.online.wins,losses:p.bot.losses+p.online.losses}]];
  const head=['',T('Партії','Games'),T('Перемоги','Wins'),T('Поразки','Losses'),T('% перемог','Win rate')];
  return el('table',{className:'profile-stats'},el('thead',{},el('tr',{},...head.map(t=>el('th',{scope:'col',textContent:t})))),
   el('tbody',{},...rows.map(([name,s])=>{const n=s.wins+s.losses;return el('tr',{},el('th',{scope:'row',textContent:name}),...[number(n),number(s.wins),number(s.losses),n?Math.round(s.wins/n*100)+'%':'—'].map(v=>el('td',{textContent:v})));})));
 }
 // Найближчі речі за рівень: ті самі, що в «Оформленні»
 const ahead=p=>Object.entries(P.looks).flatMap(([kind,list])=>list.filter(x=>typeof x.need==='number'&&!P.open(p,x)).map(x=>({kind,...x}))).sort((a,b)=>a.need-b.need);
 const gift=(x,p,note=L.need(x))=>el('div',{className:'pf-gift'},L.preview(x,p),el('div',{},el('b',{textContent:L.label(x)}),el('small',{textContent:note})));
 function rules(){
  const W=P.WIN,span=n=>'+'+(n+5)+'…'+(n+20);
  return el('details',{className:'pf-rules'},el('summary',{textContent:T('Як рахуються очки','How points work')}),
   el('table',{className:'profile-stats'},el('tbody',{},...[
    [T('Перемога онлайн','Online win'),W.online],[T('Перемога над ботом, експерт','Bot win, expert'),W.expert],[T('Перемога над ботом, складна','Bot win, hard'),W.hard],[T('Перемога над ботом, звичайна','Bot win, normal'),W.normal],[T('Перемога над ботом, легка','Bot win, easy'),W.easy]
   ].map(([t,n])=>el('tr',{},el('th',{scope:'row',textContent:t}),el('td',{className:'gain',textContent:span(n)}))),
   el('tr',{},el('th',{scope:'row',textContent:T('Поразка','Defeat')}),el('td',{className:'loss',textContent:'−10…−50'})),
   el('tr',{},el('th',{scope:'row',textContent:T('Здався або покинув партію','Surrendered or left the game')}),el('td',{className:'loss',textContent:'−50'})))),
   el('p',{textContent:T('Перемога дає більше, якщо ти знищив значно більше Героїв, ніж суперник. У поразці кожен знищений тобою Герой зменшує втрату на 5 очок.','A win pays more when you defeated far more Heroes than your opponent. In a defeat, every Hero you defeated cuts the loss by 5 points.')}),
   el('p',{textContent:T('Рівень може знизитися, але здобуті портрети, рамки, фони й титули лишаються назавжди.','Your level can go down, but portraits, frames, backgrounds and titles you earned are yours forever.')}));
 }
 function about(p){
  const next=ahead(p)[0],facts=[[T('Знищено Героїв','Heroes defeated'),p.kills],[T('Перемог поспіль','Wins in a row'),(p.streak||0)+(p.streakBest>p.streak?T(', рекорд ',', best ')+p.streakBest:'')],[T('Сухі перемоги','Clean wins'),p.clean||0],[T('Найбільше очок','Most points'),P.best(p)]];
  return [statsTable(p),
   el('dl',{className:'pf-facts'},...facts.map(([t,v])=>el('div',{},el('dt',{textContent:t}),el('dd',{textContent:typeof v==='number'?number(v):v})))),
   !who&&next?el('h3',{textContent:T('Наступна нагорода','Next reward')}):null,!who&&next?gift(next,p):null,
   who?null:rules(),
   who?null:button(T('Вийти з акаунта','Log out'),()=>run(async()=>{await A.logout();tab='login';}),{className:'danger',disabled:busy})];
 }

 // ---------- партії ----------
 function games(p){
  if(!p.matches.length)return [el('p',{className:'profile-empty',textContent:T('Тут з’являться твої партії з ботом і онлайн.','Your bot and online games will appear here.')})];
  const when=new Intl.DateTimeFormat(T('uk-UA','en-GB'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const LEVEL={easy:T('Бот, легка','Bot, easy'),normal:T('Бот, звичайна','Bot, normal'),hard:T('Бот, складна','Bot, hard'),expert:T('Бот, експерт','Bot, expert')};
  return [el('ul',{className:'profile-history'},...p.matches.map(m=>el('li',{className:m.won?'won':'lost'},
   el('b',{textContent:m.won?T('Перемога','Victory'):T('Поразка','Defeat')}),
   el('span',{textContent:m.mode==='online'?m.opponent||T('Гість','Guest'):LEVEL[m.level]||T('Бот','Bot')}),
   el('span',{className:'num',textContent:m.kills+' : '+m.enemy,title:T('Знищено Героїв','Heroes defeated')}),
   el('span',{className:'num points',textContent:signed(m.xp),title:T('Очки','Points')}),
   el('time',{dateTime:m.at,textContent:when.format(new Date(m.at))}))))];
 }

 // ---------- нагороди ----------
 function awards(p){
  const reward=(id,t)=>Object.entries(P.looks).flatMap(([kind,l])=>l.map(x=>({kind,...x}))).find(x=>Array.isArray(x.need)&&x.need[0]===id&&x.need[1]===t);
  const rows=P.awards.map(a=>{
   const t=P.tier(p,a.id),have=P.count(p,a.id),goal=a.steps[t],next=goal&&reward(a.id,t+1);
   return el('li',{},L.badge(a.id,t),el('div',{className:'award-text'},el('b',{textContent:L.name(a)}),el('small',{textContent:T(a.ukHow,a.enHow)}),
     el('div',{className:'award-bar'},el('progress',{max:goal||a.steps[2],value:Math.min(have,goal||have),'aria-label':L.name(a)}),el('span',{textContent:goal?number(have)+' / '+number(goal):number(have)}))),
    next?gift(next,p,T('за ступінь ','for tier ')+L.ROMAN[t+1]):el('small',{className:'award-done',textContent:T('Зібрано все','Complete')}));
  });
  const more=who?[]:ahead(p).slice(0,6);
  return [el('ul',{className:'award-list'},...rows),more.length?el('h3',{textContent:T('За наступні рівні','For the next levels')}):null,more.length?el('div',{className:'pf-gifts'},...more.map(x=>gift(x,p))):null];
 }

 // ---------- оформлення ----------
 const lock=lineIcon('class="look-lock"','<path d="M5 13a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2zM8 11V7a4 4 0 1 1 8 0v4"/>',2.4);
 const partName={avatar:['Портрет','Portrait'],frame:['Рамка','Frame'],banner:['Фон','Background'],title:['Титул','Title'],badges:['Значки','Badges']};
 // Змінюємо одразу на екрані, на сервер летить одним запитом (account.js). Список не перемальовуємо: кнопка під курсором лишається на місці
 function wear(change){
  error='';try{A.wear(change);}catch(e){error=e.message;}
  mark();
 }
 function mark(){
  const p=A.profile;if(!p)return;
  body.querySelector('.pf-top')?.replaceWith(top(p));
  body.querySelectorAll('[data-look]').forEach(b=>b.setAttribute('aria-pressed',String(worn(p,b.dataset.look,b.dataset.id))));
  const note=body.querySelector('.profile-error');if(note)note.textContent=error?text(error):'';
 }
 const worn=(p,kind,id)=>kind==='avatar'?(p.avatar||'')===id:kind==='badges'?P.badges(p).includes(id):(p.look?.[kind]||'')===id;
 // Закрите видно, але тьмяне й під замком: натиснеш — вікно скаже, за що воно відкривається
 function option(p,kind,x,view,cls=''){
  const open=P.open(p,x),name=L.name(x),b=el('button',{type:'button',className:'look '+cls+(open?'':' look-shut'),'data-look':kind,'data-id':x.id,'aria-pressed':String(worn(p,kind,x.id)),onclick:()=>open?wear({[kind]:x.id}):tell(name,x)},
   view,el('span',{className:'look-name',textContent:name}));
  if(!open){const n=el('small',{});n.innerHTML=lock;n.append(L.need(x,true));b.append(n);}
  return b;
 }
 function tell(name,x){const note=body.querySelector('.pf-note');if(!note)return;note.textContent=T('«','“')+name+T('»: ','”: ')+(Array.isArray(x.need)?(a=>T(a.ukHow,a.enHow)+', '+number(P.count(A.profile,a.id))+' / '+number(a.steps[x.need[1]-1]))(L.awardOf(x.need[0])):T('відкриється на рівні ','unlocks at level ')+x.need)+'.';}
 const looks={
  avatar(p){
   const mine=id=>avatar({nick:p.nick,avatar:id,look:{color:p.look?.color}},'mid'),letter={id:'',uk:'Літера',en:'Letter'};
   const swatch=c=>{const b=el('button',{type:'button',className:'look-color','data-look':'color','data-id':c.id,'aria-pressed':String(worn(p,'color',c.id)),'aria-label':L.name(c),title:L.name(c),onclick:()=>{wear({color:c.id});body.querySelectorAll('.look-ink .avatar-face').forEach(f=>{f.style.setProperty('--paper',c.hex||'');if(!c.hex)f.style.removeProperty('--paper');if(!f.classList.contains('has-art'))f.classList.toggle('on-color',!!c.hex);});}});b.style.setProperty('--paper',c.hex||'#fff');return b;};
   return [el('div',{className:'look-colors',role:'group','aria-label':T('Колір тла','Background colour')},el('span',{textContent:T('Колір тла','Background colour')}),...P.looks.color.map(swatch)),
    el('div',{className:'look-grid look-ink'},...[letter,...L.heroes.map(id=>({id,uk:LBRules.cards[id].name,en:text(LBRules.cards[id].name)}))].map(x=>option(p,'avatar',x,mine(x.id)))),
    el('h3',{textContent:T('Кольорові портрети','Colour portraits')}),
    el('div',{className:'look-grid'},...P.looks.avatar.map(x=>option(p,'avatar',x,mine(x.id))))];
  },
  frame:p=>[el('div',{className:'look-grid look-frames'},...P.looks.frame.map(x=>option(p,'frame',x,avatar({nick:p.nick,avatar:p.avatar,look:{color:p.look?.color,frame:x.id}},'mid'))))],
  banner:p=>[el('div',{className:'look-wide'},...P.looks.banner.map(x=>option(p,'banner',x,L.banner(el('span',{className:'look-banner'}),x.id))))],
  title:p=>[el('div',{className:'look-list'},...P.looks.title.map(x=>option(p,'title',x,null)))],
  badges(p){
   const have=P.awards.filter(a=>P.tier(p,a.id));
   if(!have.length)return [el('p',{className:'profile-empty',textContent:T('Значків ще немає. Перший дають, наприклад, за три перемоги поспіль: усі — у розділі «Нагороди».','No badges yet. Win three games in a row to get your first one: see them all under “Awards”.')})];
   return [el('p',{textContent:T('Обери до трьох: їх видно у твоєму профілі.','Pick up to three to show on your profile.')}),
    el('div',{className:'look-grid'},...have.map(a=>el('button',{type:'button',className:'look','data-look':'badges','data-id':a.id,'aria-pressed':String(worn(p,'badges',a.id)),onclick:()=>{
     const now=P.badges(A.profile),on=now.includes(a.id);wear({badges:on?now.filter(id=>id!==a.id):[...now,a.id].slice(-3)});}},L.badge(a.id,P.tier(p,a.id)),el('span',{className:'look-name',textContent:L.name(a)}))))];
  }
 };
 function style(p){
  return [el('div',{className:'pf-style'},
   el('div',{className:'split-nav',role:'group','aria-label':T('Що змінити','What to change')},...Object.keys(partName).map(id=>button(T(...partName[id]),()=>{part=id;draw();},{className:'split-tab','aria-current':String(part===id),'data-key':'part-'+id}))),
   el('div',{className:'pf-items'},alertLine(),...looks[part](p)),el('p',{className:'pf-note',role:'status'}))];
 }

 // ---------- вікно ----------
 const PAGES={about:['Огляд','Overview',about],style:['Оформлення','Style',style],awards:['Нагороди','Awards',awards],games:['Партії','Games',games]};
 function go(next){page=next;error='';draw();}
 function profileView(p){
  if(who&&!['about','awards'].includes(page))page='about';
  const wait=who?0:A.waiting;
  return [top(p),
   el('div',{className:'profile-tabs pf-tabs',role:'group','aria-label':T('Розділи профілю','Profile sections')},...Object.entries(PAGES).filter(([id])=>!who||id==='about'||id==='awards').map(([id,[uk,en]])=>button(T(uk,en),()=>go(id),{'aria-pressed':String(page===id),'data-key':id}))),
   el('div',{className:'pf-page page-'+page},
    page==='style'?null:alertLine(),
    wait&&page!=='style'?el('p',{className:'profile-empty',textContent:T('Ще не надіслано партій: ','Games not sent yet: ')+wait+T('. Надішлемо, коли з’явиться зв’язок.','. They will be sent once you are back online.')}):null,
    ...PAGES[page][2](p).filter(Boolean))];
 }
 let shown='';
 function draw(){
  const p=who||A.profile,key=[!!p,who?.nick,page,part].join(),old=dlg.querySelector('.pf-items,.pf-page'),at=key===shown?old?.scrollTop||0:0,focus=dlg.contains(document.activeElement)&&document.activeElement.dataset?.key;
  shown=key;dlg.dataset.page=p?'profile':'auth';
  title.textContent=!p?T('Акаунт','Account'):who?T('Профіль гравця','Player profile'):T('Профіль','Profile');close.textContent=T('Закрити','Close');
  const setup=()=>[el('p',{textContent:T('Сервер ще не підключено. Грати можна й без акаунта.','The server is not connected yet. You can play without an account.')})];
  body.replaceChildren(...(p?profileView(p):A.ready?authForm():setup()).filter(Boolean));
  if(at)dlg.querySelector('.pf-items,.pf-page').scrollTop=at;
  if(focus)dlg.querySelector(`[data-key="${focus}"]`)?.focus({preventScroll:true});
 }
 function show(at='about',what){who=null;page=at;if(what)part=what;tab='login';error='';draw();if(!dlg.open)dlg.showModal();dlg.tabIndex=-1;dlg.focus();/* щоб «Закрити» не підсвічувалась одразу при відкритті */}
 menuButton.onclick=()=>{
  show();
  if(A.profile)A.refresh().catch(e=>{error=e.message;}).finally(()=>{if(dlg.open&&!busy&&!who&&page!=='style')draw();});
  else dlg.querySelector('.profile-pick,[name=nick]')?.focus();
 };
 // Профіль іншого гравця: спершу те, що вже відомо з «Топу», далі — усе
 async function visit(nick){if(nick===A.profile?.nick)return show();const p=await A.card(nick);who=p;page='about';error='';draw();if(!dlg.open)dlg.showModal();}
 window.LBProfile={show,visit};
 // профіль міг оновитися у фоні (надіслано партію): форму входу не чіпаємо, щоб не стерти введене, а в «Оформленні» міняємо лише вибране
 document.addEventListener('lineborn-account-change',()=>{if(!dlg.open||busy||who||!A.profile)return;if(page==='style'&&dlg.dataset.page==='profile')mark();else draw();});
 document.addEventListener('lineborn-look-failed',e=>{error=e.detail;if(dlg.open&&!who&&A.profile)mark();});
 document.addEventListener('lineborn-language-change',()=>{if(dlg.open)draw();});
})();
