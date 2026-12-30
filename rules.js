window.LBVersion="1.5.9";
window.LBRules=(()=>{function roundFive(value){if(!Number.isFinite(value)||value<0)throw Error("Некоректне значення.");return Math.ceil(value/5)*5;}
const types={
  "frost": {
    "name": "Іній",
    "type": "hero",
    "hp": 90,
    "art": "frost.jpg",
    "number": 1,
    "rarity": "Colab",
    "tone": "",
    "heroTypes": [
      "Маг"
    ]
  },
  "sword": {
    "name": "Льодяний Меч",
    "type": "weapon",
    "hit": 30,
    "art": "sword.jpg",
    "number": 2,
    "bondKey": "frost",
    "bond": "Іній",
    "ability": "freeze",
    "bonus": "Заморожує на 1 хід героя противника.",
    "rarity": "Colab",
    "tone": ""
  },
  "stickman": {
    "name": "Гоблін",
    "type": "hero",
    "hp": 70,
    "art": "goblin.jpg",
    "number": 3,
    "rarity": "Colab",
    "tone": "",
    "heroTypes": [
      "Монстр"
    ]
  },
  "stick": {
    "name": "Дротики",
    "type": "weapon",
    "hit": 30,
    "art": "darts.jpg",
    "number": 4,
    "bondKey": "stickman",
    "bond": "Гоблін",
    "ability": "poison",
    "bonus": "Отруює героя противника по 5 ХіТ кожен його хід.",
    "rarity": "Colab",
    "tone": ""
  },
  "sadboy": {
    "name": "Сумний Хлоп",
    "type": "hero",
    "hp": 65,
    "art": "sadboy.jpg",
    "number": 5,
    "rarity": "Colab",
    "tone": "",
    "heroTypes": [
      "Людина"
    ]
  },
  "book": {
    "name": "Магічна Книга",
    "type": "weapon",
    "hit": 35,
    "art": "book.jpg",
    "number": 6,
    "bondKey": "sadboy",
    "bond": "Сумний Хлоп",
    "ability": "upgrade",
    "bonus": "Підвищує максимальне ХП цього Сумного Хлопа з 65 до 85 до кінця гри, повністю відновлює його здоров’я та знімає негативний ефект. Повторне використання іншої Книги не підвищує межу понад 85.",
    "rarity": "Colab",
    "tone": ""
  },
  "icecream": {
    "name": "Морозиво",
    "type": "hero",
    "hp": 60,
    "art": "icecream.jpg",
    "number": 7,
    "rarity": "Colab",
    "tone": "",
    "heroTypes": [
      "Людина"
    ]
  },
  "creamsword": {
    "name": "Крімер",
    "type": "weapon",
    "hit": 25,
    "art": "creamsword.jpg",
    "number": 8,
    "bondKey": "icecream",
    "bond": "Морозиво",
    "ability": "heal",
    "bonus": "Повністю відновлює ХП цього Морозива та знімає негативний ефект.",
    "rarity": "Colab",
    "tone": ""
  },
  "azo": {
    "name": "А.З.О.",
    "type": "hero",
    "hp": 75,
    "art": "azo.jpg",
    "number": 9,
    "rarity": "Colab",
    "tone": "",
    "heroTypes": [
      "Людина"
    ]
  },
  "blasters": {
    "name": "Бластери",
    "type": "weapon",
    "hit": 35,
    "art": "blasters.jpg",
    "number": 10,
    "bondKey": "azo",
    "bond": "А.З.О.",
    "ability": "burst",
    "bonus": "+35 ХіТ до цієї атаки. БЗ витрачається разом з атакою. Повторна атака по тій самій цілі: (35 + 35) / 2 = 35 ХіТ.",
    "rarity": "Colab",
    "tone": ""
  },
  "hunter": {
    "name": "Мисливець",
    "number": 11,
    "rarity": "Colab",
    "tone": "",
    "type": "hero",
    "art": "hunter.jpg",
    "hp": 60,
    "heroTypes": [
      "Людина"
    ]
  },
  "knife": {
    "name": "Ніж Мисливця",
    "number": 12,
    "rarity": "Colab",
    "tone": "",
    "type": "weapon",
    "art": "hunter-knife.jpg",
    "hit": 30,
    "bondKey": "hunter",
    "bond": "Мисливець",
    "ability": "coinStrike",
    "bonus": "Кинь монету: Joop дає +15 ХіТ до цієї атаки; X не додає шкоди."
  },
  "tornadori": {
    "name": "Торнадорі",
    "number": 13,
    "rarity": "Colab",
    "tone": "",
    "type": "hero",
    "art": "tornadori.jpg",
    "hp": 90,
    "heroTypes": [
      "Монстр",
      "Міфічне Створіння"
    ]
  },
  "windblower": {
    "name": "Вітродув",
    "number": 14,
    "rarity": "Colab",
    "tone": "",
    "type": "weapon",
    "art": "windblower.jpg",
    "hit": 20,
    "bondKey": "tornadori",
    "bond": "Торнадорі",
    "ability": "windStrike",
    "bonus": "+20 ХіТ до цієї атаки; якщо ціль — Людина, натомість +40 ХіТ."
  },
  "keykeeper": {
    "name": "Ключник",
    "number": 15,
    "rarity": "Colab",
    "tone": "",
    "type": "hero",
    "art": "keykeeper.jpg",
    "hp": 95,
    "heroTypes": [
      "Людина"
    ]
  },
  "key": {
    "name": "Ключ",
    "number": 16,
    "rarity": "Colab",
    "tone": "",
    "type": "weapon",
    "art": "key.jpg",
    "hit": 20,
    "bondKey": "keykeeper",
    "bond": "Ключник",
    "ability": "sleep",
    "effectTurns": 2,
    "bonus": "Сон: обраний Герой противника не може атакувати 2 свої ходи. Будь-який удар його будить."
  },
  "cloud": {
    "name": "Хмаринка",
    "number": 17,
    "rarity": "Colab",
    "tone": "",
    "type": "hero",
    "art": "cloud.png",
    "hp": 55,
    "heroTypes": [
      "Щось Незрозуміле"
    ]
  },
  "shockers": {
    "name": "Шокери",
    "number": 18,
    "rarity": "Colab",
    "tone": "",
    "type": "weapon",
    "art": "shockers.jpg",
    "hit": 15,
    "bondKey": "cloud",
    "bond": "Хмаринка",
    "ability": "shock",
    "effectTurns": 1,
    "effectTurnsByHeroType": {"Маг": 2},
    "bonus": "Weapon Shock: один обраний Герой противника не може атакувати 1 хід. Якщо ціль — Маг, цей БЗ діє 2 ходи. Інші дії дозволені.",
    "coinHit": 15
  },
  "slime": {
    "name": "Слайм",
    "number": 19,
    "rarity": "Colab",
    "tone": "",
    "type": "hero",
    "art": "slime.png",
    "hp": 35,
    "heroTypes": [
      "Монстр"
    ],
    "lives": 2,
    "nextLifeHp": 35
  },
  "sneeze": {
    "name": "Чхання",
    "number": 20,
    "rarity": "Colab",
    "tone": "",
    "type": "weapon",
    "art": "sneeze.png",
    "hit": 25,
    "bondKey": "slime",
    "bond": "Слайм",
    "ability": "extraLife",
    "bonus": "+1 життя Слайму з 35 ХП. Поточне життя не лікується."
  }
};
Object.assign(types,{
  badcat:{name:'Поганий Кіт',number:21,rarity:'Colab',tone:'',type:'hero',art:'badcat.png',hp:70,heroTypes:['Тварина']},
  claws:{name:'Кігті',number:22,rarity:'Colab',tone:'',type:'weapon',art:'claws.jpg',hit:30,bondKey:'badcat',bond:'Поганий Кіт',ability:'clawStrike',bonus:'Кинь 2 монети. Якщо обидві випали Joop, ця атака отримує +30 ХіТ.'},
  miner:{name:'Шахтар',number:23,rarity:'Colab',tone:'',type:'hero',art:'miner.jpg',hp:90,heroTypes:['Людина']},
  pickaxe:{name:'Кайло',number:24,rarity:'Colab',tone:'',type:'weapon',art:'pickaxe.jpg',hit:25,bondKey:'miner',bond:'Шахтар',ability:'pickaxeSweep',bonus:'Завдай 25 ХіТ усім Героям противника та 10 ХіТ усім своїм Героям, включно з Героями у Зоні Відпочинку.'},
  bat:{name:'Летюча Миша',number:25,rarity:'Colab',tone:'',type:'hero',art:'bat.jpg',hp:50,heroTypes:['Монстр','Тварина']},
  ultrasound:{name:'Ультразвук',number:26,rarity:'Colab',tone:'',type:'weapon',art:'ultrasound.jpg',hit:15,bondKey:'bat',bond:'Летюча Миша',ability:'multiCoinStrike',bonus:'Кинь 3 монети. За кожен Joop додай +10 ХіТ до цієї атаки.'},
  farmer:{name:'Фермер',number:27,rarity:'Colab',tone:'',type:'hero',art:'farmer.jpg',hp:70,heroTypes:['Людина']},
  scythe:{name:'Коса',number:28,rarity:'Colab',tone:'',type:'weapon',art:'scythe.jpg',hit:25,bondKey:'farmer',bond:'Фермер',ability:'drawTwo',bonus:'Візьми 2 картки з колоди, навіть якщо рука повна.'},
  golem:{name:'Голем',number:29,rarity:'Colab',tone:'',type:'hero',art:'golem.png',hp:100,heroTypes:['Монстр','Міфічне Створіння']},
  fireelement:{name:'Вогняний Елемент',number:30,rarity:'Colab',tone:'',type:'weapon',art:'fire-element.png',hit:35,bondKey:'golem',bond:'Голем',ability:'fireStrike',bonus:'Обери двох різних Героїв противника й кинь монету. Якщо Joop — ця атака завдає 35 ХіТ обом; якщо X — лише першій цілі.'}
});
Object.assign(types,{
  what:{name:'Що?',number:31,rarity:'Colab',tone:'',type:'hero',art:'what.jpg',hp:65,heroTypes:['Людина']},
  die:{name:'Гральний Кубик',number:32,rarity:'Colab',tone:'',type:'weapon',art:'die.jpg',hit:5,bondKey:'what',bond:'Що?',ability:'diceStrike',bonusUses:3,bonus:'Кинь кубик разом з атакою (3 рази за гру): 1 — візьми 1 картку; 2 — візьми на вибір Монстра зі своєї колоди; 3 — вилікуй 20 ХП своєму Герою (можна у ЗВ); 4 — +10 ХіТ до наступної атаки твого Героя; 5 — повністю вилікуй свого Героя та зніми негативний ефект; 6 — нічого, не пощастило.'},
  mrwhy:{name:'Містер Чому',number:33,rarity:'Colab',tone:'',type:'hero',art:'mr-why.jpg',hp:85,heroTypes:['Людина']},
  question:{name:'Питання',number:34,rarity:'Colab',tone:'',type:'weapon',art:'question.jpg',hit:20,bondKey:'mrwhy',bond:'Містер Чому',ability:'coinBoost',coinHit:10,bonus:'Кинь монету: якщо Joop, ця атака завдає 35 ХіТ; якщо X — 25 ХіТ.'},
  owl:{name:'Сова',number:35,rarity:'Colab',tone:'',type:'hero',art:'owl.jpg',hp:75,heroTypes:['Тварина']},
  scaryeye:{name:'Страшне Око',number:36,rarity:'Colab',tone:'',type:'weapon',art:'scary-eye.jpg',hit:20,bondKey:'owl',bond:'Сова',ability:'fearEye',bonus:'Кинь монету: якщо Joop, +20 ХіТ на 2 твої атаки цим Героєм, починаючи з цієї.'},
  tennisball:{name:'Тенісний М’яч',number:37,rarity:'Colab',tone:'',type:'hero',art:'tennis-ball.jpg',hp:65,heroTypes:['Щось Незрозуміле']},
  ballgun:{name:'Кульковий Пістолет',number:38,rarity:'Colab',tone:'',type:'weapon',art:'ball-gun.jpg',hit:35,bondKey:'tennisball',bond:'Тенісний М’яч',ability:'shock',effectTurns:1,bonus:'Шок: один обраний Герой противника не може атакувати 1 хід. Інші дії дозволені.'},
});
const heroClasses={frost:'Control',stickman:'Attack',sadboy:'Balance',icecream:'Attack',azo:'Attack',hunter:'Attack',tornadori:'Tank',keykeeper:'Control',cloud:'Control',slime:'Tank',badcat:'Attack',miner:'Balance',bat:'Attack',farmer:'Support',golem:'Tank',what:'Balance',mrwhy:'Control',owl:'Attack',tennisball:'Control'};
for(const [key,heroClass] of Object.entries(heroClasses))types[key].heroClass=heroClass;
// БГ — бонуси Героїв. Кожен Герой застосовує свій раз за гру (правила — useHeroBonus). rare — рідкісна здібність: лише підпис.
const heroBonuses={
 power:{name:'Збільшувач Сили',text:'Кидай монету, доки випадає Joop. Кожен Joop додає +10 ХіТ до атаки цього Героя в цьому ході, X закінчує кидки.'},
 shield:{name:'Щитове Підвищення',text:'ХіТ від атак по одному твоєму Герою на полі або в ЗВ удвічі менший протягом наступного ходу противника. У ЗВ щит чекає, доки Герой повернеться.'},
 block:{name:'Блок',text:'Противник не може ставити або змінювати Зброю протягом свого наступного ходу.'},
 shock:{name:'Шок',text:'Один Герой противника не може атакувати у свій найближчий хід фази 2.'},
 rod:{name:'Вудка',text:'Удари противника по цьому Герою слабші на 20 ХіТ протягом двох циклів.'},
 magnet:{name:'Магніт',text:'Зброя двох Героїв противника повертається йому в руку. У свій наступний хід він не може її використати.'},
 dream:{name:'Сон',text:'Кинь 2 монети. Один Joop — звичайний удар; два Joop — +20 ХіТ до атаки цього Героя в цьому ході; два X — він спить цей хід.'},
 time:{name:'Час',rare:true,text:'Візьми в руку 1 будь-яку картку зі свого смітника або смітника противника. Картка противника потім повертається в його смітник.'}
};
const heroBonusOf={frost:'block',stickman:'rod',sadboy:'shield',icecream:'power',azo:'shock',hunter:'power',tornadori:'shock',keykeeper:'dream',cloud:'shock',slime:'block',badcat:'time',miner:'shock',bat:'magnet',farmer:'dream',golem:'shield',what:'block',mrwhy:'shock',owl:'dream',tennisball:'block'};
for(const [key,kind] of Object.entries(heroBonusOf))types[key].heroBonus=kind;
Object.assign(types,{"mirror": {"name": "Дзеркало", "number": "i1", "type": "item", "rarity": "Item", "tone": "", "description": "Наступного ходу противника його перша атака відбивається в атакуючого з половиною ХіТ.", "itemEffect": "mirror"}, "helper": {"name": "Хелпер", "number": "i2", "type": "item", "rarity": "Item", "tone": "", "description": "Відновлює 30 ХП обраному союзному Герою, не вище максимуму.", "itemEffect": "helper"}, "feather": {"name": "Перо", "number": "i3", "type": "item", "rarity": "Item", "tone": "", "description": "Візьми 1 картку зі своєї колоди.", "itemEffect": "feather"}, "secret": {"name": "Секрет", "number": "i4", "type": "item", "rarity": "Item", "tone": "", "description": "Випадково: подивись руку противника або впорядкуй до 3 верхніх карток його колоди.", "itemEffect": "secret"}, "soul": {"name": "Душеносець", "number": "i5", "type": "item", "rarity": "Item", "tone": "", "description": "Перенеси до 25 поточних ХП між союзними Героями. Донору має залишитися щонайменше 5 ХП.", "itemEffect": "soul"}, "cleanse": {"name": "Античар", "number": "i6", "type": "item", "rarity": "Item", "tone": "", "description": "Знімає негативний ефект з обраного союзного Героя.", "itemEffect": "cleanse"}, "pepper": {"name": "Перчик", "number": "i7", "type": "item", "rarity": "Item", "tone": "", "description": "Наступна атака обраного союзного Героя: +10 ХіТ; після атаки він втрачає 10 ХП.", "itemEffect": "pepper"}, "seek": {"name": "Підглядач", "number": "i8", "type": "item", "rarity": "Item", "tone": "", "description": "Подивись до 3 верхніх карток своєї колоди. Одну візьми, решту поклади під низ у вибраному порядку.", "itemEffect": "seek"}, "bomb": {"name": "Бомбочка", "number": "i9", "type": "item", "rarity": "Item", "tone": "", "description": "Прикріпи до союзного Героя. Наступний противник, який його атакує, втрачає свою Зброю.", "itemEffect": "bomb"}, "sacrifice": {"name": "Жертва", "number": "i10", "type": "item", "rarity": "Item", "tone": "", "description": "Кубик: парне число — лікування 30 ХП; непарне — втрата 15 ХП обраного союзного Героя.", "itemEffect": "sacrifice"}, "redirect": {"name": "Переворот", "number": "i11", "type": "item", "rarity": "Item", "tone": "", "description": "Реакція під час чужої атаки: зміни її ціль на іншого свого активного Героя.", "itemEffect": "redirect"}, "stone": {"name": "Камінь", "number": "i12", "type": "item", "rarity": "Item", "tone": "", "description": "Зменшує наступний удар противника на 10 ХіТ.", "itemEffect": "stone"}});
const slots=['hero0','weapon0','hero1','weapon1','hero2','weapon2'];
function shuffled(items){const out=[...items];for(let i=out.length-1;i>0;i--){const n=new Uint32Array(1);crypto.getRandomValues(n);const j=n[0]%(i+1);[out[i],out[j]]=[out[j],out[i]];}return out;}
const cardOf=id=>types[id?.split(':')[0]];
function deckCounts(ids){const counts={};for(const id of ids){const key=id.split(':')[0];counts[key]=(counts[key]||0)+1;}return counts;}
// Склад колоди: рівно стільки Героїв, Зброї та Item, разом 50. requireFull=false — чернетка в Колекції: вона може бути неповною чи з іншим складом, панель колоди підкаже, що змінити
const deckSize={hero:24,weapon:16,item:10};
function validateDeck(counts,requireFull=true){
 if(!counts||typeof counts!=='object'||Array.isArray(counts))throw Error('Некоректний склад колоди.');
 const clean={},sum={hero:0,weapon:0,item:0};
 for(const [key,n] of Object.entries(counts)){
  if(!Object.hasOwn(types,key)||!Number.isInteger(n)||n<0||n>(types[key]?.type==='item'?2:3))throw Error('До 3 копій Героя/Зброї та до 2 копій Item.');
  if(n){clean[key]=n;sum[types[key].type]+=n;}
 }
 if(requireFull&&Object.keys(deckSize).some(t=>sum[t]!==deckSize[t]))throw Error('Колода: 24 Герої, 16 Зброї та 10 Item. Зараз: '+sum.hero+', '+sum.weapon+' та '+sum.item+'.');
 for(const [key,c] of Object.entries(types))if(c.type==='weapon'){
  const weapons=clean[key]||0,heroes=clean[c.bondKey]||0;
  if(weapons>heroes)throw Error(c.name+': кількість Зброї не може перевищувати кількість Героя '+c.bond+'.');
  if(requireFull&&heroes>0&&weapons<1)throw Error('Для Героя '+c.bond+' додай хоча б 1 картку '+c.name+'.');
 }
 return clean;
}
function fresh(composition=null){
 if(composition!==null){const counts=validateDeck(composition);return {hand:[],deck:shuffled(Object.entries(counts).flatMap(([key,n])=>Array.from({length:n},(_,i)=>key+':'+i))),trash:[],rest:Array(4).fill(null),field:Object.fromEntries(slots.map(z=>[z,null]))};}

 const heroes=shuffled(Object.keys(types).filter(k=>types[k].type==='hero')).slice(0,16); // не більше, ніж місць для Зброї
 const heroCounts=heroes.map((_,i)=>Math.floor(24/heroes.length)+(i<24%heroes.length?1:0));
 const weaponCounts=heroes.map(()=>Math.floor(16/heroes.length));let extraWeapons=16%heroes.length;
 for(let i=0;i<heroes.length&&extraWeapons;i++)if(heroCounts[i]>weaponCounts[i]){weaponCounts[i]++;extraWeapons--;}
 const counts=new Map(heroes.map((key,i)=>[key,{hero:heroCounts[i],weapon:weaponCounts[i]}]));
 const deck=Object.keys(types).flatMap(k=>{const c=types[k],count=counts.get(c.type==='hero'?k:c.bondKey)?.[c.type]||0;return Array.from({length:count},(_,i)=>k+':'+i);});
 deck.push(...shuffled(Object.keys(types).filter(k=>types[k].type==='item')).slice(0,10).map(k=>k+':0'));
 return {hand:[],deck:shuffled(deck),trash:[],rest:Array(4).fill(null),field:Object.fromEntries(slots.map(z=>[z,null]))};
}
// Стартові 6 карток: 2 або 3 Герої. Двоє мають бути вже серед перших п'яти, бо «Стиснута рука» одразу скидає шосту.
function deal(composition=null){
 const p=fresh(composition),heroes=n=>p.deck.slice(0,n).filter(id=>cardOf(id).type==='hero').length;
 while(heroes(5)<2||heroes(6)>3)p.deck=shuffled(p.deck);
 p.hand.push(...p.deck.splice(0,6));return p;
}
const negatives=['frozen','sleep','shock','phaseShock','poison']; // shock — від Зброї (рахує ходи), phaseShock — від БГ (найближча фаза 2)
function hasNegative(e){return negatives.some(k=>e?.[k]);}
function clearNegative(e){for(const k of negatives)delete e[k];}
function effectDuration(weapon,target){return Math.max(weapon.effectTurns??1,...(target.heroTypes||[]).map(type=>weapon.effectTurnsByHeroType?.[type]??(weapon.effectTurns??1)));}
// Скільки Героїв можуть атакувати за хід. Після останньої атаки хід завершується сам (public/auto-end.js, bot-brain.js)
function attackLimit(m,seat){return 2;}
// Початок партії: хто ходить першим, не атакує у свій перший хід (другий може — інакше перший мав би перевагу); БГ і Герої зі 110+ ХП доступні з третього циклу
const LATE_CYCLE=3;
const firstTurn=m=>m.cycles===0&&m.phase===1&&m.turn===m.firstPlayer;
const lateGame=m=>m.cycles+1>=LATE_CYCLE;
// Скільки монет кидає атака цією зброєю
function coinCount(weapon,useBonus){return weapon.coinHit?1:useBonus?{coinStrike:1,clawStrike:2,multiCoinStrike:3,fireStrike:1,fearEye:1}[weapon.ability]||0:0;}
function attackBonus(ability){return ['burst','coinStrike','windStrike','clawStrike','multiCoinStrike','fireStrike','diceStrike','coinBoost','fearEye'].includes(ability);}

function ensure(m){m.firstPlayer??=0;m.winner??=null;m.stormEnabled??=false;m.storm??=null;for(const p of m.players){p.kills??=0;p.lastChanceUsed??=false;p.restWeapons??={};p.restVisits??={};p.effects??={};p.usedBonuses??=[];p.bonusThisTurn??=false;p.usedHeroBonuses??=[];p.heroBonusThisTurn??=false;p.stormHealUsed??=false;p.attackers??=[];p.played??={hero:0,weapon:0};p.targetHits??={};p.comboHealUsed??=false;p.comboCleanseCycle??=0;p.comboIgnoreCycle??=0;p.comboCounterattackReady??=false;p.comboGuardUsed??=false;p.comboBalanceAttackUsed??=false;}return m;}
// Картка, яку БГ «Час» узяв зі смітника противника, має в id позначку «~»: грає нею новий власник, а у смітник вона йде до справжнього.
// Без позначки не обійтися: в обох гравців бувають картки з однаковим id. Пам'ять про використані БГ і БЗ переходить разом із карткою.
function moveMemory(from,id,to,next){for(const key of ['usedBonuses','usedHeroBonuses']){const n=(from[key]||[]).filter(x=>x===id).length;from[key]=(from[key]||[]).filter(x=>x!==id);to[key]=(to[key]||[]).filter(x=>x!==next).concat(Array(n).fill(next));}}
function toTrash(m,seat,id){
 const p=m.players[seat];delete p.effects[id];
 if(!id.endsWith('~')){p.trash.push(id);return;}
 const owner=m.players[1-seat],real=id.slice(0,-1);moveMemory(p,id,owner,real);owner.trash.push(real);
}
function cardsText(n,one='картку'){const d=n%10,h=n%100;return n+' '+(d===1&&h!==11?one:d>=2&&d<=4&&(h<10||h>=20)?'картки':'карток');}
function record(m,seat,text){m.log??=[];m.log.push({seat,phase:m.phase,cycle:m.cycles+1,text});m.log=m.log.slice(-100);}
function finish(m,winner,reason){if(m.winner!==null)return;m.winner=winner;m.winReason=reason;record(m,winner,'Перемога: '+reason);}
// Чия зараз черга щось зробити: ходити, відповісти на атаку або завершити вибір
function waitingFor(m){if(m.toss)return m.toss.seat??0;const chance=m.players.findIndex(p=>p.lastChanceCard);if(chance>=0)return chance;if(m.pendingAttack)return 1-m.pendingAttack.seat;const choice=m.players.findIndex(p=>p.itemChoice);return choice>=0?choice:m.turn;}
// Партія завершується без гри: гравець здався або не ходив. Коротку (менше одного циклу) у статистику не записуємо, щоб досвід не накручували здачами.
function forfeit(m,seat,reason){
 ensure(m);if(m.winner!==null)throw Error('Гру завершено.');
 delete m.toss;delete m.pendingAttack;for(const p of m.players)delete p.itemChoice;
 m.gaveUp=true;m.unrated=m.cycles<1;finish(m,1-seat,reason+(m.unrated?' Партія тривала менше одного циклу, тому в статистику не записана.':''));return m;
}
function activeHeroes(p){return Object.values(p.field||{}).filter(Boolean).filter(id=>cardOf(id)?.type==='hero');}
function heroClass(id){return cardOf(id)?.heroClass;}
function pairActive(p,a,b){const classes=new Set(activeHeroes(p).map(heroClass).filter(Boolean));return classes.size===2&&classes.has(a)&&classes.has(b);}
function heroesWithClass(p,className){return activeHeroes(p).filter(id=>heroClass(id)===className);}
// Лікування не піднімає ХП вище максимуму, але й не забирає те, що вже вище за нього («Людська стійкість» лишає здобуте ХП)
const healed=(hp,max,amount=Infinity)=>Math.max(hp,Math.min(max,hp+amount));
function healBy(p,id,amount){const c=cardOf(id),e=p.effects[id]??={hp:c.hp},max=e.maxHp??c.hp,old=e.hp??c.hp;e.hp=healed(old,max,amount);return e.hp-old;}
function scoreCheck(m){if(m.preview)return;for(let i=0;i<2;i++){const score=m.players[i].kills,other=m.players[1-i].kills;if(score>=9){finish(m,i,'Знищено 9 Героїв.');return;}if(score-other>=4){finish(m,i,'Перевага у 4 знищених Героїв.');return;}}}
function destroyHero(m,seat,id){
 const p=m.players[seat];let weapon=p.restWeapons[id];
 for(const z of slots)if(p.field[z]===id){p.field[z]=null;const wz='weapon'+z.slice(-1);weapon=p.field[wz];p.field[wz]=null;}
 const r=p.rest.indexOf(id);if(r>=0)p.rest[r]=null;
 if(weapon)toTrash(m,seat,weapon);toTrash(m,seat,id);delete p.restWeapons[id];delete p.restVisits[id];
 m.players[1-seat].kills++;scoreCheck(m);
}
// One damage event can remove at most one life. Effects and attached weapon
// survive the transition; a kill is scored only after the final life.
function damageHero(m,seat,id,amount){
 const p=m.players[seat],card=cardOf(id);
 const stormHp=m.storm?.id==='human15'&&card.heroTypes?.includes('Людина')?15:0;
 const e=p.effects[id]??={hp:card.hp+stormHp,...(stormHp?{maxHp:card.hp+stormHp,stormHpBonus:stormHp}:{})};e.hp=(e.hp??card.hp+stormHp)-amount;
 if(e.hp>0)return {lostLife:false,destroyed:false};
 const lives=e.lives??card.lives??1;
 if(lives>1){e.lives=lives-1;e.hp=card.nextLifeHp??e.maxHp??card.hp;return {lostLife:true,destroyed:false,lives:e.lives,hp:e.hp};}
 destroyHero(m,seat,id);return {lostLife:true,destroyed:true,lives:0};
}
// Удар, а не просто втрата ХП: шкода від нього будить сплячого. Удар на 0 не будить, як і отрута чи штраф ЗВ
function strike(m,seat,id,amount){
 const e=m.players[seat].effects[id],woke=!!e?.sleep&&amount>0;if(woke)delete e.sleep;
 const result=damageHero(m,seat,id,amount);return {...result,woke:woke&&!result.destroyed};
}
const stormRules=[
 {id:'human15',kind:'Баф',name:'Людська стійкість',description:'Людські Герої отримують +15 до поточного й максимального ХП. Наприкінці циклу максимум повертається, а здобуте ХП лишається.'},
 {id:'draw2',kind:'Баф',name:'Подвійний добір',description:'На початку кожного ходу кожен гравець бере 2 картки.'},
 {id:'heal20',kind:'Баф',name:'Відновлення',description:'Раз за свій хід можна відновити 20 ХП одному своєму Герою.'},
 {id:'wideP1',kind:'Баф',name:'Розширене P1',description:'P1 приймає Героїв із 5–500 ХП до кінця циклу.'},
 {id:'noHeal',kind:'Дебаф',name:'Заборона лікування',description:'Лікування та збільшення ХП не діють.'},
 {id:'onePlay',kind:'Дебаф',name:'Обмежене розміщення',description:'За хід можна викласти лише 1 Героя та 1 Зброю.'},
 {id:'noBonus',kind:'Дебаф',name:'Глушіння здібностей',description:'БЗ не можна використовувати до кінця циклу.'},
 {id:'hand5',kind:'Дебаф',name:'Стиснута рука',description:'Ліміт руки — 5 карток. Зайві картки одразу скидаються.'}
];
function handLimit(m){return m.storm?.id==='hand5'?5:8;}
// Ліміт 8 стосується лише звичайного добору: картки від БЗ, Item і кубика можна взяти й понад нього. «Стиснута рука» обмежує все.
function effectRoom(m,p){return m.storm?.id==='hand5'?Math.max(0,5-p.hand.length):Infinity;}
function addHumanStormHp(p,id){
 const card=cardOf(id);if(!card?.heroTypes?.includes('Людина'))return;
 const e=p.effects[id]??={hp:card.hp};if(e.stormHpBonus)return;
 const bonus=15,base=e.maxHp??card.hp;e.hp=(e.hp??card.hp)+bonus;e.maxHp=base+bonus;e.stormHpBonus=bonus;
}
// Цикл минув: максимум повертається, а здобуте ХП лишається в Героя
function removeHumanStormHp(m){
 for(const p of m.players)for(const [id,e] of Object.entries(p.effects||{}))if(e.stormHpBonus){
  const base=cardOf(id).hp;e.hp??=e.maxHp??base;e.maxHp=(e.maxHp??base+e.stormHpBonus)-e.stormHpBonus;if(e.maxHp===base)delete e.maxHp;delete e.stormHpBonus;
 }
}
function trimStormHand(m,p,seat){while(p.hand.length>5){const id=p.hand.pop();toTrash(m,seat,id);record(m,seat,'Шторм: зайву картку '+cardOf(id).name+' скинуто у смітник (ліміт руки — 5).');}}
function applyCycleCombos(m){if(m.storm?.id==='noHeal')return;for(let seat=0;seat<2;seat++){const p=m.players[seat];if(!pairActive(p,'Balance','Support'))continue;for(const id of heroesWithClass(p,'Balance')){const amount=healBy(p,id,10);if(amount)record(m,seat,'Комбінація Баланс + Саппорт: '+cardOf(id).name+' відновлює 10 ХП на початку циклу.');}}}
function startStormCycle(m){
 removeHumanStormHp(m);
 if(!m.stormEnabled){m.storm=null;applyCycleCombos(m);return;}
 const rule=stormRules[roll(stormRules.length)];m.storm={id:rule.id,cycle:m.cycles+1};
 record(m,m.turn,'Шторм нового циклу: '+rule.kind+' — '+rule.name+'.');
 if(rule.id==='human15')for(const p of m.players)for(const id of [...Object.values(p.field),...p.rest].filter(Boolean))addHumanStormHp(p,id);
 if(rule.id==='hand5')m.players.forEach((p,seat)=>trimStormHand(m,p,seat));
 applyCycleCombos(m);
}
function resolveGame(m){
 ensure(m);if(m.preview||m.winner!==null||m.pendingAttack||m.players.some(p=>p.itemChoice))return;scoreCheck(m);if(m.winner!==null)return;
 for(const seat of [m.turn,1-m.turn]){
  const p=m.players[seat];const hero=id=>cardOf(id)?.type==='hero';
  if(p.lastChanceCard||[...Object.values(p.field),...p.hand,...p.rest].some(hero))continue;
  if(p.lastChanceUsed){finish(m,1-seat,'Героїв немає на полі, в руці та у ЗВ. Last Chance вже використано.');return;}
  p.lastChanceUsed=true;
  if(!p.deck.length){record(m,seat,'Last Chance: власна колода порожня.');finish(m,1-seat,'Last Chance: порожня колода.');return;}
  const id=p.deck.shift();record(m,seat,'Last Chance: '+cardOf(id).name+(hero(id)?' — порятунок!':' — не Герой.'));
  if(!hero(id)){p.trash.push(id);finish(m,1-seat,'Last Chance: випала не-Герой картка.');return;}
  if(p.hand.length<handLimit(m))p.hand.push(id);else p.lastChanceCard=id;
 }
}
function begin(m){
 ensure(m);if(m.winner!==null)return;const owner=m.players[m.turn];owner.bonusThisTurn=false;owner.heroBonusThisTurn=false;owner.stormHealUsed=false;owner.comboHealUsed=false;owner.comboBalanceAttackUsed=false;m.players[1-m.turn].comboGuardUsed=false;owner.attackers=[];owner.played={hero:0,weapon:0};owner.targetHits={};m.drawn=0;m.specialUsed=false;
 for(const id of Object.values(owner.field).filter(Boolean)){
  const e=owner.effects[id];if(e?.poison){record(m,m.turn,cardOf(id).name+' отримує 5 ХіТ від отрути.');const result=damageHero(m,m.turn,id,5);if(result.destroyed)record(m,m.turn,'Героя та його Зброю знищено отрутою.');else if(result.lostLife)record(m,m.turn,cardOf(id).name+' втрачає життя від отрути. Залишилось: '+result.lives+' · '+result.hp+' ХП.');if(m.winner!==null)return;}
 }
 if(m.storm?.id!=='noHeal'&&pairActive(owner,'Attack','Support'))for(const id of heroesWithClass(owner,'Attack')){const amount=healBy(owner,id,5);if(amount)record(m,m.turn,'Комбінація Атака + Саппорт: '+cardOf(id).name+' відновлює 5 ХП на початку ходу.');}
 resolveGame(m);if(m.winner!==null)return;
 const drawAmount=m.storm?.id==='draw2'?2:m.phase===3?2:1,cap=handLimit(m);
 m.drawn=Math.max(0,Math.min(drawAmount,cap-owner.hand.length,owner.deck.length));for(let i=0;i<m.drawn;i++)owner.hand.push(owner.deck.shift());
}
function start(m,firstPlayer){ensure(m);m.firstPlayer=m.turn=firstPlayer;if(m.stormEnabled)startStormCycle(m);resolveGame(m);begin(m);return m;}
// waitingGuest — онлайн-кімната: партія почнеться, коли зайде другий гравець і монета вирішить, хто ходить першим (joinGuest, tossFirst)
function match(firstPlayer=0,decks=[],waitingGuest=false,stormEnabled=false){
 if(firstPlayer!==0&&firstPlayer!==1)throw Error('Некоректний перший гравець.');
 const m={players:[deal(decks[0]??null),deal(decks[1]??null)],firstPlayer,turn:firstPlayer,phase:1,cycles:0,specialUsed:false,drawn:0,stormEnabled:stormEnabled===true,storm:null};
 if(waitingGuest){m.toss={seat:null};return ensure(m);}
 return start(m,firstPlayer);
}
// Другий гравець зайшов. Хто з двох кидає монету, теж вирішує випадок. ask=false — гра когось із них ще не вміє питати (стара версія): монета падає сама
function joinGuest(m,deck,ask){
 m.players[1]=deal(deck);ensure(m);m.toss={seat:roll(2)};
 return ask?m:tossFirst(m,m.toss.seat,'Joop');
}
function tossFirst(m,seat,side){
 if(side!=='Joop'&&side!=='X')throw Error('Обери сторону монети.');
 const result=roll(2)===0?'Joop':'X',first=side===result?seat:1-seat;
 delete m.toss;m.coin={seat,side,result};record(m,first,'Монета: '+result+'. Перший хід.');
 return start(m,first);
}
function normalize(data){if(!Array.isArray(data))return ensure(data);const m={players:data,turn:0,phase:1,cycles:0,specialUsed:false,drawn:0,stormEnabled:false,storm:null};begin(m);return m;}
function bonusReady(m,s,zone){
 const wid=s.field[zone],hero=s.field['hero'+zone.slice(-1)],weapon=cardOf(wid);
 if(!zone.startsWith('weapon')||!weapon?.bondKey||hero?.split(':')[0]!==weapon.bondKey)throw Error('БЗ активується лише зі своїм героєм поруч.');
 if(m.storm?.id==='noBonus')throw Error('БЗ цього циклу не працюють.');
 if(s.bonusThisTurn)throw Error('За хід можна активувати тільки один БЗ.');
 if(s.usedBonuses.filter(x=>x===wid).length>=(weapon.bonusUses??1))throw Error('БЗ цієї копії зброї вже використано за гру.');
 return {wid,hero,weapon};
}
function consumeBonus(s,wid){s.usedBonuses.push(wid);s.bonusThisTurn=true;}
// Комбінація Баланс + Контроль: раз за цикл Герой Балансу не помічає негативного ефекту, який на нього накладають
function resists(m,seat,target){
 const enemy=m.players[1-seat];if(heroClass(target)!=='Balance'||!pairActive(enemy,'Balance','Control')||enemy.comboIgnoreCycle===m.cycles+1)return false;
 enemy.comboIgnoreCycle=m.cycles+1;m.lastClassCombo={seat:1-seat,type:'ignore',target};return true;
}
const flip=()=>roll(2)===0?'Joop':'X';
// Чому Герой не може атакувати саме зараз (порожньо — може)
function attackBan(m,e){return firstTurn(m)?'Хто ходить першим, не атакує у свій перший хід.':e?.frozen?'Заморожений герой не може атакувати.':e?.sleep?'Герой спить і не може атакувати.':e?.shock?'Weapon Shock: Герой не може атакувати. Інші дії дозволені.':e?.phaseShock&&m.phase===2?'Шок: у фазі 2 цей Герой не може атакувати. Інші дії дозволені.':'';}
// Захист БГ на самій цілі: Вудка послаблює удар на 20, Щит — удвічі
function soften(damage,e,shield=true){if(e?.rod)damage=Math.max(0,damage-20);return shield&&e?.shield?roundFive(damage/2):damage;}
function useHeroBonus(m,seat,a){
 const s=m.players[seat],enemy=m.players[1-seat],fail=t=>{throw Error(t);};
 if(!slots.includes(a.zone)||!a.zone.startsWith('hero')||!s.field[a.zone])fail('Обери активного героя.');
 const id=s.field[a.zone],kind=cardOf(id).heroBonus,done={kind};
 if(!kind)fail('У цього Героя немає БГ.');
 if(!lateGame(m))fail('БГ доступні з 3-го циклу.');
 if(m.storm?.id==='noBonus')fail('БГ і БЗ цього циклу не працюють.');
 if(s.effects[id]?.frozen)fail('Заморожений Герой не може застосувати БГ.');
 if(s.heroBonusThisTurn)fail('За хід можна застосувати лише один БГ.');
 if(s.usedHeroBonuses.includes(id))fail('БГ цього Героя вже використано за гру.');
 if(kind==='power'||kind==='dream'){
  if(s.attackers.includes(id))fail('Цей герой уже атакував цього ходу.');const ban=attackBan(m,s.effects[id]);if(ban)fail(ban);
  const e=s.effects[id]??={hp:cardOf(id).hp};done.coins=[];
  if(!m.preview)do done.coins.push(flip());while(kind==='power'?done.coins.at(-1)==='Joop':done.coins.length<2);
  const joops=done.coins.filter(c=>c==='Joop').length;done.hit=kind==='power'?joops*10:joops===2?20:0;
  if(done.hit)e.powerHit=done.hit;
  if(kind==='dream'&&joops===0&&!m.preview){clearNegative(e);e.sleep=1;done.asleep=true;} // сон минає наприкінці цього ж ходу
 }
 if(kind==='shield'){
  if(cardOf(a.targetId)?.type!=='hero'||![...Object.values(s.field),...s.rest].includes(a.targetId))fail('Обери свого Героя на полі або у ЗВ.');
  const e=s.effects[a.targetId]??={hp:cardOf(a.targetId).hp};if(e.shield)fail('Щит уже діє на цього Героя.');e.shield=true;
 }
 if(kind==='rod')(s.effects[id]??={hp:cardOf(id).hp}).rod=6; // шість ходів противника — два цикли
 if(kind==='block')enemy.weaponBlock=true;
 if(kind==='shock'){
  const target=enemy.field[a.target];if(!slots.includes(a.target)||!a.target.startsWith('hero')||!target)fail('Обери активного героя противника.');
  if(a.targetId&&a.targetId!==target)fail('Ціль змінилася. Обери її ще раз.');
  if(!resists(m,seat,target)){clearNegative(enemy.effects[target]??={hp:cardOf(target).hp});enemy.effects[target].phaseShock=true;}
 }
 if(kind==='magnet'){
  const armed=slots.filter(z=>z.startsWith('weapon')&&enemy.field[z]&&enemy.field['hero'+z.slice(-1)]);if(!armed.length)fail('У Героїв противника немає Зброї.');
  let taken=armed;if(armed.length>2){taken=Array.isArray(a.targets)?a.targets:[];if(taken.length!==2||taken[0]===taken[1]||taken.some(z=>!armed.includes(z)))fail('Обери Зброю двох Героїв противника.');}
  done.cards=taken.map(z=>{const w=enemy.field[z];enemy.field[z]=null;return w;});enemy.hand=[...(enemy.hand||[]),...done.cards];enemy.lockedWeapons=done.cards;
  if(m.storm?.id==='hand5')trimStormHand(m,enemy,1-seat);
 }
 if(kind==='time'){
  if(a.from!=='own'&&a.from!=='foe')fail('Обери картку зі смітника.');
  if(effectRoom(m,s)<1)fail('У руці досягнуто ліміт карток.');
  const pile=a.from==='own'?s.trash:enemy.trash,i=pile.indexOf(a.cardId);if(i<0)fail('Цієї картки вже немає у смітнику.');
  pile.splice(i,1);let got=a.cardId;if(a.from==='foe'){got+='~';moveMemory(enemy,a.cardId,s,got);}
  s.hand.push(got);done.cards=[got];done.from=a.from;
 }
 s.usedHeroBonuses.push(id);s.heroBonusThisTurn=true;m.lastHeroBonus=done;
}
function actCore(m,seat,a){ensure(m);if(m.winner!==null)throw Error('Гру завершено.');if(m.players.some(p=>p.lastChanceCard))throw Error('Спочатку звільни місце для Героя Last Chance.');if(seat!==m.turn)throw Error('Зараз хід противника.');const s=m.players[seat],fail=t=>{throw Error(t);};const c=typeof a.id==='string'?cardOf(a.id):null;const special=()=>{if(m.phase===2)fail('У фазі 2 спеціальні дії недоступні.');if(m.specialUsed)fail('Спеціальну дію цього ходу вже використано.');};
 if(s.attackers.length>=attackLimit(m,seat)&&!['end','attack','itemChoice'].includes(a.type))fail('Після другої атаки до основних дій повернутися не можна. Заверши хід.');
 switch(a.type){
case 'end':{
 const enemy=m.players[1-seat];delete enemy.mirror;s.comboCounterattackReady=false;delete s.weaponBlock;delete s.lockedWeapons;
 for(const [id,e] of Object.entries(s.effects)){delete e.powerHit;if(s.rest.includes(id))continue;if(e.frozen)e.frozen--;if(e.sleep)e.sleep--;if(e.shock)e.shock--;if(m.phase===2)delete e.phaseShock;}
 for(const [id,e] of Object.entries(enemy.effects))if(!enemy.rest.includes(id)){delete e.shield;if(e.rod&&!--e.rod)delete e.rod;} // захист БГ рахує ходи того, хто б'є
 if(m.turn===m.firstPlayer)m.turn=1-m.firstPlayer;else{m.turn=m.firstPlayer;if(m.phase===3){m.phase=1;m.cycles++;startStormCycle(m);}else m.phase++;}begin(m);break;
}
case 'heroBonus':useHeroBonus(m,seat,a);break;
case 'stormHeal':{
 if(m.storm?.id!=='heal20')fail('Зараз Баф відновлення не діє.');if(s.stormHealUsed)fail('Цей Баф уже використано цього ходу.');
 const id=a.targetId,card=cardOf(id);if(card?.type!=='hero'||![...Object.values(s.field),...s.rest].includes(id))fail('Обери свого Героя на полі або у Зоні Відпочинку.');
 const e=s.effects[id]??={hp:card.hp},maximum=e.maxHp??card.hp,current=e.hp??card.hp;if(current>=maximum)fail('У цього Героя повне здоров’я.');e.hp=Math.min(maximum,current+20);s.stormHealUsed=true;break;
}
case 'comboHeal':{
 if(!pairActive(s,'Tank','Support'))fail('Для цієї дії потрібна активна комбінація Танк + Саппорт.');if(m.storm?.id==='noHeal')fail('Шторм забороняє лікування та збільшення ХП.');if(s.comboHealUsed)fail('Комбінацію лікування вже використано цього ходу.');
 const id=a.targetId;if(!heroesWithClass(s,'Tank').concat(heroesWithClass(s,'Support')).includes(id))fail('Обери активного Танка або Саппорта з цієї комбінації.');const amount=healBy(s,id,10);if(!amount)fail('У цього Героя повне здоров’я.');s.comboHealUsed=true;break;
}
case 'comboCleanse':{
 if(!pairActive(s,'Support','Control'))fail('Для цієї дії потрібна активна комбінація Саппорт + Контроль.');if(s.comboCleanseCycle===m.cycles+1)fail('Очищення комбінацією вже використано цього циклу.');
 const id=a.targetId;if(![...Object.values(s.field),...s.rest].includes(id)||!hasNegative(s.effects[id]))fail('Обери свого Героя з негативним ефектом.');clearNegative(s.effects[id]);s.comboCleanseCycle=m.cycles+1;break;
}
case 'item':useItem(m,seat,a);break;
case 'itemChoice':resolveItemChoice(m,seat,a);break;
case 'discard':{special();const i=s.hand.indexOf(a.id);if(i<0)fail('Скинути можна лише картку з руки.');toTrash(m,seat,s.hand.splice(i,1)[0]);m.specialUsed=true;break;}
case 'play':{
 const wideP1=m.storm?.id==='wideP1';
 if(!c||!slots.includes(a.zone)||!a.zone.startsWith(c.type)||(c.type==='hero'&&(a.zone==='hero0'?(wideP1?c.hp<5||c.hp>500:c.hp<110):c.hp<5||c.hp>105)))fail('Картка не підходить для цього місця.');
 if(c.type==='hero'&&c.hp>=110&&!lateGame(m))fail('Героїв зі 110+ ХП можна ставити з 3-го циклу.');
 const h=s.hand.indexOf(a.id),r=s.rest.indexOf(a.id);if(h<0&&r<0)fail('Картка недоступна.');
 if(c.type==='weapon'&&s.weaponBlock)fail('Блок: цього ходу не можна ставити або змінювати Зброю.');
 if(s.lockedWeapons?.includes(a.id))fail('Магніт: цю Зброю цього ходу не можна використати.');
 const limit=m.storm?.id==='onePlay'?1:c.type==='hero'?2:(m.cycles===0&&m.phase===1?2:1);if(s.played[c.type]>=limit)fail('Ліміт викладання вичерпано.');
 const old=s.field[a.zone],attached=r>=0?s.restWeapons[a.id]:null,wz='weapon'+a.zone.slice(-1);
 if(attached&&s.field[wz])fail('Для повернення зі Зброєю потрібне вільне місце Зброї поруч.');
 if(old){if(c.type==='weapon'&&h<0)fail('Заміна зброї можлива лише з руки.');special();}
 if(h<0&&old&&s.hand.length>=handLimit(m))fail('У руці досягнуто ліміт карток.');
 if(h>=0)s.hand.splice(h,1);else s.rest[r]=null;
 if(old){s.hand.push(old);if(c.type==='hero')delete s.restVisits[old];}
 s.field[a.zone]=a.id;if(c.type==='hero'&&m.storm?.id==='human15')addHumanStormHp(s,a.id);if(attached){s.field[wz]=attached;delete s.restWeapons[a.id];}
 s.played[c.type]++;if(old)m.specialUsed=true;break;
}
case 'rest':{
 special();if(!slots.includes(a.zone)||!a.zone.startsWith('hero')||!s.field[a.zone])fail('Потрібен активний герой.');
 const id=s.field[a.zone];
 const i=s.rest.indexOf(null);if(i<0)fail('Зона Відпочинку заповнена.');
 const wz='weapon'+a.zone.slice(-1),penalty=s.restVisits[id]?15:5;s.restVisits[id]=(s.restVisits[id]||0)+1;

 s.rest[i]=id;s.field[a.zone]=null;
 if(a.withWeapon!==false&&s.field[wz]){s.restWeapons[id]=s.field[wz];s.field[wz]=null;}
 m.specialUsed=true;
 m.lastRestDamage=damageHero(m,seat,id,penalty);break;
}
case 'bonus':{
 if(!slots.includes(a.zone)||!a.zone.startsWith('weapon'))fail('Обери зброю на полі.');
 const {wid,hero,weapon}=bonusReady(m,s,a.zone);
 if(m.storm?.id==='noHeal'&&['heal','upgrade'].includes(weapon.ability))fail('Шторм забороняє лікування та збільшення ХП.');
 if(attackBonus(weapon.ability))fail('Підготуй БЗ та перетягни Героя на ціль.');
 if(weapon.ability==='drawTwo'){
  const count=Math.min(2,effectRoom(m,s),s.deck.length);if(count<1)fail(s.deck.length?'У руці досягнуто ліміт карток.':'Колода порожня.');
  s.hand.push(...s.deck.splice(0,count));consumeBonus(s,wid);m.lastBonus={type:'drawTwo',count};break;
 }
 if(weapon.ability==='pickaxeSweep'){
  const enemy=m.players[1-seat],victims=p=>[...Object.values(p.field||{}),...(p.rest||[])].filter(id=>id&&cardOf(id)?.type==='hero');
  consumeBonus(s,wid);m.lastBonus={type:'pickaxeSweep',enemy:[],own:[]};
  for(const id of victims(enemy)){const result=strike(m,1-seat,id,25);m.lastBonus.enemy.push({id,...result});}
  for(const id of victims(s)){const result=strike(m,seat,id,10);m.lastBonus.own.push({id,...result});}
  break;
 }
 if(weapon.ability==='extraLife'){const card=cardOf(hero),e=s.effects[hero]??={hp:card.hp};e.lives=(e.lives??card.lives??1)+1;consumeBonus(s,wid);break;}
 if(weapon.ability==='upgrade'||weapon.ability==='heal'){
  const base=cardOf(hero).hp,current=s.effects[hero]||{},maximum=weapon.ability==='upgrade'?85+(current.stormHpBonus??0):(current.maxHp??base);
  const cleansed=hasNegative(current);if(!cleansed&&(current.hp??base)>=maximum&&(current.maxHp??base)>=maximum)fail('Здоров’я вже повне.');
  s.effects[hero]={...current,maxHp:maximum,hp:healed(current.hp??base,maximum)};clearNegative(s.effects[hero]);m.lastBonus={type:'fullHeal',cleansed};consumeBonus(s,wid);break;
 }
 const enemy=m.players[1-seat];
 if(!slots.includes(a.target)||!a.target.startsWith('hero')||!enemy.field[a.target])fail('Обери активного героя противника.');
 const target=enemy.field[a.target];
 if(a.targetId&&a.targetId!==target)fail('Ціль змінилася. Обери її ще раз.');
 if((s.targetHits[target]||0)>=2)fail('Після повторної атаки ефекти на цього героя недоступні до кінця ходу.');
 if(resists(m,seat,target)){consumeBonus(s,wid);break;}
 clearNegative(enemy.effects[target]??={hp:cardOf(target).hp}); // новий негативний ефект замінює старий
 if(weapon.ability==='freeze')enemy.effects[target].frozen=1;
 else if(weapon.ability==='sleep')enemy.effects[target].sleep=effectDuration(weapon,cardOf(target));
 else if(weapon.ability==='poison')enemy.effects[target].poison=true;
 else if(weapon.ability==='shock')enemy.effects[target].shock=effectDuration(weapon,cardOf(target));
 else fail('Невідомий ефект.');
 consumeBonus(s,wid);break;
}
case 'attack':{
 if(!slots.includes(a.zone)||!a.zone.startsWith('hero')||!s.field[a.zone])fail('Обери активного героя.');
 const id=s.field[a.zone],ban=attackBan(m,s.effects[id]);if(ban)fail(ban);
 if(s.attackers.includes(id))fail('Цей герой уже атакував цього ходу.');if(s.attackers.length>=attackLimit(m,seat))fail('За хід атакують максимум 2 Герої.');
 const wid=s.field['weapon'+a.zone.slice(-1)],weapon=cardOf(wid);
 if(!weapon?.hit)fail('Для атаки потрібна зброя поруч.');
 const enemy=m.players[1-seat],target=enemy.field[a.target];
 if(!slots.includes(a.target)||!a.target.startsWith('hero')||!target)fail('Обери активного героя противника.');
 if(a.targetId!==target)fail('Ціль змінилася. Оголоси нову атаку.');
 if(a.useBonus){const ready=bonusReady(m,s,'weapon'+a.zone.slice(-1));if(!attackBonus(ready.weapon.ability))fail('Ця зброя не має бонусної атаки.');}
 if(a.useBonus&&weapon.ability==='fireStrike'){
  const second=enemy.field[a.target2];if(!slots.includes(a.target2)||!a.target2.startsWith('hero')||a.target2===a.target||!second||a.targetId2!==second)fail('Обери двох різних активних Героїв противника для БЗ Вогняного Елемента.');
 }
 // Roll only after validation, on the authoritative match; previews never roll.
 const coins=[];if(!m.preview)for(let i=coinCount(weapon,a.useBonus);i>0;i--)coins.push(roll(2)===0?'Joop':'X');
 const coin=coins.length===1?coins[0]:coins.length?coins.join(' + '):null;
 let hit=weapon.hit+(weapon.coinHit&&coin==='Joop'?weapon.coinHit:0);
 if(a.useBonus){if(weapon.ability==='burst')hit+=35;else if(weapon.ability==='coinStrike'&&coins[0]==='Joop')hit+=15;else if(weapon.ability==='windStrike')hit+=cardOf(target).heroTypes?.includes('Людина')?40:20;else if(weapon.ability==='clawStrike'&&coins.every(side=>side==='Joop'))hit+=30;else if(weapon.ability==='multiCoinStrike')hit+=coins.filter(side=>side==='Joop').length*10;consumeBonus(s,wid);}
 // Бонуси, що чекали на цю атаку: Страшне Око (друга атака) і грань 4 кубика.
 const boost=s.effects[id];
 if(boost?.eyeBoost){hit+=20;if(!--boost.eyeBoost)delete boost.eyeBoost;}
 if(boost?.diceBoost){hit+=boost.diceBoost;delete boost.diceBoost;}
 if(boost?.powerHit){hit+=boost.powerHit;delete boost.powerHit;} // БГ Збільшувач Сили і Сон
 if(a.useBonus&&weapon.ability==='coinBoost')hit+=5;
 if(a.useBonus&&weapon.ability==='fearEye'&&coins[0]==='Joop'){hit+=20;const e=s.effects[id]??={hp:cardOf(id).hp};e.eyeBoost=(e.eyeBoost??0)+1;}
 const attackerClass=heroClass(id),targetClass=heroClass(target);let classBonus=0;
 if(attackerClass==='Attack'&&targetClass&&hasNegative(enemy.effects[target])&&pairActive(s,'Attack','Control')){hit+=5;classBonus+=5;}
 if(attackerClass==='Balance'&&pairActive(s,'Balance','Attack')&&!s.comboBalanceAttackUsed){hit+=5;classBonus+=5;s.comboBalanceAttackUsed=true;}
 if(attackerClass==='Attack'&&s.comboCounterattackReady&&pairActive(s,'Tank','Attack')){hit+=5;classBonus+=5;s.comboCounterattackReady=false;}
 hit+=(s.effects[id]?.pepper?10:0);
 const guard=enemy.effects[target],softened={rod:!!guard?.rod,shield:!!guard?.shield&&!enemy.mirror};
 let damage=soften(roundFive(hit/((s.targetHits[target]||0)>0?2:1)),guard,softened.shield);
 // Удар, який уже ослаблено до 0, не витрачає захисту: Камінь, Дзеркало й парний захист чекають на справжній. Бомбочка спрацьовує: атака все ж була
 let guarded=false;if(damage>0&&((targetClass==='Tank'&&pairActive(enemy,'Tank','Control'))||(targetClass==='Balance'&&pairActive(enemy,'Balance','Tank')))&&!enemy.comboGuardUsed){damage=Math.max(0,damage-5);enemy.comboGuardUsed=true;guarded=true;}
 if(enemy.stone&&damage>0){damage=Math.max(0,damage-10);delete enemy.stone;}
 const reflected=!!enemy.mirror&&damage>0;if(reflected)delete enemy.mirror;
 if(reflected)damage=roundFive(damage/2);
 const bomb=!!enemy.effects[target]?.bomb; if(bomb)delete enemy.effects[target].bomb;
 const pepper=!!s.effects[id]?.pepper;if(pepper)delete s.effects[id].pepper;
 if(!reflected&&damage>0&&targetClass==='Tank'&&pairActive(enemy,'Tank','Attack'))enemy.comboCounterattackReady=true;
 const lifeResult=strike(m,reflected?seat:1-seat,reflected?id:target,damage);
 let secondaryResult=null,secondaryTarget=null;
 if(!reflected&&a.useBonus&&weapon.ability==='fireStrike'&&coins[0]==='Joop'){
  secondaryTarget=enemy.field[a.target2]||null;
  if(secondaryTarget){let secondaryDamage=soften(roundFive(hit/((s.targetHits[secondaryTarget]||0)>0?2:1)),enemy.effects[secondaryTarget]);const secondaryClass=heroClass(secondaryTarget);if(secondaryDamage>0&&((secondaryClass==='Tank'&&pairActive(enemy,'Tank','Control'))||(secondaryClass==='Balance'&&pairActive(enemy,'Balance','Tank')))&&!enemy.comboGuardUsed){secondaryDamage=Math.max(0,secondaryDamage-5);enemy.comboGuardUsed=true;}const secondaryBomb=!!enemy.effects[secondaryTarget]?.bomb;if(secondaryBomb)delete enemy.effects[secondaryTarget].bomb;secondaryResult=strike(m,1-seat,secondaryTarget,secondaryDamage);m.lastSecondaryDamage=secondaryDamage;s.targetHits[secondaryTarget]=(s.targetHits[secondaryTarget]||0)+1;if(secondaryBomb&&s.field['weapon'+a.zone.slice(-1)]){toTrash(m,seat,s.field['weapon'+a.zone.slice(-1)]);s.field['weapon'+a.zone.slice(-1)]=null;}}
 }
 if(bomb&&s.field['weapon'+a.zone.slice(-1)]){toTrash(m,seat,s.field['weapon'+a.zone.slice(-1)]);s.field['weapon'+a.zone.slice(-1)]=null;}
 if(pepper&&Object.values(s.field).includes(id))damageHero(m,seat,id,10);
 s.targetHits[target]=(s.targetHits[target]||0)+1;s.attackers.push(id);
 let die=null;if(a.useBonus&&weapon.ability==='diceStrike'){die=m.preview?6:roll(6)+1;if(!m.preview&&m.winner===null)applyDie(m,seat,die);}
 m.lastAttack={die,damage,softened,coin,coins,reflected,bomb,pepper,weapon:wid,useBonus:!!a.useBonus,classBonus,guarded,secondaryTarget,secondaryDamage:m.lastSecondaryDamage??null,secondaryResult,...lifeResult};delete m.lastSecondaryDamage;break;
}
default:fail('Ця дія недоступна за правилами фаз.');}return m;}
// Склад своєї колоди гравець знає, а порядок — ні: віддаємо її відсортованою. Зверху лишаємо картку з такою самою рубашкою, як у справжньої верхньої.
function hideOrder(deck){
 const item=id=>cardOf(id).type==='item',sorted=[...deck].sort(),top=sorted.findIndex(id=>item(id)===item(deck[0]));
 return top>0?[sorted[top],...sorted.slice(0,top),...sorted.slice(top+1)]:sorted;
}
function view(room,uid){const m=normalize(JSON.parse(room.data)),seat=uid?(room.host===uid?0:room.guest===uid?1:-1):-1;if(seat<0)throw Error('Немає доступу до кімнати.');const other=m.players[1-seat];return {pendingAttack:m.pendingAttack?{...m.pendingAttack,seat:m.pendingAttack.seat===seat?0:1}:null,id:room.id,revision:room.revision,joined:!!room.guest,outcome:m.winner===null?null:{won:m.winner===seat,reason:m.winReason},self:{...m.players[seat],deck:hideOrder(m.players[seat].deck)},away:!!m.away?.[1-seat],waiting:waitingFor(m)!==seat,log:(m.log||[]).map(e=>({...e,actor:e.seat===seat?'Ти':'Противник'})),phase:m.phase,cycles:m.cycles,myTurn:m.turn===seat&&!m.toss,first:m.firstPlayer===seat,toss:m.toss?{mine:m.toss.seat===seat}:null,coin:m.coin?{mine:m.coin.seat===seat,side:m.coin.side,result:m.coin.result,first:m.firstPlayer===seat}:null,specialUsed:m.specialUsed,drawn:m.drawn,storm:m.storm,stormEnabled:m.stormEnabled,opponent:{usedBonuses:other.usedBonuses,usedHeroBonuses:other.usedHeroBonuses,weaponBlock:other.weaponBlock,lockedWeapons:other.lockedWeapons,kills:other.kills,lastChanceUsed:other.lastChanceUsed,lastChanceCard:other.lastChanceCard,restWeapons:other.restWeapons,restVisits:other.restVisits,effects:Object.fromEntries([...Object.values(other.field),...other.rest].filter(Boolean).filter(id=>other.effects[id]).map(id=>[id,other.effects[id]])),field:other.field,rest:other.rest,trash:other.trash,handCount:other.hand.length,deckCount:other.deck.length}};}

function actLogged(m,seat,a){
 const name=id=>cardOf(id)?.name||'картка';const pos=z=>'P'+(Number(z.slice(-1))+1)+(z.startsWith('weapon')?'w':'');
 const own=m.players[seat],enemy=m.players[1-seat],target=enemy.field[a.target],stormHealBefore=a.type==='stormHeal'?(own.effects?.[a.targetId]?.hp??cardOf(a.targetId)?.hp):0;
 const source=own.field[a.zone],before=target?(enemy.effects?.[target]?.hp??cardOf(target).hp):0;
 const phase=m.phase,cycle=m.cycles+1;const restPenalty=a.type==='rest'?(own.restVisits?.[source]?15:5):0;
 delete m.lastClassCombo;delete m.lastBonus;delete m.lastHeroBonus;
 const dieChoice=a.type==='itemChoice'&&own.itemChoice?.mode==='die'?own.itemChoice:null;
 actCore(m,seat,a);
 let text='';
 if(a.type==='item')text='Item: '+name(a.id)+' → смітник.'+(a.targetId?' Ціль: '+name(a.targetId)+'.':'')+(a.donorId?' Донор: '+name(a.donorId)+' · '+a.amount+' ХП.':'')+(m.itemRoll?' Кубик: '+m.itemRoll+'.':'');
 if(a.type==='itemChoice')text=dieChoice?'Кубик: вибір зроблено — '+dieResults[dieChoice.face-1]+(dieChoice.face===2?'.':', '+name(a.order?.[0])+'.'):'Вибір Item завершено.';
 if(a.type==='stormHeal')text='Шторм відновлює '+name(a.targetId)+' на '+Math.max(0,(own.effects?.[a.targetId]?.hp??0)-stormHealBefore)+' ХП.';
 if(a.type==='comboHeal')text='Комбінація Танк + Саппорт: '+name(a.targetId)+' відновив 10 ХП.';
 if(a.type==='comboCleanse')text='Комбінація Саппорт + Контроль: з '+name(a.targetId)+' знято негативний ефект.';
 if(a.type==='play')text='Викладено '+name(a.id)+' → '+pos(a.zone)+'.';
 if(a.type==='rest')text=name(source)+' ['+pos(a.zone)+'] → ЗВ, −'+restPenalty+' ХП'+(a.withWeapon===false?' без Зброї.':' зі Зброєю, якщо вона була поруч.')+(!own.rest.includes(source)?' Героя знищено.':' Ефекти на паузі.');
 if(a.type==='rest'&&m.lastRestDamage?.lostLife&&!m.lastRestDamage.destroyed)text+=' Втрачено життя; залишилось '+m.lastRestDamage.lives+' · '+m.lastRestDamage.hp+' ХП.';
 if(a.type==='discard')text='Скинуто '+name(a.id)+'.';
 if(a.type==='bonus'){
  const weapon=cardOf(source),hero=own.field['hero'+a.zone.slice(-1)];
  text=name(source)+' ['+pos(a.zone)+']: ';
  if(m.lastBonus?.type==='drawTwo')text+='взято '+cardsText(m.lastBonus.count)+' з колоди.';
  else if(m.lastBonus?.type==='pickaxeSweep')text+='Кайло завдало 25 ХіТ Героям противника ('+m.lastBonus.enemy.map(x=>name(x.id)).join(', ')+') та 10 ХіТ своїм Героям ('+m.lastBonus.own.map(x=>name(x.id)).join(', ')+').';
  else if(weapon.ability==='heal'||weapon.ability==='upgrade')text+=name(hero)+' — повне відновлення до '+own.effects[hero].hp+' ХП'+(weapon.ability==='upgrade'?', максимальне ХП 85':'')+(m.lastBonus?.cleansed?', негативний ефект знято':'')+'.';
  else if(weapon.ability==='extraLife')text+=name(hero)+' отримує +1 життя. Залишилось: '+own.effects[hero].lives+'. Поточне ХП без змін.';
  else text+=({freeze:'замороження',poison:'отрута',sleep:'сон',shock:'шок'}[weapon.ability]||weapon.ability)+' → '+name(target)+' ['+pos(a.target)+'].';
 }
 if(a.type==='heroBonus'){
  const d=m.lastHeroBonus;text=name(source)+' ['+pos(a.zone)+']: БГ «'+heroBonuses[d.kind].name+'»';
  if(d.coins)text+=' · Монета: '+d.coins.join(' + ')+(d.hit?'. +'+d.hit+' ХіТ до атаки цього Героя.':d.asleep?'. Герой спить цей хід.':'. Звичайний удар.');
  if(d.kind==='shield')text+=' → '+name(a.targetId)+'. Удари по цьому Герою вдвічі слабші протягом наступного ходу противника.';
  if(d.kind==='rod')text+='. Удари по цьому Герою слабші на 20 ХіТ протягом двох циклів.';
  if(d.kind==='block')text+='. У свій наступний хід противник не може ставити чи змінювати Зброю.';
  if(d.kind==='shock')text+=' → '+name(target)+' ['+pos(a.target)+']. Не атакує у свій найближчий хід фази 2.';
  if(d.kind==='magnet')text+='. Повернуто в руку противника: '+d.cards.map(name).join(', ')+'.';
  if(d.kind==='time')text+='. Взято '+(d.from==='foe'?'зі смітника противника':'зі смітника')+': '+name(d.cards[0])+'.';
 }
 if(m.lastClassCombo?.type==='ignore')text='Комбінація Баланс + Контроль: '+name(m.lastClassCombo.target)+' ігнорує негативний ефект.';
 if(a.type==='attack'){
  const wid=m.lastAttack.weapon,damage=m.lastAttack.damage;
  text=name(source)+' ['+pos(a.zone)+'] атакує '+name(target)+' ['+pos(a.target)+'] — '+damage+' ХіТ'+(a.useBonus?' (БЗ: '+name(wid)+')':'')+(m.lastAttack.coin?' · Монета: '+m.lastAttack.coin:'')+'.';
  if(m.lastAttack.die)text+=' Кубик: '+m.lastAttack.die+' — '+dieResults[m.lastAttack.die-1]+'.';
  if(m.lastAttack.classBonus)text+=' Парна комбінація: +'+m.lastAttack.classBonus+' ХіТ.';
  if(m.lastAttack.softened.rod)text+=' Вудка: удар слабший на 20 ХіТ.';
  if(m.lastAttack.softened.shield)text+=' Щит: удар удвічі слабший.';
  if(m.lastAttack.woke&&!m.lastAttack.reflected)text+=' Герой прокинувся.';
  if(m.lastAttack.guarded)text+=' Парний захист зменшив удар на 5 ХіТ.';
  if(m.lastAttack.secondaryTarget)text+=' Вогняний Елемент також влучив у '+name(m.lastAttack.secondaryTarget)+' — '+m.lastAttack.secondaryDamage+' ХіТ.';
  if(m.lastAttack.reflected)text+=' Дзеркало: шкоду отримує сам атакуючий.';
  if(m.lastAttack.bomb)text+=' Бомбочка знищила Зброю атакуючого.';
  if(m.lastAttack.pepper)text+=' Перчик: атакуючий втрачає 10 ХП.';
  if(m.lastAttack.reflected&&m.lastAttack.destroyed)text+=' Атакуючого Героя та його Зброю знищено.';
  else if(!enemy.field[a.target])text+=' Героя та зброю поруч знищено.';
  else if(m.lastAttack.lostLife)text+=' Втрачено одне життя; залишилось '+m.lastAttack.lives+' · '+m.lastAttack.hp+' ХП. Надлишок шкоди скасовано.';
 }
 if(a.type==='end')text='Хід завершено. Наступний гравець добирає '+cardsText(m.drawn)+'.';
 m.log??=[];m.log.push({seat,phase,cycle,text});m.log=m.log.slice(-100);
 return m;
}


function ownHero(p,id){return typeof id==='string'&&cardOf(id)?.type==='hero'&&[...Object.values(p.field),...p.rest].includes(id);}
function itemHero(p,id){if(!ownHero(p,id))throw Error('Обери свого Героя на полі або у ЗВ.');return p.effects[id]??={hp:cardOf(id).hp};}
function healHero(p,id,n){const e=itemHero(p,id);e.hp=healed(e.hp??cardOf(id).hp,e.maxHp??cardOf(id).hp,n);}
function roll(n){const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n;}
const dieResults=['візьми картку','Монстр із колоди','лікування 20 ХП','+10 ХіТ до наступної атаки','лікування','нічого, не пощастило'];
// Грані 2–5 вимагають вибору: він іде тим самим шляхом, що й вибір Item. Якщо обирати нічого, кидок згорає.
function applyDie(m,seat,face){
 const p=m.players[seat],room=effectRoom(m,p)>0;let cards=[];
 if(face===1&&room&&p.deck.length)p.hand.push(p.deck.shift());
 if(face===2&&room)cards=p.deck.filter(id=>cardOf(id).heroTypes?.includes('Монстр'));
 if(face>=3&&face<=5){
  cards=[...Object.values(p.field),...p.rest].filter(id=>id&&cardOf(id).type==='hero');
  if(face!==4)cards=m.storm?.id==='noHeal'?[]:cards.filter(id=>{const c=cardOf(id),e=p.effects[id];return (e?.hp??c.hp)<(e?.maxHp??c.hp)||face===5&&hasNegative(e);});
 }
 if(cards.length)p.itemChoice={mode:'die',face,cards:[...cards]};
}
function useItem(m,seat,a){
 const p=m.players[seat],other=m.players[1-seat],c=cardOf(a.id),idx=p.hand.indexOf(a.id);m.itemRoll=null;
 if(c?.type!=='item'||idx<0)throw Error('Item має бути в руці.');
 if(m.storm?.id==='noHeal'&&['helper','soul','sacrifice'].includes(c.itemEffect))throw Error('Шторм забороняє лікування та збільшення ХП.');
 if(c.itemEffect==='redirect')throw Error('Переворот використовується у вікні реакції на атаку.');
 let e;if(['helper','soul','cleanse','pepper','bomb','sacrifice'].includes(c.itemEffect))e=itemHero(p,a.targetId);
 if(c.itemEffect==='soul'){
  const d=itemHero(p,a.donorId);if(a.donorId===a.targetId)throw Error('Обери двох різних Героїв.');
  const max=e.maxHp??cardOf(a.targetId).hp,amount=a.amount;
  if(!Number.isInteger(amount)||amount<5||amount>25||amount%5||amount>(d.hp??cardOf(a.donorId).hp)-5||amount>max-(e.hp??max))throw Error('Перенеси 5–25 ХП кроком 5, без перевищення максимуму; донору залиш 5 ХП.');
  d.hp=(d.hp??cardOf(a.donorId).hp)-amount;healHero(p,a.targetId,amount);
 }
 if(c.itemEffect==='cleanse'){if(!hasNegative(e))throw Error('Негативного ефекту немає.');clearNegative(e);}
 if(c.itemEffect==='helper'){if((e.hp??cardOf(a.targetId).hp)>=(e.maxHp??cardOf(a.targetId).hp))throw Error('У цього Героя повне здоров’я.');healHero(p,a.targetId,30);}
 if(['feather','seek'].includes(c.itemEffect)&&!p.deck.length)throw Error('Колода порожня.');
 if(c.itemEffect==='pepper'){if(e.pepper)throw Error('Перчик уже діє.');e.pepper=true;}
 if(c.itemEffect==='bomb'){if(e.bomb)throw Error('Бомбочка вже встановлена.');e.bomb=true;}
 if(c.itemEffect==='mirror'){if(p.mirror)throw Error('Дзеркало вже діє.');p.mirror=true;}
 if(c.itemEffect==='stone'){if(p.stone)throw Error('Камінь уже діє.');p.stone=true;}
 p.hand.splice(idx,1);toTrash(m,seat,a.id);
 if(c.itemEffect==='feather')p.hand.push(p.deck.shift());
 if(c.itemEffect==='sacrifice'){const n=m.preview?2:roll(6)+1;m.itemRoll=n;if(n%2===0)healHero(p,a.targetId,30);else damageHero(m,seat,a.targetId,15);}
 if(c.itemEffect==='secret'){
  const mode=m.preview?'hand':roll(2)===0?'hand':'reorder';
  p.itemChoice={mode,cards:[...(mode==='hand'?other.hand:other.deck.slice(0,3))]};
 }
 if(c.itemEffect==='seek')p.itemChoice={mode:'seek',cards:p.deck.slice(0,3)};
}
function resolveItemChoice(m,seat,a){
 const p=m.players[seat],choice=p.itemChoice;if(!choice)throw Error('Немає вибору Item.');
 if(choice.mode==='die'){
  const id=a.order?.[0];if(!choice.cards.includes(id))throw Error('Обери картку.');
  if(choice.face===2){const i=p.deck.indexOf(id);if(i<0)throw Error('Картки вже немає в колоді.');p.deck.splice(i,1);p.hand.push(id);p.deck=shuffled(p.deck);}
  else{const e=itemHero(p,id),max=e.maxHp??cardOf(id).hp;if(choice.face===3)healHero(p,id,20);if(choice.face===4)e.diceBoost=10;if(choice.face===5){e.hp=healed(e.hp??max,max);clearNegative(e);}}
 }else if(choice.mode!=='hand'){
  const order=a.order;if(!Array.isArray(order)||order.length!==choice.cards.length||new Set(order).size!==order.length||order.some(id=>!choice.cards.includes(id)))throw Error('Вибери порядок усіх показаних карток.');
  if(choice.mode==='reorder')m.players[1-seat].deck.splice(0,order.length,...order);
  else{p.deck.splice(0,order.length);if(order.length){p.hand.push(order[0]);p.deck.push(...order.slice(1));}}
 }
 delete p.itemChoice;
}
function act(m,seat,a){
 ensure(m);if(m.winner!==null)throw Error('Гру завершено.');
 for(const k of ['id','zone','target','targetId','target2','targetId2','donorId','cardId','from'])if(a[k]!=null&&typeof a[k]!=='string')throw Error('Некоректна дія.');
 if(a.type==='surrender')return forfeit(m,seat,'Гравець здався.');
 if(m.toss){if(a.type!=='toss'||seat!==m.toss.seat)throw Error('Спочатку монета має вирішити, хто ходить першим.');return tossFirst(m,seat,a.side);}
 if(m.pendingAttack){
  const pending=m.pendingAttack;if(a.type!=='react'||seat===pending.seat)throw Error('Очікуємо реакцію захисника.');
  const defender=m.players[seat],next={...pending.action};
  if(a.id){
   if(cardOf(a.id)?.itemEffect!=='redirect'||!defender.hand.includes(a.id))throw Error('Потрібен Переворот у руці.');
   if(!a.target?.startsWith('hero')||!slots.includes(a.target)||!defender.field[a.target]||a.target===next.target)throw Error('Обери іншого активного Героя.');
   defender.hand.splice(defender.hand.indexOf(a.id),1);toTrash(m,seat,a.id);if(next.target2===a.target){next.target2=next.target;next.targetId2=next.targetId;} // нова ціль була другою: міняємо їх місцями
   next.target=a.target;next.targetId=defender.field[a.target];record(m,seat,'Переворот: нова ціль '+cardOf(next.targetId).name+'.');
  }
  delete m.pendingAttack;actLogged(m,pending.seat,next);resolveGame(m);return m;
 }
 if(m.players.some(p=>p.itemChoice)&&!(a.type==='itemChoice'&&m.players[seat].itemChoice))throw Error('Спочатку заверши вибір Item.');
 if(a.type==='attack'&&!m.preview){
  const other=m.players[1-seat];
  if(other.hand.some(id=>cardOf(id)?.itemEffect==='redirect')&&slots.filter(z=>z.startsWith('hero')&&other.field[z]).length>1){
   const preview=structuredClone(m);preview.preview=true;actCore(preview,seat,a);
   m.pendingAttack={seat,action:{type:'attack',zone:a.zone,target:a.target,targetId:a.targetId,useBonus:!!a.useBonus,...(a.target2?{target2:a.target2,targetId2:a.targetId2}:{})}};record(m,seat,'Оголошено атаку. Очікуємо реакцію захисника.');return m;
  }
 }
 if(a.type==='resolveLastChance'){
  const p=m.players[seat];if(!p?.lastChanceCard)throw Error('Немає очікування Last Chance.');
  const i=p.hand.indexOf(a.id);if(i<0||cardOf(a.id).type==='hero')throw Error('Обери картку з руки, яку скинути.');
  toTrash(m,seat,p.hand.splice(i,1)[0]);p.hand.push(p.lastChanceCard);p.lastChanceCard=null;
  record(m,seat,'Звільнено місце в руці для Героя Last Chance.');resolveGame(m);return m;
 }
 actLogged(m,seat,a);resolveGame(m);return m;
}

return {match,act,attackLimit,firstTurn,lateGame,attackBonus,coinCount,fresh,validateDeck,deckSize,deckCounts,stormRules,heroBonuses,cards:types};})();
window.LBProgress=(()=>{// Прогрес гравця: очки за партії, рівні, нагороди й оформлення профілю. Один файл і для сервера (supabase/functions/game), і для гри:
// сторінка отримує його як window.LBProgress разом із правилами (rulesScript у server.js). Змінив — виклади сервер знову (supabase/ЗАПУСК.md).
// p — профіль, який віддає сервер (publicProfile у functions/game/server.js).

// ---------- очки ----------
// Перемога: основа за суперника + 5 за кожного Героя переваги (до 20). Поразка: −50, але кожен знищений тобою Герой зменшує втрату на 5 (найменше −10). Здався чи покинув партію — завжди −50.
const WIN={online:80,easy:15,normal:30,hard:45,expert:60},LOSS=50;
function points({mode,level,won,kills,enemy,gaveUp=false}){
  if(won)return (mode==='online'?WIN.online:WIN[level]??WIN.normal)+5*Math.min(4,Math.max(0,kills-enemy));
  return gaveUp?-LOSS:-Math.max(10,LOSS-5*kills);
}
// Рівень L починається з 50·L·(L−1) очок: 0, 100, 300, 600, 1000…
function level(xp){const n=Math.floor((1+Math.sqrt(1+xp/12.5))/2),from=50*n*(n-1);return {n,into:xp-from,need:100*n};}

// ---------- нагороди ----------
// steps — скільки треба для кожного з трьох ступенів. value рахується з профілю (count)
const awards=[
  {id:'wins',steps:[10,50,200],uk:'Колекція перемог',en:'Win Collection',ukHow:'Вигравай партії',enHow:'Win games'},
  {id:'kills',steps:[25,150,500],uk:'Полювання на Героїв',en:'Hero Hunt',ukHow:'Знищуй Героїв суперника',enHow:'Defeat enemy Heroes'},
  {id:'online',steps:[5,25,100],uk:'Онлайн-арена',en:'Online Arena',ukHow:'Вигравай онлайн',enHow:'Win online games'},
  {id:'streak',steps:[3,5,10],uk:'Переможна серія',en:'Win Streak',ukHow:'Вигравай партії поспіль',enHow:'Win games in a row'},
  {id:'clean',steps:[1,10,50],uk:'Суха перемога',en:'Clean Win',ukHow:'Вигравай, не втративши жодного Героя',enHow:'Win without losing a Hero'},
  {id:'expert',steps:[1,10,50],uk:'Розумніше за машину',en:'Smarter Than the Machine',ukHow:'Перемагай бота рівня «Експерт»',enHow:'Beat the Expert bot'},
  {id:'games',steps:[25,100,500],uk:'За столом',en:'At the Table',ukHow:'Грай партії з ботом і онлайн',enHow:'Play bot and online games'}
];
function count(p,id){
  const wins=p.bot.wins+p.online.wins;
  return {wins,kills:p.kills,online:p.online.wins,streak:p.streakBest??0,clean:p.clean??0,expert:p.expert??0,games:wins+p.bot.losses+p.online.losses}[id];
}
const tier=(p,id)=>awards.find(a=>a.id===id).steps.filter(n=>count(p,id)>=n).length;

// ---------- оформлення ----------
// need: число — рівень; [нагорода, ступінь]; немає — доступне всім. Відкрите не забирається: рівень беремо з найбільшої кількості очок (p.best), навіть якщо потім їх стало менше.
const looks={
  // кольорові портрети: public/looks/<id>.webp. Чорно-білі портрети Героїв (картки) доступні всім і сюди не входять
  avatar:[
    {id:'c-goblin',uk:'Гоблін',en:'Goblin',need:2},
    {id:'c-cloud',uk:'Хмаринка',en:'Cloudy',need:3},
    {id:'c-bat',uk:'Летюча Миша',en:'Bat',need:5},
    {id:'c-farmer',uk:'Фермер',en:'Farmer',need:6},
    {id:'c-sadboy',uk:'Сумний Хлоп',en:'Sad Boy',need:8},
    {id:'c-azo',uk:'А.З.О.',en:'A.F.O.',need:9},
    {id:'c-miner',uk:'Шахтар',en:'Miner',need:10},
    {id:'c-frost',uk:'Іній',en:'Frost',need:11},
    {id:'c-what',uk:'Що?',en:'What?',need:12},
    {id:'c-keykeeper',uk:'Ключник',en:'KeyKeeper',need:13},
    {id:'c-ball',uk:'Тенісний М’яч',en:'Tennis Ball',need:14},
    {id:'c-golem',uk:'Голем',en:'Golem',need:15},
    {id:'c-tornadori',uk:'Торнадорі',en:'Tornadori',need:16},
    {id:'c-flame',uk:'Синє Полум’я',en:'Blue Flame',need:17},
    {id:'c-master',uk:'Мандрівник',en:'Wanderer',need:18},
    {id:'c-slime',uk:'Слайм',en:'Slime',need:['kills',1]},
    {id:'c-mrwhy',uk:'Містер Чому',en:'Mr. Why',need:['games',1]},
    {id:'c-storm',uk:'Грозова Хмара',en:'Thundercloud',need:['clean',3]}
  ],
  // малюнки рамок — public/looks.js
  frame:[
    {id:'',uk:'Без рамки',en:'No frame'},
    {id:'leaves',uk:'Пагони',en:'Leaves',need:2},
    {id:'cat',uk:'Котячі вуха',en:'Cat Ears',need:4},
    {id:'cloud',uk:'Хмаринка',en:'Cloud',need:7},
    {id:'ice',uk:'Крига',en:'Ice',need:11},
    {id:'swirl',uk:'Вихор',en:'Whirlwind',need:16},
    {id:'wings',uk:'Крила',en:'Wings',need:['streak',1]},
    {id:'horns',uk:'Роги',en:'Horns',need:['clean',2]},
    {id:'fire',uk:'Полум’я',en:'Fire',need:['kills',2]},
    {id:'bolts',uk:'Блискавки',en:'Lightning',need:['online',2]},
    {id:'owl',uk:'Пір’я Сови',en:'Owl Feathers',need:['games',2]},
    {id:'crown',uk:'Корона',en:'Crown',need:['expert',2]}
  ],
  // public/looks/bg-<id>.webp
  banner:[
    {id:'',uk:'Без фону',en:'No background'},
    {id:'sunset',uk:'Захід сонця',en:'Sunset'},
    {id:'aqueduct',uk:'Акведук',en:'Aqueduct',need:3},
    {id:'vortex',uk:'Фіолетовий вир',en:'Violet Vortex',need:6},
    {id:'maple',uk:'Червоний клен',en:'Red Maple',need:9},
    {id:'gate',uk:'Брама',en:'The Gate',need:13},
    {id:'rift',uk:'Розлом',en:'The Rift',need:['online',1]},
    {id:'storm',uk:'Гроза',en:'Thunderstorm',need:['streak',2]},
    {id:'frost',uk:'Удар Інію',en:'Frost Strike',need:['wins',2]},
    {id:'tornado',uk:'Погляд бурі',en:'Eye of the Storm',need:['expert',1]}
  ],
  title:[
    {id:'',uk:'Без титулу',en:'No title'},
    {id:'new',uk:'Перша лінія',en:'First Line'},
    {id:'pencil',uk:'Гострий олівець',en:'Sharp Pencil',need:4},
    {id:'line',uk:'Тверда лінія',en:'Steady Line',need:8},
    {id:'cool',uk:'Холодна голова',en:'Cool Head',need:12},
    {id:'legend',uk:'Легенда Lineborn',en:'Lineborn Legend',need:20},
    {id:'taste',uk:'Смак перемоги',en:'Taste of Victory',need:['wins',1]},
    {id:'terror',uk:'Гроза столу',en:'Terror of the Table',need:['wins',3]},
    {id:'finale',uk:'Фінал для Героїв',en:'Heroes’ Finale',need:['kills',3]},
    {id:'arena',uk:'Душа арени',en:'Soul of the Arena',need:['online',3]},
    {id:'scratch',uk:'Без подряпини',en:'Not a Scratch',need:['clean',1]},
    {id:'disaster',uk:'Стихійне лихо',en:'Natural Disaster',need:['streak',3]},
    {id:'grand',uk:'Рука гросмейстера',en:'Grandmaster’s Hand',need:['expert',3]},
    {id:'seasoned',uk:'Стріляна картка',en:'Seasoned Card',need:['games',3]}
  ],
  // тло під чорно-білим портретом або літерою; '' — звичайне
  color:[
    {id:'',uk:'Звичайне',en:'Default',hex:''},
    {id:'cream',uk:'Вершкове',en:'Cream',hex:'#f6e3bd'},
    {id:'amber',uk:'Бурштинове',en:'Amber',hex:'#ffb347'},
    {id:'coral',uk:'Коралове',en:'Coral',hex:'#ff8f8a'},
    {id:'pink',uk:'Рожеве',en:'Pink',hex:'#f5a8dc'},
    {id:'violet',uk:'Фіолетове',en:'Violet',hex:'#b49cff'},
    {id:'sky',uk:'Блакитне',en:'Sky',hex:'#8fd0ff'},
    {id:'mint',uk:'М’ятне',en:'Mint',hex:'#7ff0dc'},
    {id:'grass',uk:'Зелене',en:'Green',hex:'#a9dd72'}
  ]
};
const find=(kind,id)=>looks[kind].find(x=>x.id===(id||''))||null;
const best=p=>Math.max(p.best??0,p.xp);
const open=(p,item)=>!item.need||(Array.isArray(item.need)?tier(p,item.need[0])>=item.need[1]:level(best(p)).n>=item.need);
// Усе, що гравець уже отримав (без того, що є в усіх): порівнявши списки до й після партії, гра показує нове
const earned=p=>Object.entries(looks).flatMap(([kind,list])=>list.filter(x=>x.need&&open(p,x)).map(x=>({kind,...x})));
// До трьох значків на профілі: обрані гравцем, а якщо не обирав — найвищі зі здобутих
function badges(p){
  const have=awards.filter(a=>tier(p,a.id)),mine=(p.look?.badges||[]).map(id=>have.find(a=>a.id===id)).filter(Boolean);
  return (p.look?.badges?mine:[...have].sort((a,b)=>tier(p,b.id)-tier(p,a.id))).slice(0,3).map(a=>a.id);
}
// Перевіряє зміни оформлення й повертає нове {avatar, look}. heroes — ключі Героїв-карток
function dress(p,change,heroes){
  const look={...p.look};let avatar=p.avatar;
  for(const [kind,id] of Object.entries(change)){
    if(kind==='badges'){
      if(id!==null&&(!Array.isArray(id)||id.length>3||new Set(id).size!==id.length||id.some(b=>!awards.some(a=>a.id===b)||!tier(p,b))))throw Error('Цей значок ще не здобуто.');
      if(id===null)delete look.badges;else look.badges=id;
      continue;
    }
    if(!Object.hasOwn(looks,kind)||typeof id!=='string')throw Error('Некоректний запит.');
    if(kind==='avatar'&&(id===''||heroes.includes(id))){avatar=id;continue;}
    const item=find(kind,id);if(!item)throw Error('Некоректний запит.');
    if(!open(p,item))throw Error('Це ще не відкрито.');
    if(kind==='avatar')avatar=id;else if(id)look[kind]=id;else delete look[kind];
  }
  return {avatar,look};
}

return {WIN,LOSS,points,level,awards,count,tier,looks,find,best,open,earned,badges,dress};})();