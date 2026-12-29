import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {BG} from './cenarios.js';
import {makeAura,LEVELS} from './aura.js';
import {makeEnv,ENV_SWATCH} from './env.js';
import {EXTRA_SHOP,EXTRA_CATS,buildExtras,inSeason,nextStart,seasonEnd,fmtDia,fmtMes,SEASON_NAME} from './items.js';
const $=id=>document.getElementById(id);
const STAR='<svg viewBox="0 0 24 24"><path fill="#f5b301" d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 21l1.6-7L2 9.2l7.1-.6z"/></svg>';
// ================= catálogo da loja
const SHOP=[
 {id:'ceu',cat:'fundo',n:'Céu azul',p:0,bg:'ceu'},
 {id:'aula',cat:'fundo',n:'Sala de aula',p:30,bg:'aula'},
 {id:'cerrado',cat:'fundo',n:'Cerrado',p:40,bg:'cerrado'},
 {id:'floresta',cat:'fundo',n:'Floresta',p:40,bg:'floresta'},
 {id:'mar',cat:'fundo',n:'Fundo do mar',p:50,bg:'mar'},
 {id:'lab',cat:'fundo',n:'Laboratório',p:60,bg:'lab'},
 {id:'espaco',cat:'fundo',n:'Espaço',p:80,bg:'espaco'},
 {id:'Acc_cabeca_bone',cat:'chapeu',slot:'cabeca',n:'Boné',p:20},
 {id:'Acc_cabeca_festa',cat:'chapeu',slot:'cabeca',n:'Chapéu de festa',p:20},
 {id:'Acc_cabeca_gorro',cat:'chapeu',slot:'cabeca',n:'Gorro',p:30},
 {id:'Acc_cabeca_explorador',cat:'chapeu',slot:'cabeca',n:'Chapéu de explorador',p:40},
 {id:'Acc_cabeca_capelo',cat:'chapeu',slot:'cabeca',n:'Capelo de formatura',p:70},
 {id:'Acc_cabeca_coroa',cat:'chapeu',slot:'cabeca',n:'Coroa',p:120},
 {id:'Acc_corpo_camiseta',cat:'roupa',slot:'corpo',n:'Camiseta Bioguará',p:30},
 {id:'Acc_corpo_camisa10',cat:'roupa',slot:'corpo',n:'Camisa 10',p:40},
 {id:'Acc_corpo_moletom',cat:'roupa',slot:'corpo',n:'Moletom',p:50},
 {id:'Acc_corpo_jaleco',cat:'roupa',slot:'corpo',n:'Jaleco de cientista',p:80},
 {id:'Acc_pescoco_gravata',cat:'acessorio',slot:'pescoco',n:'Gravata-borboleta',p:20},
 {id:'Acc_pescoco_bandana',cat:'acessorio',slot:'pescoco',n:'Bandana',p:20},
 {id:'Acc_pescoco_cachecol',cat:'acessorio',slot:'pescoco',n:'Cachecol',p:30},
 {id:'Acc_rosto_oculos',cat:'acessorio',slot:'rosto',n:'Óculos de cientista',p:40},
 {id:'Acc_costas_mochila',cat:'acessorio',slot:'costas',n:'Mochila',p:50},
 {id:'Acc_pescoco_medalha',cat:'acessorio',slot:'pescoco',n:'Medalha',p:60},
 {id:'Acc_costas_capa',cat:'acessorio',slot:'costas',n:'Capa de herói',p:90},
 {id:'Toy_bola',cat:'brinquedo',slot:'brinquedo',n:'Bola',p:15,kind:'rola'},
 {id:'Toy_osso',cat:'brinquedo',slot:'brinquedo',n:'Osso de brinquedo',p:15,kind:'busca'},
 {id:'Toy_frisbee',cat:'brinquedo',slot:'brinquedo',n:'Frisbee',p:25,kind:'busca'},
 {id:'Toy_piao',cat:'brinquedo',slot:'brinquedo',n:'Pião',p:30,kind:'piao'},
 {id:'Toy_foguete',cat:'brinquedo',slot:'brinquedo',n:'Foguetinho',p:60,kind:'foguete'},
];
SHOP.push(...EXTRA_SHOP);
const IDS=new Set([...SHOP.map(i=>i.id),'Toy_tigela']);
const CATS={festa:'Datas especiais',fantasia:'Fantasias',chapeu:'Chapéus',roupa:'Roupas',acessorio:'Acessórios',brinquedo:'Brinquedos',fundo:'Fundos'};
let SIM=null;const today=()=>SIM?new Date(SIM):new Date();
// ================= estado (protótipo: salvo neste navegador)
const KEY='bioguara-pet3d-v2';
// dentro do app: pontos e itens ficam no progresso do aluno (o app expõe BGAPP); sozinho: neste navegador
const HOST=(()=>{try{return window.parent!==window&&window.parent.BGAPP?window.parent.BGAPP:null}catch(e){return null}})();
if(HOST)document.documentElement.classList.add('emb');
let st={pts:0,own:['ceu'],eq:{fundo:'ceu'},som:true};
if(HOST){const S=HOST.S();const p=S.pet3d||{};st={pts:S.pts||0,own:p.own||['ceu'],eq:p.eq||{fundo:'ceu'},som:p.som!==false}}
else{try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&typeof s.pts==='number')st=Object.assign(st,s)}catch(e){}}
const save=()=>{if(HOST){const S=HOST.S();S.pts=st.pts;S.pet3d={own:st.own,eq:st.eq,som:st.som};HOST.save();return}try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
function setPts(d){st.pts=Math.max(0,st.pts+d);$('ptsn').textContent=st.pts;const p=$('pts');p.classList.remove('pop');void p.offsetWidth;p.classList.add('pop');save()}
$('ptsn').textContent=st.pts;
let toastT;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>e.classList.remove('on'),2400)}
// ================= sons (sintetizados, sem arquivos)
let AC=null;
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state==='suspended')AC.resume();return AC}
function tone(f0,f1,dur,{type='sine',vol=.18,at=0,vib=0,attack=.01}={}){const a=ac();if(!a||!st.som)return;const t=a.currentTime+at;
  const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(Math.max(30,f1),t+dur);
  if(vib){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=vib;lg.gain.value=f0*.04;l.connect(lg);lg.connect(o.frequency);l.start(t);l.stop(t+dur)}
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+attack);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,{at=0,vol=.15,f=1200,q=1}={}){const a=ac();if(!a||!st.som)return;const t=a.currentTime+at;
  const b=a.createBuffer(1,Math.ceil(a.sampleRate*dur),a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const s=a.createBufferSource();s.buffer=b;const fl=a.createBiquadFilter();fl.type='bandpass';fl.frequency.value=f;fl.Q.value=q;const g=a.createGain();
  g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(fl);fl.connect(g);g.connect(a.destination);s.start(t)}
const SFX={
  latido:()=>{tone(700,1300,.12,{type:'triangle',vol:.2});tone(800,1500,.14,{type:'triangle',vol:.18,at:.16})},
  feliz:()=>{[0,.1,.2].forEach((d,i)=>tone(600+i*200,900+i*250,.1,{type:'triangle',vol:.16,at:d}))},
  riso:()=>{for(let i=0;i<6;i++)tone(900+Math.random()*300,1200,.07,{type:'triangle',vol:.14,at:i*.09})},
  ronrom:()=>{tone(110,100,1.0,{type:'sawtooth',vol:.05,vib:22,attack:.2});tone(220,200,1.0,{type:'sine',vol:.04,vib:22,attack:.2})},
  mastiga:()=>{for(let i=0;i<5;i++)noise(.06,{at:.15+i*.22,vol:.25,f:900+Math.random()*500,q:2})},
  passo:()=>noise(.04,{vol:.05,f:500,q:1.5}),
  quica:()=>tone(240,90,.14,{vol:.2}),
  rola:()=>noise(.5,{vol:.05,f:300,q:.8}),
  vupt:()=>noise(.35,{vol:.12,f:1800,q:.6}),
  triste:()=>{tone(620,380,.5,{type:'sine',vol:.14,vib:6});tone(500,300,.6,{type:'sine',vol:.1,at:.45,vib:6})},
  uivo:()=>{tone(480,820,.8,{vol:.14,vib:5,attack:.2});tone(820,600,1.2,{vol:.14,vib:5,at:.75})},
  compra:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,f,.18,{type:'triangle',vol:.14,at:i*.08}))},
  moeda:()=>{tone(988,988,.08,{type:'square',vol:.06});tone(1319,1319,.25,{type:'square',vol:.06,at:.08})},
  boceja:()=>tone(500,250,.9,{vol:.1,vib:4,attack:.2}),
  foguete:()=>{noise(1.4,{vol:.12,f:700,q:.5});tone(200,900,1.2,{type:'sawtooth',vol:.04})},
  piao:()=>tone(600,620,1.6,{type:'triangle',vol:.05,vib:14}),
  pop:()=>tone(400,900,.08,{vol:.12}),
  carga:()=>{tone(90,520,1.1,{type:'sawtooth',vol:.05,attack:.3});noise(1.2,{vol:.08,f:500,q:.6});tone(180,1040,1.1,{type:'triangle',vol:.05,attack:.3})},
  poder:()=>{noise(1.6,{vol:.16,f:300,q:.4});tone(60,45,1.5,{type:'sawtooth',vol:.08});[523,659,784].forEach((f,i)=>tone(f,f*1.01,1.4,{type:'triangle',vol:.05,at:i*.05,vib:7}))},
};
const SND={feliz:'feliz',comemorar:'latido',acenar:'latido',abanar:'feliz',cocegas:'riso',carinho:'ronrom',triste:'triste',uivar:'uivo',comer:'mastiga',cochilar:'boceja',brincar:'latido',curioso:'pop'};
function sfx(n){try{SFX[n]&&SFX[n]()}catch(e){}}
function somBtn(){$('som').textContent=st.som?'Som ligado':'Som desligado';$('som').setAttribute('aria-pressed',st.som)}
$('som').onclick=()=>{st.som=!st.som;save();somBtn();if(st.som)sfx('pop')};somBtn();
// ================= loja
let tab='festa',thumbs={};
function tabs(){$('tabs').innerHTML=Object.entries(CATS).map(([k,v])=>`<button data-t="${k}" aria-pressed="${k===tab}">${v}</button>`).join('');
  $('tabs').querySelectorAll('button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;tabs();items()})}
const eqOf=it=>it.bg?st.eq.fundo:st.eq[it.slot];
function items(){
  const list=SHOP.filter(i=>i.cat===tab);
  $('items').innerHTML=list.map(i=>{
    const own=st.own.includes(i.id),on=eqOf(i)===i.id;
    const img=i.bg?`<div class="sw" style="background:${ENV_SWATCH[i.bg]||'#ccc'}"></div>`:(thumbs[i.id]?`<img alt="" src="${thumbs[i.id]}">`:`<div class="sw"></div>`);
    const now=today(),open=!i.season||inSeason(i.season,now);
    const tag=i.season?(open?`<div class="tag on">${(()=>{const e=seasonEnd(i.season,now);return e?'Só até '+fmtDia(e):'Por tempo limitado'})()}</div>`:`<div class="tag">${SEASON_NAME[i.season]}</div>`):i.pack?`<div class="tag pk">${i.pack}</div>`:'';
    const btn=!own&&!open?`<button disabled>Volta em ${fmtMes(nextStart(i.season,now))}</button>`:!own?`<button class="buy" data-b="${i.id}" ${st.pts<i.p?'disabled':''}>Comprar</button>`:(on&&!i.bg?`<button data-u="${i.id}">Tirar</button>`:on?`<button disabled>Usando</button>`:`<button data-e="${i.id}">Usar</button>`);
    return `<div class="it${on?' on':''}${!own&&!open?' lock':''}">${img}${tag}<div class="n">${i.n}</div><div class="p">${i.p?STAR+i.p:'Grátis'}</div>${btn}</div>`}).join('');
  $('items').querySelectorAll('.sw svg').forEach(s=>{s.style.width='100%';s.style.height='100%';s.style.borderRadius='12px'});
  $('items').querySelectorAll('[data-b]').forEach(b=>b.onclick=()=>buy(b.dataset.b));
  $('items').querySelectorAll('[data-e]').forEach(b=>b.onclick=()=>equip(b.dataset.e));
  $('items').querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>unequip(b.dataset.u));
}
function buy(id){const i=SHOP.find(x=>x.id===id);if(!i)return;if(!model||(!i.bg&&!objs[id])){toast('Item indisponível agora');return}if(i.season&&!inSeason(i.season,today())){toast('Fora de época');return}if(st.pts<i.p){toast('Faltam '+(i.p-st.pts)+' pontos');return}
  setPts(-i.p);st.own.push(id);save();equip(id);toast(i.n+' é seu!');sfx('compra');act('abanar',{brief:2.2})}
function equip(id){const i=SHOP.find(x=>x.id===id);if(!i||(!i.bg&&!objs[id]))return;if(i.bg)st.eq.fundo=id;else st.eq[i.slot]=id;save();apply();items()}
function unequip(id){const i=SHOP.find(x=>x.id===id);delete st.eq[i.slot];save();apply();items()}
if($('licao'))$('licao').onclick=()=>{setPts(10);sfx('moeda');toast('Lição concluída com 100%: +10 pontos');act('comemorar');items()};
if($('demo'))$('demo').onclick=()=>{setPts(100);items();toast('+100 pontos de teste')};
if($('reset'))$('reset').onclick=()=>{st={pts:0,own:['ceu'],eq:{fundo:'ceu'},som:st.som};save();setPts(0);apply();items()};
tabs();items();
// ================= cena 3D
const stage=$('stage');
// celulares mais fracos (até 3 GB de RAM, ou sem informação de RAM e até 4 núcleos): menos resolução, sombras simples, 30 quadros/s
const LOW=navigator.deviceMemory?navigator.deviceMemory<=3:(navigator.hardwareConcurrency||8)<=4;
const renderer=new THREE.WebGLRenderer({antialias:!LOW,alpha:true,powerPreference:LOW?'low-power':'default'});
renderer.setPixelRatio(Math.min(devicePixelRatio,LOW?1:1.75));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.shadowMap.enabled=true;renderer.shadowMap.type=LOW?THREE.BasicShadowMap:THREE.PCFSoftShadowMap;
stage.insertBefore(renderer.domElement,$('fx'));
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(34,1,0.05,50);cam.position.set(1.5,1.55,3.1);
const ctl=new OrbitControls(cam,renderer.domElement);ctl.target.set(0,0.62,0);ctl.enablePan=false;ctl.minDistance=2.2;ctl.maxDistance=4.8;ctl.maxPolarAngle=Math.PI*0.46;ctl.minPolarAngle=Math.PI*0.2;ctl.enableDamping=true;
const hemiL=new THREE.HemisphereLight(0xffffff,0x9db38f,1.4);scene.add(hemiL);
const env=makeEnv(scene);
const sun=new THREE.DirectionalLight(0xffffff,2.2);sun.position.set(1.2,3.2,1.6);sun.castShadow=true;sun.shadow.mapSize.set(LOW?512:1024,LOW?512:1024);sun.shadow.radius=5;
Object.assign(sun.shadow.camera,{left:-2.2,right:2.2,top:2.2,bottom:-2.2});sun.shadow.bias=-.0005;scene.add(sun);

const ROUGH={Pelo:.85,Olho:.12,Palpebra:.8,Sobrancelha:.8};
const FOOT=0.499;                          // pés da raposa no Blender (z=-0.499) -> chão em y=0
const pet=new THREE.Group();scene.add(pet); // posição/rumo da raposa no chão
const world=new THREE.Group();scene.add(world); // brinquedos soltos no chão
const aura=makeAura(scene,pet,cam);
let mixer,actions={},cur,model,objs={},fox,headBone,jawBone,bowl,foodBits=[];
const fail=e=>{console.error(e);$('load').textContent='Não foi possível carregar o modelo.'};
const loadTex=f=>new Promise((ok,no)=>new THREE.TextureLoader().load(f,t=>{t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;ok(t)},undefined,no));
fetch('raposa.json').then(r=>{if(!r.ok)throw new Error('json '+r.status);
  const tot=+r.headers.get('content-length')||7500000;const rd=r.body.getReader();let got=0,parts=[];
  const pump=()=>rd.read().then(({done,value})=>{if(done)return new Blob(parts).text();parts.push(value);got+=value.length;$('load').textContent='Carregando a raposinha… '+Math.min(99,Math.round(got/tot*100))+'%';return pump()});
  return pump().then(t=>JSON.parse(t))}).then(async d=>{
  const texs={};for(const [mat,f] of Object.entries(d.maps))texs[mat]=await loadTex(f);
  const s=atob(d.glb),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);
  new GLTFLoader().parse(u.buffer,'',g=>start(g,texs),fail);
}).catch(fail);
function start(g,texs){
  model=g.scene;model.position.y=FOOT;pet.add(model);
  model.traverse(o=>{if(o.isMesh){const mt=o.material;o.castShadow=true;o.frustumCulled=false;
    if(texs[mt.name]){mt.map=texs[mt.name];mt.color.set(0xffffff)}
    if(ROUGH[mt.name]!==undefined){mt.metalness=0;mt.roughness=ROUGH[mt.name]}
    if(mt.name.startsWith('Roupa_')){mt.side=THREE.DoubleSide;mt.metalness=0;mt.roughness=.85}
    if(mt.metalness>0.5){mt.metalness=0.25;mt.roughness=0.3}
    if(mt.name==='L_vidro'){mt.transparent=true;mt.opacity=.35;mt.depthWrite=false}
    mt.needsUpdate=true}
    if(o.isBone&&o.name==='head')headBone=o;if(o.isBone&&o.name==='jaw')jawBone=o;
    if(IDS.has(o.name))objs[o.name]=o});
  fox=model.getObjectByName('Raposa');
  if(fox&&!fox.isMesh)fox=fox.children.find(c=>c.isMesh)||fox;
  model.updateMatrixWorld(true);
  // brinquedos: tira da hierarquia da raposa e põe no "mundo", com origem no centro da base
  for(const [k,o] of Object.entries(objs))if(k.startsWith('Toy_')){
    const b=new THREE.Box3().setFromObject(o),c=b.getCenter(new THREE.Vector3());
    const holder=new THREE.Group();holder.name=k;world.add(holder);
    o.updateWorldMatrix(true,true);const m=o.matrixWorld.clone();holder.add(o);o.matrix.copy(new THREE.Matrix4().makeTranslation(-c.x,-b.min.y,-c.z).multiply(m));o.matrix.decompose(o.position,o.quaternion,o.scale);
    holder.userData.r=Math.max(b.max.x-b.min.x,b.max.z-b.min.z)/2;holder.userData.h=b.max.y-b.min.y;
    if(k==='Toy_bola'){const h0=b.max.y-b.min.y,spin=new THREE.Group();spin.name='spin';spin.position.y=h0/2;o.position.y-=h0/2;spin.add(o);holder.add(spin); // gira em torno do centro da bola
      const S=1.6;holder.scale.setScalar(S);holder.userData.r*=S;holder.userData.h*=S}objs[k]=holder}
  bowl=objs['Toy_tigela'];
  mixer=new THREE.AnimationMixer(model);
  for(const c of g.animations)actions[c.name]=mixer.clipAction(c);
  mixer.addEventListener('finished',onFinish);
  measureEat();Object.assign(objs,buildExtras({objs,model,fox,bones:{head:headBone}}));
  {const gone=new Set();for(let k=SHOP.length-1;k>=0;k--){const i=SHOP[k];if(!i.bg&&!objs[i.id]){console.error('item sem modelo, fora da loja:',i.id);gone.add(i.id);SHOP.splice(k,1)}} // nunca vender o que não aparece
   for(const k in st.eq)if(gone.has(st.eq[k]))delete st.eq[k]}makeThumbs();apply();buttons();aura.measure(fox);if($('aurabtn'))$('aurabtn').disabled=false;
  $('load').remove();act('parado');brain.next=2;
}
// focinho (ponto no espaço da malha) -> mundo, usando o osso da cabeça
const NOSE=new THREE.Vector3(-0.003,0.093,0.491);
function bonePoint(bone,pLocalMesh){
  const sk=fox.skeleton,i=sk.bones.indexOf(bone);
  const v=pLocalMesh.clone().applyMatrix4(fox.bindMatrix).applyMatrix4(sk.boneInverses[i]).applyMatrix4(bone.matrixWorld);return v}
