SIM.mounts.push(()=>{
const {$,$$,RM}=SIM;SIM.onSub=null;
/* serviços: abas trocam só o painel */
const tabs=$$('.tab');
if(tabs.length){
  const alias={energia:'solar',eletrica:'eletrica'};
  const show=(id,push)=>{
    id=alias[id]||id;const t=tabs.find(x=>x.dataset.p===id)||tabs[0];
    tabs.forEach(x=>{const on=x===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});
    $$('.spn').forEach(p=>p.classList.toggle('on',p.id==='p-'+t.dataset.p));
    if(push)SIM.setSub(t.dataset.p);
  };
  tabs.forEach(t=>t.addEventListener('click',()=>show(t.dataset.p,true)));
  show(SIM.sub||tabs[0].dataset.p,false);SIM.onSub=s=>show(s||tabs[0].dataset.p,false);
}
/* névoa: cabeçalho com névoa limpa pelo dedo */
const fh=$('.fogh'),fc=$('#fogcv');
if(fh&&fc){
  const x=fc.getContext('2d');let w,h,dpr=Math.min(2,devicePixelRatio||1);
  const sz=()=>{const b=fh.getBoundingClientRect();w=fc.width=b.width*dpr;h=fc.height=b.height*dpr;x.globalCompositeOperation='source-over';x.fillStyle='rgba(52,84,170,.78)';x.fillRect(0,0,w,h)};sz();addEventListener('resize',sz);
  const wipe=(px,py)=>{const r=90*dpr,g=x.createRadialGradient(px,py,r*.15,px,py,r);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-out';x.fillStyle=g;x.beginPath();x.arc(px,py,r,0,7);x.fill();x.globalCompositeOperation='source-over'};
  const mv=e=>{const b=fh.getBoundingClientRect();wipe((e.clientX-b.left)*dpr,(e.clientY-b.top)*dpr)};
  fh.addEventListener('pointermove',mv);
  let T=0;if(!RM)(function L(){T+=.012;const px=(Math.sin(T)*.5+.5)*w,py=(Math.cos(T*.7)*.5+.5)*h;const g=x.createRadialGradient(px,py,0,px,py,Math.max(w,h)*.4);g.addColorStop(0,'rgba(120,150,240,.07)');g.addColorStop(1,'rgba(120,150,240,0)');x.fillStyle=g;x.fillRect(0,0,w,h);if(fc.isConnected)requestAnimationFrame(L)})();
  if(!RM)setTimeout(()=>{let i=0;const iv=setInterval(()=>{const t=i/40;wipe((.18+.5*t)*w,(.45+.2*Math.sin(t*9))*h);if(++i>40)clearInterval(iv)},22)},900);else x.clearRect(0,0,w,h);
}
/* escopo autorizado */
const tg=$('#scopeT'),rd=$('#radar');
if(tg&&rd){
  const st=$('#scopeS');
  const txt=['Escopo ainda não autorizado: nada é testado. O pentest só começa depois que o cliente define o que pode ser testado.','Escopo autorizado: os alvos dentro do escopo são testados continuamente; o que está fora do escopo não é tocado.'];
  const upd=on=>{tg.setAttribute('aria-pressed',on);rd.classList.toggle('on',on);st.textContent=txt[on?1:0]};
  tg.addEventListener('click',()=>upd(tg.getAttribute('aria-pressed')!=='true'));upd(false);
}
/* contato: formulário vira mensagem do WhatsApp em linhas */
const f=$('#cform');
if(f){
  f.addEventListener('submit',e=>{
    e.preventDefault();const g=n=>f.elements[n].value.trim();
    const L=['Olá, SIM Energias!','Nome: '+g('nome')+' '+g('sobrenome'),'E-mail: '+g('email')];
    if(g('org'))L.push('Organização: '+g('org'));
    L.push('Tipo de solicitação: '+g('tipo'));
    if(g('msg'))L.push('Mensagem: '+g('msg'));
    L.push('Quero falar sobre o meu projeto.');
    const u=SIM.wa(L);$('.ok',f).innerHTML='Sua mensagem está pronta. Se o WhatsApp não abriu sozinho, <a href="'+u+'" target="_blank" rel="noopener">toque aqui para enviar</a>.';SIM.open(u);
  });
}
/* plugue */
const ph=$('#plugH'),ps=$('#plugS');
if(ph&&ps){
  const trk=ph.parentElement;let drag=false,sx=0,x0=0,done=false;
  const max=()=>trk.clientWidth-ph.offsetWidth-ps.offsetWidth+30;
  const set=v=>{x0=Math.max(0,Math.min(max(),v));ph.style.transform=`translateX(${x0}px)`;ps.classList.toggle('hot',x0>max()*.8);$('#cable').setAttribute('x2',ph.offsetLeft+x0+ph.offsetWidth*.5)};
  const fire=()=>{if(done)return;done=true;set(max());ph.querySelector('b').textContent='Conectado';SIM.open(SIM.wa(['Olá, SIM Energias!','Vim pelo site e quero falar sobre um projeto.']));setTimeout(()=>{done=false;ph.querySelector('b').textContent='';ph.style.transition='transform .6s cubic-bezier(.2,.8,.2,1)';set(0);setTimeout(()=>ph.style.transition='',700)},2200)};
  ph.addEventListener('pointerdown',e=>{drag=true;sx=e.clientX-x0;ph.setPointerCapture(e.pointerId);ph.style.transition='';e.preventDefault()});
  ph.addEventListener('pointermove',e=>{if(drag)set(e.clientX-sx)});
  const up=()=>{if(!drag)return;drag=false;if(x0>max()*.8)fire();else{ph.style.transition='transform .5s cubic-bezier(.2,.8,.2,1)';set(0);setTimeout(()=>ph.style.transition='',600)}};
  ph.addEventListener('pointerup',up);ph.addEventListener('pointercancel',up);
  ph.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fire()}});
  addEventListener('resize',()=>set(0));set(0);
}
});
