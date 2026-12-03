SIM.mounts.push(()=>{
const {$,$$,RM}=SIM;
if(!$('#intro'))return;
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};
const intro=$('#intro');let started=false;
function startGlobe(){if(started)return;started=true;setTimeout(initGlobe,0)}

/* ---------- abertura: disjuntor ---------- */
function finishIntro(){
  intro.classList.add('gone');document.body.style.overflow='';ss('simintro','1');scrollTo(0,0);startGlobe();
}
if(RM||ss('simintro')==='1'){intro.classList.add('gone');startGlobe()}
else{
  document.body.style.overflow='hidden';
  const lev=$('#lev'),slot=$('#slot'),fill=$('#fill'),w1=$('#w1'),emb=$('#embx'),brk=$('#brk'),hint=$('#hint');
  let p=0,drag=false,sy=0,sp=0,done=false,moved=0;
  const range=()=>slot.clientHeight-lev.offsetHeight;
  const set=v=>{p=Math.max(0,Math.min(1,v));lev.style.bottom=(p*range())+'px';fill.style.height=(p*range()+lev.offsetHeight*.5)+'px';w1.style.strokeDashoffset=200*(1-p);
    emb.classList.toggle('s1',p>.28);emb.classList.toggle('s2',p>.58);emb.classList.toggle('s3',p>.93)};
  const open=()=>{
    if(done)return;done=true;set(1);brk.classList.add('on');hint.textContent='Ligado.';hint.style.animation='none';hint.style.color='#0BE8FF';lev.style.animation='none';
    setTimeout(()=>{const b=emb.getBoundingClientRect();intro.style.setProperty('--ex',(b.left+b.width/2)+'px');intro.style.setProperty('--ey',(b.top+b.height/2)+'px');
      intro.classList.add('hole');},650);
    setTimeout(finishIntro,1900);
  };
  const anim=(to,ms,cb)=>{const f=p,t0=performance.now();const st=n=>{const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,3);set(f+(to-f)*e);k<1?requestAnimationFrame(st):cb&&cb()};requestAnimationFrame(st)};
  lev.addEventListener('pointerdown',e=>{if(done)return;drag=true;moved=0;sy=e.clientY;sp=p;lev.style.animation='none';lev.setPointerCapture(e.pointerId);e.preventDefault()});
  lev.addEventListener('pointermove',e=>{if(!drag)return;moved=Math.max(moved,Math.abs(e.clientY-sy));set(sp+(sy-e.clientY)/range())});
  const up=()=>{if(!drag)return;drag=false;if(moved<6)anim(1,800,open);else if(p>.9)open();else anim(0,350,()=>{lev.style.animation=''})};
  lev.addEventListener('pointerup',up);lev.addEventListener('pointercancel',up);
  lev.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '||e.key==='ArrowUp'){e.preventDefault();anim(1,800,open)}});
  $('#skip').addEventListener('click',()=>{done=true;intro.classList.add('hole');intro.style.setProperty('--ex','50%');intro.style.setProperty('--ey','50%');setTimeout(finishIntro,900)});
  set(0);
}