let EAT={d:0.5,h:0.1};
function measureEat(){ // amostra a animação "comer" no ponto mais baixo para posicionar a tigela
  const a=actions.comer;if(!a||!headBone)return;a.reset().play();mixer.setTime(1.2);model.updateMatrixWorld(true);
  const p=pet.worldToLocal(bonePoint(headBone,NOSE));EAT={d:p.z,h:p.y,x:p.x};a.stop();mixer.setTime(0)}
function apply(){setTimeout(()=>{try{setHint()}catch(e){}},0);
  $('bg').innerHTML='';env.set((SHOP.find(i=>i.id===st.eq.fundo)||{}).bg||'ceu',hemiL);
  if(!model)return;
  const on=new Set(Object.values(st.eq));
  for(const [k,o] of Object.entries(objs)){if(k==='Toy_tigela')continue;
    if(k.startsWith('Toy_')){const v=on.has(k);if(v&&!o.visible)restToy(o);o.visible=v}else o.visible=on.has(k)}
  // de chapéu, o tufo abaixa (shape key)
  const mi=fox.morphTargetDictionary&&fox.morphTargetDictionary.SemTufo;
  if(mi!==undefined)fox.morphTargetInfluences[mi]=st.eq.cabeca?1:0;
  if(bowl&&!feeding)bowl.visible=false;
}
function restToy(o){const p=pet.position.clone().add(new THREE.Vector3(-0.45,0,0.25));o.position.set(p.x,0,p.z);o.rotation.set(0,0,0);o.userData.v=new THREE.Vector3()}
// miniaturas renderizadas dos próprios objetos 3D
function makeThumbs(){
  const r=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});r.setSize(168,168);r.outputColorSpace=THREE.SRGBColorSpace;
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xffffff,0xb0a08a,1.6));const dl=new THREE.DirectionalLight(0xffffff,2);dl.position.set(1,2,2);sc.add(dl);
  const c=new THREE.PerspectiveCamera(30,1,0.01,10);
  scene.updateMatrixWorld(true);
  for(const it of SHOP){const o=objs[it.id];if(!o)continue;
    const w=new THREE.Group();
    o.traverse(x=>{if(x.isMesh&&(x===o||x.visible)){const g=x.geometry.clone();const m=new THREE.Mesh(g,x.material);
      if(x.isSkinnedMesh){m.matrixAutoUpdate=false;m.matrix.copy(x.matrixWorld)}else{m.matrixAutoUpdate=false;m.matrix.copy(x.matrixWorld)}w.add(m)}});
    sc.add(w);w.updateMatrixWorld(true);
    const b=new THREE.Box3().setFromObject(w),ctr=b.getCenter(new THREE.Vector3()),sz=b.getSize(new THREE.Vector3()).length()||0.2;
    const dir=new THREE.Vector3(0.5,0.4,1).normalize();c.position.copy(ctr).addScaledVector(dir,sz*1.6);c.lookAt(ctr);
    r.render(sc,c);thumbs[it.id]=r.domElement.toDataURL('image/png');sc.remove(w)}
  r.dispose();items();
}
// ================= animação
const LOOP=new Set(['parado','andar','sentar','deitar','cochilar','triste','abanar']);
function act(n,{brief=0,speed=1}={}){const a=actions[n];if(!a)return;
  const once=!LOOP.has(n);a.reset();a.timeScale=speed;a.setLoop(once?THREE.LoopOnce:THREE.LoopRepeat,once?1:Infinity);a.clampWhenFinished=true;
  if(cur&&cur!==a)a.crossFadeFrom(cur,.3,false);a.play();cur=a;curName=n;
  if(SND[n])sfx(SND[n]);
  document.querySelectorAll('#acts button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.a===n));
  if(brief){briefT=brief}
}
let curName='parado',briefT=0;
function onFinish(e){if(e.action!==cur)return;const n=e.action.getClip().name;
  if(n==='comer'&&feeding){feeding=false;bowl.visible=false;toast('Delícia! Comeu tudo.');act('abanar',{brief:2})}
  else if(!LOOP.has(n))act('parado')}
// ================= comportamento (cérebro)
// tarefas: lista de passos executados em sequência; sem interação, ela escolhe sozinha o que fazer
const brain={q:[],next:3,idle:0,user:0};
const R=0.8; // raio do passeio
function heading(){return pet.rotation.y}
function fwd(){return new THREE.Vector3(Math.sin(pet.rotation.y),0,Math.cos(pet.rotation.y))}
function push(...s){brain.q.push(...s)}
function clear(){brain.q.length=0;feeding=false;if(bowl)bowl.visible=false;carry=null;if(powering){powering=false;brain.user=Math.min(brain.user,1);aura.on(auraOn?AURA_KEEP:0)}if(model&&cur===actions.andar)act('parado')} // interromper a animação de ligar não deixa a aura presa
function userDid(){brain.user=8}
function randPt(){const a=Math.random()*Math.PI*2,r=Math.sqrt(Math.random())*R;return new THREE.Vector3(Math.cos(a)*r,0,Math.sin(a)*r*0.7)}
const step={
  walk:(s,dt)=>{ // anda até o alvo
    if(!s.init){s.init=1;const boost=auraOn&&!powering?1.3:1;act('andar',{speed:(s.spd||(s.fast?1.6:1))*boost});s.sp=(s.v||(s.fast?0.3:0.18))*boost;s.stepT=0;if(s.dash)sfx('vupt')}
    const to=s.to.clone().sub(pet.position);to.y=0;const d=to.length();
    if(d<(s.stop||0.05)){act(s.end||'parado');return true}
    const want=Math.atan2(to.x,to.z);let dh=want-heading();dh=Math.atan2(Math.sin(dh),Math.cos(dh));
    pet.rotation.y+=THREE.MathUtils.clamp(dh,-dt*(s.tr||4),dt*(s.tr||4));
    if(s.dash||auraOn)puff(dt);
    const k=Math.max(0,Math.cos(dh));pet.position.addScaledVector(fwd(),s.sp*dt*k);
    s.stepT+=dt;if(s.stepT>(s.fast?.18:.3)){s.stepT=0;sfx('passo')}
    return false},
  turn:(s,dt)=>{const to=s.to.clone().sub(pet.position);const want=Math.atan2(to.x,to.z);let dh=want-heading();dh=Math.atan2(Math.sin(dh),Math.cos(dh));
    pet.rotation.y+=THREE.MathUtils.clamp(dh,-dt*3,dt*3);return Math.abs(dh)<0.05},
  do:(s,dt)=>{if(!s.init){s.init=1;act(s.a,s.o||{});s.t=0}s.t+=dt;return s.t>=(s.dur||actions[s.a].getClip().duration/(s.o&&s.o.speed||1))},
  fn:(s)=>{s.f();return true},
  chase:(s,dt)=>{const o=s.o,u=o.userData;s.t=(s.t||0)+dt;if(u.held||s.t>14){act('parado');return true}
    if(!s.init){s.init=1;act('andar',{speed:2.7});s.stepT=0}
    if(carry===o)return true;
    const vy=u.vel?u.vel.y:0,air=o.position.y>.02||vy>.05;
    const tgt=air?predictLand(o):o.position.clone();
    const mouth=bonePoint(jawBone||headBone,new THREE.Vector3(0,-0.02,0.44));const c=o.position.clone();c.y+=bodyRadius(o,SHOP.find(i=>i.id===o.name));
    if(air&&!s.ground&&c.distanceTo(mouth)<.24){
      if(!s.missed&&Math.random()<.15){s.missed=1;u.vel.set(-u.vel.x*.4,Math.abs(u.vel.y)*.5+1,-u.vel.z*.4);sfx('quica');toast('Ops!');return false}
      carry=o;u.vel.set(0,0,0);hopT=0;sfx('pop');act('feliz',{speed:2});toast('Pegou!');return true}
    const to=tgt.clone().sub(pet.position);to.y=0;const d=to.length();const spd=u.vel?Math.hypot(u.vel.x,u.vel.z):0;
    if(!air&&spd<.35&&d<EAT.d+.06){act('parado');return true}
    if(d>.08){const want=Math.atan2(to.x,to.z);let dh=want-heading();dh=Math.atan2(Math.sin(dh),Math.cos(dh));pet.rotation.y+=THREE.MathUtils.clamp(dh,-dt*9,dt*9);
      const k=Math.max(0,Math.cos(dh));const goal=Math.max(0,d-(air?0:EAT.d*.9));pet.position.addScaledVector(fwd(),Math.min(goal,1.05*dt*k));puff(dt*.4)}
    s.stepT+=dt;if(s.stepT>.14){s.stepT=0;sfx('passo')}
    return false},
  pick:(s,dt)=>{const o=s.o;if(carry===o)return true;if(o.userData.held)return true;
    if(!s.init){s.init=1;s.t=0;const to=o.position.clone().sub(pet.position);pet.rotation.y=Math.atan2(to.x,to.z);act('comer',{speed:2.2})}
    s.t+=dt;if(s.t>.45&&carry!==o){carry=o;if(o.userData.vel)o.userData.vel.set(0,0,0);sfx('pop')}return s.t>=.65},
  wait:(s,dt)=>{s.t=(s.t||0)+dt;return s.t>=s.dur},
};
function think(){ // escolhe um comportamento padrão
  const r=Math.random(),toy=st.eq.brinquedo&&objs[st.eq.brinquedo];
  if(auraOn){ // com aura: corre mais, não deita nem cochila
    if(r<0.55)push({k:'walk',to:randPt(),v:.18,spd:1.2,tr:6},{k:'do',a:'parado',dur:.4+Math.random()*.8});
    else if(r<0.7)push({k:'do',a:'abanar',dur:1.4});
    else if(r<0.8)push({k:'do',a:'curioso',o:{speed:1.4}});
    else if(r<0.88)push({k:'turn',to:cam.position.clone().setY(0)},{k:'do',a:'uivar'});
    else if(toy)playToy(true);
    else push({k:'walk',to:randPt(),fast:1,dash:1,v:.3,spd:1.6,tr:8});
    return}
  if(r<0.42){const p=randPt();push({k:'walk',to:p},{k:'do',a:'parado',dur:1.5+Math.random()*2})}
  else if(r<0.55){push({k:'do',a:'curioso'},{k:'do',a:'parado',dur:1})}
  else if(r<0.68){push({k:'turn',to:cam.position.clone().setY(0)},{k:'do',a:'sentar',dur:4+Math.random()*3})}
  else if(r<0.76){push({k:'do',a:'abanar',dur:2.5})}
  else if(r<0.84){push({k:'turn',to:cam.position.clone().setY(0)},{k:'do',a:'deitar',dur:5},{k:'do',a:'cochilar',dur:4})}
  else if(r<0.9){push({k:'do',a:'uivar'})}
  else if(toy){playToy(true)}
  else{const p=randPt();push({k:'walk',to:p})}
}
// ================= comida
let feeding=false,carry=null;
function feed(){clear();userDid();
  // vira para a câmera, põe a tigela na frente do focinho e come
  push({k:'turn',to:cam.position.clone().setY(0)},{k:'fn',f:()=>{
    const f=fwd(),side=new THREE.Vector3(f.z,0,-f.x);
    const p=pet.position.clone().addScaledVector(f,EAT.d+0.03).addScaledVector(side,-(EAT.x||0));
    bowl.position.set(p.x,0,p.z);bowl.rotation.set(0,pet.rotation.y,0);bowl.visible=true;feeding=true;sfx('pop')}},
    {k:'wait',dur:.3},{k:'do',a:'comer'},{k:'do',a:'abanar',dur:1.8});
}
// ================= brinquedos
function toyKind(){const it=SHOP.find(i=>i.id===st.eq.brinquedo);return it&&it.kind}
function playToy(auto){const id=st.eq.brinquedo;if(!id){toast('Compre um brinquedo na loja');return}
  const o=objs[id];o.visible=true;if(!auto){clear();userDid()}
  const k=toyKind();
  if(k==='rola'||k==='busca'){
    if(!auto){throwFromCam(o,randPt().multiplyScalar(1.6));return} // botão Brincar: você joga para ela
    if(k==='rola'){ // sozinha: chuta a bola e corre atrás
      const kick=()=>{const dir=randPt().multiplyScalar(1.5).sub(o.position).setY(0).normalize();kickBall(o,dir.multiplyScalar(1.3+Math.random()*.7),.9+Math.random()*.6)};
      push({k:'chase',o,ground:1},{k:'turn',to:o.position.clone()},{k:'do',a:'brincar',dur:.5},{k:'fn',f:kick},{k:'wait',dur:.3},
           {k:'chase',o,ground:1},{k:'do',a:'brincar',dur:.5},{k:'fn',f:kick},{k:'wait',dur:.3},{k:'chase',o,ground:1},{k:'do',a:'comemorar'});
    }else{ // sozinha: joga o brinquedo para cima com a boca e busca
      push({k:'chase',o,ground:1},{k:'pick',o},{k:'fn',f:()=>{release(o);kickBall(o,fwd().multiplyScalar(1.6),1.8)}},{k:'wait',dur:.2},...fetchSteps(o,false));
    }
  }else if(k==='piao'){ // gira o pião; ela observa curiosa e senta
    push({k:'walk',to:o.position,stop:0.5},{k:'fn',f:()=>{o.userData.spin=3.5;sfx('piao')}},{k:'do',a:'curioso'},{k:'do',a:'sentar',dur:2.5},{k:'do',a:'comemorar'});
  }else if(k==='foguete'){ // lança o foguete; ela olha para cima e uiva
    push({k:'walk',to:o.position,stop:0.55},{k:'fn',f:()=>{o.userData.fly=0;sfx('foguete')}},{k:'do',a:'uivar'},{k:'do',a:'comemorar'});
  }
}
// ---------- física simples dos brinquedos (gravidade, quique, atrito, colisões)
const G=7,BOUND=3.0;let hopT=-1;
function isThrow(id){const it=SHOP.find(i=>i.id===id);return it&&(it.kind==='rola'||it.kind==='busca')}
function kickBall(o,vh,vy){const u=o.userData;u.vel=new THREE.Vector3(vh.x,vy,vh.z);u.held=false;sfx('rola')}
function release(o){if(carry===o)carry=null;const u=o.userData;u.vel=new THREE.Vector3();u.held=false;if(o.name==='Toy_bola')o.rotation.set(0,0,0)}
function drop(o){if(carry!==o)return;carry=null;const f=fwd();const p=pet.position.clone().addScaledVector(f,EAT.d+0.08);o.position.set(p.x,.05,p.z);o.rotation.set(0,0,0);
  const toCam=cam.position.clone().setY(0).sub(p).setY(0).normalize();o.userData.vel=toCam.multiplyScalar(.35).setY(.4);sfx('quica')}
function homePt(){const c=cam.position.clone().setY(0);const L=c.length();return c.normalize().multiplyScalar(Math.max(0,Math.min(L-1.5,1.6)))}
function fetchSteps(o,big){const h=homePt();const st2=[{k:'chase',o},{k:'pick',o}];
  if(Math.random()<.25)st2.push({k:'do',a:'brincar',dur:1.1}); // às vezes brinca antes de devolver
  st2.push({k:'walk',to:h,fast:1,v:.75,spd:2.4,tr:8,stop:.1},{k:'turn',to:cam.position.clone().setY(0)},{k:'fn',f:()=>drop(o)},{k:'do',a:'abanar',dur:1.6},{k:'do',a:'sentar',dur:4});
  return st2}
function fetchToy(o){clear();userDid();brain.user=4;push(...fetchSteps(o));}
function predictLand(o){const u=o.userData,p=o.position;if(!u.vel)return p.clone();const vy=u.vel.y;const t=(vy+Math.sqrt(Math.max(0,vy*vy+2*G*p.y)))/G;return new THREE.Vector3(p.x+u.vel.x*t,0,p.z+u.vel.z*t)}
function throwFromCam(o,target){release(o);userDid();
  const dir=new THREE.Vector3();cam.getWorldDirection(dir);const start=cam.position.clone().addScaledVector(dir,.7);start.y=Math.max(.35,Math.min(.8,start.y-.4));
  const d=new THREE.Vector2(target.x-start.x,target.z-start.z).length();const T=.55+d*.16;
  o.position.copy(start);o.visible=true;o.userData.vel=new THREE.Vector3((target.x-start.x)/T,(0-start.y+.5*G*T*T)/T,(target.z-start.z)/T);
  sfx('vupt');clearTimeout(fetchT);fetchT=setTimeout(()=>fetchToy(o),180)}
function bodyRadius(o,it){return it.kind==='rola'?o.userData.r:Math.max(.04,o.userData.r*.6)}
function physics(o,it,dt){const u=o.userData;if(u.held||!u.vel)return;const v=u.vel,p=o.position,r=bodyRadius(o,it);
  const hz=Math.hypot(v.x,v.z),air=p.y>0.001||v.y>0;
  if(air){const g=it.id==='Toy_frisbee'&&hz>1?G*.55:G;v.y-=g*dt;v.multiplyScalar(Math.pow(.92,dt))}
  p.addScaledVector(v,dt);
  if(p.y<0){p.y=0;if(v.y<-.7){const e=it.kind==='rola'?.55:.3;v.y=-v.y*e;v.x*=.82;v.z*=.82;sfx('quica')}else v.y=0}
  if(p.y===0&&v.y===0){v.x*=Math.exp(-(it.kind==='rola'?1.1:5)*dt);v.z*=Math.exp(-(it.kind==='rola'?1.1:5)*dt);if(Math.hypot(v.x,v.z)<.03){v.x=0;v.z=0}}
  // colisões com objetos do cenário e com a raposa
  const cs=env.colliders.concat([{x:pet.position.x,z:pet.position.z,r:.2,h:.65,fox:1}]);
  for(const c of cs){if(carry===o&&c.fox)continue;const dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz),m=c.r+r;
    if(d<m&&d>1e-5&&p.y<(c.h||3)){const nx=dx/d,nz=dz/d;p.x=c.x+nx*m;p.z=c.z+nz*m;const vn=v.x*nx+v.z*nz;if(vn<0){const e=c.fox?.35:.6;v.x-=(1+e)*vn*nx;v.z-=(1+e)*vn*nz;if(Math.abs(vn)>.4)sfx('quica')}}}
  const L=Math.hypot(p.x,p.z);if(L>BOUND-r){const nx=-p.x/L,nz=-p.z/L;p.x=-nx*(BOUND-r);p.z=-nz*(BOUND-r);const vn=v.x*nx+v.z*nz;if(vn<0){v.x-=1.6*vn*nx;v.z-=1.6*vn*nz}}
  // giro
  const spd=Math.hypot(v.x,v.z);
  if(it.kind==='rola'){o.rotation.set(0,0,0);if(spd>0){const ax=new THREE.Vector3(v.z,0,-v.x).normalize();o.children[0].rotateOnWorldAxis(ax,Math.min(spd/Math.max(.03,r),9)*dt)}}
  else if(air){o.rotation.y+=dt*(it.id==='Toy_frisbee'?16:7);if(it.id==='Toy_osso')o.rotation.x+=dt*9}
  else if(it.id==='Toy_osso'&&p.y===0){o.rotation.x=Math.round(o.rotation.x/Math.PI)*Math.PI}
}
function updToys(dt){
  for(const it of SHOP){if(!it.id.startsWith('Toy_'))continue;const o=objs[it.id];if(!o||!o.visible)continue;const u=o.userData;
    if(carry===o){headBone&&o.position.copy(world.worldToLocal(bonePoint(jawBone||headBone,new THREE.Vector3(0,-0.02,0.44))));o.position.y-=u.h*0.5;o.rotation.set(0,pet.rotation.y+Math.PI/2,0);continue}
    if(it.kind==='rola'||it.kind==='busca')physics(o,it,dt);
    if(u.spin>0){u.spin-=dt;o.rotation.y+=dt*30*Math.min(1,u.spin);o.rotation.z=Math.sin(u.spin*6)*0.04*(u.spin<1?1:0.3)}
    if(u.fly!==undefined){u.fly+=dt;const t=u.fly;o.position.y=t<1.6?0.9*t*t:Math.max(0,0.9*1.6*1.6-(t-1.6)*1.8);o.rotation.y+=dt*6;if(t>1.6&&o.position.y<=0){o.position.y=0;delete u.fly;sfx('quica')}}
  }
  if(hopT>=0){hopT+=dt;pet.position.y=Math.sin(Math.PI*Math.min(1,hopT/.42))*.14;if(hopT>.42){hopT=-1;pet.position.y=0}}
  if(bowl&&bowl.visible&&feeding&&cur===actions.comer){const tt=cur.time;bowl.children[0].traverse(x=>{if(x.isMesh&&x.material.name==='L_marrom')x.visible=tt<cur.getClip().duration*0.85})}
}
// ---------- arremesso com o dedo
let grab=null,fetchT=0;const gplane=new THREE.Plane(new THREE.Vector3(0,1,0),-.35),gpt=new THREE.Vector3();
function toyAt(e){const r=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pt,cam);
  const list=SHOP.filter(i=>i.id.startsWith('Toy_')&&objs[i.id]&&objs[i.id].visible).map(i=>objs[i.id]);
  let best=null,bd=1e9;for(const o of list){const c=o.position.clone();c.y+=o.userData.h/2;const d=ray.ray.distanceToPoint(c);const rr=o.name==='Toy_bola'?(carry===o?.2:Math.max(.3,o.userData.r*2.6)):Math.max(.13,o.userData.r*1.6);if(d<rr&&d<bd){bd=d;best=o}}return best}
