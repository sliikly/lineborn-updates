/* Налаштування: кнопки, що раніше були в меню ☰ (Правила, Підказки, Нова гра, Вийти) */
(function(){
  const dlg=document.getElementById('settingsDialog');if(!dlg)return;
  const lang=dlg.querySelector('.language-setting');
  const row=document.createElement('div');row.className='settings-links';
  const items=[
    ['Правила',()=>document.getElementById('rulesDialog').showModal(),false],
    ['Підказки',()=>document.getElementById('helpButton')?.click(),true],
    ['Нова гра',()=>document.getElementById('reset')?.click(),true],
    ['Вийти',()=>document.getElementById('menuButton')?.click(),true]
  ];
  const buttons=items.map(([label,run,gameOnly])=>{
    const b=document.createElement('button');b.type='button';b.textContent=label;b.dataset.gameOnly=gameOnly?'1':'';
    if(label==='Вийти')b.className='danger';
    b.onclick=()=>{dlg.close();run();};row.append(b);return b;
  });
  (lang?lang.after(row):dlg.append(row));
  const sync=()=>buttons.forEach((b,i)=>{b.hidden=!!b.dataset.gameOnly&&!gameOpen()||!!roomId&&items[i][0]==='Нова гра';}); // онлайн-партію почати заново не можна: для нової потрібна нова кімната
  new MutationObserver(sync).observe(dlg,{attributes:true,attributeFilter:['open']});sync();
})();
/* Правила: верхня розгортка «Правила гри» прибрана — вміст завжди розкритий */
(function(){
  const outer=document.querySelector('#rulesDialog>details');if(!outer)return;
  outer.open=true;outer.addEventListener('toggle',()=>{if(!outer.open)outer.open=true;});
})();
/* Колекція: смуга-згасання зверху з'являється лише коли сторінку прокручено (на самому верху видно заголовок і підпис) */
(function(){
  const upd=()=>document.body.classList.toggle('col-scrolled',window.scrollY>24);
  window.addEventListener('scroll',upd,{passive:true});upd();
})();