/* ---------- globo ---------- */
const POINTS=[
 {id:'ter',label:'Teresina',lon:-42.80,lat:-5.09,type:'sede',tag:'Sede',title:'Teresina, Piauí',img:'img/casa-ininga.jpg',
  lines:['Infraestrutura elétrica e de telecom do Aeroporto de Teresina, desde 2023.','Radiotransmissão e programação de mais de 600 câmeras corporais da Polícia Militar do Piauí, com a Motorola Solutions.','Sistema solar residencial com 34 módulos e 11,22 kWp, que gerou R$ 1.390,00 de economia por mês para o cliente.'],
  src:'Posts da SIM no Instagram: 4/9/2026, 18/8/2026 e 5/9/2022'},
 {id:'mat',label:'Matões',below:true,lon:-43.20,lat:-5.50,type:'obra',tag:'Obra',title:'Matões, Maranhão',img:'img/usina.jpg',
  lines:['Agropecuária Estrela Verde: sistema fotovoltaico instalado pela SIM.','Economia de R$ 48.531,00 por ano e mais de R$ 1,2 milhão em 25 anos, segundo o post da SIM.'],
  src:'Post da SIM no Instagram, 24/10/2022'},
 {id:'sp',label:'São Paulo',lon:-46.63,lat:-23.55,type:'feira',tag:'Feira',title:'Intersolar South America',img:'',
  lines:['A SIM publicou a participação na maior feira de energia solar da América do Sul, em São Paulo.'],
  src:'Post da SIM no Instagram, 30/8/2024'},
 {id:'gz',label:'Cantão',lon:113.26,lat:23.13,type:'feira',tag:'Feira',title:'Canton Fair, China',img:'',
  lines:['A SIM publicou a viagem à Canton Fair, em Guangzhou, em outubro de 2024.'],
  src:'Posts da SIM no Instagram, 17, 24 e 27/10/2024'}
];
const card=$('#pc');
let cardT=0;
function show(p){
  clearInterval(cardT);
  const R=document.documentElement.dataset.root||'';
  card.innerHTML=(p.img?`<img src="${R}${p.img}" alt="">`:'')+`<div class="cb"><span class="tag">${p.tag}</span><h3>${p.title}</h3><div class="ln">${p.lines.map((l,i)=>`<p class="${i?'':'on'}">${l}</p>`).join('')}</div>${p.lines.length>1?`<div class="dots">${p.lines.map((_,i)=>`<button aria-label="Informação ${i+1} de ${p.lines.length}" class="${i?'':'on'}"></button>`).join('')}</div>`:''}<p class="fs">Fonte: ${p.src}</p></div>`;
  card.classList.remove('pop');void card.offsetWidth;card.classList.add('pop');
  const ps=$$('.ln p',card),ds=$$('.dots button',card);let k=0;
  const set=i=>{k=i;ps.forEach((x,j)=>x.classList.toggle('on',j===i));ds.forEach((x,j)=>x.classList.toggle('on',j===i))};
  ds.forEach((d,i)=>d.addEventListener('click',()=>{clearInterval(cardT);set(i)}));
  if(ps.length>1&&!RM)cardT=setInterval(()=>{if(!card.isConnected){clearInterval(cardT);return}set((k+1)%ps.length)},4200);
}
let G;
function initGlobe(){
  G=SimGlobe($('#globe'),{land:SIM_LAND,outline:SIM_BR,points:POINTS,origin:POINTS[0],start:{lon:150,lat:18},
    arcs:[{from:'ter',to:'sp',h:.32},{from:'ter',to:'gz',h:.55}],onSelect:p=>show(p)});
  G.center(innerWidth<981?-45:-60,-14);setTimeout(()=>{G.select('ter');show(POINTS[0])},RM?0:2600);
  $$('.chip').forEach(c=>c.addEventListener('click',()=>{
    $$('.chip').forEach(x=>x.classList.toggle('on',x===c));const z=+c.dataset.z;
    const mob=innerWidth<981;if(z===1){G.zoom(1);G.center(mob?-45:-60,-14)}else if(z<5){G.zoom(z);G.center(mob?-52:-60,-13)}else{G.zoom(z);G.center(mob?-43:-45.5,-5.6)}}));
}

/* ---------- medidor: fonte ---------- */
$$('.mt').forEach(m=>m.addEventListener('click',()=>{$$('.mt').forEach(x=>x.classList.toggle('on',x===m));$('#src').textContent='Fonte: '+m.dataset.src+'.'}));