stage.addEventListener('pointerdown',e=>{if(!model||e.button>0)return;if(grab){e.stopPropagation();e.preventDefault();return} // um dedo por vez
  const o=toyAt(e);if(!o)return;
  e.stopPropagation();e.preventDefault();ac();ctl.enabled=false;clearTimeout(fetchT);const it=SHOP.find(i=>i.id===o.name);
  if(carry===o){carry=null}clear();userDid();
  const t0=performance.now();grab={o,it,samples:[{x:e.clientX,y:e.clientY,t:t0}],t0,x0:e.clientX,y0:e.clientY,id:e.pointerId};
  if(isThrow(o.name)){o.userData.held=true;o.userData.vel=new THREE.Vector3();if(o.name==='Toy_bola')o.rotation.set(0,0,0);grab.hy=THREE.MathUtils.clamp(o.position.y+.1,.12,.6);gplane.constant=-grab.hy}
  try{stage.setPointerCapture(e.pointerId)}catch(_){}
},{capture:true});
stage.addEventListener('pointermove',e=>{if(!grab||e.pointerId!==grab.id)return;grab.samples.push({x:e.clientX,y:e.clientY,t:performance.now()});if(grab.samples.length>12)grab.samples.shift();
  if(isThrow(grab.o.name)&&Math.hypot(e.clientX-grab.x0,e.clientY-grab.y0)>12){const r=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pt,cam);
    if(ray.ray.intersectPlane(gplane,gpt)){const L=Math.hypot(gpt.x,gpt.z);if(L>BOUND-.2)gpt.multiplyScalar((BOUND-.2)/L);grab.o.position.lerp(new THREE.Vector3(gpt.x,grab.hy,gpt.z),.45)}}},{capture:true});
