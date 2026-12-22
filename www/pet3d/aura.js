// Aura de energia da raposinha: chamas em camadas (atrás e na frente), anel no chão, faíscas e, no nível máximo, raios.
import * as THREE from 'three';

export const LEVELS=[
 {n:'Curioso',      rim:'#dfe7ea',core:'#ffffff',h:.85,k:.55,sp:10,bolt:0},
 {n:'Observador',   rim:'#3fe07a',core:'#d9ffe6',h:.92,k:.65,sp:14,bolt:0},
 {n:'Explorador',   rim:'#25d8ff',core:'#e2fbff',h:1.0,k:.72,sp:18,bolt:0},
 {n:'Naturalista',  rim:'#3b6dff',core:'#dbe5ff',h:1.06,k:.8,sp:22,bolt:0},
 {n:'Carlos Chagas',rim:'#9b45ff',core:'#efe0ff',h:1.12,k:.86,sp:28,bolt:0},
 {n:'Bertha Lutz',  rim:'#ff3fa6',core:'#ffe0f1',h:1.18,k:.92,sp:34,bolt:0},
 {n:'Darwin',       rim:'#ff2a2a',core:'#ffd9c9',h:1.24,k:1,  sp:40,bolt:0},
 {n:'Marie Curie',  rim:'#ff7a12',core:'#ffe6c4',h:1.3, k:1.06,sp:48,bolt:0},
 {n:'Johanna Döbereiner',rim:'#ffc400',core:'#fff6cc',h:1.36,k:1.12,sp:56,bolt:0},
 {n:'Einstein',     rim:'#ffd84a',core:'#ffffff',h:1.45,k:1.2,sp:70,bolt:1},
];

const VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const NOISE=`
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*vn(p);p*=2.03;a*=.5;}return s;}`;
// chama: silhueta de gota com línguas de fogo separadas que sobem; interior translúcido e borda viva
const FS=`precision highp float;varying vec2 vUv;uniform float t,amt,front,seed,glow;uniform vec3 rim,core;${NOISE}
void main(){float x=(vUv.x-.5)*2.,y=vUv.y;
 float yy=y-fbm(vec2(x*3.+seed,y*2.-t*3.))*.18;
 float w=.92*smoothstep(-.02,.16,yy)*(1.-smoothstep(.28,1.02,yy)*.92);
 float tongues=.55+.65*vn(vec2(x*6.5+seed,yy*2.2-t*5.5));
 w*=mix(1.,tongues,smoothstep(.25,.75,yy));
 float d=abs(x)/max(w,.001);
 float shape=1.-d;
 float a=smoothstep(0.,.12,shape);
 float edge=1.-smoothstep(.0,.55,shape);
 float flick=.75+.25*vn(vec2(x*4.+seed,y*5.-t*7.));
 vec3 c=mix(core,rim,clamp(edge*1.2,0.,1.));
 float alpha=a*mix(.38,.9,edge)*flick*(1.-.35*smoothstep(.5,1.,y));
 if(glow>.5){alpha=smoothstep(-.35,.6,shape)*.35;c=rim;}
 if(front>.5){alpha*=smoothstep(.45,.8,abs(x))*(1.-smoothstep(.15,.45,y))*.9;}
 gl_FragColor=vec4(c,alpha*amt);}`;
const RING=`precision highp float;varying vec2 vUv;uniform float t,amt;uniform vec3 rim;${NOISE}
void main(){vec2 q=vUv*2.-1.;float r=length(q);float ang=atan(q.y,q.x);
 float ring=smoothstep(.55,.8,r)*(1.-smoothstep(.8,1.,r));float glow=(1.-smoothstep(0.,1.,r))*.45;
 float rays=pow(vn(vec2(ang*6.,t*3.)),3.)*(1.-smoothstep(.3,1.,r));
 gl_FragColor=vec4(rim*(1.3),(ring*.9+glow+rays*.8)*amt);}`;

