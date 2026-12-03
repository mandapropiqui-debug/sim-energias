(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
const ROOT=document.documentElement.dataset.root||'';
const WA='5586994907000';
window.SIM={$,$$,RM,WA,mounts:[],sub:'',wa:(lines)=>'https://wa.me/'+WA+'?text='+encodeURIComponent(lines.join('\n'))};
const ss=(k,v)=>{try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v)}catch(e){return null}};


SIM.open=url=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener';document.body.appendChild(a);a.click();a.remove()};
const abs=(root,base)=>{$$('[src],[href],[poster]',root).forEach(el=>['src','href','poster'].forEach(k=>{const v=el.getAttribute(k);if(!v||v[0]==='#'||/^(https?:|mailto:|tel:|data:|blob:)/.test(v))return;try{el.setAttribute(k,new URL(v,base).href)}catch(_){}}))};
const BASE=new URL(ROOT||'./',location.href.split('#')[0]).href;
abs(document,location.href.split('#')[0]);

/* ---------- transição (círculo) ---------- */
const pt=document.createElement('div');pt.className='pt';pt.innerHTML='<img src="'+BASE+'img/sim-circulo.svg" alt="">';document.body.appendChild(pt);

/* ---------- init de um trecho da página ---------- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);if(e.target.dataset.odo!==undefined)odo(e.target)}}),{threshold:.14,rootMargin:'0px 0px -6% 0px'});
function init(root){
  $$('.words,.born',root).forEach(el=>{
    let k=0;
    const walk=n=>{[...n.childNodes].forEach(c=>{
      if(c.nodeType===3){const f=document.createDocumentFragment();c.textContent.split(/(\s+)/).forEach(t=>{if(!t)return;if(/^\s+$/.test(t)){f.appendChild(document.createTextNode(' '));return}const s=document.createElement('span');s.className='w';s.style.setProperty('--k',k++);s.textContent=t;f.appendChild(s)});c.replaceWith(f)}
      else if(c.nodeType===1&&!c.classList.contains('w'))walk(c)})};
    walk(el);
  });
  $$('[data-stagger]',root).forEach(p=>[...p.children].forEach((c,i)=>{c.style.setProperty('--i',i);if(!c.dataset.r)c.dataset.r=p.dataset.stagger||'rise'}));
  $$('[data-r],.words,.born,.sw,[data-odo]',root).forEach(el=>io.observe(el));
  if(RM)$$('[data-r],.words,.born,.sw',root).forEach(el=>el.classList.add('in'));
  $$('[data-tilt]',root).forEach(el=>{
    if(RM||matchMedia('(hover:none)').matches)return;
    el.addEventListener('pointermove',e=>{const r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform=`perspective(900px) rotateY(${x*9}deg) rotateX(${-y*9}deg) translateY(-4px)`});
    el.addEventListener('pointerleave',()=>{el.style.transform=''});
  });
  $$('.faq .q',root).forEach(q=>{
    const btn=$('button',q);if(!btn)return;
    btn.addEventListener('click',()=>{const o=q.classList.toggle('open');btn.setAttribute('aria-expanded',o)});
  });
  $$('.faq .q:first-child',root).forEach(q=>{new IntersectionObserver((es,ob)=>{if(es[0].isIntersecting){setTimeout(()=>{q.classList.add('open');$('button',q).setAttribute('aria-expanded',true)},500);ob.disconnect()}},{threshold:.5}).observe(q)});
  $$('[data-nl]',root).forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();const m=$('input',f).value.trim();if(!m)return;
    const u=SIM.wa(['Olá, SIM Energias!','Quero receber as novidades da SIM.','E-mail: '+m]);
    let ok=$('.nlok',f.parentNode);if(!ok){ok=document.createElement('p');ok.className='nlok';f.after(ok)}
    ok.innerHTML='Para concluir, envie a mensagem pronta: <a href="'+u+'" target="_blank" rel="noopener">abrir o WhatsApp</a>.';SIM.open(u)}));
  $$('[data-wa]',root).forEach(a=>{a.href=SIM.wa(a.dataset.wa.split('|'));a.target='_blank';a.rel='noopener'});
}

/* ---------- nav ---------- */
const nav=$('.nav');
if(nav){
  const b=$('.burger',nav);b&&b.addEventListener('click',()=>{nav.classList.toggle('open');b.setAttribute('aria-expanded',nav.classList.contains('open'))});
  const prog=$('.prog b',nav);
  const upd=()=>{const h=document.documentElement;const p=h.scrollTop/Math.max(1,h.scrollHeight-innerHeight);prog&&prog.style.setProperty('--p',p.toFixed(4));fioUpd(p)};
  addEventListener('scroll',()=>requestAnimationFrame(upd),{passive:true});
}

