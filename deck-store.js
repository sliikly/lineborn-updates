// Колоди гравця: лише на цьому пристрої, на сервер іде тільки склад активної. {active, decks:[{id, name, cards, ready}]}
// cards — склад у редакторі: зберігається після кожної зміни, тож може бути неповним. ready — останній повний склад, ним і грають.
// active — id колоди, '' — стандартна (щопартії новий склад). Полиця з колодами — decks.js, редактор — deck-panel.js.
const LBDecks=(()=>{
 const KEY='lineborn-decks',NAME=24,MAX=20; // довжина назви й найбільше колод
 const read=key=>{try{return JSON.parse(localStorage.getItem(key)||'null');}catch{return null;}};
 const word=(uk,en)=>{try{return localStorage.getItem('lineborn-language')==='en'?en:uk;}catch{return uk;}}; // локалізація ще не завантажилась, а назву колоди перекладати не можна: далі вона гравцева
 const full=cards=>{try{return LBRules.validateDeck(cards);}catch{return null;}};
 // картки, яких у грі вже немає, і зайві копії прибираємо, решта колоди лишається
 const clean=cards=>Object.fromEntries(Object.entries(cards||{}).filter(([key,n])=>Object.hasOwn(LBRules.cards,key)&&Number.isInteger(n)&&n>0).map(([key,n])=>[key,Math.min(n,LBRules.cards[key].type==='item'?2:3)]));
 const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
 const newDeck=(name,cards)=>({id:newId(),name,cards:clean(cards),ready:full(clean(cards))});
 // До v1.5.7 колода була одна: та, якою грають, і окремо чернетка
 function oldDecks(){
  const book={active:'',decks:[]},old=read('lineborn-active-deck'),draft=read('lineborn-draft-deck');
  const key=cards=>JSON.stringify(Object.entries(clean(cards)).sort());
  if(old){
   if(Object.values(old).reduce((a,b)=>a+b,0)===40&&!Object.keys(old).some(k=>LBRules.cards[k]?.type==='item'))Object.assign(old,Object.fromEntries(Object.entries(LBRules.cards).filter(([,c])=>c.type==='item').slice(0,10).map(([k])=>[k,1]))); // ще давніша, без Item
   book.decks.push(newDeck(word('Моя колода','My deck'),old));book.active=book.decks[0].id;
  }
  if(draft&&Object.keys(clean(draft)).length&&!(old&&key(old)===key(draft)))book.decks.push(newDeck(old?word('Чернетка','Draft'):word('Моя колода','My deck'),draft));
  return book;
 }
 let book=null;
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(book));return true;}catch{return false;}};
 function all(){
  if(book)return book;
  const saved=read(KEY);
  if(Array.isArray(saved?.decks))book={active:String(saved.active||''),decks:saved.decks.filter(d=>d?.id).map(d=>({id:String(d.id),name:String(d.name||''),cards:clean(d.cards),ready:d.ready?full(clean(d.ready)):null}))};
  else{book=oldDecks();save();}
  return book;
 }
 const get=id=>all().decks.find(d=>d.id===id)||null;
 const tidy=name=>String(name).replace(/\s+/g,' ').trim().slice(0,NAME);
 // Перша вільна назва: «Колода 3» для нової, «Гобліни 2» для копії «Гоблінів»
 function freeName(of){const base=of?of.replace(/ \d+$/,'').slice(0,NAME-3):word('Колода','Deck'),used=new Set(all().decks.map(d=>d.name));let n=of?2:all().decks.length+1;while(used.has(base+' '+n))n++;return base+' '+n;}
 const room=()=>all().decks.length<MAX;
 return {
  NAME,MAX,full,get,freeName,room,
  list:()=>all().decks,
  chosen:()=>get(all().active),                                    // обрана гравцем
  playing(){const d=get(all().active);return d?.ready?d:null;},    // та, що справді піде в партію; null — стандартна
  choose(id){all().active=id;return save();},
  create(name,cards){if(!room())return null;const d=newDeck(tidy(name)||freeName(),cards);all().decks.push(d);save();return d;},
  update(id,cards){const d=get(id);d.cards=clean(cards);d.ready=full(d.cards)||d.ready;return save();},
  rename(id,name){const next=tidy(name);if(next)get(id).name=next;return !!next&&save();},
  copy(id){if(!room())return null;const d=get(id),twin=newDeck(freeName(d.name),d.cards);book.decks.splice(book.decks.indexOf(d)+1,0,twin);save();return twin;},
  remove(id){const b=all();b.decks=b.decks.filter(d=>d.id!==id);if(b.active===id)b.active='';return save();}
 };
})();
// Склад для нової партії; null — стандартна колода
function getActiveDeck(){const deck=LBDecks.playing();return deck?{...deck.ready}:null;}
function defaultDeckCounts(){return LBRules.deckCounts(LBRules.fresh().deck);}
// Колода бота — щоразу випадкова: 8–12 видів Героїв, до 3 копій кожного. Щонайменше дві пари — з найновіших карток, щоб гравець бачив їх і в суперника
const NEW_HEROES=['what','mrwhy','owl','tennisball']; // з’явилися нові Герої — допиши їх сюди
function botDeckCounts(random=Math.random){return randomDeckCounts(LBRules.cards,random,NEW_HEROES.map(key=>[random(),key]).sort((a,b)=>a[0]-b[0]).slice(0,2).map(x=>x[1]));}
// must — Герої, які точно мають бути в колоді
function randomDeckCounts(cards=LBRules.cards,random=Math.random,must=[]){
 const shuffle=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
 const heroes=Object.entries(cards).filter(([,c])=>c.type==='hero').map(([key])=>key),items=Object.entries(cards).filter(([,c])=>c.type==='item').map(([key])=>key);
 if(heroes.length<8||items.length<5)throw Error('Недостатньо карток для випадкової колоди.');
 const {hero:heroTotal,weapon:weaponTotal,item:itemTotal}=LBRules.deckSize,minPairs=Math.ceil(heroTotal/3),maxPairs=Math.min(heroes.length,12,weaponTotal);
 const pairCount=minPairs+Math.floor(random()*(maxPairs-minPairs+1)),picked=[...must,...shuffle(heroes.filter(key=>!must.includes(key)))].slice(0,pairCount),counts={};
 for(const key of picked)counts[key]=1;
 for(let left=heroTotal-pairCount;left>0;){const available=shuffle(picked.filter(key=>counts[key]<3));if(!available.length)throw Error('Не вдалося розподілити Героїв.');const key=available[0];counts[key]++;left--;}
 const weapons=new Map(Object.entries(cards).filter(([,c])=>c.type==='weapon').map(([key,c])=>[c.bondKey,key]));
 for(const hero of picked)counts[weapons.get(hero)]=1;
 for(let left=weaponTotal-pairCount;left>0;){const available=shuffle(picked.filter(hero=>counts[weapons.get(hero)]<counts[hero]));if(!available.length)throw Error('Не вдалося розподілити Зброю.');counts[weapons.get(available[0])]++;left--;}
 const itemCounts={};for(let left=itemTotal;left>0;){const available=shuffle(items.filter(key=>(itemCounts[key]||0)<2));if(!available.length)throw Error('Не вдалося розподілити Item.');const key=available[0];itemCounts[key]=(itemCounts[key]||0)+1;left--;}
 return Object.assign(counts,itemCounts);
}
