/* Guará animado: duas camadas (lobo + fundo fixo). O lobo é deformado por um "esqueleto" no shader.
   Partes: cabeça (gira no pescoço, sobe/desce, avança/recua, aproxima), orelha de trás, orelha da frente,
   peito (respira), pálpebra (piscar) e íris (olhar).
   Expressões em sequências (keyframes): idle (com ações espontâneas), curious, think, happy, sad, howl, celebrate. */
(function(){
const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision mediump float;varying vec2 v;uniform sampler2D T;uniform sampler2D B;
uniform float tilt,lift,shx,hsc,earB,earF,blink,breath;uniform vec2 look;
vec2 rot(vec2 p,vec2 c,float a){float s=sin(a),k=cos(a);p-=c;return vec2(k*p.x-s*p.y,s*p.x+k*p.y)+c;}
void main(){vec2 p=v;
 float wc=smoothstep(.55,.85,p.y)*(1.-smoothstep(.18,.34,abs(p.x-.52)));
 p.y=.97+(p.y-.97)/(1.+breath*wc);
 float dh=length((p-vec2(.42,.40))/vec2(.36,.30));
 float wh=(1.-smoothstep(.72,1.12,dh))*(1.-smoothstep(.60,.74,p.y));
 vec2 pv=vec2(.58,.62);
 p=rot(p,pv,-tilt*wh);p.y+=lift*wh;p.x+=shx*wh;p=pv+(p-pv)/(1.+hsc*wh);
 float wb=(1.-smoothstep(0.,.14,length((p-vec2(.31,.14))*vec2(1.,.8))))*(1.-smoothstep(.22,.30,p.y));
 float wf=(1.-smoothstep(0.,.16,length((p-vec2(.58,.13))*vec2(1.,.75))))*(1.-smoothstep(.25,.33,p.y));
 p=rot(p,vec2(.37,.27),-earB*wb);p=rot(p,vec2(.61,.30),-earF*wf);
 vec2 q=p-vec2(.457,.407);float cs=cos(.21),sn=sin(.21);q=vec2(cs*q.x-sn*q.y,sn*q.x+cs*q.y);
 vec2 n=q/vec2(.044,.023);float r=length(n);
 float m=(1.-smoothstep(.45,.85,r));p-=look*m;
 vec4 c=texture2D(T,p);
 if(blink>.01&&r<1.08){float ly=-1.1+2.25*blink;float inside=1.-smoothstep(.98,1.08,r);
  float lid=(1.-smoothstep(ly-.05,ly+.05,n.y))*inside;
  vec4 fur=vec4(.93,.45,.19,1.);vec4 ink=vec4(.06,.11,.18,1.);
  float edge=(1.-smoothstep(.10,.22,abs(n.y-ly)))*inside*step(.02,blink);
  c=mix(c,fur,lid);c=mix(c,ink,edge*.95);}
 vec4 b=texture2D(B,v);gl_FragColor=c+b*(1.-c.a);}`;
const KEYS=['tilt','lift','shx','hsc','earB','earF','blink','breath','lx','ly'];
const P0=Object.fromEntries(KEYS.map(k=>[k,0]));
const sm=x=>x*x*(3-2*x);
/* Sequências: [tempo, {parâmetros}] — o último quadro fica parado (hold) ou volta ao idle (back) ou repete (loop) */
const SEQ={
 curious:{kf:[[0,{}],[.3,{shx:-.018,tilt:.035,earF:-.12,earB:-.05,lx:-.004,hsc:.015}],[1.2,{shx:-.02,tilt:.045,earF:-.1,earB:-.06,lx:-.004,hsc:.018}]],end:'hold'},
 think:{kf:[[0,{}],[.45,{tilt:.12,earF:-.06,blink:.28,lx:-.005,ly:-.004}],[1.1,{tilt:.14,earF:-.14,earB:.02,blink:.3,lx:-.005,ly:-.005}],[1.8,{tilt:.11,earF:-.04,earB:-.09,blink:.26,lx:-.004,ly:-.003}],[2.5,{tilt:.13,earF:-.1,blink:.3,lx:-.005,ly:-.004}]],end:'loop',from:.45},
 happy:{kf:[[0,{}],[.15,{tilt:.1,lift:.022,earF:-.16,earB:-.1,blink:.38,hsc:.03}],[.35,{tilt:.02,lift:.012}],[.55,{tilt:.12,lift:.024}],[.75,{tilt:.03,lift:.012}],[.95,{tilt:.11,lift:.022}],[1.2,{tilt:.04,lift:.012,earF:-.14,earB:-.08,blink:.36,hsc:.02}],[1.7,{tilt:.06,lift:.014,earF:-.04,earB:-.1}],[2.2,{tilt:.05,lift:.012,earF:-.15,earB:-.04,blink:.34}],[3.2,{tilt:.04,lift:.008,earF:-.1,blink:.3,hsc:.01}]],end:'hold'},
 sad:{kf:[[0,{}],[.9,{tilt:-.14,lift:-.016,earF:.18,earB:.16,blink:.48,ly:.005,shx:.006}],[1.35,{tilt:-.12,lift:-.008}],[1.7,{tilt:-.15,lift:-.018}],[2.1,{shx:.016,tilt:-.14}],[2.5,{shx:-.004,tilt:-.15}],[2.9,{shx:.012,tilt:-.14}],[3.4,{shx:.006,tilt:-.14,lift:-.016,earF:.17,earB:.15,blink:.5,ly:.005}]],end:'hold'},
 howl:{kf:[[0,{}],[.3,{tilt:-.06,lift:-.008,blink:.35,earF:-.08}],[.75,{tilt:.19,lift:.02,earB:.12,earF:.1,blink:.97,hsc:.02}],[2.2,{tilt:.21,lift:.022,earB:.14,earF:.12,blink:.97,hsc:.025}],[2.7,{tilt:.06,lift:.004,blink:.2,earF:-.1}],[3.2,{}]],end:'back',tremble:[.75,2.2]},
 celebrate:{kf:[[0,{}],[.2,{tilt:-.05,lift:-.01,earF:-.12}],[.5,{tilt:.18,lift:.02,earB:.1,earF:.08,blink:.95,hsc:.03}],[1.9,{tilt:.2,lift:.022,earB:.12,earF:.1,blink:.95,hsc:.03}],[2.3,{tilt:.08,lift:.016,earF:-.16,earB:-.08,blink:.36}],[2.6,{tilt:.02}],[2.85,{tilt:.1}],[3.1,{tilt:.04}],[3.8,{tilt:.05,earF:-.12,blink:.32,lift:.01}]],end:'hold',tremble:[.5,1.9]},
};
/* Ações espontâneas quando parado */
const IDLE={
 sniff:{d:.9,f:e=>({lift:.007*Math.max(0,Math.sin(e*22))*(1-e/.9),tilt:.03*sm(Math.min(1,e*3))*(1-sm(Math.max(0,(e-.6)/.3)))})},
 lookUp:{d:2.2,f:e=>{const k=sm(Math.min(1,e/.5))*(1-sm(Math.max(0,(e-1.6)/.6)));return {tilt:.09*k,ly:-.005*k,lx:-.003*k,earF:-.06*k}}},
 curiousTilt:{d:2.4,f:e=>{const k=sm(Math.min(1,e/.4))*(1-sm(Math.max(0,(e-1.8)/.6)));return {tilt:-.05*k,shx:-.012*k,earF:-.1*k,earB:-.05*k,lx:-.004*k}}},
 earsBoth:{d:.9,f:e=>({earF:-.18*Math.sin(Math.min(1,e/.35)*Math.PI),earB:.12*Math.sin(Math.min(1,Math.max(0,e-.3)/.35)*Math.PI)})},
 shake:{d:1.1,f:e=>{const k=Math.sin(Math.min(1,e/1.1)*Math.PI);return {shx:.01*Math.sin(e*18)*k,tilt:.02*Math.sin(e*18+1)*k,earF:.06*k,earB:.06*k}}},
 doubleBlink:{d:.6,f:e=>({blink:Math.max(0,Math.sin(Math.min(1,e/.18)*Math.PI),e>.26?Math.sin(Math.min(1,(e-.26)/.18)*Math.PI):0)})},
};
const IDLE_KEYS=Object.keys(IDLE);
function evalSeq(s,e){let kf=s.kf,tEnd=kf[kf.length-1][0];
 if(s.end==='loop'&&e>tEnd){const a=s.from||0;e=a+((e-a)%(tEnd-a))}
 if(e>=tEnd)return {...P0,...kf[kf.length-1][1]};
 let i=0;while(i<kf.length-1&&kf[i+1][0]<=e)i++;
 const [t0,a]=kf[i],[t1,b]=kf[i+1];const k=sm((e-t0)/(t1-t0));const A={...P0,...a},Bv={...P0,...b},o={};
 for(const key of KEYS)o[key]=A[key]+(Bv[key]-A[key])*k;return o}
class Guara{
 constructor(canvas,src,opt={}){this.cv=canvas;this.mood='idle';this.t0=performance.now();this.p={...P0};this.ev={};
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.follow=opt.follow;this.ok=false;
  const gl=canvas.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});if(!gl)return;this.gl=gl;
  const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);this.pr=pr;
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  this.u={};for(const k of ['tilt','lift','shx','hsc','earB','earF','blink','breath','look'])this.u[k]=gl.getUniformLocation(pr,k);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let left=2;
  const load=(url,unit,name)=>{const img=new Image();img.onload=()=>{const tx=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,tx);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   gl.uniform1i(gl.getUniformLocation(pr,name),unit);if(--left===0){this.ok=true;canvas.classList.add('on');this.loop()}};img.src=url};
  load(src[0],0,'T');load(src[1],1,'B');
  this.nextBlink=1.2+Math.random()*2;this.nextAct=2+Math.random()*2.5;
  if(this.follow){this.onMove=e=>{const r=canvas.getBoundingClientRect();const x=((e.clientX??0)-(r.left+r.width/2))/innerWidth,y=((e.clientY??0)-(r.top+r.height/2))/innerHeight;this.ptr=[Math.max(-1,Math.min(1,x*2)),Math.max(-1,Math.min(1,y*2))]};addEventListener('pointermove',this.onMove,{passive:true})}
  this.io=new IntersectionObserver(es=>{this.vis=es[0].isIntersecting;if(this.vis)this.loop()});this.io.observe(canvas)}
 set(mood){if(mood==='happy'&&this.mood==='happy'&&(performance.now()-this.t0)<1500)return;
  this.mood=mood;this.t0=performance.now();this.act=null;
  if(mood==='celebrate'){this.cv.classList.remove('jump');void this.cv.offsetWidth;this.cv.classList.add('jump')}this.loop()}
 targets(t,dt){const m=this.mood,e=(performance.now()-this.t0)/1000;let T;
  const s=SEQ[m];
  if(s){T=evalSeq(s,e);if(s.tremble&&e>s.tremble[0]&&e<s.tremble[1])T.tilt+=.006*Math.sin(e*34),T.lift+=.002*Math.sin(e*27);
   if(s.end==='back'&&e>s.kf[s.kf.length-1][0]){this.mood='idle';this.t0=performance.now()}}
  else{T={...P0};T.tilt=.02*Math.sin(t*.55);T.lift=.004*Math.sin(t*1.3);
   this.nextAct-=dt;if(!this.act&&this.nextAct<0){this.act={k:IDLE_KEYS[Math.random()*IDLE_KEYS.length|0],e:0};this.nextAct=3+Math.random()*4}
   if(this.act){this.act.e+=dt;const A=IDLE[this.act.k];if(this.act.e>=A.d)this.act=null;else{const o=A.f(this.act.e);for(const k in o)T[k]+=o[k]}}
   if(this.ptr){T.tilt+=-this.ptr[1]*.06;T.shx+=this.ptr[0]*-.006;T.lx+=this.ptr[0]*.005;T.ly+=this.ptr[1]*.004}}
  T.breath+=.012*Math.sin(t*1.7)+(m==='sad'?.008*Math.sin(t*.9):0);
  // piscar espontâneo (menos quando os olhos já estão fechados)
  this.nextBlink-=dt;if(this.nextBlink<0){this.ev.blink=0;this.nextBlink=2+Math.random()*3.5;if(Math.random()<.2)this.nextBlink=.25}
  if(this.ev.blink!=null){this.ev.blink+=dt;const b=this.ev.blink/.14;T.blink=Math.max(T.blink,b<1?b:b<2?2-b:0);if(b>=2)this.ev.blink=null}
  return T}
 loop(){if(!this.ok||this.raf)return;let last=performance.now();
  const step=now=>{this.raf=null;if(!this.vis&&this.vis!==undefined)return;const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
   const T=this.reduced?{...P0}:this.targets(t,dt);const k=1-Math.pow(.00002,dt);
   for(const key of KEYS){const kk=key==='blink'?1:k;this.p[key]+=(T[key]-this.p[key])*kk}
   this.draw();if(!this.reduced)this.raf=requestAnimationFrame(step)};this.raf=requestAnimationFrame(step)}
 draw(){const gl=this.gl,c=this.cv,d=Math.min(2,devicePixelRatio||1);const w=Math.round(c.clientWidth*d),h=Math.round(c.clientHeight*d);
  if(c.width!==w||c.height!==h){c.width=w;c.height=h}gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);const p=this.p,u=this.u;
  for(const k of ['tilt','lift','shx','hsc','earB','earF','breath'])gl.uniform1f(u[k],p[k]);gl.uniform1f(u.blink,Math.min(1,Math.max(0,p.blink)));gl.uniform2f(u.look,p.lx,p.ly);
  gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}
 pose(o){this.p={...P0,...o};this.draw()}
 destroy(){this.io?.disconnect();if(this.onMove)removeEventListener('pointermove',this.onMove);cancelAnimationFrame(this.raf);const x=this.gl?.getExtension('WEBGL_lose_context');x&&x.loseContext()}
}
window.Guara=Guara;
})();
