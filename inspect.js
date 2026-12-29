// Огляд картки (права кнопка миші, на телефоні — довге натискання): вікно, як у Колекції — картка ліворуч, опис праворуч.
(function(){
 const el=make,dlg=el('dialog');dlg.id='cardInspect';dlg.setAttribute('aria-label','Огляд картки');
 dlg.tabIndex=-1;
 document.body.append(dlg);
 let st=null;

 // У гравця й противника бувають картки з однаковим id, тому ХП і ефекти беремо в того, на чиїй частині столу картка
 const area=card=>card.closest('.opponent')?'opponent':card.closest('#gameView')?'own':'other';
 const ownerOf=place=>(place==='opponent'?onlineOpponent:place==='own'?state:null)||{};

 function build(id,c,owner){
  const effect=owner.effects?.[id]||{};
  const title=el('h2','',tr(c.name)),shut=el('button','',tr('Закрити'));shut.type='button';shut.onclick=()=>close();
  const head=el('div','dialog-head');head.append(title,shut);
  const preview=el('div','card type-'+c.type);preview.innerHTML=cardFace(c,effect);
  const box=el('div','inspect-info'),add=(cls,text)=>box.append(el('p',cls,text));
  const kind=c.type==='hero'?'Герой':c.type==='weapon'?'Зброя':'Item';
  add('','#'+c.number+' · '+tr(kind)+(c.rarity&&c.rarity!==kind?' · '+tr(c.rarity):''));
  if(c.type==='hero'){
   const {hp,max}=heroHp(id,owner),lives=effect.lives??c.lives;
   add('collection-big-stat',hp+(max!==hp?' / '+max:'')+' '+tr('ХП')+(c.lives?' · ♥ '+lives:''));
   const kinds=el('p',''),types=(c.heroTypes||[]).map(tr).join(' / ');
   if(c.heroClass){const k=el('span','class-name class-'+String(c.heroClass).toLowerCase());k.innerHTML=classGlyph(c.heroClass);k.append(tr(c.heroClass));kinds.append(k,types?' · ':'');}
   kinds.append(types);box.append(kinds);
   if(c.heroBonus){add('',tr(bonusText(c)));add('inspect-sub',tr(LBRules.heroBonuses[c.heroBonus].rare?'Рідкісна здібність':'Проста здібність')+' · '+tr('1 раз за гру'));}
  }
  if(c.type==='weapon'){add('collection-big-stat',(c.hit||0)+' '+tr('ХіТ'));if(c.bond)add('',tr('Герой: ')+tr(c.bond));}
  if(c.bonus)add('',tr('БЗ: ')+tr(c.bonus));
  if(c.description)add('',tr(c.description));
  if(c.type==='hero'&&c.heroClass){
   const list=classCombos.filter(x=>x.a===c.heroClass||x.b===c.heroClass).map(x=>'«'+tr(x.name)+'» ('+tr(x.a===c.heroClass?x.b:x.a)+')');
   if(list.length)add('inspect-sub',tr('Комбінації: ')+list.join(', '));
  }
  const layout=el('div','collection-detail');layout.append(preview,box);
  dlg.replaceChildren(head,layout);
 }

 function open(card){
  const id=card.dataset.cardId,c=id&&info(id);if(!c)return false;
  // відкрите меню дій картки закриваємо: після огляду воно стояло б біля неактуальної картки
  const wp=document.getElementById('weaponPopup');if(wp&&!wp.hidden||actionRing.isOpen())clearTargeting();
  st={card,id,area:area(card)};
  build(id,c,ownerOf(st.area));
  if(!dlg.open){dlg.showModal();dlg.focus();} // фокус — на саме вікно, щоб «Закрити» не підкреслювалась одразу
  return true;
 }
 function close(){st=null;if(dlg.open)dlg.close();}
 dlg.addEventListener('close',()=>{st=null;});

 // Після ходу гра малює картки заново. Якщо картка лишилась на тому самому боці, оновлюємо опис (ХП могли змінитись), інакше закриваємо.
 new MutationObserver(()=>{
  if(!st||st.card.isConnected)return;
  const card=[...document.querySelectorAll('.card[data-card-id="'+st.id+'"]')].find(c=>area(c)===st.area&&!c.closest('.motion-ghost'));
  if(card)open(card);else close();
 }).observe(document.body,{childList:true,subtree:true});

 document.addEventListener('contextmenu',e=>{
  if(st){e.preventDefault();close();return;}
  const card=e.target.closest?.('.card[data-card-id]');
  if(card&&open(card))e.preventDefault();
 });
 // Клік будь-де закриває огляд і нічого під ним не натискає
 document.addEventListener('click',e=>{if(!st)return;e.preventDefault();e.stopPropagation();close();},true);
 // Для дотику (phone.js)
 window.LBInspect={open,close,get shown(){return !!st;}};
})();
