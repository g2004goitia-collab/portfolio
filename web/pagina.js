// Idiomas, demostraciones y unión del desplazamiento con la escena 3D
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,TX=JSON.parse($('#tx').textContent);
let L='en';const oyentes=[];
const num=(v,d=0)=>v.toLocaleString({en:'en-GB',es:'es-ES',fr:'fr-FR'}[L],{minimumFractionDigits:d,maximumFractionDigits:d});
function idioma(l,guarda){L=TX[l]?l:'en';const t=TX[L];document.documentElement.lang=L;
  $$('[data-i]').forEach(e=>{e.innerHTML=t[e.dataset.i]});$$('[data-a]').forEach(e=>e.setAttribute('aria-label',t[e.dataset.a]));
  $$('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L));$$('[data-pdf]').forEach(a=>a.href=`pdf/CV-Guillermo-Goitia-${L.toUpperCase()}.pdf`);
  if(guarda){const u=new URL(location);L==='en'?u.searchParams.delete('l'):u.searchParams.set('l',L);history.replaceState(null,'',u)}
  oyentes.forEach(f=>f())}
$$('[data-l]').forEach(b=>b.onclick=()=>idioma(b.dataset.l,true));

/* 1 · lectura del plano */
{const d=$('#plano'),F=$$('.campos div',d),b=$('button',d);let id=0;
 const marca=k=>$$('[data-f]',d).forEach(e=>e.classList.toggle('on',e.dataset.f===k));
 const limpia=()=>{clearTimeout(id);F.forEach(f=>f.classList.remove('ok'));marca()};
 function leer(){limpia();d.classList.add('leyendo');let i=0;(function paso(){if(i<F.length){F[i].classList.add('ok');marca(F[i].dataset.f);i++;id=setTimeout(paso,quieto?0:430)}else{marca();d.classList.remove('leyendo');d.classList.add('leido');b.dataset.i='d1r';b.textContent=TX[L].d1r}})()}
 b.onclick=leer;
 $$('[data-f]',d).forEach(e=>{e.addEventListener('pointerenter',()=>d.classList.contains('leido')&&marca(e.dataset.f));e.addEventListener('pointerleave',()=>d.classList.contains('leido')&&marca())});
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();leer()}},{threshold:.55}).observe(d)}

/* 2 · repaso espaciado, FSRS-5 */
{const w=[.40255,1.18385,3.173,15.69105,7.1949,.5345,1.4604,.0046,1.54575,.1192,1.01925,1.9395,.11,.29605,2.2698,.2315,2.9898,.51655,.6621];
 const D0=g=>w[4]-Math.exp(w[5]*(g-1))+1,lim=(v,a,b)=>Math.min(b,Math.max(a,v)),R=(t,S)=>Math.pow(1+19/81*t/S,-.5);
 const d=$('#repaso'),c=$('.curva',d),pts=$('.pts',d),rej=$('.rejilla',d),sal=$('output',d);let H;
 const nuevo=()=>{H=[{t:0,S:w[2],D:lim(D0(3),1,10)}]};
 function responde(g){const u=H.at(-1),dt=Math.max(1,Math.round(u.S)),r=R(dt,u.S);
   const D=lim(w[7]*D0(4)+(1-w[7])*(u.D-w[6]*(g-3)*(10-u.D)/9),1,10);
   const S=g===1?Math.min(u.S,w[11]*Math.pow(u.D,-w[12])*(Math.pow(u.S+1,w[13])-1)*Math.exp(w[14]*(1-r))):u.S*(1+Math.exp(w[8])*(11-u.D)*Math.pow(u.S,-w[9])*(Math.exp(w[10]*(1-r))-1)*(g===4?w[16]:1));
   H.push({t:u.t+dt,S:Math.max(.5,S),D,g});if(H.length>9)H.shift();dibuja()}
 function dibuja(){const X0=46,X1=548,Y0=18,Y1=168,t0=H[0].t,u=H.at(-1),fin=(u.t-t0+Math.max(1,Math.round(u.S)))*1.18,x=t=>X0+(X1-X0)*(t-t0)/fin,y=r=>Y1-(Y1-Y0)*(r-.7)/.3;
   let p='';H.forEach((h,i)=>{const T=i<H.length-1?H[i+1].t-h.t:fin-(h.t-t0);for(let k=0;k<=24;k++){const t=T*k/24;p+=(k?'L':i?'L':'M')+x(h.t+t).toFixed(1)+' '+y(Math.max(.7,R(t,h.S))).toFixed(1)}});c.setAttribute('d',p);
   const n=u.t+Math.max(1,Math.round(u.S));
   pts.innerHTML=H.map((h,i)=>i?`<circle cx="${x(h.t)}" cy="${y(1)}" r="4"/>`:'').join('')+`<path class="cae" d="M${x(n)} ${Y0-6}V${Y1}"/><circle class="sig" cx="${x(n)}" cy="${y(R(n-u.t,u.S))}" r="6"/>`;
   const q=[1,2,5,10,20,50,100,200,500,1000,2000,5000].find(q=>fin/q<=6);let g='';for(let t=0;t<=fin;t+=q)g+=`<text x="${x(t0+t)}" y="${Y1+22}" text-anchor="middle">${num(t0+t)}</text>`;
   rej.innerHTML=[1,.9,.8,.7].map(r=>`<path d="M${X0} ${y(r)}H${X1}"/><text x="${X0-8}" y="${y(r)+5}" text-anchor="end">${Math.round(r*100)}</text>`).join('')+g;
   const k=Math.max(1,Math.round(u.S));sal.innerHTML=`${TX[L].r2} <b>${num(k)}</b> ${k===1?TX[L].dia:TX[L].dias}`}
 $$('[data-g]',d).forEach(b=>b.onclick=()=>responde(+b.dataset.g));$('.reini',d).onclick=()=>{nuevo();dibuja()};nuevo();responde(3);oyentes.push(dibuja)}