/* ---------- fio condutor ---------- */
let fioUpd=()=>{};
const fio=$('.fio');
if(fio&&!RM){
  const svg=fio.querySelector('svg'),ln=$('.ln',svg),tr=$('.tr',svg),hd=$('.hd',svg);
  const build=()=>{
    const H=innerHeight,W=30;svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
    const d=`M15 0 V${H}`;tr.setAttribute('d',d);ln.setAttribute('d',d);ln.style.setProperty('--len',H);
    $$('.nd',svg).forEach(n=>n.remove());
    const secs=$$('main .sec,.sec');const doc=document.documentElement.scrollHeight-innerHeight;
    secs.forEach(s=>{const n=document.createElementNS('http://www.w3.org/2000/svg','circle');n.setAttribute('class','nd');n.setAttribute('r',5);n.setAttribute('cx',15);n.dataset.t=(s.offsetTop)/Math.max(1,doc);svg.insertBefore(n,hd);n.setAttribute('cy',Math.min(H-12,Math.max(12,(s.offsetTop/Math.max(1,doc))*H)))});
  };
  build();SIM.fioBuild=build;addEventListener('resize',build);addEventListener('load',()=>setTimeout(build,400));
  fioUpd=p=>{ln.style.setProperty('--p',p);const y=p*innerHeight;hd.setAttribute('cy',y);hd.setAttribute('cx',15);$$('.nd',svg).forEach(n=>n.classList.toggle('on',p>=parseFloat(n.dataset.t)-.001))};
  fioUpd(0);
}

/* ---------- odometer ---------- */
function odo(el){
  const v=String(el.dataset.v||'0'),pre=el.dataset.pre||'',suf=el.dataset.suf||'';
  el.innerHTML='';
  if(pre){const s=document.createElement('span');s.className='od-t';s.textContent=pre;el.appendChild(s)}
  [...v].forEach((ch,i)=>{
    if(!/\d/.test(ch)){const s=document.createElement('span');s.className='od-t';s.textContent=ch;el.appendChild(s);return}
    const col=document.createElement('span');col.className='od-c';const st=document.createElement('span');st.className='od-s';
    const turns=2+i;let h='';for(let t=0;t<turns;t++)for(let d=0;d<10;d++)h+=`<i>${d}</i>`;h+=`<i>${ch}</i>`;
    st.innerHTML=h;col.appendChild(st);el.appendChild(col);
    const n=turns*10;st.style.setProperty('--n',n);
    if(RM){st.style.transform=`translateY(-${n}em)`}else requestAnimationFrame(()=>requestAnimationFrame(()=>{st.style.transition=`transform ${1.6+i*.35}s cubic-bezier(.2,.8,.2,1)`;st.style.transform=`translateY(-${n}em)`}));
  });
  if(suf){const s=document.createElement('span');s.className='od-t suf';s.textContent=suf;el.appendChild(s)}
}
window.SIM.odo=odo;