function endGrab(e){if(!grab||e.pointerId!==grab.id)return;e.stopPropagation();downAt=null;const g=grab;grab=null;ctl.enabled=true;try{stage.releasePointerCapture(e.pointerId)}catch(_){}
  const now=performance.now();const sm=g.samples,last=sm[sm.length-1],gap=sm.length>1?(last.t-sm[0].t)/(sm.length-1):16,win=Math.max(110,gap*2.5); // aparelho lento: janela maior
  const rec=now-last.t<Math.max(150,gap*3)?(sm.find(s=>now-s.t<win)||sm[0]):null,s0=rec||sm[0];const dtS=Math.max(.05,(now-s0.t)/1000);const held=now-g.t0;
  const vx=(e.clientX-s0.x)/dtS,vy=(e.clientY-s0.y)/dtS,moved=Math.hypot(e.clientX-g.x0,e.clientY-g.y0),sp=Math.hypot(vx,vy);
  const o=g.o,u=o.userData;
  if(g.it.kind==='piao'){if(moved>10){u.spin=Math.min(6,1.5+sp/350);sfx('piao');push({k:'turn',to:o.position.clone()},{k:'do',a:'curioso'},{k:'do',a:'sentar',dur:2.5},{k:'do',a:'comemorar'})}else toast('Deslize o dedo no pião para girar');return}
  if(g.it.kind==='foguete'){if(vy<-250){u.fly=0;sfx('foguete');push({k:'turn',to:o.position.clone()},{k:'do',a:'uivar'},{k:'do',a:'comemorar'})}else toast('Arraste o foguete para cima');return}
  u.held=false;
  if(moved<28||held<60){u.vel=new THREE.Vector3(0,.9,0);sfx('quica');fetchT=setTimeout(()=>fetchToy(o),250);return} // toque: quica no lugar
  if(!rec||sp<220){u.vel=new THREE.Vector3();fetchT=setTimeout(()=>fetchToy(o),250);return} // arrastou e parou: só solta ali
  const R=new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld,0).setY(0).normalize();const F=new THREE.Vector3();cam.getWorldDirection(F);F.setY(0).normalize();
  const dir=R.multiplyScalar(vx).add(F.multiplyScalar(-vy)).normalize();const hs=THREE.MathUtils.clamp(sp/1100*2.6,.8,3.2);
  u.vel=new THREE.Vector3(dir.x*hs,1+hs*.32,dir.z*hs);sfx('vupt');fetchT=setTimeout(()=>fetchToy(o),150)}
