/* Bichinho virtual: filhote de guará feito com poses ilustradas (sprites).
   Troca de pose conforme a ação, com respiração, passos, pulos e transições suaves. */
(function(){
const POSES={stand:{f:1,h:1},look:{f:1,h:1},sit:{f:1,h:.92},walk:{f:1,h:.9},run:{f:1,h:.78},ball:{f:1,h:.86},bow:{f:-1,h:.86},jump:{f:1,h:1.04},pet:{f:-1,h:1},sleep:{f:-1,h:.62},ask:{f:-1,h:.95}};
const SRC=k=>'pet/'+k+'.webp';
for(const k in POSES){const i=new Image();i.src=SRC(k)}
const sm=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
class Pet{
 constructor(host,opt={}){this.host=host;this.scale=opt.scale||1;this.x=opt.x||0;this.dir=1;this.range=90;this.state='idle';this.t0=performance.now();this.next=1.5+Math.random()*2;this.pose='stand';
  host.innerHTML=`<div class="pshadow"></div><div class="pbody"><img alt="Seu guará" draggable="false" src="${SRC('stand')}"></div><div class="pfxl"></div><div class="pfruit" hidden></div>`;
  this.el=host.querySelector('.pbody');this.img=this.el.querySelector('img');this.sh=host.querySelector('.pshadow');this.fxl=host.querySelector('.pfxl');this.fruit=host.querySelector('.pfruit');
  this.reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  this.io=new IntersectionObserver(es=>{this.vis=es[0].isIntersecting;if(this.vis)this.run()});this.io.observe(host);this.run()}
 setPose(k){if(this.pose===k)return;this.pose=k;this.img.src=SRC(k);this.pop=performance.now()}
 set(state,dur){this.state=state;this.t0=performance.now();this.walkTo=null;this.dur=dur||{happy:1.6,eat:3,howl:2.8,pet:2.4,play:3.4,sad:0}[state]||0;
  if(state==='eat'){this.fruit.hidden=false;this.fruit.classList.remove('bite');void this.fruit.offsetWidth;this.fruit.classList.add('bite')}else this.fruit.hidden=true;this.run()}
 wander(fast){const W=this.range;let to=(Math.random()*2-1)*W;if(Math.abs(to-this.x)<30)to=this.x>0?-W*.6:W*.6;this.walkTo=to;this.dir=to>this.x?1:-1;this.state=fast?'run':'walk';this.t0=performance.now()}
 run(){if(this.raf)return;let last=performance.now();const step=now=>{this.raf=null;if(this.vis===false)return;const dt=Math.min(.05,(now-last)/1000);last=now;this.tick(now/1000,dt,(now-this.t0)/1000);if(!this.reduced)this.raf=requestAnimationFrame(step)};this.raf=requestAnimationFrame(step)}
 tick(t,dt,e){let pose='stand',bob=0,jump=0,rot=0,sx=1,sy=1;const s=this.state;
  const breath=Math.sin(t*2.2)*.012;sy+=breath;sx-=breath*.5;
  if(s==='idle'){this.next-=dt;pose=this.idlePose||'stand';
   if(this.next<0){this.next=2.5+Math.random()*3.5;const r=Math.random();
    if(this.hungry){this.idlePose=r<.6?'ask':'sit'}
    else if(r<.36)this.wander(false);else if(r<.46&&this.happyMood)this.wander(true);
    else if(r<.62)this.idlePose='sit';else if(r<.76)this.idlePose='look';else if(r<.86&&this.ball&&this.happyMood){this.set('play')}else this.idlePose='stand'}
   rot=Math.sin(t*.9)*1}
  if(s==='walk'||s==='run'){const fast=s==='run';const sp=fast?150:70;const d=this.walkTo-this.x;this.x+=Math.sign(d)*Math.min(Math.abs(d),sp*dt);pose=fast?'run':'walk';
   const f=fast?11:8;bob=Math.abs(Math.sin(t*f))*(fast?10:5);rot=Math.sin(t*f)*(fast?4:2.5);if(Math.abs(d)<1){this.state='idle';this.idlePose=Math.random()<.5?'sit':'stand';this.next=1.5+Math.random()*2}}
  if(s==='happy'){pose='jump';jump=Math.max(0,Math.sin(e*Math.PI/.8))*34;rot=Math.sin(e*12)*3;if(e>this.dur)this.set('idle')}
  if(s==='play'){if(e<1.1){pose='run';this.x+=this.dir*120*dt;if(Math.abs(this.x)>this.range){this.dir*=-1}bob=Math.abs(Math.sin(t*11))*9;rot=Math.sin(t*11)*4}
   else if(e<2.2){pose=this.ball?'ball':'bow';sy+=Math.sin(e*14)*.02}else{pose='jump';jump=Math.max(0,Math.sin((e-2.2)*Math.PI/.7))*40}if(e>this.dur)this.set('idle')}
  if(s==='eat'){pose='bow';sy+=Math.max(0,Math.sin(e*10))*.025;if(e>this.dur){this.fruit.hidden=true;this.set('happy')}}
  if(s==='pet'){pose='pet';rot=Math.sin(e*5)*2;if(e>this.dur)this.set('idle')}
  if(s==='howl'){pose='jump';rot=Math.sin(e*30)*1.2-2;sy+=.02;if(e>this.dur)this.set('idle')}
  if(s==='sleep'){pose='sleep';sy=1+Math.sin(t*1.3)*.02;sx=1;if(!this.zz||t-this.zz>1.5){this.zz=t;this.fx('z')}}
  if(s==='sad'){pose='ask';rot=Math.sin(t*.8)*1.5}
  this.setPose(pose);
  const P=POSES[pose],flip=this.dir*P.f;
  const pop=this.pop?sm((performance.now()-this.pop)/180):1;const pk=.9+.1*pop;
  this.el.style.height=(P.h*100*this.scale)+'%';
  this.el.style.transform=`translateX(calc(-50% + ${this.x.toFixed(1)}px)) translateY(${(-bob-jump).toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${(sx*pk*flip).toFixed(3)},${(sy*pk).toFixed(3)})`;
  this.sh.style.transform=`translateX(calc(-50% + ${this.x.toFixed(1)}px)) scale(${(this.scale*(1-jump/140)*(pose==='sleep'?1.25:pose==='run'?1.15:1)).toFixed(3)})`;
  this.fruit.style.transform=`translateX(calc(-50% + ${(this.x+this.dir*78*this.scale).toFixed(1)}px))`}
 fx(kind){const s=document.createElement('span');s.className='pfx2 '+kind;s.textContent=kind==='z'?'z':kind==='heart'?'♥':kind==='note'?'♪':'★';
  s.style.left=`calc(50% + ${(this.x+(Math.random()*40-20)).toFixed(0)}px)`;this.fxl.appendChild(s);setTimeout(()=>s.remove(),1800)}
 wear(){} destroy(){this.io.disconnect();cancelAnimationFrame(this.raf)}
}
window.Pet=Pet;
window.petScene=(o={})=>{const sc=o.scene||'dia';
 const sky={dia:['#ffe2b8','#fff6e6','#ffd27a'],por:['#ff9f6b','#ffd9a0','#ff7a3d'],noite:['#1f2347','#46365e','#f4ecd0']}[sc];
 const stars=sc==='noite'?Array.from({length:22},(_,i)=>`<circle cx="${(i*73)%420}" cy="${(i*37)%140+8}" r="${i%3?1.2:1.8}" fill="#fff" opacity=".85"/>`).join(''):'';
 const ipe=o.ipe?`<g transform="translate(70 168)"><path d="M0,90 C-2,60 6,40 -4,20 M-2,40 C-14,30 -20,20 -20,10" stroke="#6b4a2e" stroke-width="7" fill="none" stroke-linecap="round"/><g fill="#ffd21f" stroke="#c99a00" stroke-width="1.5">${[[-16,8,20],[10,0,22],[-2,-14,20],[20,16,16],[-26,22,14]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g></g>`:'';
 return `<svg class="scene" viewBox="0 0 420 300" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
<defs><linearGradient id="sky${sc}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>
<rect width="420" height="300" fill="url(#sky${sc})"/>${stars}<circle cx="330" cy="${sc==='por'?120:64}" r="${sc==='noite'?22:30}" fill="${sky[2]}"/>
<path d="M0,210 C60,182 120,196 180,186 C250,174 320,190 420,178 L420,300 L0,300Z" fill="${sc==='noite'?'#3e3550':sc==='por'?'#d9905a':'#e9d29a'}"/>
<path d="M0,250 C80,238 160,246 240,240 C310,235 370,242 420,236 L420,300 L0,300Z" fill="${sc==='noite'?'#2e2a3a':sc==='por'?'#c27a48':'#d9b673'}"/>
<g fill="none" stroke="${sc==='noite'?'#5d7a3a':'#8aa84a'}" stroke-width="3" stroke-linecap="round"><path d="M30,262 l-4,-16 M34,262 l2,-18 M38,262 l7,-14 M380,266 l-5,-15 M384,266 l1,-18 M388,266 l6,-13 M120,276 l-3,-12 M124,276 l3,-14"/></g>
${ipe}<g transform="translate(360 150)"><path d="M0,100 C-4,70 6,52 -6,30 M-4,48 C8,40 16,30 18,18" stroke="#6b4a2e" stroke-width="8" fill="none" stroke-linecap="round"/>
<g fill="${sc==='noite'?'#4f7d34':'#7bb24a'}" stroke="#14202e" stroke-width="2.4"><ellipse cx="-14" cy="20" rx="24" ry="16"/><ellipse cx="16" cy="12" rx="22" ry="15"/><ellipse cx="2" cy="-2" rx="24" ry="16"/></g>
<g fill="#9cc84a" stroke="#14202e" stroke-width="2.2"><circle cx="-18" cy="34" r="7"/><circle cx="22" cy="28" r="6.5"/></g></g></svg>`};
})();
