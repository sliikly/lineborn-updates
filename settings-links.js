/* Налаштування: розділ «Правила та підказки», опис «Шторму» і кнопки партії під розділами. Вікна відкриваються поверх Налаштувань і повертають до них (windows.js) */
(function(){
  const dlg=document.getElementById('settingsDialog'),help=dlg.querySelector('[data-page=help]'),nav=dlg.querySelector('.split-nav');
  // ---------- окреме вікно «Режим «Шторм»» ----------
  const storm=make('dialog');storm.id='stormDialog';
  const head=make('div','dialog-head'),shut=make('button','','Закрити'),cols=make('div','storm-cols');shut.type='button';shut.onclick=()=>storm.close();head.append(make('h2','','Режим «Шторм»'),shut);
  for(const [kind,title] of [['Баф','Бафи'],['Дебаф','Дебафи']]){
    const col=make('section','storm-'+(kind==='Баф'?'buff':'debuff'));col.append(make('h3','',title));
    for(const r of LBRules.stormRules.filter(x=>x.kind===kind))col.append(make('b','',r.name),make('p','',r.description));
    cols.append(col);
  }
  storm.append(head,make('p','','На початку кожного циклу гра випадково обирає один глобальний Баф або Дебаф, який однаково діє на обох гравців до наступного циклу (фази 1–3).'),cols,make('p','storm-note','В онлайні режим визначається налаштуванням творця кімнати й діє для обох. Перемикач впливає на нові партії.'));
  document.body.append(storm);
  // ---------- розділ ----------
  const link=(label,run,className='setting-link')=>{const b=make('button',className,label);b.type='button';b.onclick=run;return b;},open=id=>()=>document.getElementById(id).showModal();
  const hints=link('Підказки',()=>{dlg.close();document.getElementById('helpButton').click();}),note=make('p','setting-note','Підказки показують стіл, тому відкрити їх можна під час партії.');
  const learn=link('Навчальна гра',()=>document.getElementById('tutorialGame').click());
  help.append(learn,link('Правила гри',open('rulesDialog')),link('Режим «Шторм»',open('stormDialog')),hints,note);
  dlg.querySelector('[data-page=play] .setting').after(link('Що робить режим «Шторм»?',open('stormDialog'),'setting-link setting-about'));
  // ---------- партія ----------
  const foot=make('div','split-foot'),again=link('Нова гра',()=>document.getElementById('reset').click(),''),leave=link('Вийти',()=>document.getElementById('menuButton').click(),'danger');
  foot.append(again,leave);nav.after(foot);
  const sync=()=>{const game=gameOpen();foot.hidden=!game;again.hidden=!!roomId;hints.disabled=!game;note.hidden=game;learn.hidden=game;}; // онлайн-партію почати заново не можна: для нової потрібна нова кімната
  new MutationObserver(sync).observe(dlg,{attributes:true,attributeFilter:['open']});sync();
})();
/* Правила: верхня розгортка «Правила гри» прибрана — вміст завжди розкритий */
(function(){
  const outer=document.querySelector('#rulesDialog details');if(!outer)return;
  outer.open=true;outer.addEventListener('toggle',()=>{if(!outer.open)outer.open=true;});
})();
/* Колекція: смуга-згасання зверху з'являється лише коли сторінку прокручено (на самому верху видно заголовок і підпис) */
(function(){
  const upd=()=>document.body.classList.toggle('col-scrolled',window.scrollY>24);
  window.addEventListener('scroll',upd,{passive:true});upd();
})();