// gesto cancelado (sistema, ligação, perda do dedo): solta o brinquedo onde está, sem arremessar
function cancelGrab(e){if(!grab||(e&&e.pointerId!==undefined&&e.pointerId!==grab.id))return;const o=grab.o;grab=null;ctl.enabled=true;const u=o.userData;if(u.held){u.held=false;u.vel=new THREE.Vector3()}}
stage.addEventListener('pointerup',endGrab,{capture:true});stage.addEventListener('pointercancel',cancelGrab,{capture:true});stage.addEventListener('lostpointercapture',cancelGrab);
// ================= aura de poder
let auraLvl=(()=>{try{return HOST&&HOST.level?HOST.level():0}catch(e){return 0}})(),powering=false,auraOn=false;const AURA_KEEP=.75;
const DUST=[];
function puff(dt){if(Math.random()>dt*18)return;const m=new THREE.Mesh(new THREE.SphereGeometry(.05,8,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.5,depthWrite:false}));
  m.position.copy(pet.position).addScaledVector(fwd(),-.25).add(new THREE.Vector3((Math.random()-.5)*.15,.04,(Math.random()-.5)*.15));m.userData.t=0;scene.add(m);DUST.push(m)}
function updDust(dt){for(let i=DUST.length-1;i>=0;i--){const m=DUST[i];m.userData.t+=dt;const k=m.userData.t/.6;m.scale.setScalar(1+k*3);m.position.y+=dt*.15;m.material.opacity=.45*(1-k);if(k>=1){scene.remove(m);m.geometry.dispose();m.material.dispose();DUST.splice(i,1)}}}
function shake(dur,mag){const st0=performance.now();const f=()=>{const e=(performance.now()-st0)/1000;if(e>dur){stage.style.transform='';return}const k=mag*(1-e/dur);stage.style.transform=`translate(${(Math.random()-.5)*k}px,${(Math.random()-.5)*k}px)`;requestAnimationFrame(f)};f()}
function flash(col){const d=document.createElement('div');d.className='flash';d.style.background=col;$('fx').appendChild(d);setTimeout(()=>d.remove(),700)}
function powerUp(){if(!model||powering)return;clear();clearTimeout(fetchT);powering=true;brain.user=30;const L=LEVELS[auraLvl];
  const pts=[0,1,2,3].map(()=>{const p=randPt();return p});
  push({k:'fn',f:()=>{aura.on(.3)}});
  for(const p of pts)push({k:'walk',to:p,fast:1,dash:1,v:1.35,spd:2.8,tr:14,stop:.12});
  push({k:'walk',to:new THREE.Vector3(0,0,.05),fast:1,dash:1,v:1.1,spd:2.6,tr:14,stop:.08},
    {k:'turn',to:cam.position.clone().setY(0)},
    {k:'fn',f:()=>{sfx('carga');aura.on(.55)}},{k:'wait',dur:.45},
    {k:'fn',f:()=>{act('uivar');aura.on(1);sfx('poder');shake(.9,6+auraLvl);flash(L.rim);toast('Aura '+L.n+'!')}},
    {k:'wait',dur:(actions.uivar?actions.uivar.getClip().duration:2)+1.6},
    {k:'fn',f:()=>{powering=false;aura.on(auraOn?AURA_KEEP:0);act('parado');brain.user=1}});
}
// um botão só: liga (raposa fica mais rápida e agitada) e desliga (volta ao normal)
function setAura(on){auraOn=!!on;const b=$('aurabtn');if(b){b.textContent=auraOn?'Desligar aura':'Ativar aura';b.classList.toggle('on',auraOn)}
  if(auraOn){aura.on(AURA_KEEP);powerUp()}else{clear();aura.off();if(model)act('parado');brain.user=1;brain.next=.5}}
