// Itens extras criados em tempo real: fantasias (Ninja, Lutador, Pirata, Herói) e itens de datas especiais.
// Roupas: cópias das cascas de roupa já ajustadas ao corpo, com padrões desenhados por shader.
// Chapéus e acessórios: cópias dos chapéus que já encaixam na cabeça + peças novas presas aos ossos.
import * as THREE from 'three';

export const EXTRA_SHOP=[
 // Fantasias
 {id:'X_ninja_faixa',cat:'fantasia',slot:'cabeca',n:'Faixa ninja',p:30,pack:'Ninja'},
 {id:'X_ninja_traje',cat:'fantasia',slot:'corpo',n:'Traje ninja',p:50,pack:'Ninja'},
 {id:'X_ninja_lenco',cat:'fantasia',slot:'pescoco',n:'Lenço ninja',p:20,pack:'Ninja'},
 {id:'X_lut_faixa',cat:'fantasia',slot:'cabeca',n:'Faixa de lutador',p:30,pack:'Lutador'},
 {id:'X_lut_quimono',cat:'fantasia',slot:'corpo',n:'Quimono com faixa preta',p:60,pack:'Lutador'},
 {id:'X_pir_chapeu',cat:'fantasia',slot:'cabeca',n:'Chapéu de pirata',p:50,pack:'Pirata'},
 {id:'X_pir_tapa',cat:'fantasia',slot:'rosto',n:'Tapa-olho',p:25,pack:'Pirata'},
 {id:'X_pir_camisa',cat:'fantasia',slot:'corpo',n:'Camisa listrada de marujo',p:40,pack:'Pirata'},
 {id:'X_heroi_traje',cat:'fantasia',slot:'corpo',n:'Traje de herói Bioguará',p:70,pack:'Herói'},
 {id:'X_heroi_capa',cat:'fantasia',slot:'costas',n:'Capa dourada de herói',p:60,pack:'Herói'},
 // Datas especiais
 {id:'X_natal_gorro',cat:'festa',slot:'cabeca',n:'Gorro de Papai Noel',p:30,season:'natal'},
 {id:'X_natal_cachecol',cat:'festa',slot:'pescoco',n:'Cachecol natalino',p:25,season:'natal'},
 {id:'natal',cat:'festa',n:'Fundo: Natal na neve',p:40,bg:'natal',season:'natal'},
 // Fantasia de rena natalina (genérica)
 {id:'X_rena_chifres',cat:'festa',slot:'cabeca',n:'Chifres de rena',p:30,season:'natal'},
 {id:'X_rena_nariz',cat:'festa',slot:'rosto',n:'Nariz vermelho brilhante',p:20,season:'natal'},
 {id:'X_rena_traje',cat:'festa',slot:'corpo',n:'Roupa de rena natalina',p:50,season:'natal'},
 {id:'X_rena_sinos',cat:'festa',slot:'pescoco',n:'Coleira de sininhos',p:25,season:'natal'},
 {id:'X_festa_chapeu',cat:'festa',slot:'cabeca',n:'Chapéu de festa de Ano Novo',p:25,season:'ano'},
 {id:'X_pascoa_orelhas',cat:'festa',slot:'cabeca',n:'Orelhas de coelho',p:30,season:'pascoa'},
 {id:'pascoa',cat:'festa',n:'Fundo: Jardim de Páscoa',p:40,bg:'pascoa',season:'pascoa'},
 {id:'X_bruxa_chapeu',cat:'festa',slot:'cabeca',n:'Chapéu de bruxa',p:35,season:'bruxas'},
 {id:'X_bruxa_capa',cat:'festa',slot:'costas',n:'Capa roxa assustadora',p:35,season:'bruxas'},
 {id:'bruxas',cat:'festa',n:'Fundo: Noite das abóboras',p:40,bg:'bruxas',season:'bruxas'},
 {id:'X_junina_chapeu',cat:'festa',slot:'cabeca',n:'Chapéu de palha caipira',p:30,season:'junina'},
 {id:'X_junina_camisa',cat:'festa',slot:'corpo',n:'Camisa xadrez',p:35,season:'junina'},
 {id:'junina',cat:'festa',n:'Fundo: Arraiá',p:40,bg:'junina',season:'junina'},
];
export const EXTRA_CATS={fantasia:'Fantasias',festa:'Datas especiais'};