export function makeAura(scene,pet,cam){
  const g=new THREE.Group();g.visible=false;scene.add(g);
  const U=()=>({t:{value:0},amt:{value:0},front:{value:0},glow:{value:0},seed:{value:Math.random()*10},rim:{value:new THREE.Color()},core:{value:new THREE.Color()}});
  const mat=(u,fs,add)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:fs,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,side:THREE.DoubleSide});
  const layers=[];
  // camadas atrás (maiores) e na frente (bordas); billboard virado para a câmera
  for(const [fr,s,dz,seed,gl] of [[0,1.35,-.5,2,1],[0,1.12,-.42,1,0],[0,.9,-.36,4.2,0],[1,1.02,.4,7.7,0]]){
    const u=U();u.front.value=fr;u.seed.value=seed;u.glow.value=gl;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat(u,FS,gl));m.userData={s,dz,u};m.renderOrder=fr?3:1;g.add(m);layers.push(m)}
  const ru={t:{value:0},amt:{value:0},rim:{value:new THREE.Color()}};
  const ring=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat(ru,RING,1));ring.rotation.x=-Math.PI/2;ring.position.y=.012;ring.renderOrder=0;g.add(ring);
  // faíscas
  const NS=90,pos=new Float32Array(NS*3),life=new Float32Array(NS),vel=[];
  const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const pm=new THREE.PointsMaterial({size:.035,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:0xffffff});
  const pts=new THREE.Points(pg,pm);pts.frustumCulled=false;g.add(pts);
  for(let i=0;i<NS;i++){vel.push(new THREE.Vector3());life[i]=-1}
  // raios (nível máximo)
  const bolts=[];for(let i=0;i<4;i++){const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*3),3));
    const l=new THREE.Line(bg,new THREE.LineBasicMaterial({color:0xcfe8ff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));l.visible=false;l.frustumCulled=false;g.add(l);bolts.push(l)}
  const light=new THREE.PointLight(0xffffff,0,3,1.5);g.add(light);
  let L=LEVELS[0],lvl=0,amt=0,want=0,t=0,box={h:1,w:.9,cy:.5};
  function setLevel(i){lvl=Math.max(0,Math.min(LEVELS.length-1,i));L=LEVELS[lvl];
    for(const m of layers){m.userData.u.rim.value.set(L.rim);m.userData.u.core.value.set(L.core)}
    ru.rim.value.set(L.rim);pm.color.set(L.core);light.color.set(L.rim)}
  function measure(fox){const b=new THREE.Box3().setFromObject(fox,true);const s=b.getSize(new THREE.Vector3());box={h:s.y||1,w:Math.max(.5,s.x)||.6,cy:(b.min.y+b.max.y)/2}}
  function spawn(i){const a=Math.random()*Math.PI*2,r=(.3+Math.random()*.6)*box.w*L.h;
    pos[i*3]=Math.cos(a)*r;pos[i*3+1]=Math.random()*.2;pos[i*3+2]=Math.sin(a)*r*.7;
    vel[i].set((Math.random()-.5)*.1,.6+Math.random()*.9*L.k,(Math.random()-.5)*.1);life[i]=.6+Math.random()*.8}
  function bolt(l){const p=l.geometry.attributes.position.array;const a=Math.random()*Math.PI*2,r=box.w*.45*L.h;
    let x=Math.cos(a)*r,y=Math.random()*box.h*.4,z=Math.sin(a)*r*.6;for(let k=0;k<8;k++){p[k*3]=x;p[k*3+1]=y;p[k*3+2]=z;x+=(Math.random()-.5)*.12;y+=.08+Math.random()*.1;z+=(Math.random()-.5)*.08}
    l.geometry.attributes.position.needsUpdate=true;l.visible=true;l.userData.t=.08+Math.random()*.08}
  function update(dt){t+=dt;amt+= (want-amt)*Math.min(1,dt*(want>amt?5:3));
    g.visible=amt>.01;if(!g.visible)return;
    g.position.copy(pet.position);
    const q=new THREE.Quaternion();cam.getWorldQuaternion(q);
    const toCam=cam.position.clone().sub(pet.position).setY(0).normalize();
    const H=box.h*1.3*L.h,W=box.w*2.0*L.h;
    for(const m of layers){const u=m.userData;m.quaternion.copy(q);m.scale.set(W*u.s,H*u.s,1);
      m.position.copy(toCam).multiplyScalar(u.dz).setY(H*u.s*.5-.06);
      u.u.t.value=t*(1+lvl*.06);u.u.amt.value=amt*Math.min(1,.55+L.k*.45)}
    ring.scale.setScalar(W*1.25);ru.t.value=t;ru.amt.value=amt*.7;
    light.position.set(0,box.h*.6,0);light.intensity=amt*(2.5+lvl*.4);
    const nAct=Math.round(L.sp*amt);
    for(let i=0;i<NS;i++){if(life[i]>0){life[i]-=dt;pos[i*3]+=vel[i].x*dt;pos[i*3+1]+=vel[i].y*dt;pos[i*3+2]+=vel[i].z*dt;if(life[i]<=0)pos[i*3+1]=-9}
      else if(i<nAct&&Math.random()<dt*3)spawn(i);else if(life[i]<=0)pos[i*3+1]=-9}
    pg.attributes.position.needsUpdate=true;pm.opacity=amt;pm.size=.03+lvl*.002;
    for(const l of bolts){if(l.visible){l.userData.t-=dt;l.material.opacity=amt;if(l.userData.t<=0)l.visible=false}else if(L.bolt&&amt>.5&&Math.random()<dt*5)bolt(l)}
  }
  setLevel(0);
  return {g,setLevel,measure,update,on:(v=1)=>{want=v},off:()=>{want=0},get level(){return lvl},LEVELS};
}