/* ---------- rotas: troca só o miolo, sem recarregar ---------- */
const REAL=/simenergias\.com\.br$/.test(location.hostname);
const PATHS=['','servicos/','solucoes-nevoa/','contato/','blog/','blog/energia-solar-e-o-crescente-avanco-na-zona-rural/','blog/o-que-e-celula-fotovoltaica/','blog/historia-e-origem-da-energia-solar/'];
const nameOf=p=>p?p.replace(/\/$/,'').replace(/\//g,'-'):'inicio';
const NAMES=PATHS.map(nameOf);
const parseHash=h=>{h=(h||'').replace(/^#/,'');if(!h)return null;let i=NAMES.indexOf(h);if(i>=0)return{path:PATHS[i],sub:''};
  let best=-1;NAMES.forEach((n,j)=>{if(h.startsWith(n+'-')&&(best<0||n.length>NAMES[best].length))best=j});
  return best>=0?{path:PATHS[best],sub:h.slice(NAMES[best].length+1)}:null};
const parseUrl=u=>{u=new URL(u,location.href);const b=u.href.split('#')[0];if(!b.startsWith(BASE))return null;const p=b.slice(BASE.length).replace(/index\.html$/,'');return PATHS.includes(p)?{path:p,sub:u.hash.slice(1)}:null};
let cur=(()=>{const r=parseUrl(location.href.split('#')[0]);return r?r.path:''})(),selfHash=false,busy=false;
const setAddr=(path,sub)=>{
  if(REAL){try{history.pushState(null,'',BASE+path+(sub?'#'+sub:''))}catch(_){}}
  else{const h=nameOf(path)+(sub?'-'+sub:'');if(location.hash.slice(1)!==h){selfHash=true;try{history.replaceState(null,'','#'+h)}catch(_){location.hash=h}setTimeout(()=>selfHash=false,60)}}
};
SIM.setSub=sub=>{SIM.sub=sub;if(REAL){try{history.replaceState(null,'','#'+sub)}catch(_){}}else setAddr(cur,sub)};
const mount=()=>{const m=$('#main');init(m);SIM.mounts.forEach(f=>{try{f()}catch(err){console.error(err)}});SIM.fioBuild&&setTimeout(SIM.fioBuild,60);
  $$('.nav nav a').forEach(a=>{const r=parseUrl(a.href);const on=!!r&&(r.path===cur||(r.path==='blog/'&&cur.startsWith('blog/')));a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
  const nv=$('.nav');nv&&nv.classList.remove('open')};
const toSub=()=>{const s=SIM.sub;if(!s){scrollTo(0,0);return}const el=document.getElementById(s)||(cur==='servicos/'&&document.getElementById('lista'));if(el){const y=el.getBoundingClientRect().top+scrollY-90;scrollTo(0,Math.max(0,y))}else scrollTo(0,0)};
async function go(path,sub,ev,addr=true){
  if(busy)return;sub=sub||'';
  if(path===cur){SIM.sub=sub;if(addr)setAddr(path,sub);SIM.onSub&&SIM.onSub(sub);toSub();return}
  busy=true;const url=BASE+path+'index.html';const anim=!RM&&!!ev;
  if(anim){pt.style.setProperty('--cx',ev.clientX+'px');pt.style.setProperty('--cy',ev.clientY+'px');pt.className='pt go'}
  try{
    const [res]=await Promise.all([fetch(url),new Promise(r=>setTimeout(r,anim?620:0))]);
    if(!res.ok)throw 0;
    const doc=new DOMParser().parseFromString(await res.text(),'text/html');const nm=doc.getElementById('main');if(!nm)throw 0;
    abs(nm,url);
    const m=document.importNode(nm,true);$('#main').replaceWith(m);
    document.title=doc.title;['meta[name=description]','link[rel=canonical]'].forEach(q=>{const a=$(q),b=doc.querySelector(q);if(a&&b)[...b.attributes].forEach(t=>a.setAttribute(t.name,t.value))});
    cur=path;SIM.sub=sub;document.body.dataset.page=nameOf(path);document.body.style.overflow='';
    if(addr)setAddr(path,sub);
    mount();toSub();
  }catch(err){busy=false;location.href=BASE+path+(sub?'#'+sub:'');return}
  if(anim)requestAnimationFrame(()=>{pt.className='pt out';setTimeout(()=>{pt.className='pt'},1150)});
  busy=false;
}
SIM.go=go;
addEventListener('click',e=>{
  const a=e.target.closest('a[href]');if(!a||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.defaultPrevented)return;
  const h=a.getAttribute('href');if(!h||h[0]==='#')return;
  const r=parseUrl(a.href);if(!r)return;
  e.preventDefault();go(r.path,r.sub,e);
});
addEventListener('hashchange',()=>{if(selfHash||REAL)return;const r=parseHash(location.hash);if(r)go(r.path,r.sub,null,false)});
addEventListener('popstate',()=>{if(!REAL)return;const r=parseUrl(location.href);if(r)go(r.path,r.sub,null,false)});

/* ---------- start ---------- */
addEventListener('DOMContentLoaded',()=>{
  document.body.dataset.page=nameOf(cur);
  const r=REAL?null:parseHash(location.hash);
  if(r&&r.path!==cur){const m=$('#main');m.style.visibility='hidden';init(document.body);go(r.path,r.sub,null,false).then(()=>{})}
  else{SIM.sub=r?r.sub:(REAL?location.hash.slice(1):'');init(document.body);SIM.mounts.forEach(f=>{try{f()}catch(err){console.error(err)}});if(SIM.sub)setTimeout(toSub,80)}
});
})();
