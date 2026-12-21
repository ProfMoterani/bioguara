/* Bichinho virtual: lobo-guará de corpo inteiro em SVG, montado em partes animáveis. */
(function(){
const C={ink:'#14202e',or:'#e9762b',orD:'#c85a1c',orL:'#f4924a',cr:'#f7ddb0',crD:'#e9c58e',blk:'#18212c',eye:'#f3a63a',white:'#fffaf0'};
const sw='stroke="'+C.ink+'" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"';
function legFront(id,dx,far){const f=far?' opacity=".72"':'';
 return `<g id="${id}" data-o="${165+dx},166"${f}><path ${sw} fill="${C.or}" d="M${156+dx},146 C${152+dx},172 ${153+dx},197 ${159+dx},213 L${172+dx},213 C${176+dx},196 ${179+dx},172 ${178+dx},146Z"/>
 <g class="shin" data-o="${165+dx},210"><path ${sw} fill="${C.blk}" d="M${157+dx},208 L${156+dx},266 C${156+dx},273 ${153+dx},277 ${146+dx},279 C${146+dx},283 ${150+dx},284 ${158+dx},284 L${171+dx},284 C${172+dx},278 ${170+dx},272 ${170+dx},264 L${173+dx},208Z"/></g></g>`}
function legBack(id,dx,far){const f=far?' opacity=".72"':'';
 return `<g id="${id}" data-o="${286+dx},160"${f}><path ${sw} fill="${C.or}" d="M${268+dx},136 C${259+dx},166 ${264+dx},198 ${280+dx},212 L${297+dx},208 C${307+dx},186 ${308+dx},158 ${301+dx},136Z"/>
 <g class="shin" data-o="${289+dx},208"><path ${sw} fill="${C.blk}" d="M${281+dx},205 L${291+dx},246 L${289+dx},270 C${289+dx},276 ${285+dx},279 ${279+dx},280 C${279+dx},284 ${283+dx},285 ${290+dx},285 L${302+dx},285 C${302+dx},279 ${300+dx},274 ${300+dx},266 L${303+dx},245 L${297+dx},202Z"/></g></g>`}
const ACC={
 oculos:`<g id="acc-oculos"><circle cx="113" cy="76" r="11" fill="rgba(180,220,255,.35)" ${sw}/><path d="M124,74 L138,70" ${sw} fill="none"/><path d="M102,74 L92,78" ${sw} fill="none"/></g>`,
 chapeu:`<g id="acc-chapeu"><path d="M118,44 L170,40 L168,30 C160,14 132,14 124,30Z" fill="#2f7de1" ${sw}/><path d="M120,36 L168,32" stroke="#ffd24a" stroke-width="5" fill="none"/><circle cx="146" cy="14" r="5" fill="#ffd24a" ${sw}/></g>`,
 cachecol:`<g id="acc-cachecol"><path d="M138,112 C150,122 172,124 186,116 L190,130 C174,140 148,138 134,126Z" fill="#d9306b" ${sw}/><path d="M178,126 L184,158 L196,156 L190,124Z" fill="#d9306b" ${sw}/></g>`,
 mochila:`<g id="acc-mochila"><rect x="214" y="98" width="46" height="40" rx="10" fill="#1e8f7a" ${sw}/><rect x="222" y="112" width="30" height="16" rx="5" fill="#25a58d" ${sw}/><path d="M214,118 C200,124 196,140 204,150" fill="none" ${sw}/></g>`,
 coroa:`<g id="acc-coroa"><path d="M126,40 L130,20 L140,32 L148,14 L156,32 L166,20 L168,40Z" fill="#ffc31f" ${sw}/><circle cx="148" cy="30" r="3" fill="#e5484d"/></g>`,
};
function petSVG(){return `<svg viewBox="0 0 420 300" class="petsvg" aria-hidden="true">
<ellipse id="shadow" cx="225" cy="286" rx="110" ry="9" fill="rgba(60,30,10,.18)"/>
<g id="pet"><g id="lift">
 ${legFront('lfF',22,true)}${legBack('lbF',-20,true)}
 <g id="tail" data-o="304,136"><path ${sw} fill="${C.or}" d="M300,132 C328,136 348,166 346,204 C345,226 336,240 327,243 C317,236 318,216 316,198 C314,178 310,158 296,146Z"/>
  <path fill="${C.white}" ${sw} d="M327,243 C318,236 317,222 317,212 C328,216 340,214 346,208 C345,228 336,240 327,243Z"/><path d="M318,170 C326,176 336,176 342,172" stroke="${C.orD}" stroke-width="3" fill="none" stroke-linecap="round"/></g>
 ${legFront('lfN',0,false)}${legBack('lbN',0,false)}
 <g id="neck" data-o="170,150"><path ${sw} fill="${C.or}" d="M146,156 C133,132 130,106 138,86 L178,84 C178,104 184,122 198,136 C184,148 163,154 146,156Z"/>
  <path fill="${C.cr}" d="M144,144 C134,126 131,106 136,92 L150,94 C146,110 150,128 159,142Z"/>
  <path fill="${C.ink}" d="M166,86 C176,100 184,112 200,118 C190,126 179,123 171,117 C165,110 163,98 166,86Z" opacity=".92"/></g>
 <g id="body"><path ${sw} fill="${C.or}" d="M148,154 C148,128 175,117 206,117 C241,115 281,117 301,129 C320,140 324,168 307,185 C291,197 251,195 221,195 C190,195 164,193 151,181 C143,172 144,162 148,154Z"/>
  <path fill="${C.orD}" d="M178,124 C205,114 262,114 300,130 C303,138 270,131 232,131 C206,131 186,133 178,124Z" opacity=".55"/>
  <path fill="${C.cr}" d="M168,186 C192,195 242,196 284,190 C272,181 232,184 202,182 C186,182 174,180 168,186Z"/>
  <path fill="${C.cr}" d="M149,160 C147,170 150,180 158,186 C162,176 160,166 156,156Z" opacity=".9"/>
  <path d="M225,150 C238,156 254,156 268,150 M246,166 C256,170 268,169 278,164" stroke="${C.orD}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/>
  <path fill="${C.ink}" d="M152,150 C154,134 162,124 174,120 C188,116 196,116 206,117 C224,119 236,124 238,131 C214,133 188,131 170,139 C162,143 156,147 152,150Z"/>
 </g>
 <g id="acc-body"></g>
 <g id="head" data-o="158,92">
  <g id="earB" data-o="160,62"><path ${sw} fill="${C.ink}" d="M148,64 C146,42 152,20 161,6 C171,22 177,44 173,66Z"/><path fill="${C.cr}" d="M155,58 C155,42 158,28 161,19 C166,31 168,45 166,59Z" opacity=".85"/></g>
  <g id="jaw" data-o="124,104"><path ${sw} fill="${C.cr}" d="M64,100 C78,104 102,106 124,104 C129,108 125,113 113,113 C93,113 76,108 64,100Z"/><path id="mouthIn" fill="#7a1f24" d="M68,101 C82,105 102,106 120,105 C113,109 94,110 76,106Z" opacity="0"/></g>
  <path ${sw} fill="${C.or}" d="M120,56 C141,46 171,50 184,69 C192,84 188,101 173,107 C159,113 141,108 127,104 C111,101 92,101 72,102 C61,103 53,100 54,95 C55,88 67,84 81,82 C97,78 107,65 120,56Z"/>
  <path fill="${C.ink}" d="M55,94 C63,86 80,82 97,81 C93,88 81,93 67,97 C61,99 56,98 55,94Z"/>
  <path fill="${C.cr}" d="M116,97 C130,92 151,94 163,100 C153,108 135,109 120,104Z"/>
  <ellipse cx="57" cy="95" rx="7.5" ry="5.5" fill="${C.ink}"/><ellipse cx="55" cy="93" rx="2.4" ry="1.4" fill="#fff" opacity=".5"/>
  <g id="eye"><path d="M99,78 C105,70 117,69 126,74 C120,81 108,83 99,78Z" fill="${C.eye}" stroke="${C.ink}" stroke-width="2.6" stroke-linejoin="round"/>
   <g id="pupil"><circle cx="114" cy="76" r="3.6" fill="${C.ink}"/><circle cx="115.6" cy="74.4" r="1.3" fill="#fff"/></g>
   <path id="lid" d="M97,79 C103,68 118,66 128,73 L128,73 C118,70 106,71 97,79Z" fill="${C.or}" stroke="${C.ink}" stroke-width="2.4" stroke-linejoin="round"/></g>
  <path d="M100,68 C108,62 120,62 128,66" stroke="${C.ink}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
  <path d="M148,74 C156,80 164,82 172,80 M150,88 C158,92 168,92 176,88" stroke="${C.orD}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/>
  <g id="earF" data-o="140,60"><path ${sw} fill="${C.ink}" d="M127,62 C120,40 121,19 128,4 C141,17 151,36 153,59Z"/><path fill="${C.cr}" d="M132,55 C128,41 128,27 131,16 C138,28 144,40 146,55Z"/></g>
  <g id="acc-head"></g>
 </g>
</g></g>
<g id="fx"></g>
</svg>`}
const lerp=(a,b,k)=>a+(b-a)*k,sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
class Pet{
 constructor(host,opt={}){this.host=host;host.innerHTML=petSVG();this.svg=host.querySelector('svg');this.q=s=>this.svg.querySelector(s);
  this.g={};for(const id of ['pet','lift','tail','body','neck','head','earB','earF','jaw','lid','pupil','lfN','lfF','lbN','lbF','shadow','mouthIn'])this.g[id]=this.q('#'+id);
  this.o={};for(const k in this.g){const d=this.g[k]?.dataset?.o;if(d)this.o[k]=d.split(',').map(Number)}
  for(const k of ['lfN','lfF','lbN','lbF']){const s=this.g[k].querySelector('.shin');this.g[k+'S']=s;this.o[k+'S']=s.dataset.o.split(',').map(Number)}
  this.x=opt.x??0;this.dir=1;this.state='idle';this.t0=performance.now();this.walkTo=null;this.phase=0;this.p={};this.next=2+Math.random()*3;this.scale=opt.scale||1;
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;this.onState=opt.onState;
  this.io=new IntersectionObserver(es=>{this.vis=es[0].isIntersecting;if(this.vis)this.run()});this.io.observe(host);this.run()}
 wear(list){const h=this.q('#acc-head'),b=this.q('#acc-body');h.innerHTML='';b.innerHTML='';
  for(const a of list||[]){if(!ACC[a])continue;(a==='mochila'||a==='cachecol'?(a==='cachecol'?h:b):h).insertAdjacentHTML('beforeend',ACC[a])}}
 set(state,dur){this.state=state;this.t0=performance.now();this.dur=dur||{happy:2.4,eat:3.2,howl:3,pet:2.2,play:2.6,sad:3.5}[state]||0;this.walkTo=null;this.onState?.(state);this.run()}
 wander(){const W=this.range||120;this.walkTo=Math.max(-W,Math.min(W,(Math.random()*2-1)*W));if(Math.abs(this.walkTo-this.x)<25)this.walkTo=null;else{this.dir=this.walkTo<this.x?1:-1;this.state='walk';this.t0=performance.now()}}
 run(){if(this.raf||this.reduced&&this.drawn)return;let last=performance.now();
  const step=now=>{this.raf=null;if(this.vis===false)return;const dt=Math.min(.05,(now-last)/1000);last=now;this.tick(now/1000,dt,(now-this.t0)/1000);this.drawn=1;if(!this.reduced)this.raf=requestAnimationFrame(step)};
  this.raf=requestAnimationFrame(step)}
 tick(t,dt,e){const P={bob:0,neck:0,head:0,hx:0,hy:0,earF:0,earB:0,tail:0,jaw:0,blink:0,lie:0,lf:[0,0],lb:[0,0],sf:[0,0],sb:[0,0],look:0,squash:0,jump:0};
  const s=this.state;
  P.bob=Math.sin(t*1.8)*1.2;P.tail=Math.sin(t*1.4)*4;P.head=Math.sin(t*.7)*2;
  if(s==='idle'){this.next-=dt;if(this.next<0){this.next=3+Math.random()*4;const r=Math.random();if(r<.45)this.wander();else if(r<.6){this.ear=0}else if(r<.75){this.sniff=0}else if(r<.85&&this.happyMood)this.set('happy')}
   if(this.ear!=null){this.ear+=dt;P.earF+=-14*Math.sin(Math.min(1,this.ear/.4)*Math.PI);if(this.ear>.4)this.ear=null}
   if(this.sniff!=null){this.sniff+=dt;const k=sm(Math.min(1,this.sniff/.5))*(1-sm((this.sniff-1.6)/.4));P.neck+=-14*k;P.head+=-12*k;P.jaw+=Math.max(0,Math.sin(this.sniff*24))*2*k;if(this.sniff>2)this.sniff=null}
   if(this.happyMood)P.tail+=Math.sin(t*9)*10}
  if(s==='walk'){const sp=60;const d=this.walkTo-this.x;const stepx=Math.sign(d)*Math.min(Math.abs(d),sp*dt);this.x+=stepx;this.phase+=dt*7.5;const ph=this.phase;
   P.lf=[Math.sin(ph)*22,Math.sin(ph+Math.PI)*22];P.lb=[Math.sin(ph+Math.PI)*20,Math.sin(ph)*20];
   P.sf=[Math.max(0,-Math.cos(ph))*-24,Math.max(0,Math.cos(ph))*-24];P.sb=[Math.max(0,Math.cos(ph))*26,Math.max(0,-Math.cos(ph))*26];
   P.bob=Math.abs(Math.sin(ph))*-3;P.tail=Math.sin(ph)*8;P.head=Math.sin(ph*2)*2;if(Math.abs(d)<1){this.state='idle';this.t0=performance.now()}}
  if(s==='happy'||s==='play'){const k=Math.max(0,Math.sin(e*Math.PI*2*1.4));P.jump=k*(s==='play'?38:24);P.lf=[-25*k,-20*k];P.lb=[20*k,24*k];P.sf=[-30*k,-30*k];P.sb=[30*k,30*k];P.tail=Math.sin(t*16)*16;P.earF=-10;P.earB=-6;P.head=6*k;P.blink=.55;
   if(s==='play'&&e>1.2&&e<1.25&&!this.turned){this.dir*=-1;this.turned=1}if(e>this.dur){this.turned=0;this.set('idle')}}
  if(s==='eat'){const k=sm(Math.min(1,e/.5))*(1-sm((e-this.dur+.5)/.5));P.neck=-40*k;P.head=-6*k;P.hy=6*k;P.jaw=Math.max(0,Math.sin(e*12))*6*k;P.tail=Math.sin(t*10)*12;P.lf=[-6*k,-4*k];P.blink=.4*k;if(e>this.dur)this.set('idle')}
  if(s==='howl'){const k=sm(Math.min(1,e/.5))*(1-sm((e-this.dur+.5)/.5));P.neck=16*k;P.head=30*k+Math.sin(e*30)*1.2*k;P.jaw=13*k;P.blink=.95*k;P.earF=8*k;P.earB=10*k;P.tail=-6*k;if(e>this.dur)this.set('idle')}
  if(s==='pet'){P.blink=.9;P.neck=4;P.head=8+Math.sin(e*6)*3;P.earF=14;P.earB=14;P.tail=Math.sin(t*14)*16;if(e>this.dur)this.set('idle')}
  if(s==='sad'){P.neck=-12;P.head=-16;P.earF=22;P.earB=26;P.tail=24;P.blink=.45;P.bob=Math.sin(t*1.1)*1;if(this.dur&&e>this.dur&&!this.stay)this.set('idle')}
  if(s==='sleep'){const k=sm(Math.min(1,e/1));P.lie=k;P.neck=-30*k;P.head=-14*k;P.blink=1*k;P.earF=24*k;P.earB=28*k;P.tail=-72*k;P.bob=Math.sin(t*1.2)*1.5*k;
   P.lf=[48*k,44*k];P.sf=[44*k,44*k];P.lb=[80*k,76*k];P.sb=[-168*k,-164*k];
   if(!this.zz||t-this.zz>1.6){this.zz=t;this.fx('z')}}
  // blink
  if(s!=='sleep'){this.nb=(this.nb??2)-dt;if(this.nb<0){this.bl=0;this.nb=2+Math.random()*3}if(this.bl!=null){this.bl+=dt;const b=this.bl/.12;P.blink=Math.max(P.blink,b<1?b:b<2?2-b:0);if(b>2)this.bl=null}}
  // smooth
  const k=1-Math.pow(.0008,dt);for(const key in P){if(Array.isArray(P[key])){this.p[key]=this.p[key]||[0,0];for(let i=0;i<2;i++)this.p[key][i]=lerp(this.p[key][i],P[key][i],s==='walk'?1:k)}else this.p[key]=lerp(this.p[key]??0,P[key],key==='blink'||(s==='walk'&&key!=='head')?1:k)}
  this.apply()}
 apply(){const p=this.p,o=this.o,g=this.g,R=(el,a,org,extra='')=>el.setAttribute('transform',`${extra} rotate(${a.toFixed(2)} ${org[0]} ${org[1]})`);
  const lieY=p.lie*78;
  g.pet.setAttribute('transform',`translate(${(this.x).toFixed(1)} 0) translate(225 286) scale(${this.dir*this.scale} ${this.scale}) translate(-225 -286)`);
  g.lift.setAttribute('transform',`translate(0 ${(p.bob-p.jump+lieY).toFixed(2)})`);
  g.shadow.setAttribute('transform',`translate(${this.x.toFixed(1)} 0) translate(225 286) scale(${(this.scale*(1-p.jump/120)).toFixed(3)} ${this.scale}) translate(-225 -286)`);
  R(g.tail,p.tail,o.tail);R(g.neck,p.neck,o.neck);g.head.setAttribute('transform',`translate(${p.hx.toFixed(2)} ${p.hy.toFixed(2)}) rotate(${p.neck.toFixed(2)} ${o.neck[0]} ${o.neck[1]}) rotate(${p.head.toFixed(2)} ${o.head[0]} ${o.head[1]})`);R(g.earF,p.earF,o.earF);R(g.earB,p.earB,o.earB);R(g.jaw,-p.jaw,o.jaw);
  g.mouthIn.setAttribute('opacity',Math.min(1,p.jaw/5).toFixed(2));
  const bl=Math.min(1,Math.max(0,p.blink));g.lid.setAttribute('d',`M97,79 C103,68 118,66 128,73 L128,73 C${(118-2*bl).toFixed(1)},${(70+12*bl).toFixed(1)} ${(106).toFixed(1)},${(71+13*bl).toFixed(1)} 97,79Z`);
  g.lfF.setAttribute('opacity',(.72*(1-p.lie)).toFixed(2));g.lbF.setAttribute('opacity',(.72*(1-p.lie)).toFixed(2));R(g.lfN,p.lf[0],o.lfN);R(g.lfF,p.lf[1],o.lfF);R(g.lbN,p.lb[0],o.lbN);R(g.lbF,p.lb[1],o.lbF);
  R(g.lfNS,p.sf[0],o.lfNS);R(g.lfFS,p.sf[1],o.lfFS);R(g.lbNS,p.sb[0],o.lbNS);R(g.lbFS,p.sb[1],o.lbFS)}
 fx(kind){const f=this.q('#fx');const x=(this.dir>0?150:300)+this.x,y=kind==='z'?60+(this.p.lie||0)*50:70;
  const el=document.createElementNS('http://www.w3.org/2000/svg','text');el.setAttribute('x',x);el.setAttribute('y',y);el.setAttribute('class','pfx '+kind);
  el.textContent=kind==='z'?'z':kind==='heart'?'♥':kind==='note'?'♪':'★';f.appendChild(el);setTimeout(()=>el.remove(),1800)}
 destroy(){this.io.disconnect();cancelAnimationFrame(this.raf)}
}
window.Pet=Pet;
window.petScene=()=>`<svg class="scene" viewBox="0 0 420 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--sky1)"/><stop offset="1" stop-color="var(--sky2)"/></linearGradient></defs>
<rect width="420" height="300" fill="url(#sky)"/><circle cx="330" cy="64" r="30" fill="var(--sun)"/>
<path d="M0,210 C60,182 120,196 180,186 C250,174 320,190 420,178 L420,300 L0,300Z" fill="var(--hill)"/>
<path d="M0,250 C80,238 160,246 240,240 C310,235 370,242 420,236 L420,300 L0,300Z" fill="var(--ground)"/>
<g fill="none" stroke="var(--grass)" stroke-width="3" stroke-linecap="round"><path d="M30,262 l-4,-16 M34,262 l2,-18 M38,262 l7,-14 M380,266 l-5,-15 M384,266 l1,-18 M388,266 l6,-13 M120,276 l-3,-12 M124,276 l3,-14"/></g>
<g transform="translate(360 150)"><path d="M0,100 C-4,70 6,52 -6,30 M-4,48 C8,40 16,30 18,18" stroke="#6b4a2e" stroke-width="8" fill="none" stroke-linecap="round"/>
<g fill="var(--leaf)" stroke="var(--ink2)" stroke-width="2.4"><ellipse cx="-14" cy="20" rx="24" ry="16"/><ellipse cx="16" cy="12" rx="22" ry="15"/><ellipse cx="2" cy="-2" rx="24" ry="16"/></g>
<g fill="#9cc84a" stroke="var(--ink2)" stroke-width="2.2"><circle cx="-18" cy="34" r="7"/><circle cx="22" cy="28" r="6.5"/></g></g>
</svg>`;window.PET_ACC=Object.keys(ACC);
})();
