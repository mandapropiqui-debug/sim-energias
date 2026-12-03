/* Globo SIM: pontos de terra, arcos com pacote, faiscas, zoom no Brasil. Canvas 2D, sem libs. */
(()=>{
const D2R=Math.PI/180;
function decode(s){const lo=[],la=[];for(let i=0;i<s.length;i+=6){lo.push(parseInt(s.substr(i,3),36)/10-180);la.push(parseInt(s.substr(i+3,3),36)/10-90)}return{lo,la}}
function Globe(cv,o){
  const ctx=cv.getContext('2d');let W=0,H=0,R=0,dpr=1;
  const land=decode(o.land),N=land.lo.length;
  const pts=o.points,arcs=o.arcs||[];
  const RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
  let lon0=o.start?.lon??20,lat0=o.start?.lat??12,tlon=lon0,tlat=lat0,k=1,tk=1,vx=0,drag=false,lx=0,ly=0,moved=0,auto=!RM,hover=null,sel=null,visible=true;
  const t0=performance.now();
  // atraso de montagem: onda a partir da origem
  const org=o.origin||pts[0];
  const delay=new Float32Array(N),rnd=new Float32Array(N);
  for(let i=0;i<N;i++){const d=gcd(org.lon,org.lat,land.lo[i],land.la[i]);delay[i]=RM?0:d*1.5+Math.random()*.5;rnd[i]=Math.random()}
  function gcd(a,b,c,d){const x=Math.sin((d-b)*D2R/2)**2+Math.cos(b*D2R)*Math.cos(d*D2R)*Math.sin((c-a)*D2R/2)**2;return 2*Math.asin(Math.sqrt(x))}
  function size(){const b=cv.getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);W=cv.width=Math.round(b.width*dpr);H=cv.height=Math.round(b.height*dpr);R=Math.min(W,H)*.43}
  size();addEventListener('resize',size);
  function proj(lon,lat,r=1){
    const l=(lon-lon0)*D2R,p=lat*D2R,p0=lat0*D2R,cp=Math.cos(p);
    const x=cp*Math.sin(l),y=Math.cos(p0)*Math.sin(p)-Math.sin(p0)*cp*Math.cos(l),z=Math.sin(p0)*Math.sin(p)+Math.cos(p0)*cp*Math.cos(l);
    return[W/2+R*k*x*r,H/2-R*k*y*r,z]}
  function xyz(lon,lat){const p=lat*D2R,l=lon*D2R;return[Math.cos(p)*Math.sin(l),Math.sin(p),Math.cos(p)*Math.cos(l)]}
  function fromxyz(v){return[Math.atan2(v[0],v[2])/D2R,Math.asin(v[1])/D2R]}
  function arcPt(a,b,t,h){
    const A=xyz(a.lon,a.lat),B=xyz(b.lon,b.lat);const dot=Math.max(-1,Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2]));const om=Math.acos(dot)||1e-6;
    const s=Math.sin(om);const f=Math.sin((1-t)*om)/s,g=Math.sin(t*om)/s;
    let v=[A[0]*f+B[0]*g,A[1]*f+B[1]*g,A[2]*f+B[2]*g];const L=Math.hypot(...v);v=v.map(c=>c/L);
    const [lo,la]=fromxyz(v);return proj(lo,la,1+h*Math.sin(Math.PI*t)*Math.min(1,om*1.4))}
  const sparks=[];
  function frame(now){
    if(!cv.isConnected)return;
    if(!visible){requestAnimationFrame(frame);return}
    const T=(now-t0)/1000;
    if(auto&&!drag){tlon+=.06}
    if(!drag){lon0+=((tlon-lon0)*.07)+vx;vx*=.92;lat0+=(tlat-lat0)*.07}
    k+=(tk-k)*.07;
    ctx.clearRect(0,0,W,H);
    const cx=W/2,cy=H/2,Rk=R*k;
    // halo da atmosfera
    let g=ctx.createRadialGradient(cx,cy,Rk*.96,cx,cy,Rk*1.22);g.addColorStop(0,'rgba(11,232,255,.28)');g.addColorStop(.5,'rgba(74,98,251,.12)');g.addColorStop(1,'rgba(74,98,251,0)');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,Rk*1.22,0,7);ctx.fill();
    // esfera
    g=ctx.createRadialGradient(cx-Rk*.3,cy-Rk*.35,Rk*.1,cx,cy,Rk);g.addColorStop(0,'#16367A');g.addColorStop(1,'#07122D');
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,Rk,0,7);ctx.fill();
    ctx.strokeStyle='rgba(11,232,255,.35)';ctx.lineWidth=1.2*dpr;ctx.stroke();
    // pontos de terra
    const ds=(1.15+.5*Math.min(k,3))*dpr;
    for(let i=0;i<N;i++){
      const a=T-delay[i];if(a<=0)continue;const e=Math.min(1,a/.9);
      const p=proj(land.lo[i],land.la[i],1+(1-e)*.35);if(p[2]<=0.02)continue;
      const lit=Math.min(1,p[2]*1.2);
      const near=(gcd(org.lon,org.lat,land.lo[i],land.la[i])<.35)&&(e<1||false);
      ctx.globalAlpha=e*(.22+.62*lit);
      ctx.fillStyle=near?'#0BE8FF':'#BFD3FF';
      const s=ds*(.6+.5*e);ctx.fillRect(p[0]-s/2,p[1]-s/2,s,s);
    }
    ctx.globalAlpha=1;
    // contorno do Brasil quando em zoom
    if(o.outline&&k>1.35){
      const al=Math.min(1,(k-1.35)/.8);ctx.strokeStyle='rgba(11,232,255,'+(.9*al)+')';ctx.lineWidth=1.6*dpr;ctx.setLineDash([6*dpr,5*dpr]);ctx.lineDashOffset=-T*14;
      ctx.beginPath();let pen=false;for(const [lo,la] of o.outline){const p=proj(lo,la,1.002);if(p[2]>0){pen?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);pen=true}else pen=false}ctx.stroke();ctx.setLineDash([]);
    }
    // arcos + pacote
    arcs.forEach((ar,ai)=>{
      const a=pts.find(p=>p.id===ar.from),b=pts.find(p=>p.id===ar.to);if(!a||!b)return;
      const t1=Math.max(0,Math.min(1,(T-(RM?0:1.6+ai*.45))/1.4));if(t1<=0)return;
      ctx.setLineDash([2*dpr,5*dpr]);ctx.strokeStyle='rgba(11,232,255,.65)';ctx.lineWidth=1.4*dpr;ctx.beginPath();let pen=false;
      for(let s=0;s<=40;s++){const t=s/40*t1;const p=arcPt(a,b,t,ar.h||.35);if(p[2]>-.05){pen?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]);pen=true}else pen=false}
      ctx.stroke();ctx.setLineDash([]);
      if(t1>=1){
        const per=3.4+ai*.4,ph=((T*1)/per+ai*.27)%1;
        for(let tr=0;tr<10;tr++){const tt=Math.max(0,ph-tr*.012);const p=arcPt(a,b,tt,ar.h||.35);if(p[2]>0){ctx.globalAlpha=(1-tr/10)*.9;ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p[0],p[1],(3.2-tr*.22)*dpr,0,7);ctx.fill()}}
        ctx.globalAlpha=1;
        if(!ar._p||ph<ar._p){const p=proj(b.lon,b.lat);for(let q=0;q<9;q++)sparks.push({x:p[0],y:p[1],vx:(Math.random()-.5)*3,vy:-Math.random()*3,l:1})}
        ar._p=ph;
      }
    });
    for(let i=sparks.length-1;i>=0;i--){const s=sparks[i];s.x+=s.vx*dpr;s.y+=s.vy*dpr;s.vy+=.12;s.l-=.03;if(s.l<=0){sparks.splice(i,1);continue}ctx.globalAlpha=s.l;ctx.fillStyle='#0BE8FF';ctx.fillRect(s.x,s.y,2.2*dpr,2.2*dpr)}ctx.globalAlpha=1;
    // marcadores
    pts.forEach(p=>{
      const q=proj(p.lon,p.lat,1.004);p._s=q;if(q[2]<=.05)return;
      const col=p.type==='feira'?'#7F92FF':p.type==='sede'?'#FFFFFF':'#0BE8FF';
      const live=Math.max(0,Math.min(1,(T-(RM?0:1.2))/.6));
      const pulse=((T*.9+p.lon*.37)%1+1)%1;
      ctx.strokeStyle=col;ctx.globalAlpha=(1-pulse)*.8*live;ctx.lineWidth=1.6*dpr;ctx.beginPath();ctx.arc(q[0],q[1],(5+pulse*20)*dpr,0,7);ctx.stroke();ctx.globalAlpha=live;
      ctx.fillStyle=col;ctx.beginPath();ctx.arc(q[0],q[1],(p===hover||p===sel?6.5:4.6)*dpr,0,7);ctx.fill();
      ctx.strokeStyle='#0A1836';ctx.lineWidth=2*dpr;ctx.stroke();
      if(k>1.6||p===hover||p===sel){ctx.font=(600*1)+' '+13*dpr+'px DM Sans,sans-serif';ctx.fillStyle='#fff';ctx.textBaseline='middle';if(p.below){ctx.textAlign='right';ctx.fillText(p.label,q[0]-11*dpr,q[1]+14*dpr);ctx.textAlign='left'}else ctx.fillText(p.label,q[0]+11*dpr,q[1]-12*dpr)}
      ctx.globalAlpha=1;
    });
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  new IntersectionObserver(e=>{visible=e[0].isIntersecting}).observe(cv);
  /* interacao */
  const pos=e=>{const b=cv.getBoundingClientRect();return[(e.clientX-b.left)*dpr,(e.clientY-b.top)*dpr]};
  const pick=(x,y)=>{let best=null,bd=(26*dpr)**2;pts.forEach(p=>{if(!p._s||p._s[2]<=.05)return;const d=(p._s[0]-x)**2+(p._s[1]-y)**2;if(d<bd){bd=d;best=p}});return best};
  cv.addEventListener('pointerdown',e=>{drag=true;auto=false;moved=0;[lx,ly]=pos(e);vx=0;cv.setPointerCapture(e.pointerId)});
  cv.addEventListener('pointermove',e=>{const [x,y]=pos(e);
    if(drag){const dx=(x-lx)/(R*k)*57;moved+=Math.abs(x-lx)+Math.abs(y-ly);lon0-=dx;tlon=lon0;vx=-dx*.35;lat0=Math.max(-70,Math.min(70,lat0+(y-ly)/(R*k)*40));tlat=lat0;lx=x;ly=y}
    else{const h=pick(x,y);if(h!==hover){hover=h;cv.style.cursor=h?'pointer':'grab'}}});
  const up=e=>{if(!drag)return;drag=false;if(moved<8*dpr){const [x,y]=pos(e);const h=pick(x,y);if(h){sel=h;o.onSelect&&o.onSelect(h)}}};
  cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',()=>drag=false);
  cv.setAttribute('tabindex','0');cv.setAttribute('role','img');
  cv.addEventListener('keydown',e=>{const m={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,8],ArrowDown:[0,-8]}[e.key];if(m){e.preventDefault();auto=false;tlon+=m[0];tlat=Math.max(-70,Math.min(70,tlat+m[1]))}});
  return{
    focus(id,zoom){const p=pts.find(p=>p.id===id);if(!p)return;auto=false;sel=p;tlon=p.lon;tlat=p.lat;if(zoom)tk=zoom},
    zoom(z){tk=z},center(lon,lat){auto=false;tlon=lon;tlat=lat},
    select(id){sel=pts.find(p=>p.id===id)||null},
    setAuto(v){auto=v&&!RM}
  };
}
window.SimGlobe=Globe;
})();
