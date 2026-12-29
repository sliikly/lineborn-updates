// Як бот обирає хід залежно від складності. Лише думає: дію виконує bot-levels.js.
// • легка — новачок: забуває про Item і БЗ, б'є навмання, іноді лише раз за хід;
// • звичайна — добре грає свій хід, але не думає про відповідь противника й часом помиляється;
// • складна — перебирає весь хід наперед і враховує, чим противник відповість;
// • експерт — кілька найкращих ходів складної дограє в уяві: відповідь противника й свій наступний хід, багато разів із різними картками, і бере той, що справді веде до кращого.
// Після змін перевір силу рівнів: node tools/bot-levels-sim.mjs hard normal 200
// Бот не підглядає: перед роздумами рука й колода противника та порядок власної колоди перемішуються.
const LBBrain=(function(){
 const R=LBRules,cards=R.cards,card=id=>cards[id.split(':')[0]];
 const heroZones=['hero0','hero1','hero2'],nr=z=>z.slice(-1);
 const rnd=n=>Math.floor(Math.random()*n);
 const mix=list=>{for(let i=list.length-1;i>0;i--){const j=rnd(i+1);[list[i],list[j]]=[list[j],list[i]];}return list;};
 const isHero=id=>!!id&&card(id).type==='hero',effectOf=id=>card(id).itemEffect;
 const hpOf=(p,id)=>p.effects[id]?.hp??card(id).hp,maxOf=(p,id)=>p.effects[id]?.maxHp??card(id).hp,livesOf=(p,id)=>p.effects[id]?.lives??card(id).lives??1;
 const disabled=e=>!!(e?.frozen||e?.sleep||e?.shock),negative=e=>disabled(e)||!!(e?.poison||e?.phaseShock);
 // Фаза наступного (або поточного) ходу гравця: від неї залежить БГ «Шок»
 const phaseOf=(m,who)=>m.turn===who||m.turn===m.firstPlayer?m.phase:m.phase%3+1;
 const INFLICTS={freeze:'frozen',sleep:'sleep',shock:'shock',poison:'poison'}; // БЗ зброї → негативний ефект
 const onField=p=>heroZones.filter(z=>p.field[z]);
 const bonusLeft=(m,p,zone)=>{const wid=p.field['weapon'+nr(zone)],hero=p.field[zone];if(!wid||!hero||m.storm?.id==='noBonus')return false;const w=card(wid);return w.bondKey===hero.split(':')[0]&&p.usedBonuses.filter(x=>x===wid).length<(w.bonusUses??1);};

 // Копія партії для роздумів. Швидша за structuredClone, журнал не потрібен
 function copyPlayer(p){
  const effects={};for(const k in p.effects)effects[k]={...p.effects[k]};
  return {...p,hand:[...p.hand],deck:[...p.deck],trash:[...p.trash],rest:[...p.rest],field:{...p.field},effects,restWeapons:{...p.restWeapons},restVisits:{...p.restVisits},usedBonuses:[...p.usedBonuses],usedHeroBonuses:[...p.usedHeroBonuses],attackers:[...p.attackers],played:{...p.played},targetHits:{...p.targetHits},...(p.itemChoice?{itemChoice:{...p.itemChoice,cards:[...p.itemChoice.cards]}}:{})};
 }
 const copy=m=>({...m,players:m.players.map(copyPlayer),storm:m.storm?{...m.storm}:null,pendingAttack:m.pendingAttack?{...m.pendingAttack,action:{...m.pendingAttack.action}}:undefined,log:[]});
 function imagine(m,seat){
  const w=copy(m),me=w.players[seat],foe=w.players[1-seat],n=foe.hand.length,pool=mix([...foe.hand,...foe.deck]);
  // «Переворот» у руці противника зупиняв би кожну уявну атаку, тому в уяві він завжди в колоді
  pool.sort((a,b)=>Number(effectOf(a)==='redirect')-Number(effectOf(b)==='redirect'));
  foe.hand=pool.slice(0,n);foe.deck=pool.slice(n);if(!me.itemChoice)mix(me.deck);
  return w;
 }

 // ---------- оцінка позиції ----------
 const KILL=100;
 // Середній удар Героя з місця zone; bonus — разом із БЗ зброї
 function hitOf(m,p,zone,targetId,bonus){
  const w=card(p.field['weapon'+nr(zone)]),e=p.effects[p.field[zone]]||{};let hit=w.hit+(w.coinHit||0)/2;
  if(bonus)hit+={burst:35,coinStrike:7.5,windStrike:targetId&&card(targetId).heroTypes?.includes('Людина')?40:20,clawStrike:7.5,multiCoinStrike:15,coinBoost:5,fearEye:10,fireStrike:12}[w.ability]||0;
  return hit+(e.eyeBoost?20:0)+(e.diceBoost||0)+(e.pepper?10:0)+(e.powerHit||0);
 }
 // Чого вартий Герой на полі: життя, запас ХП і близькість до знищення
 function unit(p,id){const hp=hpOf(p,id),lives=livesOf(p,id);return 30+Math.min(hp,130)*.5+(lives-1)*45-Math.max(0,45-hp)*(lives>1?.25:.75);}
 // Найгірше, що противник зробить своїм наступним ходом: до двох атак по найвигідніших цілях
 function threat(m,foe,me){
  const targets=onField(me);if(!targets.length)return {loss:0,kills:0};
  const attackers=[],phase=phaseOf(m,foe===m.players[0]?0:1),arm=foe.weaponBlock?0:foe.hand.length;
  for(const z of heroZones){
   const id=foe.field[z];
   if(id){const e=foe.effects[id];if(disabled(e)||(e?.phaseShock&&phase===2))continue;if(foe.field['weapon'+nr(z)])attackers.push({z,p:.95});else if(arm)attackers.push({hit:28,p:foe.lockedWeapons?.length?.3:.5});}
   else if(z!=='hero0'&&arm>1)attackers.push({hit:28,p:.35});
  }
  let best={loss:0,kills:0};
  const strike=(a,t,hits,bonus)=>{
   const id=me.field[t];let dmg=a.hit??hitOf(m,foe,a.z,id,bonus);
   if(hits.first&&me.mirror)return {loss:-dmg*.25*a.p,kills:0,dealt:0};
   if(hits.first&&me.stone)dmg=Math.max(0,dmg-10);
   if(hits[t]!=null)dmg/=2;
   const guard=me.effects[id];if(guard?.rod)dmg=Math.max(0,dmg-20);if(guard?.shield)dmg/=2;
   const hp=hpOf(me,id)-(hits[t]||0),trap=me.effects[id]?.bomb?18:0;
   if(hp<=0)return {loss:0,kills:0,dealt:0};
   if(dmg>=hp)return livesOf(me,id)>1?{loss:(45-trap)*a.p,kills:0,dealt:dmg}:{loss:(KILL+unit(me,id)-trap)*a.p,kills:a.p,dealt:dmg};
   return {loss:(dmg*.6-trap)*a.p,kills:0,dealt:dmg};
  };
  const canBonus=a=>a.z&&R.attackBonus(card(foe.field['weapon'+nr(a.z)]).ability)&&bonusLeft(m,foe,a.z);
  for(const a of attackers)for(const t of targets){
   const one=strike(a,t,{first:true},canBonus(a));if(one.loss>best.loss)best=one;
   for(const b of attackers){if(a===b)continue;for(const u of targets){
    const two=strike(b,u,{[t]:one.dealt},canBonus(b)&&!canBonus(a)),loss=one.loss+two.loss;
    if(loss>best.loss)best={loss,kills:one.kills+two.kills};
   }}
  }
  return best;
 }
 function handValue(p,limit){
  let v=0,heroes=0,weapons=0;const own=new Set([...Object.values(p.field),...p.hand,...p.rest].filter(isHero).map(id=>id.split(':')[0]));
  for(const id of p.hand){
   const c=card(id);
   if(c.type==='hero'){heroes++;v+=(heroes<3?17:heroes<4?10:4)-Math.max(0,1-hpOf(p,id)/c.hp)*8;}
   else if(c.type==='weapon'){weapons++;v+=(weapons<3?9:4)+(own.has(c.bondKey)?5:0);}
   else v+={mirror:15,stone:9,redirect:13,helper:15,soul:7,cleanse:9,feather:9,seek:11,secret:3,pepper:8,bomb:12,sacrifice:6}[c.itemEffect]||6;
  }
  return v-Math.max(0,p.hand.length-(limit-1))*8;
 }
 function sideValue(m,p){
  let v=0;
  for(const z of heroZones){
   const id=p.field[z],wid=p.field['weapon'+nr(z)];
   if(!id){if(wid)v+=5;continue;}
   const e=p.effects[id]||{};v+=unit(p,id);
   if(wid){v+=10+card(wid).hit*.5;if(bonusLeft(m,p,z))v+=11;}
   if(e.poison)v-=16;if(e.bomb)v+=10;if(e.eyeBoost)v+=10;if(e.diceBoost)v+=6;if(e.pepper)v+=3;
   if(e.phaseShock)v-=14;if(e.sleep)v-=4+7*e.sleep;if(e.rod)v+=3*e.rod;if(e.shield)v+=3;if(e.powerHit)v+=e.powerHit*.4;
   if(card(id).heroBonus&&!p.usedHeroBonuses.includes(id))v+=6; // БГ ще в запасі: не витрачати даремно
  }
  for(const id of p.rest)if(id)v+=unit(p,id)*.7+(p.restWeapons[id]?9:0);
  if(p.mirror)v+=8;if(p.stone)v+=5;if(p.weaponBlock)v-=8;
  return v;
 }
 // Рахунок: 9 знищених або перевага у 4. Що ближче до кінця, то дорожчий кожен Герой
 const score=(a,b)=>KILL*(a-b)+(a*a-b*b)*3+Math.sign(a-b)*Math.max(0,Math.abs(a-b)-1)**2*25;
 function evaluate(m,seat,blind){
  if(m.winner!=null)return m.winner===seat?1e5:-1e5;
  const me=m.players[seat],foe=m.players[1-seat],limit=m.storm?.id==='hand5'?5:8,t=blind?{loss:0,kills:0}:threat(m,foe,me);
  let v=score(me.kills,foe.kills)+sideValue(m,me)-sideValue(m,foe)+handValue(me,limit)-foe.hand.length*9-t.loss*.85;
  if(foe.kills+t.kills>=8.5||foe.kills+t.kills-me.kills>=3.5)v-=900*Math.min(1,t.kills);
  // Свій наступний хід: Герої зі зброєю, які зможуть бити
  const ready=onField(me).filter(z=>me.field['weapon'+nr(z)]&&!((me.effects[me.field[z]]?.frozen||0)>1||(me.effects[me.field[z]]?.shock||0)>1||(me.effects[me.field[z]]?.sleep||0)>1||(me.effects[me.field[z]]?.phaseShock&&m.phase===1))).length;
  v+=[0,20,34,38][ready];
  // Не ховатися: порожнє поле коштує дорого, і що довша партія, то дорожче. Інакше бот тримав би всіх поранених у руці й гра не закінчилась би
  v-=[130,35,0,0][onField(me).length]*(1+m.cycles*.25);
  return v;
 }

 // ---------- вибір, який просить гра ----------
 const worth=(p,id)=>{const c=card(id),heroes=[...p.hand,...Object.values(p.field)].filter(isHero).length;return c.type==='hero'?(heroes<3?60:25)+c.hp*.1:c.type==='weapon'?22+c.hit*.3+([...p.hand,...Object.values(p.field)].some(h=>h&&h.split(':')[0]===c.bondKey)?18:0):{mirror:34,helper:32,redirect:30,bomb:28}[c.itemEffect]||20;};
 function choose(m,seat){
  const p=m.players[seat],c=p.itemChoice,by=f=>[...c.cards].sort((a,b)=>f(b)-f(a));
  if(c.mode==='die'){
   if(c.face===2)return {type:'itemChoice',order:[by(id=>card(id).hp)[0]]};
   if(c.face===4)return {type:'itemChoice',order:[by(id=>heroZones.some(z=>p.field[z]===id&&p.field['weapon'+nr(z)])?1:0)[0]]};
   return {type:'itemChoice',order:[by(id=>Math.min(c.face===3?20:200,maxOf(p,id)-hpOf(p,id))+(hpOf(p,id)<=35?15:0)+(c.face===5&&negative(p.effects[id])?20:0))[0]]};
  }
  if(c.mode==='seek')return {type:'itemChoice',order:by(id=>worth(p,id))};
  if(c.mode==='reorder')return {type:'itemChoice',order:by(id=>-worth(m.players[1-seat],id))}; // противнику згори — найслабше
  return {type:'itemChoice',order:c.cards};
 }
 const weakest=(p,list)=>[...list].sort((a,b)=>worth(p,a)-worth(p,b))[0];

 // ---------- складна: перебір цілого ходу ----------
 function moves(m,seat){
  const s=m.players[seat],e=m.players[1-seat],out=[],seen=new Set(),own=[...onField(s).map(z=>s.field[z]),...s.rest.filter(Boolean)],foes=onField(e);
  const special=m.phase!==2&&!m.specialUsed,damaged=own.filter(id=>hpOf(s,id)<maxOf(s,id)),noHeal=m.storm?.id==='noHeal';
  const stopped=x=>R.firstTurn(m)||disabled(x)||!!(x?.phaseShock&&m.phase===2); // не може бити просто зараз
  const add=(a,k)=>{if(k){if(seen.has(k))return;seen.add(k);}out.push(a);};
  if(m.storm?.id==='heal20'&&!s.stormHealUsed)for(const id of damaged)out.push({type:'stormHeal',targetId:id});
  const classes=new Set(onField(s).map(z=>card(s.field[z]).heroClass).filter(Boolean)),pair=(a,b)=>classes.size===2&&classes.has(a)&&classes.has(b);
  if(pair('Tank','Support')&&!s.comboHealUsed&&!noHeal)for(const id of damaged)if(['Tank','Support'].includes(card(id).heroClass)&&!s.rest.includes(id))out.push({type:'comboHeal',targetId:id});
  if(pair('Support','Control')&&s.comboCleanseCycle!==m.cycles+1)for(const id of own)if(negative(s.effects[id]))out.push({type:'comboCleanse',targetId:id});
  // Герої: на вільне місце або спеціальною дією замість пораненого чи знерухомленого (він іде в руку зі своїм ХП та ефектом)
  if(s.played.hero<(m.storm?.id==='onePlay'?1:2))for(const id of [...s.hand.filter(isHero),...s.rest.filter(Boolean)]){
   for(const z of heroZones){
    const big=card(id).hp>=110;if(big&&!R.lateGame(m)||(z==='hero0'?!big&&m.storm?.id!=='wideP1':big))continue;
    const old=s.field[z];if(old&&(!special||(hpOf(s,old)>=maxOf(s,old)*.75&&!disabled(s.effects[old]))))continue;
    if(s.restWeapons[id]&&s.field['weapon'+nr(z)])continue;
    add({type:'play',id,zone:z},'h'+id.split(':')[0]+hpOf(s,id)+(s.rest.includes(id)?'r':'')+(old||'')+(s.field['weapon'+nr(z)]||''));
   }
  }
  if(!s.weaponBlock&&s.played.weapon<(m.storm?.id==='onePlay'?1:m.cycles===0&&m.phase===1?2:1))for(const id of s.hand)if(card(id).type==='weapon'&&!s.lockedWeapons?.includes(id))for(const z of onField(s)){
   const old=s.field['weapon'+nr(z)];if(old&&(!special||old.split(':')[0]===id.split(':')[0]))continue;
   add({type:'play',id,zone:'weapon'+nr(z)},'w'+id.split(':')[0]+z);
  }
  // Item
  for(const id of s.hand){
   const kind=effectOf(id);if(!kind||kind==='redirect')continue;const k='i'+id.split(':')[0];
   if(kind==='mirror'||kind==='stone'){if(!s[kind])add({type:'item',id},k);}
   else if(kind==='feather'||kind==='seek'||kind==='secret')add({type:'item',id},k);
   else if(kind==='helper'||kind==='sacrifice'){if(!noHeal)for(const t of damaged)if(kind==='helper'||hpOf(s,t)>15)add({type:'item',id,targetId:t},k+t);}
   else if(kind==='soul'){if(!noHeal)for(const t of damaged)for(const d of own){const amount=Math.floor(Math.min(25,hpOf(s,d)-5,maxOf(s,t)-hpOf(s,t))/5)*5;if(d!==t&&amount>=5)add({type:'item',id,targetId:t,donorId:d,amount},k+t+d);}}
   else if(kind==='cleanse'){for(const t of own)if(negative(s.effects[t]))add({type:'item',id,targetId:t},k+t);}
   else for(const z of onField(s)){const t=s.field[z];if(s.effects[t]?.[kind]||(kind==='pepper'&&(!s.field['weapon'+nr(z)]||disabled(s.effects[t])||s.attackers.includes(t)||hpOf(s,t)<=10)))continue;add({type:'item',id,targetId:t},k+t);}
  }
  // БЗ, що діють без атаки
  if(!s.bonusThisTurn)for(const z of onField(s)){
   const w=s.field['weapon'+nr(z)];if(!w||R.attackBonus(card(w).ability)||!bonusLeft(m,s,z))continue;
   const zone='weapon'+nr(z);
   if(['upgrade','heal','extraLife','drawTwo','pickaxeSweep'].includes(card(w).ability))out.push({type:'bonus',zone});
   else for(const t of foes)if(!e.effects[e.field[t]]?.[INFLICTS[card(w).ability]])out.push({type:'bonus',zone,target:t,targetId:e.field[t]});
  }
  // БГ Героїв
  if(R.lateGame(m)&&!s.heroBonusThisTurn&&m.storm?.id!=='noBonus')for(const z of onField(s)){
   const id=s.field[z],kind=card(id).heroBonus,e1=s.effects[id],a={type:'heroBonus',zone:z};if(!kind||s.usedHeroBonuses.includes(id)||e1?.frozen)continue;
   if(kind==='power'||kind==='dream'){if(s.field['weapon'+nr(z)]&&foes.length&&!stopped(e1)&&!s.attackers.includes(id))out.push(a);}
   else if(kind==='shield'){for(const t of onField(s))if(!s.effects[s.field[t]]?.shield)out.push({...a,targetId:s.field[t]});}
   else if(kind==='shock'){for(const t of foes)if(!e.effects[e.field[t]]?.phaseShock)out.push({...a,target:t,targetId:e.field[t]});}
   else if(kind==='magnet'){const armed=foes.map(t=>'weapon'+nr(t)).filter(w=>e.field[w]).sort((x,y)=>card(e.field[y]).hit-card(e.field[x]).hit).slice(0,2);if(armed.length)out.push({...a,targets:armed});}
   else if(kind==='time'){for(const [from,p] of [['own',s],['foe',e]])for(const cardId of [...p.trash].sort((x,y)=>worth(s,y)-worth(s,x)).slice(0,2))out.push({...a,from,cardId});}
   else out.push(a); // Блок і Вудка
  }
  for(const z of onField(s)){
   const id=s.field[z],w=s.field['weapon'+nr(z)];if(!w||stopped(s.effects[id])||s.attackers.includes(id))continue;
   const bonus=R.attackBonus(card(w).ability)&&!s.bonusThisTurn&&bonusLeft(m,s,z),fire=card(w).ability==='fireStrike';
   for(const t of foes){
    const a={type:'attack',zone:z,target:t,targetId:e.field[t]};out.push(a);
    if(bonus&&!fire)out.push({...a,useBonus:true});
    if(bonus&&fire)for(const u of foes)if(u!==t)out.push({...a,useBonus:true,target2:u,targetId2:e.field[u]});
   }
  }
  if(special){
   for(const z of onField(s)){
    const id=s.field[z];if(hpOf(s,id)>=maxOf(s,id)*.75||(hpOf(s,id)<=(s.restVisits[id]?15:5)&&livesOf(s,id)<2))continue;
    out.push({type:'rest',zone:z});if(s.field['weapon'+nr(z)])out.push({type:'rest',zone:z,withWeapon:false});
   }
   if(s.hand.length>=(m.storm?.id==='hand5'?5:7))out.push({type:'discard',id:weakest(s,s.hand)});
  }
  return out;
 }
 // Дії з монетою, кубиком чи добором мають різні наслідки: граємо їх у кількох уявних партіях одразу
 function luck(m,seat,a){
  const s=m.players[seat];
  if(a.type==='attack'){const w=card(s.field['weapon'+nr(a.zone)]);return !!w.coinHit||(!!a.useBonus&&!['burst','windStrike'].includes(w.ability));}
  if(a.type==='item')return ['feather','seek','sacrifice'].includes(effectOf(a.id));
  if(a.type==='heroBonus')return ['power','dream'].includes(card(s.field[a.zone]).heroBonus);
  return a.type==='bonus'&&card(s.field[a.zone]).ability==='drawTwo';
 }
 function perform(m,seat,a){
  const w=copy(m);
  try{R.act(w,seat,a);if(w.pendingAttack)R.act(w,1-seat,{type:'react'});if(w.players[seat].itemChoice)R.act(w,seat,choose(w,seat));}catch{return null;}
  return w;
 }
 const mean=(worlds,seat,o)=>worlds.reduce((n,w)=>n+evaluate(w,seat,o.blind),0)/worlds.length+(o.noise?(Math.random()-.5)*2*o.noise:0);
 function print(m,seat){const s=m.players[seat],e=m.players[1-seat];return JSON.stringify([s.field,s.effects,s.rest,[...s.hand].sort(),s.attackers.length,s.bonusThisTurn,s.usedBonuses.length,s.heroBonusThisTurn,m.specialUsed,s.mirror,s.stone,e.field,e.effects,e.kills,e.weaponBlock]);}
 const LEVELS={normal:{width:1,depth:5,samples:1,blind:true,noise:40,forget:.3},hard:{width:7,depth:9,samples:4},expert:{width:10,depth:10,samples:4,lines:8,time:320},quick:{width:2,depth:6,samples:1}};
 // lines — сюди складаємо кожен хід, яким можна закінчити чергу: {value, first, worlds}
 function plan(m,seat,o,lines){
  const {width,depth,samples}=o;
  const root=[imagine(m,seat)],limit=R.attackLimit(m,seat);
  let best={value:mean(root,seat,o),first:{type:'end'}},beam=[{worlds:root,first:null,value:best.value}];
  lines?.push({value:best.value,first:best.first,worlds:root});
  for(let d=0;d<depth&&beam.length;d++){
   const next=[],seen=new Set();
   for(const node of beam)for(const a of moves(node.worlds[0],seat)){
    if(o.forget&&Math.random()<o.forget)continue; // не помітив цього ходу
    const from=node.worlds.length===1&&luck(node.worlds[0],seat,a)?Array.from({length:samples},()=>{const w=copy(node.worlds[0]);mix(w.players[seat].deck);return w;}):node.worlds;
    const worlds=[];let legal=0;
    for(const w of from){const r=w.winner==null&&perform(w,seat,a);if(r){legal++;worlds.push(r);}else worlds.push(w);}
    if(!legal)continue;
    const key=worlds.length===1?print(worlds[0],seat):null;if(key){if(seen.has(key))continue;seen.add(key);}
    const node2={worlds,first:node.first||a,value:mean(worlds,seat,o)};
    if(node2.value>best.value+.5)best={value:node2.value,first:node2.first};
    lines?.push(node2);
    if(worlds[0].winner==null&&worlds[0].players[seat].attackers.length<limit)next.push(node2);
   }
   beam=next.sort((x,y)=>y.value-x.value).slice(0,width);
  }
  return best.first;
 }
 // ---------- експерт: дограти найкращі ходи в уяві ----------
 // Один розіграш: свій хід скінчено, далі відповідь противника й свій наступний хід. Карти в руці противника й порядок колод задає order, однаковий для всіх порівнюваних ходів
 function playOut(from,seat,order){
  const w=copy(from),me=w.players[seat],foe=w.players[1-seat],n=foe.hand.length,rank=id=>order.get(id)??0;
  const pool=[...foe.hand,...foe.deck].sort((a,b)=>rank(a)-rank(b));foe.hand=pool.slice(0,n);foe.deck=pool.slice(n);me.deck.sort((a,b)=>rank(a)-rank(b));
  try{
   if(w.winner==null&&w.turn===seat&&!w.pendingAttack)R.act(w,seat,{type:'end'});
   let turns=0,who=w.turn;
   for(let i=0;i<40&&w.winner==null&&turns<2;i++){
    const chance=w.players.findIndex(p=>p.lastChanceCard),choice=w.players.findIndex(p=>p.itemChoice);
    const actor=chance>=0?chance:w.pendingAttack?1-w.pendingAttack.seat:choice>=0?choice:w.turn,a=think(w,actor,'quick');
    R.act(w,actor,a||{type:'end'});if(w.turn!==who){who=w.turn;turns++;}
   }
  }catch{}
  return w.winner!=null?(w.winner===seat?2500:-2500):evaluate(w,seat);
 }
 function deep(m,seat,o){
  const stop=performance.now()+o.time,all=[],first=plan(m,seat,o,all),same=a=>JSON.stringify(a);
  if(m.winner!=null)return first;
  const seen=new Set(),picks=[];
  for(const line of all.sort((a,b)=>b.value-a.value)){const key=print(line.worlds[0],seat);if(seen.has(key))continue;seen.add(key);picks.push({...line,sum:0,n:0});if(picks.length>=o.lines)break;}
  // Однаковий перший крок — думати нема над чим; виграш уже цим ходом — теж
  if(picks[0]?.worlds.every(w=>w.winner===seat)||new Set(picks.map(p=>same(p.first))).size<2)return first;
  for(let round=0;performance.now()<stop;round++){
   const order=new Map();for(const p of m.players)for(const id of [...p.hand,...p.deck])order.set(id,Math.random());
   const alive=round>=6?picks.filter(p=>p.sum/p.n>Math.max(...picks.map(x=>x.sum/x.n))-90):picks; // явно гірші ходи далі не перевіряємо
   if(alive.length<2)break;
   for(const p of alive){p.sum+=playOut(p.worlds[round%p.worlds.length],seat,order);p.n++;}
  }
  const rate=p=>p.n?p.sum/p.n+p.value*.25:-Infinity;
  return picks.reduce((a,b)=>rate(b)>rate(a)?b:a).first;
 }
 // Відповідь на атаку: чи варто перевести її «Переворотом» на іншого Героя
 function react(m,seat){
  const p=m.players[seat],id=p.hand.find(x=>effectOf(x)==='redirect'),none={type:'react'};if(!id)return none;
  let best={value:-Infinity,a:none};
  for(const a of [none,...onField(p).filter(z=>z!==m.pendingAttack.action.target).map(z=>({type:'react',id,target:z}))]){
   let sum=0,n=0;for(let i=0;i<6;i++){const w=copy(m);try{R.act(w,seat,a);sum+=evaluate(w,seat);n++;}catch{}}
   if(n&&sum/n>best.value+(a.id?4:0))best={value:sum/n,a};
  }
  return best.a;
 }

 // ---------- легка: новачок ----------
 // На початку ходу «настрій»: скільки атак зробить і чи згадає про Item та БЗ. Ціль і зброю бере навмання
 let mood={};
 function easy(m,seat){
  const s=m.players[seat],e=m.players[1-seat],turn=[m.cycles,m.phase,seat].join();
  if(mood.turn!==turn)mood={turn,attacks:rnd(100)<15?1:2,item:rnd(100)<50,bonus:rnd(100)<50,heroBonus:rnd(100)<35,skip:rnd(100)<4};
  const list=moves(m,seat),of=f=>mix(list.filter(f)).find(a=>perform(m,seat,a));
  const hero=of(a=>a.type==='play'&&a.zone.startsWith('hero')&&!s.field[a.zone]);if(hero&&(!onField(s).length||s.played.hero<1))return hero;
  const weapon=of(a=>a.type==='play'&&a.zone.startsWith('weapon')&&!s.field[a.zone]);if(weapon)return weapon;
  if(mood.item){mood.item=false;const a=of(x=>x.type==='item');if(a)return a;}
  if(mood.bonus){mood.bonus=false;const a=of(x=>x.type==='bonus');if(a)return a;}
  if(mood.heroBonus){mood.heroBonus=false;const a=of(x=>x.type==='heroBonus');if(a)return a;}
  if(!mood.skip&&s.attackers.length<mood.attacks&&onField(e).length){const a=of(x=>x.type==='attack'&&!x.useBonus);if(a)return a;}
  if(s.hand.length>=8){const a=of(x=>x.type==='discard');if(a)return a;}
  return {type:'end'};
 }

 // Одна наступна дія бота. null — боту зараз нічого робити
 function think(m,seat,level){
  const p=m.players[seat],foe=m.players[1-seat];
  if(m.winner!=null||foe.lastChanceCard)return null;
  if(p.lastChanceCard)return {type:'resolveLastChance',id:weakest(p,p.hand.filter(id=>!isHero(id)))||p.hand[0]};
  if(m.pendingAttack)return m.pendingAttack.seat===seat?null:level==='easy'?{type:'react'}:react(m,seat);
  if(p.itemChoice)return level==='easy'&&p.itemChoice.mode!=='die'?{type:'itemChoice',order:p.itemChoice.cards}:choose(m,seat);
  if(m.turn!==seat)return null;
  if(p.attackers.length>=R.attackLimit(m,seat))return {type:'end'};
  return level==='easy'?easy(m,seat):level==='expert'?deep(m,seat,LEVELS.expert):plan(m,seat,LEVELS[level]);
 }
 return {think};
})();