// ---------- épocas
function pascoa(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return new Date(y,mo-1,da)}
const D=(y,m,d)=>new Date(y,m-1,d);
function windows(s,y){ // [início, fim] da época no ano y
  if(s==='natal')return [D(y,12,1),D(y,12,25)];
  if(s==='ano')return [D(y,12,26),D(y+1,1,6)];
  if(s==='pascoa'){const p=pascoa(y);return [new Date(p.getTime()-14*864e5),new Date(p.getTime()+7*864e5)]}
  if(s==='bruxas')return [D(y,10,15),D(y,11,2)];
  if(s==='junina')return [D(y,6,1),D(y,7,31)];
}
export const SEASON_NAME={natal:'Natal',ano:'Ano Novo',pascoa:'Páscoa',bruxas:'Dia das Bruxas',junina:'Festa Junina'};
export function inSeason(s,now){for(const y of [now.getFullYear()-1,now.getFullYear()]){const [a,b]=windows(s,y);const end=new Date(b);end.setHours(23,59,59);if(now>=a&&now<=end)return true}return false}
export function nextStart(s,now){for(const y of [now.getFullYear(),now.getFullYear()+1]){const [a]=windows(s,y);if(a>now)return a}}
const MESES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
export function seasonEnd(s,now){for(const y of [now.getFullYear()-1,now.getFullYear()]){const [a,b]=windows(s,y);const end=new Date(b);end.setHours(23,59,59);if(now>=a&&now<=end)return b}} // o último dia vale inteiro, como em inSeason
export const fmtDia=d=>d.getDate()+' de '+MESES[d.getMonth()];
export const fmtMes=d=>MESES[d.getMonth()];

// ---------- materiais com padrão (posição de repouso do vértice no mundo => "rp")
function patternMat(glsl,{rough=.85,side=THREE.DoubleSide}={}){
  const m=new THREE.MeshStandardMaterial({color:0xffffff,roughness:rough,metalness:0,side});
  m.onBeforeCompile=sh=>{
    sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rp;varying vec3 vRp;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRp=rp;');
    sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vRp;\nfloat bnd(float v,float a,float b,float s){return smoothstep(a-s,a+s,v)-smoothstep(b-s,b+s,v);}\nfloat sdc(vec2 p,vec2 c,float r){return length(p-c)-r;}')
      .replace('#include <map_fragment>','#include <map_fragment>\n{vec3 P=vRp;vec3 col=vec3(1.);'+glsl+'\ndiffuseColor.rgb*=col;}')};
  m.customProgramCacheKey=()=>glsl;return m}
