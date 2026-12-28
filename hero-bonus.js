// БГ — бонуси Героїв: дія в кружечку Героя, вибір цілі або картки. Правила — useHeroBonus (server/model.js), позначка на картці — bonusMark (game.js),
// монети — attack-coin.js, бот — bot-brain.js.
const heroBonusOf=id=>LBRules.heroBonuses[info(id).heroBonus];
const trashCount=()=>state.trash.length+(enemyNow()?.trash?.length||0);
// Зброя, яку може забрати «Магніт»: до двох — усе одразу, з трьох гравець обирає пару
function magnetChoices(){
 const field=enemyNow()?.field||{},armed=heroZones.map(z=>'weapon'+z.slice(-1)).filter(z=>field[z]&&field['hero'+z.slice(-1)]);
 return armed.length>2?armed.flatMap((a,i)=>armed.slice(i+1).map(b=>[a,b])):armed.length?[armed]:[];
}
// Усі дії, якими Герой із місця zone може застосувати свій БГ. «Час» дозволено для кожної картки смітника однаково, тож вистачає однієї
function heroBonusMoves(zone){
 const id=state.field[zone],a={type:'heroBonus',zone};if(!id)return [];
 switch(info(id).heroBonus){
  case 'shield':return itemHeroes().map(h=>({...a,targetId:h.id}));
  case 'shock':return targetsNow().map(t=>({...a,target:t.zone,targetId:t.id}));
  case 'magnet':return magnetChoices().map(targets=>({...a,targets}));
  case 'time':return state.trash.length?[{...a,from:'own',cardId:state.trash.at(-1)}]:trashCount()?[{...a,from:'foe',cardId:enemyNow().trash.at(-1)}]:[];
  case undefined:return [];
  default:return [a];
 }
}
const heroBonusReady=zone=>heroBonusMoves(zone).some(canDo);
// Чому БГ зараз не застосувати. Порожньо — можна
function heroBonusBan(id,zone){
 const moves=heroBonusMoves(zone);if(moves.some(canDo))return '';
 const why=whyNot(moves[0]||{type:'heroBonus',zone});
 return {'Обери активного героя противника.':'На полі противника немає Героїв','Обери картку зі смітника.':'Обидва смітники порожні.'}[why]||why;
}
function startHeroBonus(id,zone){
 const kind=info(id).heroBonus,bonus=heroBonusOf(id),title='БГ «'+bonus.name+'»',list=heroBonusMoves(zone);
 if(kind==='shock')return chooseMode('heroBonus',zone,id);
 if(kind==='shield')return pickHero({title,text:'Обери Героя.',icon:bonusGlyph('shield'),effect:()=>'Удари по цьому Герою вдвічі слабші протягом наступного ходу противника.',action:targetId=>({type:'heroBonus',zone,targetId}),alive:()=>state.field[zone]===id&&heroBonusReady(zone)});
 if(kind==='time')return pickFromTrash(zone,title,bonus.text);
 if(list.length>1)return pickWeapons(zone,title);
 if(list.length)doAction(list[0]);
}
// «Магніт», коли озброєних Героїв троє: дві Зброї по черзі
function pickWeapons(zone,title,first=null){
 tablePicker.open(()=>({title,text:first?'Обери другу Зброю.':'Обери першу Зброю з двох.',options:[...new Set(magnetChoices().flat())].filter(z=>z!==first).map(z=>({at:foeAnchor(z),icon:bonusGlyph('magnet'),label:info(enemyNow().field[z]).name,text:'Повернеться противнику в руку.',
  run:()=>first?doAction({type:'heroBonus',zone,targets:[first,z]}):pickWeapons(zone,title,z)}))}));
}
// «Час»: картки з обох смітників. Використані БЗ і БГ не відновлюються, тому це видно одразу
function pickFromTrash(zone,title,text){
 const rank={hero:0,weapon:1,item:2},sorted=p=>[...(p?.trash||[])].sort((a,b)=>rank[info(a).type]-rank[info(b).type]||info(a).name.localeCompare(info(b).name,'uk'));
 pickCards({title,text,groups:[{label:'Твій смітник',from:'own',cards:sorted(state),owner:state},{label:'Смітник противника',from:'foe',cards:sorted(enemyNow()),owner:enemyNow()}],pick:(id,g)=>itemSend({type:'heroBonus',zone,from:g.from,cardId:id})});
}
