// Навчальна гра: справжня партія з готовими картками. Кожен крок пояснює одне правило й дозволяє лише потрібну дію, бот ходить за сценарієм.
// Правила ті самі (server/model.js): якщо вони зміняться, числа в поясненнях і хід сценарію треба перевірити.
// Пояснення показує плашка підказок (#gameHints, menu.js), запускає вікно «Обери режим» (modes.js) або Налаштування → «Правила та підказки».
window.LBTutorial=(function(){
 const enemySlot=p=>'.opponent .slot[data-position="'+p+'"]',card=id=>'#hand [data-card-id="'+id+'"]';
 const hover=()=>phoneScreen.matches?'Торкнись Зброї':'Наведи курсор на Зброю';
 // title, text — пояснення; at — що воно показує; from → at — куди тягнути; act — єдина дозволена дія (без неї — кнопка «Далі»); bot — чекаємо хід бота
 const steps=[
  {title:'Мета гри',at:'#scorePanel',text:'Знищ 9 Героїв противника або випередь його на 4. Рахунок завжди видно тут.'},
  {title:'Твоя рука',at:'#hand',text:'Сині картки — Герої та Зброя, помаранчеві — Item. На початку кожного свого ходу ти автоматично береш нові.'},
  {title:'Постав Героя',from:card('frost:0'),at:'#hero1',act:{type:'play',id:'frost:0',zone:'hero1'},text:'Перетягни Інія на підсвічене місце. ХП — здоров’я Героя: скінчиться воно — Героя знищено.'},
  {title:'Другий Герой',from:card('stickman:0'),at:'#hero2',act:{type:'play',id:'stickman:0',zone:'hero2'},text:'За хід можна викласти двох Героїв. Постав поруч Гобліна. Третє місце, P1, — для Героїв зі 110+ ХП, воно відкриється з 3-го циклу.'},
  {title:'Зброя',from:card('sword:0'),at:'#weapon1',act:{type:'play',id:'sword:0',zone:'weapon1'},text:'Герой б’є, лише коли поруч є Зброя. ХіТ — шкода від удару. Дай Інію Льодяний Меч: це його власна Зброя, тож разом вони мають бонус — БЗ.'},
  {title:'Ще одна Зброя',from:card('stick:0'),at:'#weapon2',act:{type:'play',id:'stick:0',zone:'weapon2'},text:'Дротики — Зброя Гобліна. Зазвичай за хід ставлять одну Зброю, а в перший хід — дві.'},
  {title:'Заверши хід',at:'#endTurn',act:{type:'end'},text:'Хто ходить першим, у свій перший хід не атакує, тож поки це все. Натисни «Завершити хід».'},
  {title:'Хід бота',at:'#phaseBar',bot:true,text:'Бот теж ставить Героїв і Зброю, а тоді б’є. Дивись, що станеться з твоїми Героями.'},
  {title:'Шкода',at:'#hero1',text:'Летюча Миша вдарила Інія на 35 ХіТ: було 90 ХП, лишилось 55. Поранений Герой б’є так само сильно.'},
  {title:'Дебаф',at:'#hero2',text:'Ключник приспав Гобліна. Герой із міткою «Сон» не може атакувати. Є ще Замороження, Шок і Отрута: що робить кожен ефект, написано в кружечку «i» над Героєм.'},
  {title:'Item проти дебафу',from:card('cleanse:0'),at:'#hero2',act:{type:'item',id:'cleanse:0',targetId:'stickman:0'},text:'Античар знімає негативний ефект. Перетягни його на Гобліна. Item не займає місця на полі, після використання він іде у смітник.'},
  {title:'Бонус Зброї',at:()=>targetChoice?enemySlot('P3'):'#weapon1',act:{type:'bonus',zone:'weapon1',target:'hero2'},text:()=>targetChoice?'Тепер натисни Ключника. БЗ заморозить його, і у свій хід він не зможе атакувати.':hover()+' Інія й натисни кружечок зі сніжинкою. Це БЗ — особливий бонус, він працює лише поруч зі своїм Героєм, один раз за хід.'},
  {title:'Підсиль удар',from:card('pepper:0'),at:'#hero2',act:{type:'item',id:'pepper:0',targetId:'stickman:0'},text:'Перчик дає наступній атаці +10 ХіТ, а після неї забирає в Героя 10 ХП. Перетягни його на Гобліна.'},
  {title:'Атака',from:'#hero1',at:enemySlot('P2'),act:{type:'attack',zone:'hero1',target:'hero1'},text:'Перетягни Інія на Летючу Мишу, Зброя полетить разом із ним. 50 ХП − 30 ХіТ = 20 ХП.'},
  {title:'Друга атака',from:'#hero2',at:enemySlot('P2'),act:{type:'attack',zone:'hero2',target:'hero1'},text:'За хід атакують двоє Героїв, кожен один раз. Повторний удар по тій самій цілі вдвічі слабший: (30 + 10) / 2 = 20. Якраз досить, щоб її знищити!'},
  {title:'Перше знищення',at:'#endTurn',act:{type:'end'},text:'Летюча Миша та її Зброя пішли у смітник, рахунок 1 : 0. Після двох атак дій уже немає. У звичайній грі хід тоді завершується сам, а зараз заверши його кнопкою.'},
  {title:'Хід бота',at:'#phaseBar',bot:true,text:'Ключник заморожений і не може атакувати. Бот лише виставить нового Героя.'},
  {title:'Фази',at:'#phaseToken',text:'Цикл — це три фази. У третій береш одразу дві картки. У фазах 1 і 3 є ще спеціальна дія: відправити Героя відпочити, замінити його або скинути картку.'},
  {title:'Віднови ХП',from:card('helper:0'),at:'#hero1',act:{type:'item',id:'helper:0',targetId:'frost:0'},text:'Хелпер відновлює 30 ХП. Перетягни його на пораненого Інія.'},
  {title:'Отрута',at:()=>targetChoice?enemySlot('P2'):'#weapon2',act:{type:'bonus',zone:'weapon2',target:'hero1'},text:()=>targetChoice?'Натисни Хмаринку. Отруєний Герой втрачає 5 ХП на початку кожного свого ходу.':hover()+' Гобліна й натисни кружечок із краплею.'},
  {title:'Комбінація класів',from:'#hero2',at:enemySlot('P2'),act:{type:'attack',zone:'hero2',target:'hero1'},text:'У кожного Героя є клас. Гоблін (Attack) та Іній (Control) разом дають комбінацію «Полювання»: +5 ХіТ по Герою з дебафом. Удар Гобліном: 55 − 35 = 20 ХП.'},
  {title:'Добий отрутою',from:'#hero1',at:enemySlot('P2'),act:{type:'attack',zone:'hero1',target:'hero1'},text:'Тепер Інієм по тій самій цілі: 30 / 2 = 15. У Хмаринки лишиться 5 ХП — рівно стільки забере отрута.'},
  {title:'Заверши хід',at:'#endTurn',act:{type:'end'},text:'Заверши хід і подивись, що зробить отрута.'},
  {title:'Отрута діє',at:'#scorePanel',done:true,text:'Отрута добила Хмаринку на початку ходу бота. Рахунок 2 : 0!'}
 ];
 const botTurns=[
  [{type:'play',id:'bat:0',zone:'hero1'},{type:'play',id:'blasters:0',zone:'weapon1'},{type:'play',id:'keykeeper:0',zone:'hero2'},{type:'play',id:'key:0',zone:'weapon2'},{type:'bonus',zone:'weapon2',target:'hero2',targetId:'stickman:0'},{type:'attack',zone:'hero1',target:'hero1',targetId:'frost:0'},{type:'end'}],
  [{type:'play',id:'cloud:0',zone:'hero1'},{type:'end'}],[]
 ];
 function setUp(){
  const m=LBRules.match(0,[],false,false),[me,bot]=m.players;m.log=[];
  me.hand=['frost:0','stickman:0','sword:0','stick:0','cleanse:0','pepper:0','sadboy:0'];me.deck=['book:0','helper:0','icecream:0','creamsword:0','golem:0','stone:0','fireelement:0','owl:0','scaryeye:0','feather:0','slime:0','sneeze:0'];
  bot.hand=['bat:0','keykeeper:0','blasters:0','key:0','cloud:0','hunter:0'];bot.deck=['knife:0','shockers:0','farmer:0','scythe:0','feather:0','golem:0','fireelement:0','mirror:0','what:0','die:0','stone:0','owl:0'];
  return m;
 }

 let run=null,timer=0,dot=null,flight=null,shown='';
 const on=()=>!!run&&run.match===testMatch&&botMode,step=()=>steps[run.at];
 const value=v=>typeof v==='function'?v():v,find=v=>document.querySelector(value(v));
 const fits=(a,want)=>Object.keys(want).every(k=>a[k]===undefined&&k!=='type'&&k!=='zone'||a[k]===want[k]);
 // Що дозволено зараз: лише дія цього кроку. «itemStart» — Item кинули просто на стіл, далі гра спитає, на кого
 const allowed=a=>{const want=step().act;return !!want&&(fits(a,want)||a.type==='itemStart'&&want.type==='item'&&a.id===want.id);};

 function show(){
  const s=step(),bubble=$('gameHints'),text=value(s.text);
  $('hintTitle').textContent=(run.at+1)+' / '+steps.length+' · '+shownText(s.title);$('hintText').textContent=text;
  $('nextHint').hidden=!!s.act||!!s.bot;$('nextHint').textContent=s.done?'Завершити навчання':'Далі';$('dismissHints').textContent='Вийти';
  if(bubble.hidden||shown!==run.at+text){const fresh=bubble.hidden;bubble.hidden=false;shown=run.at+text;if(!motionReduced.matches)bubble.animate(fresh?[{opacity:0,transform:'translateY(8px) scale(.96)'},{opacity:1,transform:'none'}]:[{opacity:.35},{opacity:1}],{duration:260,easing:'ease-out'});}
  point();place();
 }
 // Підсвітити місце й показати рухом, куди тягнути
 function point(){
  const s=step(),target=find(s.at);
  const from=s.act&&s.from&&find(s.from);
  document.querySelectorAll('.tutor-target').forEach(e=>{if(e!==target)e.classList.remove('tutor-target');});target?.classList.add('tutor-target');
  document.querySelectorAll('#hand .card').forEach(e=>e.classList.toggle('action-ready',e===from)); // світиться лише картка цього кроку, а не всі, якими взагалі можна ходити
  const busy=dragActive||dragHoming||!target||document.querySelector('dialog[open]');
  if(!from||busy){stopPoint();return;}
  const mid=e=>{const r=e.closest('#hand')?LBHand.rect(e):e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];},a=mid(from),b=mid(target),key=[...a,...b].map(Math.round).join();
  if(dot?.dataset.key===key)return;
  stopPoint();dot=make('i');dot.id='tutorPath';dot.dataset.key=key;document.body.append(dot);
  const at=([x,y],scale,opacity)=>({transform:`translate(${x}px,${y}px) scale(${scale})`,opacity});
  if(motionReduced.matches)Object.assign(dot.style,at(b,1,1));
  else flight=dot.animate([at(a,1.5,0),{...at(a,1,1),offset:.16},{...at(a,.8,1),offset:.26,easing:'cubic-bezier(.45,0,.3,1)'},{...at(b,.8,1),offset:.74},{...at(b,1.4,0),offset:.88},at(b,1.4,0)],{duration:2100,iterations:Infinity});
 }
 function stopPoint(){flight?.cancel();flight=null;dot?.remove();dot=null;}
 // Плашка стає поруч із тим, що показує, але не закриває ні картку, яку тягнуть, ні місце, куди її ставлять
 function place(){
  const bubble=$('gameHints'),s=step(),target=find(s.at);if(!target||bubble.hidden)return;
  const box=e=>e.getBoundingClientRect(),t=box(target),w=bubble.offsetWidth,h=bubble.offsetHeight,gap=14,keep=[t,s.from&&find(s.from)&&box(find(s.from)),actionRing.isOpen()&&$('actionRing')&&box($('actionRing'))].filter(Boolean);
  const cx=t.left+t.width/2-w/2,cy=t.top+t.height/2-h/2;
  const spots=[[t.left-w-gap,cy],[t.right+gap,cy],[cx,t.top-h-gap],[cx,t.bottom+gap],[t.right+gap,t.top-h],[t.left-w-gap,t.top-h],[innerWidth/2-w/2,innerHeight/2-h/2],[innerWidth-w-gap,innerHeight/2-h/2],[gap,innerHeight/2-h/2],[innerWidth/2-w/2,gap]];
  let best=null;
  for(const [x0,y0] of spots){
   const x=Math.max(10,Math.min(x0,innerWidth-w-10)),y=Math.max(10,Math.min(y0,innerHeight-h-10));
   const cover=keep.reduce((n,r)=>n+Math.max(0,Math.min(x+w,r.right+8)-Math.max(x,r.left-8))*Math.max(0,Math.min(y+h,r.bottom+8)-Math.max(y,r.top-8)),0);
   const cost=cover*50+Math.hypot(x+w/2-t.left-t.width/2,y+h/2-t.top-t.height/2);
   if(!best||cost<best.cost)best={x,y,cost};
  }
  bubble.style.left=best.x+'px';bubble.style.top=best.y+'px';
 }
 function nudge(){
  say('Спершу зроби те, що в підказці.');const b=$('gameHints');b.classList.add('tutor-nudge');setTimeout(()=>b.classList.remove('tutor-nudge'),500);
  if(!motionReduced.matches)b.animate([{translate:'0 0'},{translate:'-7px 0'},{translate:'7px 0'},{translate:'-4px 0'},{translate:'0 0'}],{duration:320});
 }
 function go(){run.at++;render();}

 function start(){
  LBWindows.closeAll();clearTargeting();stopBot();
  testMatch=setUp();run={match:testMatch,at:0,turn:0,move:0};selected=null;syncTest();botMode=true;shown='';
  startTest();render();say('');
  clearInterval(timer);timer=setInterval(()=>{if(!on()||$('gameView').hidden)return stop();show();},180); // картки рухаються, вікно міняє розмір, гравець обирає ціль — плашка й вказівник ідуть за ними
 }
 function stop(){
  clearInterval(timer);stopPoint();if(!run)return;run=null;
  $('gameHints').hidden=true;$('nextHint').hidden=false;$('dismissHints').textContent='Закрити';document.querySelectorAll('.tutor-target').forEach(e=>e.classList.remove('tutor-target'));
 }

 // ---------- кінець ----------
 const done=make('dialog');done.id='tutorDone';done.setAttribute('aria-label','Навчання завершено');
 done.innerHTML='<h2>Навчання завершено!</h2><p>Тепер ти знаєш головне:</p><ul><li>За хід — до двох Героїв, одна Зброя й дві атаки.</li><li>Своя Зброя поруч із Героєм дає БЗ, а Item допомагають у будь-якій фазі.</li><li>Дебафи не дають атакувати або забирають ХП. Знімають їх Античар і лікування.</li></ul><p>Далі відкриєш бонуси Героїв, Зону Відпочинку й комбінації класів: усе це є в «Правилах гри».</p><div class="win-actions"><button type="button" id="tutorPlay" class="win-main">Грати з ботом</button><button type="button" id="tutorRules">Правила гри</button><button type="button" id="tutorMenu">До меню</button></div>';
 document.body.append(done);
 const leave=()=>{stop();stopBot();LBWindows.closeAll();menuOpen();};
 $('tutorPlay').onclick=()=>{leave();$('botGame').click();};$('tutorMenu').onclick=leave;$('tutorRules').onclick=()=>$('rulesDialog').showModal();
 done.addEventListener('cancel',e=>{e.preventDefault();leave();});
 function finish(){prefs.hints=false;savePrefs();stopPoint();$('gameHints').hidden=true;clearInterval(timer);clearTimeout(botTimer);botTimer=null;done.showModal();} // звичайний огляд столу після навчання вже не потрібен

 // ---------- вплетення в гру ----------
 const can=canDo;canDo=function(a){return (!on()||allowed(a))&&can(a);};
 const why=whyNot;whyNot=function(a){return on()&&!allowed(a)?'Спершу зроби те, що в підказці.':why(a);};
 const act=testAction;
 testAction=function(a){
  if(!on())return act(a);
  if(!phaseState.myTurn||!allowed(a))return nudge();
  try{LBRules.act(testMatch,0,a);}catch(e){return say(e.message);}
  selected=null;syncTest();go();say('');
 };
 const move=botMove;
 botMove=function(){
  if(!on())return move();
  const list=botTurns[run.turn]||[],a=list[run.move];botTimer=null;if(!a)return;
  botTimer=setTimeout(()=>{ // повільніше за звичайного бота, щоб устигнути роздивитися
   botTimer=null;if(!on())return;
   LBRules.act(testMatch,1,a);run.move++;if(a.type==='end'){run.turn++;run.move=0;run.at++;}
   syncTest();render();
  },run.move?750:1300);
 };
 const draw=render;
 render=function(){draw.apply(this,arguments);if(on()&&!$('gameView').hidden)show();};
 const next=$('nextHint').onclick,close=$('dismissHints').onclick;
 $('nextHint').onclick=()=>!on()?next():step().done?finish():go();
 $('dismissHints').onclick=()=>on()?$('menuButton').click():close();
 new MutationObserver(()=>{if($('gameView').hidden)stop();}).observe($('gameView'),{attributes:true,attributeFilter:['hidden']});
 document.addEventListener('lineborn-language-change',()=>{if(on())show();});
 $('tutorialGame').onclick=start;
 return {on,place,start,steps};
})();