const C=h=>{const c=new THREE.Color(h);return `vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`};
// padrões (corpo horizontal: comprimento em z, cabeça para +z; peito em z≈0.33)
const PAT={
  ninja:`col=${C('#252b45')};col=mix(col,${C('#3a4366')},bnd(P.z,.02,.09,.004));
    float vx=abs(P.x)-(.36-P.z)*0.0;col=mix(col,${C('#151a2e')},bnd(abs(P.x)+(P.z-.33)*1.4,.0,.025,.004)*step(.22,P.z));`,
  quimono:`col=${C('#f6f4ee')};col=mix(col,${C('#171717')},bnd(P.z,.03,.085,.003));
    col=mix(col,${C('#d9d4c6')},bnd(abs(P.x)+(P.z-.35)*1.2,.0,.03,.004)*step(.2,P.z));`,
  marujo:`float s=step(.5,fract(P.y*30.));col=mix(${C('#f4f6fb')},${C('#1d3e8a')},s);`,
  heroi:`col=${C('#1f5fd1')};col=mix(col,${C('#ffcc1f')},bnd(P.z,.02,.06,.004));
    vec2 q=vec2(P.x,P.y-.31);float front=smoothstep(.27,.31,P.z);
    float paw=min(sdc(q,vec2(0.,-.015),.03),min(min(sdc(q,vec2(-.035,.028),.012),sdc(q,vec2(.035,.028),.012)),min(sdc(q,vec2(-.013,.045),.012),sdc(q,vec2(.013,.045),.012))));
    float disc=sdc(q,vec2(0.),.068);
    col=mix(col,${C('#ffcc1f')},front*(1.-smoothstep(0.,.004,disc)));col=mix(col,${C('#d62828')},front*(1.-smoothstep(0.,.003,paw)));`,
  xadrez:`float a=step(.5,fract(P.x*22.)),b=step(.5,fract((P.y+P.z*.3)*22.));col=mix(${C('#fbeeee')},${C('#c62828')},.45*a+.45*b);col=mix(col,${C('#8e1414')},a*b*.6);`,
  rena:`col=${C('#8a5631')};float fr=smoothstep(.25,.31,P.z);col=mix(col,${C('#ecd3a8')},fr*(1.-smoothstep(.06,.075,abs(P.x))));
    col=mix(col,${C('#c8102e')},bnd(P.z,.02,.06,.004));col=mix(col,${C('#ffffff')},bnd(P.z,.06,.075,.004));`,
  cachecol:`float s=fract((P.x*1.+P.y*.7)*14.);col=s<.33?${C('#d62828')}:s<.66?${C('#f6f6f6')}:${C('#1f8a3b')};`,
};
function addRP(mesh){ // posição de repouso em coordenadas de mundo para cada vértice
  const g=mesh.geometry,n=g.attributes.position.count,a=new Float32Array(n*3),v=new THREE.Vector3();
  for(let i=0;i<n;i++){if(mesh.isSkinnedMesh)mesh.getVertexPosition(i,v);else v.fromBufferAttribute(g.attributes.position,i);mesh.localToWorld(v);a[i*3]=v.x;a[i*3+1]=v.y;a[i*3+2]=v.z}
  g.setAttribute('rp',new THREE.BufferAttribute(a,3))}
const std=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75,metalness:0},o));