/* 3 · viga biapoyada con carga puntual (Euler-Bernoulli) */
{const d=$('#viga'),r=$('input',d),E=210e3,b=20,h=40,I=b*h**3/12,Wf=I/(h/2),P=1000,Lv=1000,X0=40,X1=520,s=$('svg',d);
 const X=v=>X0+(X1-X0)*v/Lv,flecha=(x,a)=>{const B=Lv-a;return x<=a?P*B*x*(Lv*Lv-B*B-x*x)/(6*Lv*E*I):P*a*(Lv-x)*(Lv*Lv-a*a-(Lv-x)**2)/(6*Lv*E*I)};
 function dibuja(){const a=+r.value,M=P*a*(Lv-a)/Lv,yv=78,ym=158,kf=26,km=62/(P*Lv/4);let p='';for(let i=0;i<=60;i++){const x=Lv*i/60;p+=(i?'L':'M')+X(x).toFixed(1)+' '+(yv+flecha(x,a)*kf).toFixed(1)}
   $('.viga',d).setAttribute('d',p);$('.mom',d).setAttribute('d',`M${X0} ${ym}L${X(a)} ${ym+M*km}L${X1} ${ym}Z`);
   $('.carga',d).setAttribute('transform',`translate(${X(a)} ${yv+flecha(a,a)*kf-8})`);$('.galga',d).setAttribute('cy',yv+flecha(500,a)*kf+8);
   const m2=a>=500?P*(Lv-a)*500/Lv:P*a*500/Lv,V=[[M/1000,0,'N·m'],[M/Wf,1,'MPa'],[flecha(a,a),2,'mm'],[m2/Wf/E*1e6,0,'µε']];$$('dd',d).forEach((e,i)=>e.textContent=num(V[i][0],V[i][1])+'\u00a0'+V[i][2]);r.setAttribute('aria-valuetext',num(a/10)+' cm')}
 r.oninput=dibuja;const pon=e=>{const q=s.getBoundingClientRect();r.value=Math.round(Math.min(950,Math.max(50,((e.clientX-q.left)/q.width*560-X0)/(X1-X0)*Lv)));dibuja()};
 s.addEventListener('pointerdown',e=>{s.setPointerCapture(e.pointerId);pon(e)});s.addEventListener('pointermove',e=>s.hasPointerCapture(e.pointerId)&&pon(e));dibuja();oyentes.push(dibuja)}

/* índice lateral y cabecera */
const sec=$$('[data-e]');const guia=$$('.eje a');
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)guia.forEach(a=>a.toggleAttribute('aria-current',a.hash==='#'+e.target.id))}),{rootMargin:'-45% 0px -50% 0px'});sec.forEach(s=>io.observe(s));
addEventListener('scroll',()=>{document.body.classList.toggle('bajando',scrollY>innerHeight*.45);document.body.classList.toggle('moviendo',scrollY>24)},{passive:true});
idioma(new URLSearchParams(location.search).get('l')||'en');

