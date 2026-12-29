// Гральний кубик: 3D-кидок для БЗ «Гральний Кубик» та Item «Жертва». Число, як і раніше, визначають правила (server/model.js), тут лише показ.
// Свій кидок — вікно з кнопкою «Кинути»; кидок противника — маленький кубик збоку, його кличе motion.js. Модель і рендер — public/dice/.
window.LBDice=(function(){
 const dlg=document.createElement('dialog');dlg.id='diceDialog';
 dlg.innerHTML=`<h2 id="diceTitle"></h2><p id="diceText"></p><ol id="diceFaces"></ol><div id="diceStage"></div>
  <p id="diceResult" role="status" aria-live="polite"></p>
  <div class="win-actions"><button id="diceThrow" type="button" class="win-main">Кинути</button><button id="diceCancel" type="button">Скасувати</button></div>`;
 document.body.append(dlg);

 // ---------- кубик ----------
 // Один на всю гру: полотно переходить між вікном і плашкою, тож модель завантажується раз — перед першим кидком
 const FRONT=.66,LAND=[64,96,122].map(frame=>frame/144); // кут камери, з якого грань видно рівно; миті анімації, коли кубик б'ється об стіл
 const canvas=document.createElement('canvas'),options={};canvas.setAttribute('aria-hidden','true');
 let loading=null,run=0,turning=0;
 const getDie=()=>loading??=LinebornD6.create(canvas,'dice/Lineborn-D6.glb',options).catch(e=>{console.error('Кубик:',e);return null;}); // null — без WebGL гра покаже лише число
 const wait=ms=>new Promise(done=>setTimeout(done,ms));
 // Доки гравець не кинув, кубик поволі обертається; з кидком камера плавно стає на місце
 function turn(die,ms=0){
  cancelAnimationFrame(turning);const from=die.angle,to=FRONT+Math.ceil((from-FRONT)/(Math.PI*2))*Math.PI*2,start=performance.now();
  const step=now=>{
   const t=Math.max(0,now-start),k=ms?Math.min(1,t/ms):0;die.angle=ms?from+(to-from)*(1-(1-k)**3):from+t*.0007;die.redraw();
   if(k<1)turning=requestAnimationFrame(step);else die.angle=FRONT;
  };
  turning=requestAnimationFrame(step);
 }
 async function roll(face,ms,volume){
  const id=++run,die=await getDie();if(id!==run)return;
  if(!die||motionReduced.matches){die?.show(face);window.LBSound?.play('dice-land',{volume});return wait(250);} // анімації вимкнено: одразу результат
  options.durationMs=ms;die.cancel();turn(die,ms*.6);
  window.LBSound?.play('dice-throw',{volume});LAND.forEach((at,i)=>window.LBSound?.play('dice-land',{volume:volume*[1,.55,.3][i],rate:1+i*.06,delay:at*ms}));
  const shown=await Promise.race([die.roll(face),wait(ms+1500)]); // згорнуте вікно не малює кадрів, але партію не затримує
  if(id===run&&shown!==face)die.show(face);
 }

 // ---------- що випало ----------
 const FACES=['картка з колоди','Монстр із колоди','лікування 20 ХП','+10 ХіТ','лікування','нічого'];
 $('diceFaces').append(...FACES.map(text=>make('li','',text)));
 const sacrifice=a=>a.type==='item'&&info(a.id).itemEffect==='sacrifice';
 const rolls=a=>sacrifice(a)||a.type==='attack'&&a.useBonus&&!!state.field['weapon'+a.zone.slice(-1)]&&info(state.field['weapon'+a.zone.slice(-1)]).ability==='diceStrike';
 // Рядок журналу «Кубик: 4 — +10 ХіТ до наступної атаки.»; у «Жертви» — лише число
 function read(text){const r=text.match(/Кубик: (\d)(?: — (.+?)\.)?/);return r&&{face:Number(r[1]),gives:r[2]||(r[1]%2?'−15 ХП':'+30 ХП')};}

 // ---------- свій кидок ----------
 // Доки кубик летить, стіл чекає: інакше удар, лікування чи вибір картки видали б число раніше за нього
 let held=null,mute=false,waiting=null;
 function hold(){held??={};}
 function release(){const h=held;held=null;mute=true;try{if(h?.room)applyRoom(h.room);else if(h?.render)render();}finally{mute=false;}}
 // Противник ще обирав реакцію («Переворот»), а тепер число відоме: стіл знову чекає, кубик летить у тому самому вікні
 function answered(pending){
  if(!waiting)return false;
  const w=waiting,result=lastRoll(w.before);if(result||!pending)waiting=null;
  if(!result)return false;
  held={};w.finish(result);return true;
 }
 const lastRoll=before=>newLog(before).map(e=>read(e.text)).findLast(Boolean);
 const baseRender=render;render=function(){if(held||answered(pendingItemAttack())){held.render=true;return;}return baseRender.apply(this,arguments);};
 const baseRoom=applyRoom;applyRoom=function(data){
  if(held?.room&&data.revision<held.room.revision)return; // запізніла відповідь на старе опитування
  if(held||waiting)window.roomLog=(data.log||[]).map(e=>({...e,text:String(e.text??'').replaceAll('Кремеч','Крімер').replaceAll('повне лікування','лікування')}));
  if(held||answered(data.pendingAttack)){held.room=data;return;}
  return baseRoom(data);
 };

 function ask(a,send){
  return new Promise(done=>{
   let busy=false;const button=$('diceThrow'),cancel=$('diceCancel'),item=sacrifice(a);
   const mark=face=>[...$('diceFaces').children].forEach((li,i)=>li.classList.toggle('rolled',i+1===face));
   $('diceTitle').textContent=info(item?a.id:state.field['weapon'+a.zone.slice(-1)]).name;
   $('diceText').textContent='Парне на кубику: +30 ХП, непарне: −15 ХП.';$('diceText').hidden=!item;$('diceFaces').hidden=item;mark(0);
   $('diceResult').textContent='';cancel.hidden=button.disabled=false;button.style.visibility='';
   const open=()=>{
    document.querySelector('.dice-result')?.remove();$('diceStage').append(canvas);options.zoom=4.72;if(!dlg.open)dlg.showModal();
    run++;getDie().then(die=>{if(!die||!dlg.open)return;die.ambient=!motionReduced.matches;if(busy)return;die.show(1);if(die.ambient)turn(die);});
   };
   const finish=async result=>{
    open();try{
     await roll(result.face,2400,1);mark(result.face);$('diceResult').textContent='Випало '+result.face+': '+result.gives+'.';button.style.visibility='hidden';
     await wait(1500);
    }finally{dlg.close();release();done();}
   };
   cancel.onclick=()=>dlg.close();
   dlg.oncancel=e=>{if(busy)e.preventDefault();};
   dlg.onclose=()=>{cancelAnimationFrame(turning);getDie().then(die=>{if(die&&!dlg.open)die.ambient=false;});if(!busy)done();}; // поза вікном кубик не малюється
   button.onclick=async()=>{
    if(busy)return;busy=true;button.disabled=true;cancel.hidden=true;$('diceResult').textContent='Кидаємо…';
    const before=gameLog().slice();held={};
    try{await send();}catch(e){dlg.close();release();done();throw e;}
    const result=lastRoll(before);if(result)return finish(result);
    release();if(!pendingItemAttack()){dlg.close();return done();} // дію відхилено
    waiting={before,finish};setTimeout(()=>{if(waiting?.finish===finish)dlg.close();},1500); // бот відповідає одразу; живий суперник може думати довго, тож вікно не затуляє стіл
   };
   open();button.focus();
  });
 }
 const wrap=base=>function(a){return rolls(a)&&!dlg.open&&canDo(a)?ask(a,()=>base.call(this,a)):base.apply(this,arguments);};
 testAction=wrap(testAction);
 sendAction=wrap(sendAction);

 // ---------- кидок противника ----------
 let rolling=0;
 async function show(text,actor){
  const result=read(text);if(!result||mute)return;
  document.querySelector('.attack-coin-result')?.remove();
  const el=make('div','attack-coin-result dice-result'),label=make('span','',LBLocale.translate(actor+' кидає кубик…'));el.setAttribute('role','status');
  el.append(canvas,label);document.body.append(el);options.zoom=4.72;
  rolling++;try{await roll(result.face,1300,.8);label.textContent=LBLocale.translate(actor+' · Кубик: '+result.face+' — '+result.gives);await wait(500);}finally{rolling--;}
  setTimeout(()=>el.classList.add('leaving'),2200);setTimeout(()=>el.remove(),2450);
 }
 // Бот ходить далі, коли кубик уже впав
 const baseBot=botMove;botMove=function(){if(rolling){botTimer=setTimeout(()=>botMove(),150);return;}baseBot();};
 return {show,hold,release};
})();