export function buildExtras({objs,model,fox,bones}){
  fox.skeleton.pose();model.updateMatrixWorld(true);
  const out={};
  // ---- roupas (cascas com esqueleto)
  const shell=(id,srcId,pat)=>{const src=objs[srcId];const g=src.geometry.clone();const m=new THREE.SkinnedMesh(g,patternMat(PAT[pat]));
    m.name=id;m.position.copy(src.position);m.quaternion.copy(src.quaternion);m.scale.copy(src.scale);m.frustumCulled=false;m.castShadow=true;
    src.parent.add(m);m.bind(src.skeleton,src.bindMatrix);m.updateMatrixWorld(true);addRP(m);out[id]=m};
  shell('X_ninja_traje','Acc_corpo_moletom','ninja');
  shell('X_lut_quimono','Acc_corpo_jaleco','quimono');
  shell('X_pir_camisa','Acc_corpo_camiseta','marujo');
  shell('X_heroi_traje','Acc_corpo_moletom','heroi');
  shell('X_junina_camisa','Acc_corpo_camiseta','xadrez');
  // ---- cópias recoloridas de itens rígidos
  const recolor=(id,srcId,map)=>{const src=objs[srcId];const c=src.clone(true);c.name=id;
    c.traverse(x=>{if(x.isMesh){const nm=x.material.name;const spec=map[nm];x.material=x.material.clone();
      if(spec&&spec.pat){x.material=patternMat(PAT[spec.pat]);x.updateMatrixWorld(true);x.geometry=x.geometry.clone();addRP(x)}
      else if(spec){x.material.color.set(spec);if(x.material.map){x.material.map=null}x.material.needsUpdate=true}}});
    src.parent.add(c);out[id]=c;return c};
  recolor('X_ninja_lenco','Acc_pescoco_bandana',{L_amarelo:'#20253a'});
  recolor('X_heroi_capa','Acc_costas_capa',{L_vermelho:'#ffc21f',L_dourado:'#d62828'});
  recolor('X_bruxa_capa','Acc_costas_capa',{L_vermelho:'#3b1d5e',L_dourado:'#ff8a1f'});
  recolor('X_natal_cachecol','Acc_pescoco_cachecol',{L_turquesa:{pat:'cachecol'},L_branco:'#ffffff'});
  // ---- cabeça
  const head=bones.head;const G=objs.Acc_cabeca_gorro,E=objs.Acc_cabeca_explorador;
  const gb=new THREE.Box3().setFromObject(G,true);const HC=new THREE.Vector3((gb.min.x+gb.max.x)/2,gb.min.y,(gb.min.z+gb.max.z)/2);const TOP=gb.max.y;
  const rimSrc=G.children.find(m=>m.material.name==='L_branco');const rb=new THREE.Box3().setFromObject(rimSrc,true);
  const holder=(id)=>{const h=new THREE.Group();h.name=id;head.add(h);out[id]=h;return h};
  const put=(h,mesh,pos,rot)=>{mesh.position.copy(pos);if(rot)mesh.rotation.set(...rot);mesh.castShadow=true;mesh.updateMatrixWorld(true);h.attach(mesh)};
  // faixas de cabeça: a borda do gorro (já ajustada) + nó e pontas atrás
  const rimGeo=(()=>{const g=rimSrc.geometry,pa=g.attributes.position,v=new THREE.Vector3();rimSrc.updateMatrixWorld(true);const ys=[];
    for(let i=0;i<pa.count;i++){v.fromBufferAttribute(pa,i);rimSrc.localToWorld(v);ys.push(v.y)}const lim=rb.min.y+.07;
    const idx=g.index?g.index.array:[...Array(pa.count).keys()];const keep=[];for(let t=0;t<idx.length;t+=3){if(ys[idx[t]]<lim&&ys[idx[t+1]]<lim&&ys[idx[t+2]]<lim)keep.push(idx[t],idx[t+1],idx[t+2])}
    const ng=g.clone();ng.setIndex(keep);return ng})();
  const band=(id,col)=>{const h=holder(id);const BY=.792,BR=.142;
    const t=new THREE.Mesh(new THREE.TorusGeometry(BR,.017,10,48),std(col));t.scale.set(1,1.18,1.6);
    put(h,t,new THREE.Vector3(HC.x,BY,HC.z+.01),[Math.PI/2+.36,0,0]);
    const back=new THREE.Vector3(HC.x,BY+.05,HC.z+.01-BR*1.18*.95);
    put(h,new THREE.Mesh(new THREE.SphereGeometry(.024,12,8),std(col)),back);
    for(const s of [-1,1]){const tl=new THREE.Mesh(new THREE.BoxGeometry(.032,.14,.007),std(col));put(h,tl,back.clone().add(new THREE.Vector3(s*.03,-.06,-.02)),[.5,0,s*.35])}};
  band('X_ninja_faixa','#2a3150');band('X_lut_faixa','#d62828');
  // gorro de Papai Noel
  {const h=recolor('X_natal_gorro','Acc_cabeca_gorro',{L_azul:'#d62828',L_branco:'#ffffff'});
   const tip=new THREE.Mesh(new THREE.ConeGeometry(.075,.2,20,1,true),std('#d62828',{side:THREE.DoubleSide}));
   const base=new THREE.Vector3(HC.x,TOP-.035,HC.z-.01);tip.geometry.translate(0,.1,0);
   const pr=new THREE.Group();pr.add(tip);const pom=new THREE.Mesh(new THREE.SphereGeometry(.035,16,10),std('#ffffff',{roughness:1}));pom.position.set(0,.2,0);pr.add(pom);
   pr.position.copy(base);pr.rotation.set(-1.75,0,.15);pr.updateMatrixWorld(true);h.attach(pr);pr.traverse(x=>{if(x.isMesh)x.castShadow=true})}
  // chapéu de bruxa: aba do chapéu de explorador + cone alto e torto
  {const h=recolor('X_bruxa_chapeu','Acc_cabeca_explorador',{L_bege:'#2b1840',L_marrom:'#ff8a1f'});const eb=new THREE.Box3().setFromObject(E,true);
   const top=new THREE.Vector3((eb.min.x+eb.max.x)/2,eb.max.y-.03,(eb.min.z+eb.max.z)/2);
   const g=new THREE.Group();const c1=new THREE.Mesh(new THREE.CylinderGeometry(.05,.1,.16,24),std('#2b1840'));c1.position.y=.08;g.add(c1);
   const c2=new THREE.Mesh(new THREE.ConeGeometry(.05,.16,20),std('#2b1840'));c2.position.set(0,.22,-.03);c2.rotation.x=-.5;g.add(c2);
   g.position.copy(top);g.rotation.x=-.25;g.updateMatrixWorld(true);h.attach(g)}
  // chapéu de palha caipira
  {const tex=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#e8c766';x.fillRect(0,0,128,128);
     for(let i=0;i<128;i+=8){x.fillStyle='rgba(150,110,40,.35)';x.fillRect(i,0,3,128);x.fillRect(0,i,128,3)}const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(4,4);t.colorSpace=THREE.SRGBColorSpace;return t})();
   const h=recolor('X_junina_chapeu','Acc_cabeca_explorador',{L_bege:'#ffffff',L_marrom:'#c62828'});
   h.traverse(x=>{if(x.isMesh&&x.material.color.getHexString()==='ffffff'){x.material.map=tex;x.material.needsUpdate=true}})}
  // orelhas de coelho
  {const h=holder('X_pascoa_orelhas');const arc=new THREE.Mesh(new THREE.TorusGeometry(.125,.009,8,32,Math.PI),std('#ff8fc4'));
   put(h,arc,new THREE.Vector3(HC.x,HC.y+.03,HC.z+.03));
   for(const s of [-1,1]){const e=new THREE.Group();const o=new THREE.Mesh(new THREE.SphereGeometry(.045,16,12),std('#ffffff'));o.scale.set(1,3.4,.45);e.add(o);
     const i=new THREE.Mesh(new THREE.SphereGeometry(.03,16,12),std('#ffb3d4'));i.scale.set(1,3.6,.3);i.position.z=.012;e.add(i);
     put(h,e,new THREE.Vector3(HC.x+s*.06,TOP+.11,HC.z+.04),[0,0,-s*.25])}}
  // chapéu de pirata (tricórnio): o chapéu de explorador (que já encaixa) com a aba levantada em três pontas
  {const h=recolor('X_pir_chapeu','Acc_cabeca_explorador',{L_bege:'#1a1a1a',L_marrom:'#d4a017'});
   h.traverse(x=>{if(!x.isMesh||x.material.color.getHexString()!=='1a1a1a')return;const g=x.geometry=x.geometry.clone();const pa=g.attributes.position;
     g.computeBoundingBox();const bb=g.boundingBox,cx=(bb.min.x+bb.max.x)/2,cz=(bb.min.z+bb.max.z)/2;let R=0;
     for(let i=0;i<pa.count;i++)R=Math.max(R,Math.hypot(pa.getX(i)-cx,pa.getZ(i)-cz));
     for(let i=0;i<pa.count;i++){const dx=pa.getX(i)-cx,dz=pa.getZ(i)-cz,r=Math.hypot(dx,dz);const k=(r-.58*R)/(.42*R);if(k<=0)continue;
       const a=Math.atan2(dz,dx);const up=Math.pow(k,1.4)*R*(.55+.45*Math.cos(3*(a-Math.PI/2)));pa.setY(i,pa.getY(i)+up);
       const pull=1+.18*k-.2*k*(1-Math.cos(3*(a-Math.PI/2)))/2;pa.setX(i,cx+dx*pull);pa.setZ(i,cz+dz*pull)}
     pa.needsUpdate=true;g.computeVertexNormals();x.material.side=THREE.DoubleSide;x.material.roughness=.6})}
  // tapa-olho: concha que cobre o olho direito inteiro + tira em diagonal pela cabeça
  {const h=holder('X_pir_tapa');const eye=model.getObjectByName('OlhoR');const eb=new THREE.Box3().setFromObject(eye,true);
   const ec=eb.getCenter(new THREE.Vector3()),er=Math.max(eb.max.x-eb.min.x,eb.max.y-eb.min.y)/2;
   const dir=new THREE.Vector3(-.42,.04,.91).normalize();
   const cap=new THREE.Mesh(new THREE.SphereGeometry(er*1.32,32,16,0,Math.PI*2,0,1.2),std('#121212',{roughness:.55}));
   cap.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);cap.scale.set(1.05,1,.95);put(h,cap,ec.clone().addScaledVector(dir,-er*.32));
   const edge=new THREE.Mesh(new THREE.TorusGeometry(er*1.32*Math.sin(1.2),.005,6,40),std('#3a3a3a'));
   edge.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),dir);put(h,edge,ec.clone().addScaledVector(dir,-er*.32+er*1.32*Math.cos(1.2)));
   const C=new THREE.Vector3(HC.x,ec.y+.07,HC.z-.02);const S=ec.clone().addScaledVector(dir,er*.55).add(new THREE.Vector3(-er*.9,er*.5,0));
   const u=S.clone().sub(C);const rad=u.length()*1.03;u.normalize();let w=new THREE.Vector3(.35,1,-.55).normalize();w.sub(u.clone().multiplyScalar(u.dot(w))).normalize();
   const nrm=new THREE.Vector3().crossVectors(u,w);const strap=new THREE.Mesh(new THREE.TorusGeometry(rad*.97,.0065,6,40,2.3),std('#121212'));
   strap.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u,w,nrm));put(h,strap,C)}
  // ---- fantasia de rena (cada peça isolada: se uma falhar, ela é retirada inteira e o pet continua funcionando)
  const safe=(id,fn)=>{try{fn()}catch(e){console.error('item',id,e);out[id]?.removeFromParent();delete out[id]}};
  safe('X_rena_traje',()=>shell('X_rena_traje','Acc_corpo_moletom','rena'));
  safe('X_rena_chifres',()=>{const h=holder('X_rena_chifres');const brown=std('#7a4a26',{roughness:.9});
   const arc=new THREE.Mesh(new THREE.TorusGeometry(.125,.01,8,32,Math.PI),std('#c8102e'));put(h,arc,new THREE.Vector3(HC.x,HC.y+.03,HC.z+.03));
   const tube=(pts,r)=>new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,r,8,false),brown);
   for(const s of [-1,1]){const g=new THREE.Group();const V=(x,y,z)=>new THREE.Vector3(s*x,y,z);
     g.add(tube([V(0,0,0),V(.03,.07,-.01),V(.07,.13,-.03),V(.1,.19,-.02)],.013));
     g.add(tube([V(.03,.07,-.01),V(.015,.12,.02),V(.02,.16,.04)],.009));
     g.add(tube([V(.065,.125,-.03),V(.06,.17,-.005),V(.07,.2,.01)],.008));
     g.add(tube([V(.08,.15,-.03),V(.13,.17,-.05),V(.15,.2,-.05)],.008));
     for(const m of [...g.children]){const tip=new THREE.Mesh(new THREE.SphereGeometry(m.geometry.parameters.radius,8,6),brown);const pt=m.geometry.parameters.path.getPoint(1);tip.position.copy(pt);g.add(tip)}
     g.scale.setScalar(.85);put(h,g,new THREE.Vector3(HC.x+s*.072,HC.y+.135,HC.z+.03),[0,0,0])}});
  safe('X_rena_nariz',()=>{fox.skeleton.pose();model.updateMatrixWorld(true);fox.skeleton.update();const pa=fox.geometry.attributes.position,v=new THREE.Vector3(),tip=new THREE.Vector3(0,0,-9);
   for(let i=0;i<pa.count;i++){fox.getVertexPosition(i,v);fox.localToWorld(v);if(v.y>.45&&v.y<.8&&Math.abs(v.x+.01)<.06&&v.z>tip.z)tip.copy(v)}
   if(tip.z<-8)throw new Error('focinho não encontrado');const h=holder('X_rena_nariz');
   const n=new THREE.Mesh(new THREE.SphereGeometry(.034,24,16),std('#e3121b',{roughness:.35,emissive:new THREE.Color('#ff2a2a'),emissiveIntensity:.55}));
   put(h,n,tip.clone().add(new THREE.Vector3(0,.004,.012)));
   const hl=new THREE.Mesh(new THREE.SphereGeometry(.009,10,8),new THREE.MeshBasicMaterial({color:0xffffff}));put(h,hl,tip.clone().add(new THREE.Vector3(.012,.022,.03)))});
  safe('X_rena_sinos',()=>{const src=objs.Acc_pescoco_medalha;const c=src.clone(true);c.name='X_rena_sinos';src.parent.add(c);out[c.name]=c;
   const ms=[];c.traverse(x=>{if(x.isMesh)ms.push(x)});ms.forEach((x,i)=>{x.material=x.material.clone();x.material.map=null;x.material.color.set(i===0?'#c8102e':'#e8b923');x.material.metalness=i===0?0:.6;x.material.roughness=i===0?.7:.35;x.material.needsUpdate=true;if(i>0)x.visible=false});
   c.updateMatrixWorld(true);const mb=new THREE.Box3().setFromObject(ms[1]||ms[0],true),mc=mb.getCenter(new THREE.Vector3());
   const gold=std('#e8b923',{metalness:.7,roughness:.3});
   for(const [dx,dy,dz] of [[0,.01,0],[-.06,.035,-.025],[.06,.035,-.025]]){const bell=new THREE.Group();const b=new THREE.Mesh(new THREE.SphereGeometry(.024,16,12),gold);bell.add(b);
     const slot=new THREE.Mesh(new THREE.BoxGeometry(.03,.004,.004),std('#3a2a10'));slot.position.set(0,-.006,.022);bell.add(slot);
     bell.position.copy(mc).add(new THREE.Vector3(dx,dy,dz));bell.updateMatrixWorld(true);c.attach(bell)}});
  safe('X_festa_chapeu',()=>{const h=holder('X_festa_chapeu');const g=new THREE.Group(); // chapéu de festa com listras douradas e pompom
   g.add(new THREE.Mesh(new THREE.ConeGeometry(.075,.2,28,1,true),std('#2f4fd1',{roughness:.6,side:THREE.DoubleSide})));
   for(const [y,r] of [[-.055,.056],[.0,.038],[.05,.019]]){const t=new THREE.Mesh(new THREE.TorusGeometry(r,.006,6,28),std('#ffd35a',{metalness:.5,roughness:.35}));t.rotation.x=Math.PI/2;t.position.y=y;g.add(t)}
   const pom=new THREE.Mesh(new THREE.SphereGeometry(.024,14,10),std('#ff5cc8',{roughness:.9}));pom.position.y=.105;g.add(pom);
   g.position.set(0,.1,0);const w=new THREE.Group();w.add(g);put(h,w,new THREE.Vector3(HC.x+.01,HC.y+.05,HC.z+.02),[-.12,0,-.18])});
  for(const [k,o] of Object.entries(out)){o.visible=false;o.traverse(x=>{if(x.isMesh){x.castShadow=true;x.frustumCulled=false}})}
  return out;
}