function auraUI(){const el=$('lvls');if(!el)return;
  el.innerHTML=LEVELS.map((l,i)=>`<button data-l="${i}" aria-pressed="${i===auraLvl}" style="--c:${l.rim}"><i></i>${i+1}. ${l.n}</button>`).join('');
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{auraLvl=+b.dataset.l;aura.setLevel(auraLvl);auraUI();if(!powering){aura.on(.8);clearTimeout(auraUI.t);auraUI.t=setTimeout(()=>{if(!powering)aura.on(auraOn?AURA_KEEP:0)},1600)}})}
if($('simdate'))$('simdate').onchange=e=>{SIM=e.target.value||null;items()};
if($('aurabtn'))$('aurabtn').onclick=()=>{ac();setAura(!auraOn)};
aura.setLevel(auraLvl);if($('auranv'))$('auranv').textContent='Aura '+LEVELS[auraLvl].n+' · nível '+(auraLvl+1)+' de '+LEVELS.length;
auraUI();
// ================= botões
const MAIN=[['carinho','Carinho'],['alimentar','Alimentar'],['brinquedo','Brincar'],['passear','Passear'],['sentar','Sentar'],['deitar','Deitar'],['acenar','Acenar'],['cocegas','Cócegas']];
const MORE=[['abanar','Abanar a cauda'],['curioso','Curioso'],['feliz','Pular'],['comemorar','Comemorar'],['uivar','Uivar'],['triste','Triste'],['cochilar','Cochilar'],['parado','Ficar parado']];
function buttons(){
  const mk=(arr,el)=>{el.innerHTML=arr.map(([a,t])=>`<button data-a="${a}">${t}</button>`).join('');
    el.querySelectorAll('button').forEach(b=>b.onclick=()=>{ac();const a=b.dataset.a;
      if(a==='alimentar')feed();else if(a==='brinquedo')playToy(false);
      else if(a==='passear'){clear();userDid();for(let i=0;i<4;i++)push({k:'walk',to:randPt()},{k:'do',a:'parado',dur:.6});}
      else{clear();userDid();const loop=LOOP.has(a);push({k:'turn',to:cam.position.clone().setY(0)},{k:'do',a,dur:loop?6:undefined});if(a==='carinho')hearts(3)}})};
  mk(MAIN,$('acts'));mk(MORE,$('more'));
}
// toque na raposa: carinho; dois toques: cócegas
const ray=new THREE.Raycaster(),pt=new THREE.Vector2();let lastTap=0,downAt=null;
renderer.domElement.addEventListener('pointerdown',e=>{ac();downAt=[e.clientX,e.clientY]});
renderer.domElement.addEventListener('pointerup',e=>{if(!model||!downAt||grab)return;if(Math.hypot(e.clientX-downAt[0],e.clientY-downAt[1])>6)return;
  const r=renderer.domElement.getBoundingClientRect();pt.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pt,cam);
  const hit=ray.intersectObject(model,true).find(h=>h.object.visible);if(!hit){groundTap();return}
  const now=performance.now();clear();userDid();
  if(now-lastTap<350){push({k:'do',a:'cocegas'});toast('Hihihi!')}else{push({k:'do',a:'carinho'});hearts(3,e.clientX-r.left,e.clientY-r.top)}
  lastTap=now});
