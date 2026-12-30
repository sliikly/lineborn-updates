// Список оновлень гри. НОВІ ЗАПИСИ ДОДАВАТИ ЗВЕРХУ масиву.
// kind: 'Додано' | 'Змінено' | 'Виправлено'
window.LBChangelog=[
  {version:'v1.5.9',date:'30.12.2026',items:[
    {kind:'Додано',text:'Онлайн: «Знайти гру» сама шукає суперника. А можна зайти до кімнати зі списку або створити свою, відкриту чи під паролем.',en:'Online: “Find a game” looks for an opponent for you. You can also join a room from the list or create your own, open or with a password.'},
    {kind:'Додано',text:'Онлайн: перервану партію можна продовжити просто з вікна «Онлайн», код пам’ятати не треба.',en:'Online: you can resume an interrupted match right from the Online window, no code to remember.'},
    {kind:'Додано',text:'Профіль: рамки, фони, титули, значки й нові аватарки. Вони відкриваються за рівні та нагороди, і їх бачать інші гравці.',en:'Profile: frames, backgrounds, titles, badges and new avatars. You unlock them with levels and awards, and other players can see them.'},
    {kind:'Додано',text:'Сім нагород, у кожної три ступені. Партії, які ти вже зіграв, теж рахуються.',en:'Seven awards with three tiers each. The matches you have already played count too.'},
    {kind:'Додано',text:'Картка вилітає зі свого місця у вікно огляду, а потім повертається.',en:'A card flies from its place into the inspect window and then back.'},
    {kind:'Додано',text:'Нові курсори: зірка з логотипа, а біля неї значок дії, наприклад атаки, лікування чи кидка кубика.',en:'New cursors: the star from the logo with an icon for the action, such as attack, heal or die roll.'},
    {kind:'Додано',text:'Логотип у меню ожив, а у вікні «Обери режим» рухається краєвид під курсором.',en:'The menu logo is now alive, and the scene under the cursor moves in “Choose a mode”.'},
    {kind:'Змінено',text:'Очки профілю: перемога дає від 20 до 100, поразка забирає від 10 до 50, залежно від рахунку. Нижче нуля очок не буває, а відкрите лишається твоїм.',en:'Profile points: a win gives 20 to 100, a loss takes away 10 to 50, depending on the score. Points never drop below zero, and everything you unlock stays yours.'},
    {kind:'Змінено',text:'Вихід із партії з ботом після першого циклу рахується як поразка. Гра попередить про це.',en:'Leaving a match against the bot after the first cycle counts as a loss. The game warns you first.'},
    {kind:'Змінено',text:'Якщо оновлення обов’язкове, гра скаже про це в меню й сама його завантажить. Розпочату партію можна дограти.',en:'If an update is required, the game tells you in the menu and downloads it by itself. You can finish the match you have started.'}
  ]},
  {version:'v1.5.8',date:'29.12.2026',items:[
    {kind:'Додано',text:'Навчальна гра: 24 кроки у справжній партії, від першого Героя до комбінації класів. Шукай її в меню «Грати».',en:'Tutorial: 24 steps in a real match, from your first Hero to class combos. Find it under Play.'},
    {kind:'Додано',text:'Lineborn на телефоні, iPhone й Android: відкрий sliikly.github.io/lineborn-updates у браузері й додай на початковий екран. Акаунт той самий, що й на комп’ютері.',en:'Lineborn on phones, iPhone and Android: open sliikly.github.io/lineborn-updates in your browser and add it to your home screen. You use the same account as on your computer.'},
    {kind:'Додано',text:'Бот: новий рівень «Експерт», який передбачає твою відповідь. А колода в бота тепер щоразу інша.',en:'Bot: a new Expert level that predicts your reply. The bot now also plays a different deck every match.'},
    {kind:'Додано',text:'Полиця колод у Колекції: до 20 своїх колод. Зміни зберігаються самі, а збережена раніше колода вже там.',en:'A deck shelf in the Collection: up to 20 decks of your own. Changes save themselves, and the deck you saved before is already there.'},
    {kind:'Змінено',text:'Кнопка «Грати» відкриває вікно «Обери режим»: бот, онлайн або навчальна гра.',en:'The Play button opens “Choose a mode”: bot, online or tutorial.'},
    {kind:'Змінено',text:'Партія починається сама після монети: 3, 2, 1. Хід завершується сам, коли дій не лишилося, а кнопка перепитує, якщо ще можна атакувати.',en:'The match starts by itself after the coin: 3, 2, 1. Your turn ends by itself when no actions are left, and the button asks first if you can still attack.'},
    {kind:'Змінено',text:'У кружечку «i» видно, що робить негативний ефект, скільки він триватиме й чим його зняти, а ще де зараз пара картки: її Герой чи Зброя.',en:'The “i” circle shows what a negative effect does, how long it lasts and what removes it, and where the card’s own Hero or Weapon is.'},
    {kind:'Змінено',text:'Зброя летить в атаку разом із Героєм: спершу під’їжджає до нього, а тоді вони б’ють разом.',en:'The Weapon flies into the attack with its Hero: it moves up to the Hero first, then they strike together.'},
    {kind:'Змінено',text:'Налаштування й Правила поділено на розділи, а назви ефектів у текстах виділено їхнім кольором.',en:'Settings and Rules are split into sections, and effect names in texts are marked in their own colour.'},
    {kind:'Змінено',text:'Нові назви: «Кремеч» тепер «Крімер», а «повне лікування» — просто «лікування».',en:'“Full heal” is now simply called “heal”.'},
    {kind:'Виправлено',text:'Онлайн: якщо зв’язок зник саме тоді, коли треба щось обрати, вікно вибору повертається.',en:'Online: if the connection drops just when you have to choose something, the choice window comes back.'},
    {kind:'Виправлено',text:'Повторний запуск гри на комп’ютері показує вже відкрите вікно. Раніше друга копія губила вхід і колоди.',en:'Starting the game twice on a computer now shows the window that is already open. A second copy used to lose your login and decks.'},
    {kind:'Виправлено',text:'Меню свого Героя більше не відкривається біля такого самого Героя противника.',en:'The menu of your Hero no longer opens next to the same Hero on the opponent’s side.'}
  ]},
  {version:'v1.5.7',date:'27.12.2026',items:[
    {kind:'Додано',text:'БГ — бонуси Героїв: 8 нових здібностей для всіх 19 Героїв. З 3-го циклу наведи курсор на свого Героя на полі й натисни його іконку.',en:'Hero Abilities: 8 new abilities across all 19 Heroes. From cycle 3, hover your Hero on the field and press its icon.'},
    {kind:'Додано',text:'3D-кубик: Гральний Кубик і Жертву тепер кидаєш сам, як монету. Кидок противника теж видно.',en:'3D die: you now roll the Die and Offering yourself, just like the coin. You also see your opponent’s rolls.'},
    {kind:'Додано',text:'Звуки й музика. Гучність і вимикачі: Налаштування → Звук.',en:'Sounds and music. Volume and switches are in Settings → Sound.'},
    {kind:'Додано',text:'Онлайн: хто ходить першим, вирішує монета. Один із гравців обирає сторону.',en:'Online: a coin decides who goes first. One of the players picks a side.'},
    {kind:'Змінено',text:'Колода: рівно 24 Герої, 16 Зброї та 10 Item. Якщо твоя колода має інший склад, виправ її в Колекції й збережи знову, а поки гра бере стандартну.',en:'Deck: exactly 24 Heroes, 16 Weapons and 10 Items. If your saved deck is different, fix it in Collection and save it again; until then you play the standard deck.'},
    {kind:'Змінено',text:'Початок партії: на старті 2–3 Герої, а хто ходить першим, не атакує у свій перший хід.',en:'Start of the game: you begin with 2–3 Heroes, and whoever goes first does not attack on their first turn.'},
    {kind:'Змінено',text:'Дії — кружечки просто над карткою, а Героїв для Item обираєш на столі, без зайвих вікон.',en:'Actions are now circles right above the card, and you pick Heroes for Items on the table, without extra windows.'},
    {kind:'Змінено',text:'Ефекти: Сон від Ключа триває 2 ходи, але удар будить; повне лікування знімає негативний ефект; новий негативний ефект замінює старий.',en:'Effects: Sleep from the Key lasts 2 turns, but a hit wakes the Hero; a full heal removes the negative effect; a new negative effect replaces the old one.'},
    {kind:'Змінено',text:'Новий шрифт і логотип, картки перевертаються під час добору й піднімаються під курсором.',en:'A new font and logo; cards flip when drawn and lift under the cursor.'},
    {kind:'Виправлено',text:'Написи й ХП більше не вилазять за межі карток, у тому числі на малих вікнах.',en:'Text and HP no longer run outside the cards, including in small windows.'}
  ]},
  {version:'v1.5.6',date:'22.12.2026',items:[
    {kind:'Додано',text:'Складність бота: повзунок «Легка», «Звичайна», «Складна» праворуч від монети перед грою. На складній бот прораховує весь хід наперед.',en:'Bot difficulty: an Easy / Normal / Hard slider next to the coin before a game. On Hard the bot plans its whole turn ahead.'},
    {kind:'Додано',text:'Онлайн: видно, коли суперник вийшов, а якщо він не ходить 3 хвилини, можна забрати перемогу. Є кнопка «Здатися».',en:'Online: you can see when your opponent leaves, and claim the win if they do not move for 3 minutes. There is a “Surrender” button.'},
    {kind:'Додано',text:'Картки противника реагують на мишу: опис Зброї під курсором і огляд правою кнопкою.',en:'Opponent’s cards respond to the mouse: Weapon details on hover and a close-up with the right button.'},
    {kind:'Змінено',text:'Після другої атаки хід завершується сам. Картки й Item грай до неї.',en:'Your turn now ends by itself after the second attack. Play cards and Items before it.'},
    {kind:'Змінено',text:'Усі вікна, кнопки й списки мають один вигляд — прозоре скло.',en:'All windows, buttons and lists now share one translucent glass look.'},
    {kind:'Змінено',text:'Стіл: новий лічильник фаз, «Класи» й активна комбінація біля Зони Відпочинку, добір поруч із рукою, кольорові плашки ефектів на картках.',en:'Table: a new phase counter, Classes and the active combo by the Rest Area, the draw counter next to your hand, coloured effect labels on cards.'},
    {kind:'Змінено',text:'«Топ гравців» тепер кубок біля новин, поруч — кнопка виходу з гри.',en:'“Top players” is now a trophy next to the news, with an exit button beside it.'},
    {kind:'Змінено',text:'Поради, що робити, зібрано в «Підказках»: тепер там 24 кроки.',en:'All how-to tips now live in Hints, which has 24 steps.'},
    {kind:'Виправлено',text:'Анімації: картки більше не блимають, не двояться й летять точно на свої місця.',en:'Animations: cards no longer flicker or double and land exactly where they should.'},
    {kind:'Виправлено',text:'Серед стартових карток завжди є Герой: програти ще до першого ходу більше не можна.',en:'Your starting cards always include a Hero, so you can no longer lose before your first turn.'},
    {kind:'Виправлено',text:'Онлайн-партія більше не зависає, коли на атаку Голема відповідають «Переворотом».',en:'An online game no longer freezes when Redirect answers a Golem attack.'},
    {kind:'Виправлено',text:'Запрацювали «Розмір карток», «Збільшений текст на картках» і теми поля «Луг», «Ніч» та «Море».',en:'Card size, larger card text and the Meadow, Night and Ocean field themes now work.'},
    {kind:'Виправлено',text:'Англійська мова тепер повна, а пошук карток працює обома мовами.',en:'The English version is now complete, and card search works in both languages.'}
  ]},
  {version:'v1.5.5',date:'22.12.2026',items:[
    {kind:'Додано',text:'«Топ гравців» у головному меню: усі зареєстровані гравці за досвідом і твоє місце серед них.',en:'“Top players” in the main menu: all registered players ranked by XP, with your own place.'}
  ]},
  {version:'v1.5.4',date:'22.12.2026',items:[
    {kind:'Додано',text:'Гра тепер встановлюється інсталятором і сама отримує оновлення: коли вийде нова версія, у головному меню з’явиться кнопка «Оновити зараз».',en:'The game now comes with an installer and updates itself: when a new version is out, an “Update now” button appears in the main menu.'}
  ]},
  {version:'v1.5.3',date:'16.12.2026',items:[
    {kind:'Додано',text:'Нові Герої зі своєю Зброєю (#31–38): «Що?» і Гральний Кубик, Містер Чому і Питання, Сова і Страшне Око, Тенісний М’яч і Кульковий Пістолет.',en:'New Heroes with their Weapons (#31–38): What? and Die, Mr. Why and Question, Owl and Scary Eye, Tennis Ball and Ball Gun.'},
    {kind:'Додано',text:'Гральний Кубик: БЗ 3 рази за гру — кидок разом з атакою дає картку, Монстра, лікування, +10 ХіТ або нічого.',en:'Die: its ability works 3 times per game — a roll with the attack gives a card, a Monster, healing, +10 HiT or nothing.'},
    {kind:'Додано',text:'Картинка фоном головного меню та нова тема поля «Небесні руїни» (Налаштування → Тема поля).',en:'New main menu artwork and a “Sky ruins” field theme (Settings → Field theme).'},
    {kind:'Додано',text:'У Налаштуваннях з’явився вибір фону головного меню: «Небесні руїни» або анімована «Небесна брама».',en:'Settings now has a main menu background selector: “Sky ruins” or the animated “Sky gate”.'},
    {kind:'Змінено',text:'Новий дизайн «Яскравий TCG» з анімаціями карток; кольори приглушені, щоб не різали очі, меню напівпрозоре.',en:'New “Bright TCG” design with card animations; softer colours and a translucent menu.'},
    {kind:'Виправлено',text:'Вікна «Правила» й «Налаштування» знову прокручуються колесом миші.',en:'The Rules and Settings windows scroll with the mouse wheel again.'}
  ]},
  {version:'v1.5.2',date:'09.11.2026',items:[
    {kind:'Змінено',text:'Були деякі правки.',en:'Some tweaks were made.'}
  ]},
  {version:'v1.5.1',date:'06.11.2026',items:[
    {kind:'Змінено',text:'Головне меню статичне й не гортається; новини гортаються всередині своєї панелі. Прибрано напис «Карткова гра».',en:'The main menu is static and does not scroll; news scroll inside their own panel. The "Trading card game" label was removed.'},
    {kind:'Змінено',text:'Колода — проста стопка без підстрибування; прибрано кристалики з рамок P1/P1w.',en:'The deck is a plain stack with no hopping; crystals were removed from the P1/P1w frames.'},
    {kind:'Змінено',text:'Клас на картках показано лише значком під номером, назву класу видно в огляді (ПКМ), який тепер працює й у Колекції; тип (Маг тощо) стоїть під назвою.',en:'Cards show the class only as an icon under the number; the class name appears in the inspector (right-click), which now also works in the Collection; the type (Magician etc.) sits under the name.'},
    {kind:'Виправлено',text:'Назва більше не налазить на номер, текст на картках не обрізається, підпис під карткою завжди білий.',en:'The name no longer overlaps the number, card text is not clipped, and the caption under a card is always white.'},
    {kind:'Змінено',text:'Іконки Герой/Зброя білі й більші; вікна мають заокруглені краї; огляд картки (ПКМ) відкривається поруч із карткою.',en:'Hero/Weapon icons are white and larger; dialogs have rounded corners; the card inspector opens next to the card.'},
    {kind:'Додано',text:'Кнопка налаштувань із шестернею у верхній панелі.',en:'A settings button with a gear icon in the top bar.'}
  ]},
  {version:'v1.5.0',date:'06.11.2026',items:[
    {kind:'Змінено',text:'Стіл, панель ходу, журнал і рука об’єднані в одну цілісну панель.',en:'The table, turn panel, log and hand are now one joined panel.'},
    {kind:'Додано',text:'У противника тепер є колода, смітник і рука (віяло карток із лічильником) — як у гравця. Добір, викладання й скидання карток противника анімуються.',en:'The opponent now has a deck, discard pile and hand (a card fan with a counter) like yours. Drawing, playing and discarding cards is animated.'},
    {kind:'Змінено',text:'Усі місця для карток мають одну стандартну рамку; P1 і P1w — у рамці рубашки з кристалами, щоб виділялись найбільше.',en:'All card slots share one standard frame; P1 and P1w use the card-back frame with crystals so they stand out most.'},
    {kind:'Змінено',text:'Правила розбито на розгортні розділи; додано англійську версію правил.',en:'The rules are split into foldable sections; an English version of the rules was added.'},
    {kind:'Виправлено',text:'Мова: перемикання UA ↔ EN тепер повертає точні тексти й одразу перекладає правила, підказки та вікна.',en:'Language: switching UA ↔ EN now restores exact texts and instantly translates the rules, hints and dialogs.'},
    {kind:'Додано',text:'Будь-яке вікно закривається кліком у порожнє місце поруч.',en:'Any dialog closes when you click an empty area beside it.'},
    {kind:'Змінено',text:'Верхня панель і фон тепер нерухомі відносно решти екрана.',en:'The top bar and background now stay fixed relative to everything else.'},
    {kind:'Виправлено',text:'Текст більше не залазить на рамки; назви карток не наїжджають на номер; іконки Герой/Зброя білі, без чорного квадрата.',en:'Text no longer runs over frames; card names no longer overlap the number; Hero/Weapon icons are white with no black square.'},
    {kind:'Змінено',text:'Куля фази перекочується з 3 на 1 однією плавною траєкторією: викочується вправо й заїжджає зліва.',en:'The phase ball rolls from 3 to 1 along one smooth path: out to the right and back in from the left.'},
    {kind:'Змінено',text:'Верхня картка колоди лежить прямо на стопці, а при наведенні підстрибує з обертом. Підказки плавно перепливають до наступного місця.',en:'The top deck card sits right on the stack and hops with a spin on hover. Hints glide smoothly to the next target.'},
    {kind:'Додано',text:'Налаштування: анімації, сповіщення про комбо, банер ходу, позначки місць, розмір карток, колір поля та скидання.',en:'Settings: animations, combo notifications, turn banner, slot labels, card size, field colour and reset.'}
  ]},
  {version:'v1.4.0',date:'06.11.2026',items:[
    {kind:'Змінено',text:'Новий яскравий мультяшний дизайн у стилі монстро-карткових ігор: товсті контури, об’ємні кнопки, округлі форми, шрифт Nunito.',en:'New bright cartoon look inspired by monster card games: thick outlines, raised buttons, rounded shapes, the Nunito font.'},
    {kind:'Змінено',text:'Ігрове поле тепер зелений луг із діагональними смугами; слоти — округлі «майданчики».',en:'The battlefield is now a green meadow with diagonal stripes; slots are rounded pads.'},
    {kind:'Змінено',text:'Кнопки меню різнокольорові й «втискаються» при натисканні; при наведенні стають жовтими.',en:'Menu buttons are colourful, press in when clicked and turn yellow on hover.'},
    {kind:'Змінено',text:'Картки мають товстий темний контур і світлий блиск зверху; Colab лишається синім, Item — помаранчевим.',en:'Cards have a thick dark outline and a light shine on top; Colab stays blue and Item stays orange.'},
    {kind:'Змінено',text:'Панель рахунку перенесена під журнал дій і більше не перекриває поле та колоду.',en:'The score panel moved below the action log and no longer covers the field and the deck.'}
  ]},
  {version:'v1.3.0',date:'06.11.2026',items:[
    {kind:'Додано',text:'Права кнопка миші на картці: вона розвертається й показує арт на всю картку та докладний опис.',en:'Right-click a card: it turns over and shows full-card art and a detailed description.'},
    {kind:'Змінено',text:'Нова колода: стопка рубашок із числом карток; зверху завжди видно рубашку наступної картки.',en:'New deck: a stack of card backs with a card count; the back of the next card is always visible on top.'},
    {kind:'Додано',text:'Анімації: картки залітають у руку з колоди, викладені картки «сідають» на місце, банер ходу, вхід столу та вікон, жива підсвітка вільних місць.',en:'Animations: cards fly from the deck to your hand, played cards settle into place, a turn banner, table and window entrances, lively highlights on free slots.'},
    {kind:'Додано',text:'Куля фази перекочується по фазах 1 → 2 → 3 → 1 під час зміни ходів.',en:'The phase ball rolls through phases 1 → 2 → 3 → 1 as turns change.'},
    {kind:'Додано',text:'Сповіщення про комбінацію класів: яскрава плашка з кольорами класів і спалах Героїв, що її утворили.',en:'Class combo notice: a bright banner in the class colours and a flash on the Heroes that formed it.'},
    {kind:'Змінено',text:'Підказки в жовтій рамці з анімованою підсвіткою; додано нові підказки (рубашка колоди, огляд картки, Item, класи, комбінації, життя).',en:'Hints have a yellow frame with an animated highlight; new hints were added (deck back, card inspector, Item, classes, combos, lives).'},
    {kind:'Змінено',text:'Правила гри переписано по розділах і покроково, з прикладами.',en:'The game rules were rewritten in sections, step by step, with examples.'},
    {kind:'Змінено',text:'Значки комбінацій тепер у градієнті кольорів класів, з яких складаються.',en:'Combo icons now use a gradient of the colours of their classes.'},
    {kind:'Змінено',text:'Колекція та конструктор колоди приведені до стилю гри; жовте виділення замість синього.',en:'The Collection and deck builder match the style of the game; the highlight is yellow instead of blue.'},
    {kind:'Виправлено',text:'Написи класів на картках (Support, Control тощо) більше не обрізаються.',en:'Class labels on cards (Support, Control and others) are no longer cut off.'},
    {kind:'Виправлено',text:'Текст у грі більше не виділяється мишею.',en:'Text in the game can no longer be selected with the mouse.'}
  ]},
  {version:'v1.2.0',date:'06.11.2026',items:[
    {kind:'Змінено',text:'Новий вигляд гри: стіл у графітових тонах, без світіння та пульсації.',en:'New look: a graphite table without glow or pulsing.'},
    {kind:'Змінено',text:'Усі картки Colab тепер одного синього кольору з рубашки Colab, а айтеми — помаранчеві, як їхня рубашка.',en:'All Colab cards now share the blue of the Colab back, and Items are orange like theirs.'},
    {kind:'Змінено',text:'Колода тепер схожа на стопку карток: зверху видно рубашку картки, яку гравець дістане наступною (синю для Colab, помаранчеву для айтемів).',en:'The deck now looks like a stack of cards: the back of the next card is visible on top (blue for Colab, orange for Items).'},
    {kind:'Змінено',text:'Будь-яка кнопка при наведенні стає жовтою, як «Завершити хід».',en:'Every button turns yellow on hover, like “End Turn”.'},
    {kind:'Змінено',text:'Трикутник фази замінено на круглий значок із номером фази.',en:'The phase triangle was replaced with a round badge showing the phase number.'},
    {kind:'Додано',text:'Клік на логотип повертає в головне меню. Під час гри (тест, бот, онлайн) спершу з’являється підтвердження виходу; те саме для кнопки «Меню».',en:'Clicking the logo returns to the main menu. During a game (Test, Bot, Online) you are asked to confirm first; the same goes for the “Menu” button.'}
  ]},
  {version:'v1.1.0',date:'05.11.2026',items:[
    {kind:'Додано',text:'Десктопна програма Lineborn для Windows з вбудованим сервером онлайн-кімнат.',en:'Lineborn desktop app for Windows with a built-in online room server.'},
    {kind:'Змінено',text:'Новий вигляд ігрового столу: об’ємний фон, світіння слотів, яскравіші підписи та кнопки.',en:'New table look: a background with depth, glowing slots, brighter labels and buttons.'},
    {kind:'Змінено',text:'Слот, куди можна покласти вибрану карту, тепер пульсує блакитним.',en:'A slot that accepts the selected card now pulses light blue.'},
    {kind:'Додано',text:'Панель новин показує нове оновлення з позначкою «НОВЕ».',en:'The news panel marks a new update with a “NEW” badge.'}
  ]},
  {version:'v1.0.1',date:'',items:[
    {kind:'Додано',text:'Панель новин для опису кожного оновлення.',en:'A news panel describing every update.'},
    {kind:'Змінено',text:'Item можна перетягнути на будь-яке місце ігрового поля.',en:'An Item can be dropped anywhere on the battlefield.'},
    {kind:'Виправлено',text:'Для активації Item більше не потрібно потрапляти у слот Героя.',en:'You no longer have to hit a Hero slot to use an Item.'}
  ]}
];
(function(){
  const box=document.getElementById('releaseNotes');if(!box)return;
  box.setAttribute('data-no-translate','');
  const log=window.LBChangelog,latest=log[0],KEY='lineborn-last-seen-version';
  const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const KIND={'Додано':'Added','Змінено':'Changed','Виправлено':'Fixed'};
  let seen='';try{seen=localStorage.getItem(KEY)||'';}catch{}
  const en=()=>window.LBLocale?.language==='en';
  const list=e=>'<ul>'+e.items.map(i=>'<li><b>'+esc(en()?(KIND[i.kind]||i.kind):i.kind)+':</b> '+esc(en()&&i.en?i.en:i.text)+'</li>').join('')+'</ul>';
  const CK='lineborn-news-collapsed';let collapsed=true;try{collapsed=localStorage.getItem(CK)!=='0';}catch{}
  function fit(){
    const head=box.querySelector('.release-toggle');if(!head)return;const menu=box.parentElement;
    const h=head.offsetHeight+28;box.style.setProperty('--news-head',h+'px');
    box.style.setProperty('--news-dy',Math.max(0,menu.clientHeight-h-40)+'px');
    box.classList.toggle('collapsed',collapsed);head.setAttribute('aria-expanded',String(!collapsed));
  }
  function toggle(){collapsed=!collapsed;try{localStorage.setItem(CK,collapsed?'1':'0');}catch{}fit();box.classList.remove('bloom');void box.offsetWidth;box.classList.add('bloom');clearTimeout(toggle.t);toggle.t=setTimeout(()=>box.classList.remove('bloom'),1000);}
  box.addEventListener('click',e=>{if(e.target.closest('.release-toggle'))toggle();});
  box.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest('.release-toggle')){e.preventDefault();toggle();}});
  window.addEventListener('resize',fit);
  function draw(){
    const older=log.slice(1).map(e=>'<details><summary>'+esc(e.version)+(e.date?' · '+esc(e.date):'')+'</summary>'+list(e)+'</details>').join('');
    box.innerHTML='<div class="release-notes-label release-toggle" role="button" tabindex="0" aria-expanded="'+(!collapsed)+'"><span><span class="rn-title">'+(en()?'NEWS':'НОВИНИ')+'</span><span class="rn-ver">'+esc(latest.version)+'</span>'+(seen!==latest.version?' <span class="release-new">'+(en()?'NEW':'НОВЕ')+'</span>':'')+'</span><svg class="release-chev" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6l-12 12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></div><div class="release-body"><h2>'+esc(latest.version)+(latest.date?' <small>'+esc(latest.date)+'</small>':'')+'</h2>'+list(latest)+(older?'<div class="release-older">'+older+'</div>':'')+'</div>';
    fit();
  }
  draw();box.classList.add('no-anim');fit();requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.remove('no-anim')));document.addEventListener('lineborn-language-change',draw);
  const markSeen=()=>{try{localStorage.setItem(KEY,latest.version);}catch{}};
  for(const id of ['startGame','botGame','onlineButton'])document.getElementById(id)?.addEventListener('click',markSeen);
})();