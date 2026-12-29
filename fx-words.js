// Назви ефектів у текстах гри — у рамці кольору цього ефекту (unify.css, .fx-word). Працює після перекладу (locale.js).
// Рядок із назвою замінюємо на <span class="fx-text">, а сам текстовий вузол зберігаємо: перед зміною мови його повертаємо, і перекладач бачить цілий рядок.
window.LBWords=(function(){
 const EFFECTS={
  frozen:'замор[оа](?:ж|з)\\p{L}*|frozen|fre+z\\p{L}*',
  poison:'отру[тєюї]\\p{L}*|poison\\p{L}*',
  sleep:'сон|сну|сном|спить|присп\\p{L}*|asleep|sleep\\p{L}*',
  shock:'weapon shock|шок(?!ер)\\p{L}*|shock(?!er)\\p{L}*', // Шокери — це Зброя
  heal:'лікуванн\\p{L}*|heal(?:s|ed|ing)?'
 };
 const kinds=Object.keys(EFFECTS),re=new RegExp('(?<!\\p{L})(?:'+kinds.map(k=>'(?<'+k+'>'+EFFECTS[k]+')').join('|')+')(?!\\p{L})','giu');
 // на самих картках ефект уже має кольорову мітку; у кнопках, заголовках вікон і списках рамки зайві
 const SKIP='.fx-text,.card,script,style,svg,select,textarea,h1,h2,button,.split-nav,.turn-banner,#mainMenu .menu-buttons,.collection-tile,[data-no-fx]';
 const source=new WeakMap();
 function wrap(node){
  const text=node.data;re.lastIndex=0;if(!node.isConnected||!re.test(text)||node.parentElement?.closest(SKIP))return;
  const box=document.createElement('span');box.className='fx-text';box.setAttribute('data-no-translate','');let from=0;
  re.lastIndex=0; // test уже просунув його за першу назву
  for(const m of text.matchAll(re)){
   const word=document.createElement('span');word.className='fx-word fx-'+kinds.find(k=>m.groups[k]!==undefined);word.textContent=m[0];
   box.append(text.slice(from,m.index),word);from=m.index+m[0].length;
  }
  box.append(text.slice(from));source.set(box,node);node.replaceWith(box);
 }
 function mark(root=document.body){
  if(root.nodeType===Node.TEXT_NODE)return wrap(root);
  if(root.nodeType!==Node.ELEMENT_NODE||root.closest(SKIP))return;
  const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),list=[];for(let n;n=walker.nextNode();)list.push(n);list.forEach(wrap);
 }
 function clear(){document.querySelectorAll('.fx-text').forEach(box=>{const node=source.get(box);if(node)box.replaceWith(node);});}
 new MutationObserver(records=>{for(const r of records)if(r.type==='characterData')wrap(r.target);else r.addedNodes.forEach(n=>{if(n.isConnected)mark(n);});}).observe(document.body,{childList:true,characterData:true,subtree:true});
 document.addEventListener('lineborn-language-change',()=>mark());
 mark();
 return {clear,mark};
})();