/* ---------- sol ---------- */
const sun=$('#sun'),scene=$('#scene');
if(sun){
  const sc=$('#sunc'),sh=$('#sunh'),mo=$('#moonc'),sk0=$('#sk0'),sk1=$('#sk1'),stars=$('#stars'),pn=$$('.pn'),waves=$('#waves'),tl=$('#tl'),beam=$('#beam'),bat=$('#bat'),ceye=$('#ceye'),cap=$('#scap');
  for(let i=0;i<46;i++){const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('cx',Math.random()*800);c.setAttribute('cy',Math.random()*300);c.setAttribute('r',Math.random()*1.6+.4);c.setAttribute('fill','#fff');c.style.animation=`blink ${2+Math.random()*3}s ease-in-out infinite`;stars.appendChild(c)}
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  const hex=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
  const C={day0:[45,156,255],day1:[11,232,255],dus0:[74,98,251],dus1:[22,50,107],ng0:[5,12,32],ng1:[14,33,80]};
  const arc=t=>[80+640*t,400-300*Math.sin(Math.PI*t)];
  function upd(){
    const u=sun.value/100,isDay=u<.6;let f=0;
    if(isDay){const t=u/.6,[x,y]=arc(t);f=Math.sin(Math.PI*t);sc.setAttribute('cx',x);sc.setAttribute('cy',y);sh.setAttribute('cx',x);sh.setAttribute('cy',y);sc.style.opacity=1;sh.style.opacity=1;mo.setAttribute('opacity',0)}
    else{const t=(u-.6)/.4,[x,y]=arc(t);sc.style.opacity=0;sh.style.opacity=0;mo.setAttribute('transform',`translate(${x} ${y})`);mo.setAttribute('opacity',1)}
    const k=Math.min(1,f*2.2);
    let a0,a1;if(isDay){a0=mix(C.dus0,C.day0,k);a1=mix(C.dus1,C.day1,k)}else{a0=C.ng0;a1=C.ng1}
    if(isDay&&u>.5){const q=(u-.5)/.1;a0=mix(a0,C.ng0,q);a1=mix(a1,C.ng1,q)}
    sk0.setAttribute('stop-color',hex(a0));sk1.setAttribute('stop-color',hex(a1));
    const night=!isDay||u>.55,lit=isDay&&f>.28;
    stars.style.opacity=night?1:0;pn.forEach(p=>p.classList.toggle('lit',lit));
    waves.setAttribute('opacity',night?1:.0);tl.setAttribute('fill',night?'#FF4D4D':'#0A1836');beam.setAttribute('opacity',night?.35:0);ceye.setAttribute('fill',night?'#0BE8FF':'#0A1836');bat.setAttribute('opacity',night?1:0);
    cap.textContent=lit?'Dia: os painéis trabalham com o sol.':night?'Noite: torre, câmera e carregador seguem em operação.':'Fim de tarde.';
  }
  sun.addEventListener('input',upd);upd();
  if(!RM){let a=22,dir=1,t=0;const auto=()=>{if(sun._touched||!sun.isConnected)return;a+=dir*.08;if(a>60||a<14)dir*=-1;sun.value=a;upd();requestAnimationFrame(auto)};sun.addEventListener('pointerdown',()=>sun._touched=true);setTimeout(auto,1500)}
}

/* ---------- nevoa ---------- */
const fb=$('#fogbox'),fc=$('#fogc');
if(fb&&fc){
  const x=fc.getContext('2d');let w,h,dpr=Math.min(2,devicePixelRatio||1),T=0,last=0,vis=false,demo=false;
  const fh=$('.fh',fb);if(fh)fh.textContent=matchMedia('(hover:none)').matches?'Passe o dedo na névoa':'Passe o mouse na névoa';
  const sz=()=>{const b=fb.getBoundingClientRect();w=fc.width=b.width*dpr;h=fc.height=b.height*dpr;x.fillStyle='rgba(226,236,255,.96)';x.fillRect(0,0,w,h)};sz();addEventListener('resize',()=>{if(fc.isConnected)sz()});
  const wipe=(px,py,r=80)=>{r*=dpr;const g=x.createRadialGradient(px,py,r*.2,px,py,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.globalCompositeOperation='source-over'};
  const sweep=()=>{if(demo||RM)return;demo=true;if(fh)fh.style.opacity=0;let i=0;const iv=setInterval(()=>{const t=i/46;wipe((.1+.8*t)*w,(.5+.22*Math.sin(t*7))*h,110);if(++i>46)clearInterval(iv)},20)};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&e[0].intersectionRatio>.5)setTimeout(sweep,500)},{threshold:[0,.55]}).observe(fb);
  const mv=e=>{const b=fb.getBoundingClientRect();wipe((e.clientX-b.left)*dpr,(e.clientY-b.top)*dpr);last=performance.now();if(fh)fh.style.opacity=0};
  fb.addEventListener('pointermove',mv);fb.addEventListener('pointerdown',mv);
  const loop=()=>{if(!fc.isConnected)return;if(vis&&performance.now()-last>6000){T+=.01;x.fillStyle='rgba(226,236,255,.004)';x.fillRect(0,0,w,h)}requestAnimationFrame(loop)};
  if(RM)x.clearRect(0,0,w,h);else loop();
}

/* ---------- rota ---------- */
const route=$('#route');
if(route){
  const c1=$('#c1'),lis=$$('li',route);
  const upd=()=>{const r=route.getBoundingClientRect(),vh=innerHeight;const p=Math.max(0,Math.min(1,(vh*.62-r.top)/r.height));c1.style.strokeDashoffset=1000*(1-p);lis.forEach(l=>{l.classList.toggle('on',l.getBoundingClientRect().top<vh*.68)})};
  const sc=()=>{if(!route.isConnected){removeEventListener('scroll',sc);return}requestAnimationFrame(upd)};addEventListener('scroll',sc,{passive:true});upd();
}
});
