// Кнопка «Профіль» у головному меню та її вікно: вхід / реєстрація, рівень, статистика, історія партій, аватар.
(function(){
 const A=window.LBAccount,T=(uk,en)=>window.LBLocale?.t(uk,en)??uk;
 const el=(tag,props={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(props))if(k in e)e[k]=v;else e.setAttribute(k,v);e.append(...kids.filter(x=>x!=null));return e;};
 const menuButton=el('button',{id:'profileButton',type:'button',textContent:'Профіль'});
 document.getElementById('settingsButton').before(menuButton);

 // тексти вікна перемальовуються при зміні мови самі (T), тож автоперекладач сюди не заходить і не зачіпає ніки
 const dlg=el('dialog',{id:'profileDialog','data-no-translate':'','aria-labelledby':'profileTitle'}),title=el('h2',{id:'profileTitle'}),close=el('button',{type:'button',className:'profile-close'}),body=el('div',{id:'profileBody'});
 dlg.append(el('div',{className:'dialog-head'},title,close),body);document.body.append(dlg);
 close.onclick=()=>dlg.close();

 let view='main',tab='login',busy=false,error='',draftNick='',focusPass=false,keep=true;
 const text=(uk,en)=>(window.LBLocale?.translate(uk))||en||uk;
 const heroes=Object.entries(LBRules.cards).filter(([,c])=>c.type==='hero');
 function avatar(p,cls){
  const c=LBRules.cards[p.avatar],box=el('span',{className:'profile-avatar '+cls});
  if(c?.type==='hero')box.append(el('img',{src:''+c.art,alt:''}));else box.textContent=p.nick[0].toUpperCase();
  return box;
 }
 window.LBProfile={el,avatar}; // спільне з вікном «Топ гравців» (leaders.js)
 async function run(job){
  if(busy)return;busy=true;error='';draw();
  try{await job();}catch(e){error=e.message;}
  busy=false;draw();
  if(focusPass){focusPass=false;dlg.querySelector('[name=pass]')?.focus();}
 }
 // акаунти, запам'ятовані на цьому комп'ютері: вхід одним натисканням
 function knownList(){
  if(!A.known.length)return null;
  return el('div',{className:'profile-known'},el('h3',{textContent:T('Збережені акаунти','Saved accounts')}),el('ul',{},...A.known.map(x=>el('li',{},
   el('button',{type:'button',className:'profile-pick',disabled:busy,'aria-label':T('Увійти як ','Log in as ')+x.nick,onclick:()=>run(async()=>{
    try{await A.resume(x.nick);view='main';}catch(e){if(e.code==='password'){draftNick=x.nick;focusPass=true;}throw e;}})},avatar(x,'small'),el('b',{textContent:x.nick})),
   el('button',{type:'button',className:'danger',disabled:busy,textContent:T('Забути','Forget'),'aria-label':T('Забути акаунт ','Forget account ')+x.nick,title:T('Прибрати з цього пристрою. Сам акаунт залишиться.','Remove from this device. The account itself is kept.'),onclick:()=>{A.forget(x.nick);error='';draw();}})))));
 }
 const alertLine=()=>el('p',{className:'profile-error',role:'alert',textContent:error?text(error):''});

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
  form.onsubmit=e=>{e.preventDefault();draftNick=nick.value.trim();const p=pass.value;run(async()=>{await (reg?A.register:A.login)(draftNick,p,keep);keep=true;draftNick='';view='main';});};
  return [reg?null:knownList(),tabs,form];
 }

 function statsTable(p){
  const rows=[[T('Проти бота','Versus bot'),p.bot],[T('Онлайн','Online'),p.online],[T('Разом','Total'),{wins:p.bot.wins+p.online.wins,losses:p.bot.losses+p.online.losses}]];
  const head=['',T('Партії','Games'),T('Перемоги','Wins'),T('Поразки','Losses'),T('% перемог','Win rate')];
  return el('table',{className:'profile-stats'},el('thead',{},el('tr',{},...head.map(t=>el('th',{scope:'col',textContent:t})))),
   el('tbody',{},...rows.map(([name,s])=>{const n=s.wins+s.losses;return el('tr',{},el('th',{scope:'row',textContent:name}),...[n,s.wins,s.losses,n?Math.round(s.wins/n*100)+'%':'—'].map(v=>el('td',{textContent:v})));})));
 }
 function history(p){
  if(!p.matches.length)return el('p',{className:'profile-empty',textContent:T('Тут з’являться твої партії з ботом і онлайн.','Your bot and online games will appear here.')});
  const when=new Intl.DateTimeFormat(T('uk-UA','en-GB'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  return el('ul',{className:'profile-history'},...p.matches.map(m=>el('li',{className:m.won?'won':'lost'},
   el('b',{textContent:m.won?T('Перемога','Victory'):T('Поразка','Defeat')}),
   el('span',{textContent:m.mode==='online'?m.opponent||T('Гість','Guest'):T('Бот','Bot')}),
   el('span',{className:'num',textContent:m.kills+' : '+m.enemy,title:T('Знищено Героїв','Heroes defeated')}),
   el('span',{className:'num',textContent:'+'+m.xp+' '+T('досвіду','XP')}),
   el('time',{dateTime:m.at,textContent:when.format(new Date(m.at))}))));
 }
 function profileView(p){
  const l=A.level(p.xp),wait=A.waiting;
  const face=el('button',{type:'button',className:'profile-face',disabled:busy,'aria-label':T('Змінити аватар','Change avatar'),title:T('Змінити аватар','Change avatar'),onclick:()=>{view='avatars';error='';draw();}},avatar(p,'big'));
  return [
   el('div',{className:'profile-top'},face,el('div',{className:'profile-who'},
    el('strong',{className:'profile-nick',textContent:p.nick}),
    el('div',{className:'profile-level'},el('b',{textContent:T('Рівень ','Level ')+l.n}),el('span',{textContent:l.into+' / '+l.need+' '+T('досвіду','XP')})),
    el('progress',{max:l.need,value:l.into,'aria-label':T('Досвід до наступного рівня','XP to the next level')}))),
   alertLine(),
   wait?el('p',{className:'profile-empty',textContent:T('Ще не надіслано партій: ','Games not sent yet: ')+wait+T('. Надішлемо, коли з’явиться зв’язок.','. They will be sent once you are back online.')}):null,
   el('h3',{textContent:T('Статистика','Statistics')}),statsTable(p),
   el('p',{className:'profile-kills'},T('Знищено Героїв: ','Heroes defeated: '),el('b',{textContent:p.kills})),
   el('h3',{textContent:T('Останні партії','Recent games')}),history(p),
   el('button',{type:'button',className:'danger',disabled:busy,textContent:T('Вийти з акаунта','Log out'),onclick:()=>run(async()=>{await A.logout();tab='login';})})
  ];
 }
 function avatarView(p){
  return [el('p',{textContent:T('Обери Героя для аватара.','Choose a Hero for your avatar.')}),alertLine(),
   el('div',{className:'profile-avatars'},...heroes.map(([k,c])=>{const name=text(c.name);return el('button',{type:'button',disabled:busy,'aria-label':name,title:name,'aria-pressed':String(p.avatar===k),onclick:()=>run(async()=>{await A.setAvatar(k);view='main';})},avatar({avatar:k,nick:'?'},'mid'));})),
   el('button',{type:'button',className:'profile-back',disabled:busy,textContent:T('Назад','Back'),onclick:()=>{view='main';error='';draw();}})];
 }
 function draw(){
  const p=A.profile;if(!p)view='main';
  title.textContent=!p?T('Акаунт','Account'):view==='avatars'?T('Аватар','Avatar'):T('Профіль','Profile');close.textContent=T('Закрити','Close');
  const setup=()=>[el('p',{textContent:T('Сервер ще не підключено. Грати можна й без акаунта.','The server is not connected yet. You can play without an account.')})];
  body.replaceChildren(...(p?(view==='avatars'?avatarView(p):profileView(p)):A.ready?authForm():setup()).filter(Boolean));
 }
 menuButton.onclick=()=>{
  view='main';tab='login';error='';draw();dlg.showModal();dlg.tabIndex=-1;dlg.focus();/* щоб «Закрити» не підсвічувалась одразу при відкритті */
  if(A.profile)A.refresh().catch(e=>{error=e.message;}).finally(()=>{if(dlg.open&&!busy)draw();});
  else dlg.querySelector('.profile-pick,[name=nick]')?.focus();
 };
 // профіль міг оновитися у фоні (надіслано партію): форму входу не чіпаємо, щоб не стерти введене
 document.addEventListener('lineborn-account-change',()=>{if(dlg.open&&!busy&&A.profile)draw();});
 document.addEventListener('lineborn-language-change',()=>{if(dlg.open)draw();});
})();