function groundTap(){const id=st.eq.brinquedo;if(!id||!isThrow(id))return;const g=new THREE.Vector3();
  if(!ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),g))return;const L=Math.hypot(g.x,g.z);if(L>BOUND-.3)g.multiplyScalar((BOUND-.3)/L);
  clear();throwFromCam(objs[id],g)}
function setHint(){const h=document.querySelector('.hint');if(!h)return;const id=st.eq.brinquedo,it=id&&SHOP.find(i=>i.id===id);
  h.textContent=it&&(it.kind==='rola'||it.kind==='busca')?'Arraste o brinquedo e solte para lançar · ou toque no chão':it&&it.kind==='piao'?'Deslize o dedo no pião para girar':it&&it.kind==='foguete'?'Arraste o foguete para cima':'Toque nela: carinho · dois toques: cócegas'}
function hearts(n,x,y){const fx=$('fx');const W=fx.clientWidth,H=fx.clientHeight;
  for(let i=0;i<n;i++){const h=document.createElement('div');h.className='heart';
    h.innerHTML='<svg viewBox="0 0 24 24"><path fill="#ff5c7a" d="M12 21s-7.5-4.6-10-9.3C.4 8.6 2.3 5 5.7 5c2 0 3.4 1.1 4.3 2.4C10.9 6.1 12.3 5 14.3 5 17.7 5 19.6 8.6 18 11.7 15.5 16.4 12 21 12 21z" transform="translate(2 0)"/></svg>';
    h.style.left=((x??W/2)-14+(i-1)*26)+'px';h.style.top=((y??H*0.35)-14+Math.abs(i-1)*8)+'px';h.style.animationDelay=(i*0.12)+'s';fx.appendChild(h);setTimeout(()=>h.remove(),1700)}}
