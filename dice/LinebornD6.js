// Lineborn D6 • standalone WebGL 1 renderer for the included GLB
(() => {
  'use strict';
  const VS = "uniform highp float uPan;\nprecision highp float;\nuniform vec3 uBase[16];\nvarying vec3 vColor;\nattribute vec3 aPosition;\nattribute vec3 aNormal;\nattribute vec2 aUv;\nattribute float aInk;\nuniform vec4 uRot;\nuniform vec3 uCenter;\nuniform vec3 uRight,uUp,uView;\nuniform float uZoom,uAspect,uAim;\nvarying vec3 vWorld,vNorm,vObj;\nvarying vec2 vTex;\nvarying float vInk;\nvec3 rotate(vec3 v){\n  return v+2.0*cross(uRot.xyz,cross(uRot.xyz,v)+uRot.w*v);\n}\nvoid main(){\n  vColor=uBase[int(aInk+.5)];\n  vObj=aPosition;\n  vWorld=rotate(vObj)+uCenter;\n  vNorm=rotate(aNormal);\n  vTex=aUv;\n  vInk=aInk;\n  vec3 v=vWorld-vec3(0.0,uAim,0.0);\n  float d=11.0-dot(v,uView);\n  gl_Position=vec4(uZoom*dot(v,uRight)/uAspect,uZoom*dot(v,uUp),d*1.25-10.5,d);\n  gl_Position.y+=uPan*d;\n}\n", FS = "precision highp float;\nuniform sampler2D uSky;\nuniform vec3 uRight,uUp,uView;\nuniform vec3 uCenter;\nvarying vec3 vColor;\nuniform float uAim;\nuniform float uTick;\nvarying vec3 vWorld,vNorm,vObj;\nvarying vec2 vTex;\nvarying float vInk;\nfloat sq(float x){return x*x;}\nfloat glow(float x){return 1.0/(1.0+x*x);}\nfloat sat(float x){return clamp(x,0.,1.);}\nvec3 tone(vec3 x){return min(x,vec3(.86))+.16*(1.-exp(-max(x-.86,vec3(0.))*6.25));}\nvoid main(){\n  vec3 P=vWorld;\n  vec3 n=normalize(vNorm);\n  vec3 v=normalize(uView*11.0+vec3(0.,uAim,0.)-P);\n  vec3 L=normalize(vec3(-.1,.9,1.0));\n  vec3 fill=normalize(vec3(1.,.2,-.1));\n  vec3 H=reflect(-v,n);\n  float nv=sat(dot(n,v));\n  float k=dot(n,L),b=dot(n,fill);\n  float f=sq(1.-nv);\n  float y=P.y-uCenter.y;\n  float x=dot(P-uCenter,uRight);\n  float z=dot(P-uCenter,uUp);\n  int id=int(vInk+.5);\n  vec3 base=vColor;\n  float ground=smoothstep(.0,.36,P.y);\n  float light=.51+.31*k+.21*n.y+.012*b+.047*z;\n  float d=H.x*.58+H.y*.37-H.z*.65+.14*x-.096*z;\n  float band=glow((d-.58)*7.)+.8*glow((d+.505)*6.);\n  float fine=glow((d+.573)*43.)+.66*glow((d-.221)*28.);\n  float reflect1=glow((H.y-.705-.10*x-.18*H.z)*8.);\n  float reflect2=glow((H.y+.171+.125*x+.12*H.x)*11.);\n  vec3 color;\n  if(id==5){\n    vec3 sky=texture2D(uSky,vTex).rgb;\n    vec3 s=abs(vObj);\n    float radial=s.x+s.y+s.z-.96;\n    float radius=sqrt(max(0.,dot(s,s)-.9216));\n    float shading=1.-.26*smoothstep(.59,.84,radius)-.14*smoothstep(1.1,1.35,radial);\n    float spec=glow(5.*(d-.05+.13*x));\n    color=sky*max(.5,.42+light*.75)*shading;\n    color+=vec3(.16,.23,.68)*(.073*spec+.25*f+.032*band);\n    color+=vec3(.24,.08,.54)*(.085+.063*n.y);\n    float edge=s.x+s.y+s.z-min(min(s.x,s.y),s.z)-.96;\n    color*=1.-.29*smoothstep(.57,.718,edge);\n    color*=.84+.13*n.y+.1*k;\n    float face=dot(normalize(vObj-vec3(0.,.0002,0.)),normalize(vObj));\n    vec3 diff=abs(vObj-vec3(.013,-.019,.018));\n    float rx=min(diff.x,diff.y),ry=diff.x+diff.y+diff.z-min(min(diff.x,diff.y),diff.z)-max(max(diff.x,diff.y),diff.z);\n    rx=min(rx,diff.z);\n    vec2 U=vec2(rx,ry);\n    float d0=length(U);\n    float d1=length(U-vec2(.402,.402));\n    float d2=length(U-vec2(0.,.402));\n    float use1=step(.92,vObj.y);\n    float use6=step(vObj.y,-.92);\n    float centre=max(max(step(.92,vObj.x),step(vObj.z,-.92)),use1);\n    float dist=min(mix(1.,d0/(1.+use1*.49),centre),mix(1.,d1,1.-use1));\n    if(vObj.z>.9 && vObj.x*vObj.y>0.) dist=1.;\n    if(vObj.x>.9 && vObj.z*vObj.y<0.) dist=d0;\n    dist=min(dist,mix(1.,d2,use6));\n    color*=.56+.44*smoothstep(.142,.237,dist);\n    color+=vec3(.021,.075,.18)*glow(17.*(dist-.157));\n    \n  }else if(id==1||id==2||id==3||id==10||id==11||id==14){\n    float t=H.x*.41+H.y*.85-H.z*.2+.16*x+.17*y;\n    float ref=.21*sin(8.*t-.46)+.13*sin(19.*t+.73);\n    float amp=.45+.32*k+.01*b+.09*n.y+.097*z+.165*band+.88*ref;\n    vec3 metal=base*vec3(amp+.1,amp,.87*amp);\n    vec3 sheen=vec3(1.,.88,.52)*(.18*reflect1+.21*reflect2+.43*fine+.18*band+.26*f+.12*pow(max(0.,k),8.));\n    if(id==1)sheen*=.35;\n    if(id==3)metal+=vec3(.12,.13,.12);\n    if(id==11){sheen*=.15;metal*=.91;}\n    if(id==10)metal+=vec3(.16,.23,.22);\n    color=metal+sheen+vec3(.045,.015,.083)*(.8-.35*amp);\n    color+=vec3(.075,.09,.18)*(.18+reflect2)*f;\n    float spec=glow(31.*(H.x*.7-H.z*.35+H.y*.5-.57+.095*x));\n    color+=vec3(1.,.93,.74)*(.45*spec+.21*pow(max(0.,H.y),16.));\n    color*=.89+.18*smoothstep(-.4,1.,n.y);\n    color+=vec3(.051,.021,.087)*(1.-sat(amp))*1.2;\n    color*=1.-.15*smoothstep(.38,1.,n.x);\n    color+=vec3(.092,.10,.24)*pow(max(0.,H.x),10.);\n    \n  }else if(id==0||id==4||id==6||id==15){\n    color=base*(.34+.61*light)+vec3(.13,.12,.37)*(.1*fine+.38*f+.13*reflect1+.11*band);\n    if(id==6)color+=vec3(.01,.03,.14)*(.76+reflect1);\n  }else{\n    float shade=.71+.28*light+.04*z;\n    color=base*shade+vec3(.18,.65,1.)*(.085*band+.11*fine+.22*f+.13*reflect1);\n    if(id==9||id==13)color+=vec3(.075,.116,.155)+vec3(.04,.07,.08)*sin(2.*uTick);\n  }\n  color*=.68+.32*ground;\n  color+=vec3(.25,.20,.32)*pow(1.-nv,5.)*.43;\n  gl_FragColor=vec4(tone(color),1.);\n}\n", VS2 = "precision highp float;\nattribute vec2 aPos;\nvarying vec2 uv;\nvoid main(){uv=aPos;gl_Position=vec4(aPos,.99,1.);}\n", FS2 = "uniform highp float uPan;\nprecision highp float;\nuniform sampler2D uSky;\nuniform vec3 uRight,uUp,uView,uCenter;\nuniform float uZoom,uAspect,uAim,uTick,uStage,uImpact;\nvarying vec2 uv;\nfloat glow(float t){return 1./(1.+t*t);}\nfloat sat(float a){return clamp(a,0.,1.);}\nfloat dust(vec2 cell){\n return fract(sin(dot(mod(cell,40.),vec2(12.81,75.673)))*353.187);\n}\nvoid main(){\n vec2 st=(uv-vec2(0.,uPan))*vec2(uAspect,1.);\n vec3 orig=11.0*uView+vec3(0.,uAim,0.);\n vec3 ray=-uView+(uRight*st.x+uUp*st.y)/uZoom;\n vec2 ground=orig.xz-ray.xz*orig.y/ray.y;\n float r=length(ground);\n float h=uCenter.y-1.;\n vec2 dx=ground-uCenter.xz;\n float sr=length(dx*vec2(.95,1.02));\n float shadow=(1.-smoothstep(.42,2.02+.31*h,sr))*(1.17/(1.+h))+.36*glow(sr*1.7);\n if(uStage<.5){gl_FragColor=vec4(.014,.005,.047,.72*sat(shadow));return;}\n float t=uTick;\n vec2 u=vec2(.5,.48)+st*vec2(.235,-.28)+vec2(.016*sin(.53*t),.02*cos(.51*t));\n vec3 sky=texture2D(uSky,u).rgb;\n vec3 color=vec3(.026,.03,.102)+sky*vec3(.31,.33,.32);\n color+=vec3(.075,.095,.19)*glow(1.5*length(st-vec2(-.32,.19)));\n color+=vec3(.18,.032,.038)*glow(1.9*length(st-vec2(.38,-.45)));\n color*=1.-.52*smoothstep(.62,1.62,length(st));\n float a=atan(ground.y,ground.x);\n float a1=.5+.5*cos(4.*a+.28*t);\n vec3 sun=vec3(1.,.62,.22);\n float z0=glow((r-1.8)*5.);\n color+=vec3(.041,.015,.16)*z0+.12*vec3(.23,.56,.91)*glow(2.*r);\n float ring=glow(182.*(r-1.855))+.32*glow(205.*(r-1.914));\n ring+=.47*glow(198.*(r-2.038))*smoothstep(-.4,.18,cos(8.*a-.155*t));\n ring+=.68*glow(230.*(r-1.767))*smoothstep(.15,.8,cos(12.*a+.12*t));\n float petals=abs(fract(8.*a/6.283185-.025*t+.5)-.5);\n float diamond=abs(r-1.855)+petals*1.43;\n ring+=.9*glow(211.*(diamond-.084))+.74*(1.-smoothstep(.018,.056,diamond));\n ring+=.29*glow(91.*(r-1.676))*smoothstep(.74,.97,cos(80.*a-.125*t));\n color+=sun*ring*(.31+.34*a1);\n float wave=glow((r-(1.+2.6*(1.-uImpact)))*9.)*uImpact;\n color+=vec3(.21,.47,.94)*wave*.77;\n color*=1.-.89*sat(shadow);\n for(int i=0;i<2;i++){\n  float scale=5.0+float(i)*2.8;\n  vec2 pt=st*scale-vec2(.025*t,.22*t);\n  vec2 cell=floor(pt);\n  float ra=dust(cell+vec2(3.5));\n  vec2 P=fract(pt)-.25-.5*vec2(ra,dust(cell));\n  float bright=smoothstep(.52,.92,dust(cell+vec2(2.1)))*(.54+.43*cos(t*2.5+ra*27.));\n  float ws=length(P)/(.008+.009*ra);\n  color+=mix(sun,vec3(.5,.77,1.),float(i))*bright*(1.25*glow(ws)+.24*glow(ws*.29));\n }\n gl_FragColor=vec4(color,1.);\n}\n";
  const norm = [[0,1,0],[0,0,1],[1,0,0],[-1,0,0],[0,0,-1],[0,-1,0]];
  const hits = [65,63,63,65,65,64];
  const clamp = t => Math.max(0,Math.min(1,t));
  function smooth(a,b,f) { const t=clamp((f-a)/(b-a)); return t*t*(3-2*t); }
  function mul([x,y,z,w],[a,b,c,d]) {
    return [w*a+x*d+y*c-z*b, w*b+y*d+z*a-x*c, w*c+z*d+x*b-y*a, w*d-x*a-y*b-z*c];
  }
  function remap(initial, value) {
    const [x,y,z,w]=initial;
    const v = mul(mul(initial,[...norm[value-1],0]),[-x,-y,-z,w]);
    return norm.findIndex(n=>n[0]*v[0]+n[1]*v[1]+n[2]*v[2]>.99);
  }
  function check(n) { if(!Number.isInteger(n)||n<1||n>6) throw new RangeError('Expected 1..6'); }
  function randomFace() {
    const b=new Uint8Array(1);
    do { crypto.getRandomValues(b); } while(b[0]>=252);
    return 1+b[0]%6;
  }
  function parse(bytes) {
    const header=new DataView(bytes);
    if(header.getUint32(0,true)!==0x46546c67) throw Error('Expected Lineborn-D6.glb');
    const length=header.getUint32(12,true);
    const doc=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,20,length)));
    const start=28+length;
    const view=i=>{const d=doc.bufferViews[i];return new Uint8Array(bytes,start+(d.byteOffset||0),d.byteLength);};
    const read=i=>{const a=doc.accessors[i],d=doc.bufferViews[a.bufferView];
      return new Float32Array(bytes,start+(d.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:4));};
    const cube=doc.meshes[0].primitives;
    let nv=0,ni=0;
    for(const part of cube){nv+=doc.accessors[part.attributes.POSITION].count;ni+=doc.accessors[part.indices].count;}
    const vertex=new Float32Array(nv*9),index=new Uint16Array(ni);
    let offset=0,io=0;
    for(const part of cube) {
      const v=doc.accessors[part.attributes.POSITION], iv=doc.accessors[part.indices];
      const vertices=new Float32Array(bytes,view(v.bufferView).byteOffset,v.count*8);
      const indices=new Uint16Array(bytes,view(iv.bufferView).byteOffset,iv.count);
      for(let i=0;i<v.count;i++){
        for(let k=0;k<8;k++) vertex[(offset+i)*9+k]=vertices[i*8+k];
        vertex[(offset+i)*9+8]=part.material;
      }
      for (const idx of indices) index[io++]=idx+offset;
      offset+=v.count;
    }
    const rolls=norm.map((_,i)=>{
      const a=doc.animations.find(a=>a.name==='Roll_'+(i+1));
      return a.samplers.map(s=>read(s.output));
    });
    const base=doc.materials.flatMap(m=>m.pbrMetallicRoughness.baseColorFactor.slice(0,3).map(x=>x<.0031308?x*12.92:1.055*Math.pow(x,1/2.4)-.055));
    return {vertex,index,rolls,base:new Float32Array(base),sky:new Blob([view(doc.images[0].bufferView)],{type:'image/png'})};
  }
  function sample(roll,f,q0) {
    const i=Math.min(143,Math.floor(f)),t=clamp(f-i);
    const lerp=(data,n)=>Array.from({length:n},(_,k)=>data[i*n+k]*(1-t)+data[(i+1)*n+k]*t);
    const q=mul(lerp(roll[1],4),q0), length=Math.hypot(...q);
    return [lerp(roll[0],3),q.map(x=>x/length)];
  }
  function setup(gl,asset,image) {
    const resources=[];
    const create=(kind,...args)=>{const id=gl['create'+kind](...args);resources.push(()=>gl['delete'+kind](id));return id;};
    function program(vertex,fragment,names){
      const id=create('Program');
      for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
        const s=create('Shader',type);gl.shaderSource(s,src);gl.compileShader(s);
        if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
        gl.attachShader(id,s);
      }
      names.forEach((n,i)=>gl.bindAttribLocation(id,i,n));gl.linkProgram(id);
      if(!gl.getProgramParameter(id,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(id));
      const u={};
      for(const key of ['uCenter','uRot','uRight','uUp','uView','uZoom','uAspect','uPan','uAim','uStage','uImpact','uTick','uBase[0]']) u[key]=gl.getUniformLocation(id,key);
      return {id,u};
    }
    const floor=program(VS2,FS2,['aPos']),dice=program(VS,FS,['aPosition','aNormal','aUv','aInk']);
    function vbo(data,target=gl.ARRAY_BUFFER){const buf=create('Buffer');gl.bindBuffer(target,buf);gl.bufferData(target,data,gl.STATIC_DRAW);return buf;}
    const quad=vbo(new Float32Array([-1,-1,3,-1,-1,3])),mesh=vbo(asset.vertex);
    vbo(asset.index,gl.ELEMENT_ARRAY_BUFFER);
    const tx=create('Texture');
    gl.bindTexture(gl.TEXTURE_2D,tx);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
    const draw=(p,q,az,el,zoom,aim,t,impact,stage,shadow,pan)=>{
      const a=Math.cos(az),b=Math.sin(az),c=Math.cos(el),e=Math.sin(el);
      const ratio=gl.canvas.width/gl.canvas.height;
      gl.viewport(0,0,gl.canvas.width,gl.canvas.height);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.enableVertexAttribArray(0);
      for(const {id,u} of [floor,dice]) {
        if(id===floor.id&&!stage&&!shadow) continue;
        gl.useProgram(id);
        gl.uniform3fv(u.uCenter,p);gl.uniform3f(u.uRight,a,0,-b);gl.uniform3f(u.uUp,-b*e,c,-a*e);gl.uniform3f(u.uView,b*c,e,a*c);
        gl.uniform1f(u.uPan,pan);gl.uniform1f(u.uZoom,zoom*Math.min(1,ratio));gl.uniform1f(u.uAspect,ratio);gl.uniform1f(u.uAim,aim);gl.uniform1f(u.uTick,t);
        if(id===floor.id){
          gl.uniform1f(u.uStage,stage?1:0);gl.uniform1f(u.uImpact,impact);
          gl.disable(gl.DEPTH_TEST);gl.disable(gl.CULL_FACE);
          gl.bindBuffer(gl.ARRAY_BUFFER,quad);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);gl.drawArrays(gl.TRIANGLES,0,3);
        } else {
          gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);
          gl.uniform4fv(u.uRot,q);gl.uniform3fv(u['uBase[0]'],asset.base);
          gl.bindBuffer(gl.ARRAY_BUFFER,mesh);
          for(let i=0;i<4;i++) {
            gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,[3,3,2,1][i],gl.FLOAT,false,36,[0,12,24,32][i]);
          }
          gl.drawElements(gl.TRIANGLES,asset.index.length,gl.UNSIGNED_SHORT,0);
          for(let i=1;i<=3;i++)gl.disableVertexAttribArray(i);
        }
      }
    };
    return {draw,dispose(){resources.reverse().forEach(fn=>fn());}};
  }
  class LinebornD6 {
    static async create(canvas,src,options={}) {
      if(!(src instanceof ArrayBuffer)) {
        const res=await fetch(src);
        if(!res.ok)throw Error('GLB '+res.status);
        src=await res.arrayBuffer();
      }
      const asset=parse(src);
      const url=URL.createObjectURL(asset.sky),img=new Image();
      try{await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url;});}
      finally{URL.revokeObjectURL(url);}
      return new LinebornD6(canvas,asset,img,options);
    }
    constructor(canvas,asset,img,options) {
      const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false});
      if(!gl) throw Error('WebGL unavailable');
      this.canvas=canvas;this.asset=asset;this.options=options;
      this.renderer=setup(gl,asset,img);this.active=null;this.value=1;this.dead=false;
      this.pos=[0,1,0];this.q=[0,0,0,1];this.elevation=.74;this.angle=.66;
      this.zero=performance.now();this.time=0;this.ambient=!!options.ambient;
      this.loop=ms=>{
        this.frame=0;
        if(this.dead||gl.isContextLost())return;
        const j=this.active;
        let impact=0,done=false;
        const t=this.ambient?(ms-this.zero)*.001:0;
        if(j){
          const s=clamp((ms-j.begin)/j.ms),f=144*s;
          [this.pos,this.q]=sample(asset.rolls[j.k],f,j.from);
          this.elevation=j.el+(.775-j.el)*smooth(0,34,f)+.284*smooth(65,136,f);
          if(f>=hits[j.k])impact=Math.pow(1-smooth(hits[j.k],hits[j.k]+24,f),1.7);
          done=s>=1;
        }
        const air=clamp((this.pos[1]-1)*.48);
        const az=this.angle+(this.ambient ? .095*Math.sin(t*.82):0);
        this.renderer.draw(this.pos,this.q,az,this.elevation-.135*air,(options.zoom||4.72)*(1-.25*air),1+.53*(this.pos[1]-1),t,impact,!!options.stage,options.shadow!==false,options.pan||0);
        if(done){this.active=null;this.value=j.value;j.resolve(j.value);}
        if(this.ambient||this.active)this.redraw();
      };
      this.resize=()=>{
        const pixelRatio=Math.min(2,window.devicePixelRatio||1);
        const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
        const scale=Math.min(pixelRatio,(options.maxSize||1280)/Math.max(w,h));
        canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);
        this.redraw();
      };
      this.lost=e=>{e.preventDefault();this.cancel();};
      this.restored=()=>{this.renderer=setup(gl,asset,img);this.show(this.value);};
      canvas.addEventListener('webglcontextlost',this.lost);
      canvas.addEventListener('webglcontextrestored',this.restored);
      this.observer=new ResizeObserver(this.resize);this.observer.observe(canvas);this.resize();
    }
    redraw(){if(!this.frame&&!this.dead)this.frame=requestAnimationFrame(this.loop);}
    cancel(){if(this.active)this.active.resolve(null);this.active=null;}
    show(value) {
      check(value);this.cancel();this.value=value;
      [this.pos,this.q]=sample(this.asset.rolls[value-1],144,[0,0,0,1]);
      this.elevation=1.059;this.redraw();
    }
    roll(value=randomFace()) {
      check(value);
      if(this.dead||this.active)return Promise.resolve(null);
      const k=remap(this.q,value);
      if(k<0){this.show(this.value);return this.roll(value);}
      const ms=this.options.durationMs===undefined?2400:this.options.durationMs;
      if(!Number.isFinite(ms)||ms<0)throw new RangeError('Invalid duration');
      if(ms===0){this.show(value);return Promise.resolve(value);}
      return new Promise(resolve=>{
        this.active={begin:performance.now(),from:this.q.slice(),el:this.elevation,k,value,ms,resolve};this.redraw();
      });
    }
    destroy(){
      this.dead=true;this.cancel();cancelAnimationFrame(this.frame);
      this.observer.disconnect();this.canvas.removeEventListener('webglcontextlost',this.lost);
      this.canvas.removeEventListener('webglcontextrestored',this.restored);
      this.renderer.dispose();this.asset=null;
    }
  }
  window.LinebornD6=LinebornD6;
})();
