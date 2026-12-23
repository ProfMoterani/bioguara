// Cenários em 3D: chão com textura, céu em cúpula, névoa no horizonte e objetos distantes para dar profundidade.
import * as THREE from 'three';

function rng(s){return()=>{s=(s*16807)%2147483647;return(s-1)/2147483646}}
function canvasTex(size,draw,rep){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d');draw(g,size);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep,rep);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
// pintores de chão
const P={
  grama:(base,dark,light)=>(g,n)=>{const r=rng(7);g.fillStyle=base;g.fillRect(0,0,n,n);
    for(let i=0;i<5000;i++){g.strokeStyle=r()<.5?dark:light;g.globalAlpha=.25+r()*.4;const x=r()*n,y=r()*n,l=3+r()*7;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*3,y-l);g.stroke()}
    g.globalAlpha=1},
  terra:(base,a,b)=>(g,n)=>{const r=rng(11);g.fillStyle=base;g.fillRect(0,0,n,n);
    for(let i=0;i<2500;i++){g.fillStyle=r()<.5?a:b;g.globalAlpha=.2+r()*.4;g.beginPath();g.arc(r()*n,r()*n,.6+r()*2.2,0,7);g.fill()}
    for(let i=0;i<900;i++){g.strokeStyle='#a8b04a';g.globalAlpha=.5;const x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*4,y-4-r()*6);g.stroke()}g.globalAlpha=1},
  areia:(g,n)=>{const r=rng(5);g.fillStyle='#d9c48e';g.fillRect(0,0,n,n);
    for(let y=0;y<n;y+=9){g.strokeStyle='#c4ad74';g.globalAlpha=.35;g.beginPath();for(let x=0;x<=n;x+=8)g.lineTo(x,y+Math.sin(x*.05+y)*3);g.stroke()}
    for(let i=0;i<2500;i++){g.fillStyle=r()<.5?'#efe1b5':'#b49a62';g.globalAlpha=.4;g.fillRect(r()*n,r()*n,1.5,1.5)}g.globalAlpha=1},
  madeira:(g,n)=>{const r=rng(3);const w=n/6;for(let i=0;i<6;i++){g.fillStyle=['#b57a46','#a96f3d','#bd8350'][i%3];g.fillRect(i*w,0,w,n);
    for(let k=0;k<40;k++){g.strokeStyle='#8a5530';g.globalAlpha=.25;g.beginPath();const x=i*w+r()*w;g.moveTo(x,0);g.bezierCurveTo(x+4,n*.3,x-4,n*.6,x+2,n);g.stroke()}
    g.globalAlpha=1;g.fillStyle='#6e4224';g.fillRect(i*w,0,2,n);const off=(i%2)*n/2;g.fillRect(i*w,off,w,2)}},
  piso:(g,n)=>{const s=n/4;for(let i=0;i<4;i++)for(let j=0;j<4;j++){g.fillStyle=(i+j)%2?'#e8eef0':'#d5dfe3';g.fillRect(i*s,j*s,s,s)}
    g.strokeStyle='#b5c2c7';g.lineWidth=2;for(let i=0;i<=4;i++){g.beginPath();g.moveTo(i*s,0);g.lineTo(i*s,n);g.stroke();g.beginPath();g.moveTo(0,i*s);g.lineTo(n,i*s);g.stroke()}},
  neve:(g,n)=>{const r=rng(21);g.fillStyle='#eef4fa';g.fillRect(0,0,n,n);
    for(let i=0;i<1800;i++){g.fillStyle=r()<.5?'#ffffff':'#d6e2ee';g.globalAlpha=.6;g.beginPath();g.arc(r()*n,r()*n,.6+r()*2,0,7);g.fill()}g.globalAlpha=1},
  noite:(g,n)=>{const r=rng(31);g.fillStyle='#3a3350';g.fillRect(0,0,n,n);
    for(let i=0;i<4000;i++){g.strokeStyle=r()<.5?'#2a2440':'#4a4266';g.globalAlpha=.5;const x=r()*n,y=r()*n;g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*3,y-3-r()*5);g.stroke()}g.globalAlpha=1},
  lua:(g,n)=>{const r=rng(9);g.fillStyle='#8d8f96';g.fillRect(0,0,n,n);
    for(let i=0;i<3000;i++){g.fillStyle=r()<.5?'#a4a6ad':'#74767d';g.globalAlpha=.35;g.fillRect(r()*n,r()*n,1.5,1.5)}
    for(let i=0;i<14;i++){const x=r()*n,y=r()*n,rr=6+r()*22;const gr=g.createRadialGradient(x,y,rr*.2,x,y,rr);gr.addColorStop(0,'#6a6c73');gr.addColorStop(.8,'#7d7f86');gr.addColorStop(1,'#b3b5bb');
      g.globalAlpha=.7;g.fillStyle=gr;g.beginPath();g.arc(x,y,rr,0,7);g.fill()}g.globalAlpha=1},
};
const ENV={
  ceu:{sky:['#4a9be8','#bfe3ff'],fog:'#cfe9fb',hemi:['#ffffff','#7da35f'],ground:P.grama('#6fae4b','#4f8a35','#9fd06a'),rep:10,props:'campo'},
  floresta:{sky:['#5d9bd1','#d6ecd9'],fog:'#bcd9c0',hemi:['#f0fff0','#3f6b33'],ground:P.grama('#4f8f3a','#356b27','#7cb553'),rep:10,props:'mata'},
  cerrado:{sky:['#69a6e0','#fbe3b2'],fog:'#f2dcb0',hemi:['#fff4dd','#a1843f'],ground:P.terra('#b8955a','#9c7744','#d2b27a'),rep:9,props:'cerrado'},
  mar:{sky:['#05375e','#1b86a8'],fog:'#1c7f9e',hemi:['#9be7ff','#2a5a6a'],ground:P.areia,rep:8,props:'mar',fogNear:3.5,fogFar:11},
  aula:{sky:['#f3ead8','#f3ead8'],fog:'#efe4cf',hemi:['#fffaf0','#a08060'],ground:P.madeira,rep:11,props:'aula',room:'#f1e6cf'},
  lab:{sky:['#e6f0f3','#e6f0f3'],fog:'#dde9ed',hemi:['#ffffff','#9fb2b8'],ground:P.piso,rep:14,props:'lab',room:'#e9f1f3'},
  natal:{sky:['#24346b','#c9b6d8'],fog:'#c4bfd8',hemi:['#e8eeff','#c9d6e6'],ground:P.neve,rep:9,props:'natal'},
  pascoa:{sky:['#7cc2f2','#fde8f1'],fog:'#f4e4ee',hemi:['#fffaf4','#86b85c'],ground:P.grama('#86c45a','#62a23e','#b7e07c'),rep:10,props:'pascoa'},
  bruxas:{sky:['#12081f','#4a2a5e'],fog:'#3a2350',hemi:['#b9a3ff','#2a1e3a'],ground:P.noite,rep:9,props:'bruxas',fogNear:5,fogFar:14},
  junina:{sky:['#0d1640','#3b3f7a'],fog:'#2d2f5a',hemi:['#ffd9a8','#5a4630'],ground:P.terra('#8a6a3e','#6e532e','#a5824f'),rep:9,props:'junina',fogNear:6,fogFar:16},
  espaco:{sky:['#02030a','#121633'],fog:'#0b0e22',hemi:['#c9d4ff','#3a3d48'],ground:P.lua,rep:7,props:'espaco',fogNear:7,fogFar:20},
};
const SKYV=`varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const SKYF=`varying vec3 vP;uniform vec3 top,hor;void main(){float h=clamp(vP.y,0.,1.);gl_FragColor=vec4(mix(hor,top,pow(h,.55)),1.);}`;

export function makeEnv(scene){
  const root=new THREE.Group();scene.add(root);
  const skyU={top:{value:new THREE.Color()},hor:{value:new THREE.Color()}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(30,32,16),new THREE.ShaderMaterial({uniforms:skyU,vertexShader:SKYV,fragmentShader:SKYF,side:THREE.BackSide,depthWrite:false,fog:false}));
  sky.renderOrder=-10;scene.add(sky);
  const gmat=new THREE.MeshStandardMaterial({roughness:.95,metalness:0});
  const ground=new THREE.Mesh(new THREE.CircleGeometry(16,64),gmat);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
  let props=new THREE.Group();root.add(props);const anim=[];let hemi=null;const cols=[];const col=(x,z,r,h=3)=>{if(Math.hypot(x,z)<7)cols.push({x,z,r,h})};
  const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.9,flatShading:true},o));
  const ring=(n,r0,r1,f)=>{const r=rng(n*13+1);for(let i=0;i<n;i++){const a=r()*Math.PI*2,d=r0+r()*(r1-r0);f(Math.cos(a)*d,Math.sin(a)*d,r)}};
  function tree(x,z,s,leaf='#3f8a3a',trunk='#7a5232'){const t=new THREE.Group();
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(.06*s,.09*s,.7*s,6),M(trunk));tr.position.y=.35*s;t.add(tr);
    const l=new THREE.Mesh(new THREE.IcosahedronGeometry(.45*s,0),M(leaf));l.position.y=.95*s;t.add(l);
    const l2=new THREE.Mesh(new THREE.IcosahedronGeometry(.32*s,0),M(leaf));l2.position.set(.2*s,1.25*s,.05*s);t.add(l2);
    t.position.set(x,0,z);t.traverse(o=>{if(o.isMesh)o.castShadow=true});props.add(t);col(x,z,.1*s)}
  function pine(x,z,s){const t=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.05*s,.07*s,.5*s,6),M('#6b4528'));tr.position.y=.25*s;t.add(tr);
    for(let k=0;k<3;k++){const c=new THREE.Mesh(new THREE.ConeGeometry((.5-k*.12)*s,.7*s,7),M('#2f6e3a'));c.position.y=(.6+k*.38)*s;t.add(c)}t.position.set(x,0,z);props.add(t);col(x,z,.4*s)}
  function rock(x,z,s,c='#8a8f94'){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.25*s,0),M(c));m.position.set(x,.1*s,z);m.scale.y=.6;m.rotation.y=x;props.add(m);col(x,z,.22*s,.25*s)}
  function hill(x,z,s,c){const m=new THREE.Mesh(new THREE.SphereGeometry(s,16,8,0,Math.PI*2,0,Math.PI/2),M(c,{flatShading:false}));m.position.set(x,-.1,z);m.scale.y=.35;props.add(m)}
  const builders={
    campo(){ring(10,9,14,(x,z,r)=>hill(x,z,2+r()*2.5,'#78b555'));ring(14,5.6,10,(x,z,r)=>tree(x,z,.9+r()*.8));ring(8,2.6,5,(x,z,r)=>rock(x,z,.5+r()*.6))},
    mata(){ring(40,5.6,14,(x,z,r)=>r()<.5?pine(x,z,1+r()*1.4):tree(x,z,1.1+r()*1.2,'#2f7a34'));ring(10,2.5,4,(x,z,r)=>rock(x,z,.6,'#6d7a66'))},
    cerrado(){ring(9,9,14,(x,z,r)=>hill(x,z,2+r()*2,'#c9a76a'));
      ring(16,5.4,12,(x,z,r)=>{const t=new THREE.Group();const s=.8+r()*.7;
        const tr=new THREE.Mesh(new THREE.CylinderGeometry(.05*s,.08*s,.8*s,5),M('#5a3a22'));tr.position.y=.4*s;tr.rotation.z=(r()-.5)*.5;t.add(tr);
        const l=new THREE.Mesh(new THREE.SphereGeometry(.4*s,7,5),M('#7f9a3c'));l.scale.y=.45;l.position.y=.85*s;t.add(l);t.position.set(x,0,z);props.add(t);col(x,z,.08*s)});
      ring(24,2.4,8,(x,z,r)=>{const m=new THREE.Mesh(new THREE.ConeGeometry(.12,.35+r()*.25,5),M('#b9b04c'));m.position.set(x,.17,z);props.add(m)})},
    mar(){ring(26,2.6,10,(x,z,r)=>{const h=.6+r()*1.4;const g=new THREE.Mesh(new THREE.CylinderGeometry(.03,.05,h,5,6),M(r()<.5?'#2e8b57':'#3fa36b'));g.position.set(x,h/2,z);g.userData.ph=r()*6;anim.push(o=>{g.rotation.z=Math.sin(o+g.userData.ph)*.15;g.rotation.x=Math.cos(o*.8+g.userData.ph)*.1});props.add(g)});
      ring(10,2.6,7,(x,z,r)=>rock(x,z,.6+r(),'#c07a8a'));
      const bg=new THREE.BufferGeometry(),N=120,p=new Float32Array(N*3);const r=rng(4);for(let i=0;i<N;i++){p[i*3]=(r()-.5)*8;p[i*3+1]=r()*4;p[i*3+2]=(r()-.5)*8}
      bg.setAttribute('position',new THREE.BufferAttribute(p,3));const b=new THREE.Points(bg,new THREE.PointsMaterial({color:0xdff7ff,size:.05,transparent:true,opacity:.7}));props.add(b);
      anim.push((o,dt)=>{for(let i=0;i<N;i++){p[i*3+1]+=dt*.35;if(p[i*3+1]>4)p[i*3+1]=0}bg.attributes.position.needsUpdate=true})},
    aula(){room('#f1e6cf','#d9c7a2');const lousa=new THREE.Mesh(new THREE.PlaneGeometry(3.2,1.4),M('#24523a',{flatShading:false}));lousa.position.set(0,1.5,-5.9);props.add(lousa);
      const moldura=new THREE.Mesh(new THREE.PlaneGeometry(3.4,1.6),M('#8a5a2b'));moldura.position.set(0,1.5,-5.92);props.add(moldura);
      for(const x of [-3.3,3.3])for(const z of [-3.9,3.9]){const d=new THREE.Group();const top=new THREE.Mesh(new THREE.BoxGeometry(.9,.05,.6),M('#c08a52'));top.position.y=.7;d.add(top);
        for(const [a,b] of [[-.4,-.25],[.4,-.25],[-.4,.25],[.4,.25]]){const l=new THREE.Mesh(new THREE.BoxGeometry(.04,.7,.04),M('#555'));l.position.set(a,.35,b);d.add(l)}d.position.set(x,0,z);props.add(d);col(x,z,.5,.75)}},
    lab(){room('#e9f1f3','#c9d8dd');const banc=new THREE.Mesh(new THREE.BoxGeometry(4,.9,.7),M('#f7fbfc'));banc.position.set(0,.45,-5.4);props.add(banc);
      const tampo=new THREE.Mesh(new THREE.BoxGeometry(4.1,.06,.8),M('#2b3a40'));tampo.position.set(0,.92,-5.4);props.add(tampo);
      const cores=['#46c0e0','#9bd35a','#f2a03d','#e05a8a'];cores.forEach((c,i)=>{const f=new THREE.Mesh(new THREE.ConeGeometry(.14,.32,12),M(c,{transparent:true,opacity:.8,flatShading:false}));f.position.set(-1.4+i*.9,1.12,-5.4);props.add(f)})},
    natal(){ring(22,5.6,13,(x,z,r)=>{pine(x,z,1+r()*1.2);const n=new THREE.Mesh(new THREE.ConeGeometry(.42*(1+r()*.2),.25,7),M('#ffffff'));n.position.set(x,1.35,z);props.add(n)});
      const cores=[0xff4040,0xffd23f,0x3fa9ff,0x5cff7a];const tree=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.3,6),M('#6b4528'));tr.position.y=.15;tree.add(tr);
      for(let k=0;k<4;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(.75-k*.15,.6,9),M('#2f7a3a'));c.position.y=.45+k*.33;tree.add(c)}
      const star=new THREE.Mesh(new THREE.OctahedronGeometry(.1),new THREE.MeshStandardMaterial({color:'#ffd23f',emissive:'#ffb300',emissiveIntensity:1.2}));star.position.y=1.65;tree.add(star);
      const bulbs=[];for(let k=0;k<26;k++){const h=.35+Math.random()*1.15,rad=(.72-(h-.3)*.42);const a=Math.random()*6.28;const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),new THREE.MeshStandardMaterial({color:cores[k%4],emissive:cores[k%4],emissiveIntensity:1}));b.position.set(Math.cos(a)*rad,h,Math.sin(a)*rad);tree.add(b);bulbs.push(b)}
      tree.position.set(-2.4,0,-2.6);props.add(tree);col(-2.4,-2.6,.75,2);anim.push(o=>bulbs.forEach((b,k)=>{b.material.emissiveIntensity=.4+.8*(Math.sin(o*3+k)>0?1:0)}));
      for(let k=0;k<4;k++){const pz=new THREE.Mesh(new THREE.BoxGeometry(.22,.18,.22),M(['#d62828','#1f8a3b','#2f6fd6','#ffcc1f'][k]));pz.position.set(-2.4+Math.cos(k*1.6)*.9,.09,-2.6+Math.sin(k*1.6)*.9+.6);props.add(pz);col(pz.position.x,pz.position.z,.15,.18)}
      snow(160)},
    pascoa(){ring(12,5.6,12,(x,z,r)=>tree(x,z,1+r()*.6,'#7cc45a'));
      const fc=['#ff6fa8','#ffd23f','#b07cff','#ff8a3d','#ffffff'];ring(90,1.8,9,(x,z,r)=>{const f=new THREE.Group();const st2=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.16,4),M('#3f8a3a'));st2.position.y=.08;f.add(st2);
        const fl=new THREE.Mesh(new THREE.SphereGeometry(.045,7,5),M(fc[Math.floor(r()*5)]));fl.scale.y=.5;fl.position.y=.17;f.add(fl);f.position.set(x,0,z);props.add(f)});
      const ec=['#ff9ec7','#9be3ff','#fff07a','#c7a4ff','#a7f2b0'];ring(12,1.8,4,(x,z,r)=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.07,14,10),M(ec[Math.floor(r()*5)],{flatShading:false}));e.scale.y=1.3;e.position.set(x,.09,z);e.rotation.z=(r()-.5)*.6;props.add(e);col(x,z,.06,.18)})},
    bruxas(){ring(14,5.6,13,(x,z,r)=>{const t=new THREE.Group();const tr=new THREE.Mesh(new THREE.CylinderGeometry(.04,.1,1.6*(1+r()),5),M('#241a2e'));tr.position.y=.8*(1+r());t.add(tr);
        for(let k=0;k<3;k++){const br=new THREE.Mesh(new THREE.CylinderGeometry(.015,.03,.6,4),M('#241a2e'));br.position.y=1+k*.3;br.rotation.z=(k%2?1:-1)*.9;br.position.x=(k%2?-.2:.2);t.add(br)}t.position.set(x,0,z);props.add(t)});
      const moon=new THREE.Mesh(new THREE.SphereGeometry(1.4,24,16),new THREE.MeshBasicMaterial({color:'#fff3c4',fog:false}));moon.position.set(8,9,-18);props.add(moon);
      const lights=[];ring(9,1.8,5,(x,z,r)=>{const g=new THREE.Group();const s=.7+r()*.6;const pk=new THREE.Mesh(new THREE.SphereGeometry(.16*s,16,10),M('#ff7a12',{flatShading:false}));pk.scale.y=.78;pk.position.y=.12*s;g.add(pk);
        const st2=new THREE.Mesh(new THREE.CylinderGeometry(.015*s,.02*s,.07*s,5),M('#4a6b2a'));st2.position.y=.25*s;g.add(st2);
        const face=new THREE.Mesh(new THREE.CircleGeometry(.07*s,3),new THREE.MeshBasicMaterial({color:'#ffd23f'}));face.position.set(0,.13*s,.155*s);g.add(face);
        const eyes=[-1,1].map(k=>{const e=new THREE.Mesh(new THREE.CircleGeometry(.03*s,3),new THREE.MeshBasicMaterial({color:'#ffd23f'}));e.position.set(k*.06*s,.19*s,.14*s);e.rotation.z=Math.PI;g.add(e);return e});
        g.position.set(x,0,z);g.lookAt(0,0,0);props.add(g);lights.push(face,...eyes);col(x,z,.16*s,.25*s)});
      anim.push(o=>lights.forEach((l,k)=>{l.material.color.setHSL(.13,1,.45+.15*Math.sin(o*6+k))}))},
    junina(){ring(10,6,13,(x,z,r)=>hill(x,z,2+r()*2,'#5a4a34'));
      const cores=['#ff3b3b','#ffd23f','#3fa9ff','#5cd65c','#ff7ad1','#ff8a1f'];
      for(let li=0;li<5;li++){const a=li/5*Math.PI*2,b=a+Math.PI*.9;const p1=new THREE.Vector3(Math.cos(a)*3.6,2.2,Math.sin(a)*3.6),p2=new THREE.Vector3(Math.cos(b)*3.6,2.2,Math.sin(b)*3.6);
        for(let k=0;k<=18;k++){const t=k/18;const p=p1.clone().lerp(p2,t);p.y-=Math.sin(t*Math.PI)*.45;
          const f=new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-.07,0,0),new THREE.Vector3(.07,0,0),new THREE.Vector3(0,-.16,0)]),new THREE.MeshBasicMaterial({color:cores[(k+li)%6],side:THREE.DoubleSide}));
          f.position.copy(p);f.lookAt(new THREE.Vector3(0,p.y,0));props.add(f)}}
      const fog=new THREE.Group();for(let k=0;k<6;k++){const l=new THREE.Mesh(new THREE.CylinderGeometry(.04,.05,.6,5),M('#6b4528'));l.rotation.z=1.2;l.rotation.y=k;l.position.y=.12;fog.add(l)}
      const fl=[];for(let k=0;k<3;k++){const f=new THREE.Mesh(new THREE.ConeGeometry(.18-k*.04,.5-k*.08,8),new THREE.MeshBasicMaterial({color:['#ff5a1f','#ff9a1f','#ffd23f'][k],transparent:true,opacity:.9}));f.position.y=.35;fog.add(f);fl.push(f)}
      const pl=new THREE.PointLight('#ff9a3d',3,5,1.5);pl.position.y=.6;fog.add(pl);fog.position.set(2.6,0,-2.4);props.add(fog);col(2.6,-2.4,.35,.8);
      anim.push(o=>{fl.forEach((f,k)=>{f.scale.set(1,1+.15*Math.sin(o*9+k*2),1);f.rotation.y=o*(1+k)});pl.intensity=2.5+.8*Math.sin(o*13)})},
    espaco(){ring(14,3,12,(x,z,r)=>rock(x,z,.5+r()*1.5,'#6f7178'));
      const sg=new THREE.BufferGeometry(),N=900,p=new Float32Array(N*3);const r=rng(2);for(let i=0;i<N;i++){const u=r()*Math.PI*2,v=r()*.95;p[i*3]=Math.cos(u)*Math.cos(v*1.5)*28;p[i*3+1]=Math.sin(v*1.5)*28+.5;p[i*3+2]=Math.sin(u)*Math.cos(v*1.5)*28}
      sg.setAttribute('position',new THREE.BufferAttribute(p,3));props.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.08,sizeAttenuation:true,fog:false})));
      const terra=new THREE.Mesh(new THREE.SphereGeometry(1.6,32,16),new THREE.MeshStandardMaterial({color:'#2f6fd6',emissive:'#0b2a66',roughness:.6,fog:false}));terra.position.set(-9,6,-16);props.add(terra);
      const nuv=new THREE.Mesh(new THREE.SphereGeometry(1.63,32,16),new THREE.MeshStandardMaterial({color:'#ffffff',transparent:true,opacity:.35,fog:false}));nuv.position.copy(terra.position);props.add(nuv);
      anim.push(o=>{terra.rotation.y=o*.05})},
  };
  function snow(N){const g=new THREE.BufferGeometry(),p=new Float32Array(N*3);for(let i=0;i<N;i++){p[i*3]=(Math.random()-.5)*9;p[i*3+1]=Math.random()*4;p[i*3+2]=(Math.random()-.5)*9}
    g.setAttribute('position',new THREE.BufferAttribute(p,3));props.add(new THREE.Points(g,new THREE.PointsMaterial({color:0xffffff,size:.045,transparent:true,opacity:.9})));
    anim.push((o,dt)=>{for(let i=0;i<N;i++){p[i*3+1]-=dt*.35;p[i*3]+=Math.sin(o+i)*dt*.05;if(p[i*3+1]<0)p[i*3+1]=4}g.attributes.position.needsUpdate=true})}
  function room(wall,base){const w=new THREE.Mesh(new THREE.CylinderGeometry(6,6,4,40,1,true),M(wall,{side:THREE.BackSide,flatShading:false}));w.position.y=2;props.add(w);
    const r=new THREE.Mesh(new THREE.CylinderGeometry(6.02,6.02,.5,40,1,true),M(base,{side:THREE.BackSide,flatShading:false}));r.position.y=.25;props.add(r)}
  function set(id,hemiLight){const e=ENV[id]||ENV.ceu;hemi=hemiLight;
    root.remove(props);props.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()});props=new THREE.Group();root.add(props);anim.length=0;cols.length=0;
    skyU.top.value.set(e.sky[0]);skyU.hor.value.set(e.sky[1]);
    scene.fog=new THREE.Fog(e.fog,e.fogNear||(e.room?6:5),e.fogFar||(e.room?18:15));
    if(gmat.map)gmat.map.dispose();gmat.map=canvasTex(512,e.ground,e.rep);gmat.needsUpdate=true;
    if(hemi){hemi.color.set(e.hemi[0]);hemi.groundColor.set(e.hemi[1])}
    builders[e.props]&&builders[e.props]();
    props.traverse(o=>{if(o.isMesh&&!o.material.transparent){o.castShadow=true;o.receiveShadow=true}})}
  let tt=0;function update(dt){tt+=dt;for(const f of anim)f(tt,dt)}
  return {set,update,ground,get colliders(){return cols}};
}

export const ENV_SWATCH={ceu:'linear-gradient(#4a9be8,#bfe3ff 60%,#6fae4b 60%)',floresta:'linear-gradient(#5d9bd1,#d6ecd9 55%,#2f7a34 55%)',cerrado:'linear-gradient(#69a6e0,#fbe3b2 60%,#b8955a 60%)',
 mar:'linear-gradient(#05375e,#1b86a8 65%,#d9c48e 65%)',aula:'linear-gradient(#f1e6cf 60%,#b57a46 60%)',lab:'linear-gradient(#e9f1f3 60%,#cfdde2 60%)',espaco:'linear-gradient(#02030a,#121633 60%,#8d8f96 60%)',
 natal:'linear-gradient(#24346b,#c9b6d8 60%,#eef4fa 60%)',pascoa:'linear-gradient(#7cc2f2,#fde8f1 60%,#86c45a 60%)',bruxas:'linear-gradient(#12081f,#4a2a5e 60%,#3a3350 60%)',junina:'linear-gradient(#0d1640,#3b3f7a 60%,#8a6a3e 60%)'};