/* escena */
(async()=>{
  const lienzo=$('#escena'),prueba=document.createElement('canvas');if(!prueba.getContext('webgl2'))return;
  let api;try{const m=await import('./escena.js');api=await m.montar({lienzo,quieto,url:'web/conjunto.glb'})}catch(e){console.warn('Sin 3D:',e);return}
  const est=sec.map(s=>({s,h:$('.hueco',s),x:$('.txt',s),e:s.dataset.e,fija:s.matches('.pieza:not(.larga)')})),fijo=lienzo.parentNode,ancho=matchMedia('(min-width:1001px)');
  let act=-1,tt=0,ab=quieto?1:0,t0=0,ult=scrollY,emp=0,vel=0,listo=false;const giros=[.5,-.8,.6,.25,-.4];
  // más nitidez si la tarjeta gráfica puede; baja sola si se queda corta
  let q=1,lento=0;const base=Math.min(2,Math.max(1.5,devicePixelRatio)),res=dt=>{if(t0-emp>3500){dt>.028?lento++:lento=Math.max(0,lento-.5);if(lento>24&&q>.5){q-=.25;lento=0}}return base*q};
  const caja=(h,dx=0,dy=0)=>{const r=h.getBoundingClientRect();return{x:r.left-dx,y:r.top-dy,w:r.width,h:r.height}};
  const sitio=e=>{const r=caja(e.h);if(e.fija)r.y=(innerHeight-r.h)/2+12;return r};
  function cuadro(t){requestAnimationFrame(cuadro);if(document.hidden)return;if(api.perdido){document.body.classList.remove('vivo');return}const dt=Math.min(.05,(t-t0)/1000||0);t0=t;if(!emp)emp=t;
    ab=quieto?1:1-Math.pow(1-Math.min(1,Math.max(0,(t-emp-250)/1700)),3.2);
    if(ab>=1&&!listo){listo=true;document.body.classList.add('abierto')}
    vel+=((scrollY-ult)*.0016-vel)*Math.min(1,dt*7);ult=scrollY;const W=innerWidth,H=innerHeight;
    const rf=est.at(-1).s.getBoundingClientRect(),tope=rf.top-(document.documentElement.scrollHeight-H-scrollY),m=Math.min(1,Math.max(0,(H*.62-rf.top)/(H*.62-Math.max(H*.04,tope+H*.05))));
    if(!quieto)Object.values(api.G).forEach((g,i)=>{g.giro+=dt*giros[i]*.32*(1-m)+dt*m*m*1.5+vel*(1-m)*giros[i]});
    if(ancho.matches){
      if(lienzo.parentNode!==fijo){fijo.append(lienzo);act=-1}
      // la pieza cambia de lado cuando el texto anterior ya ha subido y el siguiente aún no ha llegado
      let meta=Math.min(1,scrollY/(H*.6));for(let j=1;j<est.length-1;j++){const q=(H*.46-est[j].x.getBoundingClientRect().bottom)/(H*.44);if(q>0)meta=j+Math.min(1,q)}
      tt=quieto||act<0?meta:tt+(meta-tt)*Math.min(1,dt*9);act=1;const k=Math.min(est.length-2,Math.floor(tt)),f=tt-k;
      api.talla(W,H,res(dt));api.pinta(est[k].e,est[k+1].e,f,sitio(est[k]),sitio(est[k+1]),m,ab)
    }else{
      let i=0,md=1e9;est.forEach((e,k)=>{const r=e.h.getBoundingClientRect(),d=Math.abs(r.top+r.height/2-H/2);if(d<md){md=d;i=k}});
      const h=est[i].h;if(lienzo.parentNode!==h){h.append(lienzo)}const r=h.getBoundingClientRect();if(r.bottom<-40||r.top>H+40)return;
      const v=est[i].e==='inicio'&&W<=700?'inicioV':est[i].e,z={x:0,y:0,w:r.width,h:r.height};
      api.talla(Math.round(r.width),Math.round(r.height),res(dt));api.pinta(v,v,0,z,z,m,ab)}
    document.body.classList.add('vivo')}
  requestAnimationFrame(cuadro)})();
