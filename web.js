// Лише версія-сайт (web/build.mjs додає цей файл до сторінки): монета для Safari, установлення на екран телефона, оновлення.
(function(){
 /* ---------- монета: Safari не вміє прозоре відео webm ---------- */
 // coin-packed.mp4: згори колір, знизу маска прозорості. Відео грає невидимо, на полотні складаємо з нього прозору монету.
 // Керує всім той самий LinebornCoin: він міняє прозорість відео, коли монета крутиться чи лежить, а полотно її повторює.
 const Base=window.LinebornCoin;
 function painter(canvas){
  const gl=canvas.getContext('webgl',{premultipliedAlpha:true,antialias:false});if(!gl)return null;
  const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return s;},p=gl.createProgram();
  gl.attachShader(p,shader(gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p,shader(gl.FRAGMENT_SHADER,'precision mediump float;varying vec2 v;uniform sampler2D t;void main(){float a=texture2D(t,vec2(v.x,v.y*.5)).g;a=smoothstep(.04,.96,a);gl_FragColor=vec4(min(texture2D(t,vec2(v.x,v.y*.5+.5)).rgb,vec3(a)),a);}'));
  gl.linkProgram(p);gl.useProgram(p);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const at=gl.getAttribLocation(p,'a');gl.enableVertexAttribArray(at);gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  for(const [k,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,x);
  return video=>{if(video.readyState<2)return;gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,video);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);};
 }
 if(Base)window.LinebornCoin=class extends Base{
  constructor(host,folder){
   super(host,folder);const video=host.querySelector('video'),canvas=document.createElement('canvas');canvas.width=canvas.height=448;
   const draw=painter(canvas);if(!draw)return; // без WebGL лишаються нерухомі сторони монети
   video.src='coin/coin-packed.mp4';video.style.clipPath='inset(0 0 99% 99%)';
   canvas.style.cssText='position:absolute;top:0;left:0;width:100%;height:100%;opacity:0';canvas.setAttribute('aria-hidden','true');video.after(canvas);
   let on=false;const step=()=>{if(!on)return;draw(video);requestAnimationFrame(step);};
   new MutationObserver(()=>{const now=video.style.opacity==='1';if(now===on)return;on=now;if(on){draw(video);step();}canvas.style.opacity=on?'1':'0';}).observe(video,{attributes:true,attributeFilter:['style']});
  }
 };

 addEventListener('DOMContentLoaded',()=>{
  const menu=document.getElementById('mainMenu'),T=(uk,en)=>window.LBLocale?.t(uk,en)??uk;
  /* ---------- встановлення на екран телефона ---------- */
  const installed=navigator.standalone===true||matchMedia('(display-mode: standalone),(display-mode: fullscreen)').matches;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1,KEY='lineborn-install-hidden';
  let hidden=false;try{hidden=localStorage.getItem(KEY)==='1';}catch{}
  const box=document.createElement('div');box.id='installHint';box.hidden=true;box.setAttribute('data-no-translate','');menu.append(box);
  let ask=null;
  function draw(){
   box.hidden=installed||hidden||!(ios||ask);if(box.hidden)return;
   const text=document.createElement('span'),close=document.createElement('button');
   text.textContent=ask?T('Lineborn можна встановити як застосунок.','You can install Lineborn as an app.'):T('На весь екран: «Поділитися» → «На початковий екран».','Full screen: Share → Add to Home Screen.');
   close.type='button';close.textContent=T('Сховати','Hide');close.onclick=()=>{hidden=true;try{localStorage.setItem(KEY,'1');}catch{}draw();};
   box.replaceChildren(text);
   if(ask){const go=document.createElement('button');go.type='button';go.className='win-main';go.textContent=T('Встановити','Install');go.onclick=async()=>{const e=ask;ask=null;await e.prompt();draw();};box.append(go);}
   box.append(close);
  }
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e;draw();});addEventListener('appinstalled',()=>{hidden=true;draw();});
  document.addEventListener('lineborn-language-change',draw);draw();

  /* ---------- робота без інтернету й оновлення ---------- */
  if(!('serviceWorker' in navigator))return;
  const first=!navigator.serviceWorker.controller;let next=null,going=false;
  // Нова версія вмикається лише в головному меню, коли нічого не відкрито: партія ніколи не обривається
  const apply=()=>{if(next&&!going&&!menu.hidden&&!document.querySelector('dialog[open]:not(#updateDialog)')){going=true;next.postMessage('update');}};
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!first||going)location.reload();});
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
   const ready=()=>{if(reg.waiting&&reg.active){next=reg.waiting;apply();}};
   window.LBWebUpdate=async()=>{await reg.update().catch(()=>{});if(!reg.installing&&!reg.waiting)location.reload();}; // кнопка «Оновити» обов'язкового оновлення (required-update.js); нову версію вмикає apply
   ready();reg.addEventListener('updatefound',()=>{const w=reg.installing;w?.addEventListener('statechange',ready);});
   document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reg.update().catch(()=>{});});
   new MutationObserver(apply).observe(menu,{attributes:true,attributeFilter:['hidden']});
  }).catch(()=>{}); // без https гра працює, лише не зберігається в телефоні
 });
})();
