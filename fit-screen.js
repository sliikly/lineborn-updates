// Keep the complete battlefield and hand inside the actual visible viewport.
const fitFrame=document.createElement('div');fitFrame.id='fitFrame';
const fitContent=document.createElement('div');fitContent.className='fit-content';
const tableLayout=document.querySelector('.table-layout'),handSection=document.querySelector('.hand-section');
tableLayout.before(fitFrame);fitFrame.append(fitContent);fitContent.append(tableLayout);tableLayout.append(handSection);fitContent.append($('status'));
const rulesDialog=document.createElement('dialog');rulesDialog.id='rulesDialog';
const closeRules=document.createElement('button');closeRules.textContent='Закрити';closeRules.onclick=()=>rulesDialog.close();
const rulesHead=document.createElement('div'),rulesTitle=document.createElement('h2');rulesHead.className='dialog-head';rulesTitle.textContent='Правила гри';rulesHead.append(rulesTitle,closeRules);
const rules=document.querySelector('#gameView>details');rules.open=true;closeRules.before(rules.querySelector('.rules-tools'));rulesDialog.append(rulesHead,rules);document.body.append(rulesDialog);
let fitRequest=0;
function requestFit(){if(!fitRequest)fitRequest=requestAnimationFrame(fitScreen);}
function fitScreen(){
 fitRequest=0;if($('gameView').hidden)return;
 if(document.querySelector('.card.ip-live'))return; // під час огляду картки (ПКМ) масштаб столу не змінюємо
 if(phoneScreen.matches){ // телефон: розміри рахує phone.css, масштабу немає
  for(const p of ['width','transform'])fitContent.style.removeProperty(p);
  tableLayout.style.height=fitFrame.style.height='';document.documentElement.style.removeProperty('--fit-table');
  const a=document.querySelector('.arena').getBoundingClientRect();document.documentElement.style.setProperty('--arena-x',a.left+a.width/2+'px');placeTargetPrompt();return;
 }
 const viewport=window.visualViewport;
 const width=fitFrame.clientWidth;
 const height=Math.max(1,(viewport?viewport.height+viewport.offsetTop:innerHeight)-fitFrame.getBoundingClientRect().top-6);
 const layoutWidth=Math.max(1500,width);
 const expectedScale=Math.min(1,width/layoutWidth);
 const tableHeight=Math.max(360,height/expectedScale-20),banner=$('stormBanner'),bannerHeight=banner.hidden?0:banner.offsetHeight+18;
 tableLayout.style.height=tableHeight+'px';
 // розмір карток (duel.css) рахується від справжньої висоти столу: на малих вікнах стіл зменшено, і від висоти вікна картки виходили б надто дрібні
 document.documentElement.style.setProperty('--fit-table',tableHeight-bannerHeight+'px');
 fitContent.style.width=layoutWidth+'px';
 const naturalWidth=layoutWidth, // ширина фіксована: тимчасові спливні елементи праворуч не стискають поле
naturalHeight=Math.max(fitContent.offsetHeight,1); // висота столу в потоці: тимчасові виступи карток (анімація, наведення) не змінюють масштаб
 const scale=Math.min(1,width/naturalWidth,height/naturalHeight);
 fitContent.style.transform='scale('+scale+')';
 fitFrame.style.height=(naturalHeight*scale)+'px';
 fitFrame.style.setProperty('--fit-offset',Math.max(0,(width-naturalWidth*scale)/2)+'px');
 // коло на полі — навколо напису LINEBORN
 const arena=document.querySelector('.arena'),divider=arena.querySelector('.divider'),a=arena.getBoundingClientRect(),d=divider.getBoundingClientRect();
 if(a.height){arena.style.setProperty('--mid',(d.top+d.height/2-a.top)/scale+'px');document.documentElement.style.setProperty('--arena-x',a.left+a.width/2+'px');}
 placeTargetPrompt();
}
new ResizeObserver(requestFit).observe(fitContent);
new MutationObserver(requestFit).observe($('gameView'),{attributes:true,attributeFilter:['hidden']});
window.addEventListener('resize',requestFit);
window.visualViewport?.addEventListener('resize',requestFit);
window.visualViewport?.addEventListener('scroll',requestFit);
document.addEventListener('click',requestFit);
requestFit();
const fitBaseRender=render;
render=function(){fitBaseRender();requestFit();};
