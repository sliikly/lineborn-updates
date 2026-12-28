// Active and unfinished deck lists are local to this browser, never live match state.
function getActiveDeck(){
 try{const saved=JSON.parse(localStorage.getItem('lineborn-active-deck')||'null');if(saved&&Object.values(saved).reduce((a,b)=>a+b,0)===40&&!Object.keys(saved).some(k=>LBRules.cards[k]?.type==='item')){Object.assign(saved,Object.fromEntries(Object.entries(LBRules.cards).filter(([,c])=>c.type==='item').slice(0,10).map(([k])=>[k,1])));localStorage.setItem('lineborn-active-deck',JSON.stringify(saved));}return saved?LBRules.validateDeck(saved):null;}catch{return null;}
}
function defaultDeckCounts(){return LBRules.deckCounts(LBRules.fresh().deck);}
function randomDeckCounts(cards=LBRules.cards,random=Math.random){
 const shuffle=items=>{const out=[...items];for(let i=out.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;};
 const heroes=Object.entries(cards).filter(([,c])=>c.type==='hero').map(([key])=>key),items=Object.entries(cards).filter(([,c])=>c.type==='item').map(([key])=>key);
 if(heroes.length<8||items.length<5)throw Error('Недостатньо карток для випадкової колоди.');
 const {hero:heroTotal,weapon:weaponTotal,item:itemTotal}=LBRules.deckSize,minPairs=Math.ceil(heroTotal/3),maxPairs=Math.min(heroes.length,12,weaponTotal);
 const pairCount=minPairs+Math.floor(random()*(maxPairs-minPairs+1)),picked=shuffle(heroes).slice(0,pairCount),counts={};
 for(const key of picked)counts[key]=1;
 for(let left=heroTotal-pairCount;left>0;){const available=shuffle(picked.filter(key=>counts[key]<3));if(!available.length)throw Error('Не вдалося розподілити Героїв.');const key=available[0];counts[key]++;left--;}
 const weapons=new Map(Object.entries(cards).filter(([,c])=>c.type==='weapon').map(([key,c])=>[c.bondKey,key]));
 for(const hero of picked)counts[weapons.get(hero)]=1;
 for(let left=weaponTotal-pairCount;left>0;){const available=shuffle(picked.filter(hero=>counts[weapons.get(hero)]<counts[hero]));if(!available.length)throw Error('Не вдалося розподілити Зброю.');counts[weapons.get(available[0])]++;left--;}
 const itemCounts={};for(let left=itemTotal;left>0;){const available=shuffle(items.filter(key=>(itemCounts[key]||0)<2));if(!available.length)throw Error('Не вдалося розподілити Item.');const key=available[0];itemCounts[key]=(itemCounts[key]||0)+1;left--;}
 return Object.assign(counts,itemCounts);
}
function getDraftDeck(){
 try{const saved=JSON.parse(localStorage.getItem('lineborn-draft-deck')||'null');if(saved)return LBRules.validateDeck(saved,false);}catch{}
 return getActiveDeck()||defaultDeckCounts();
}