// ================= laço
const clock=new THREE.Clock();
function size(){const w=stage.clientWidth;renderer.setSize(w,w,false);cam.aspect=1;cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(stage);size();
let ACTIVE=true,acc30=0;
// o app avisa quando a aba Pet aparece ou some: escondido, não desenha nada
window.__petActive=on=>{ACTIVE=!!on;clock.getDelta();if(on)syncHost();else cancelGrab()};
try{if(window.frameElement&&window.frameElement.style.display==='none')ACTIVE=false}catch(e){}
function syncHost(){if(!HOST)return;try{const S=HOST.S(),p=S.pet3d||{};const before=JSON.stringify(st.eq);st.pts=S.pts||0;st.own=p.own||['ceu'];st.eq=p.eq||{fundo:'ceu'};$('ptsn').textContent=st.pts;items();
  if(JSON.stringify(st.eq)!==before)apply();const lv=HOST.level?HOST.level():0;if(lv!==auraLvl){auraLvl=lv;aura.setLevel(lv);if($('auranv'))$('auranv').textContent='Aura '+LEVELS[lv].n+' · nível '+(lv+1)+' de '+LEVELS.length}}catch(e){console.error('syncHost',e)}}
renderer.setAnimationLoop(()=>{if(!ACTIVE||document.hidden){clock.getDelta();return}
  if(LOW){acc30+=clock.getDelta();if(acc30<1/31)return;var dtLow=acc30;acc30=0}
  const dt=Math.min(LOW?dtLow:clock.getDelta(),.05);
  if(mixer){mixer.update(dt);
    brain.user=Math.max(0,brain.user-dt);
    const s=brain.q[0];
    if(s){if(s.k==='walk'&&s.follow)s.to=s.follow.position.clone();
      if(s.k==='walk'&&!s.to){}else{let done=true;try{done=step[s.k](s,dt)}catch(e){console.error('passo do pet falhou',s.k,e);clear();done=false}if(done)brain.q.shift()}} // um passo com erro não congela a tela
    else if(brain.user<=0){brain.next-=dt;if(brain.next<=0){think();brain.next=auraOn?0.3+Math.random()*0.7:0.5+Math.random()*1.5}}
    // cauda do sentar fica dentro do círculo do chão
    updToys(dt);aura.update(dt);env.update(dt);
    sun.target.position.copy(pet.position);sun.position.copy(pet.position).add(new THREE.Vector3(1.2,3.2,1.6));sun.target.updateMatrixWorld();
  }
  updDust(dt);ctl.update();renderer.render(scene,cam)});
apply();
// (atalhos de teste removidos na versão da loja)
