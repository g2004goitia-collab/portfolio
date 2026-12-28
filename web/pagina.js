// Idiomas, demostraciones y unión del desplazamiento con la escena 3D
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,TX=JSON.parse($('#tx').textContent);
let L='en';
function idioma(l,guarda){L=TX[l]?l:'en';const t=TX[L];document.documentElement.lang=L;
  $$('[data-i]').forEach(e=>{e.innerHTML=t[e.dataset.i]});$$('[data-a]').forEach(e=>e.setAttribute('aria-label',t[e.dataset.a]));
  $$('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===L));$$('[data-pdf]').forEach(a=>a.href=`pdf/CV-Guillermo-Goitia-${L.toUpperCase()}.pdf`);
  if(guarda){const u=new URL(location);L==='en'?u.searchParams.delete('l'):u.searchParams.set('l',L);history.replaceState(null,'',u)}}
$$('[data-l]').forEach(b=>b.onclick=()=>idioma(b.dataset.l,true));

/* 1 · lectura del plano */
{const d=$('#plano'),F=$$('.campos div',d),b=$('button',d);let id=0;
 const marca=k=>$$('[data-f]',d).forEach(e=>e.classList.toggle('on',e.dataset.f===k));
 const limpia=()=>{clearTimeout(id);F.forEach(f=>f.classList.remove('ok'));marca()};
 function leer(){limpia();d.classList.add('leyendo');let i=0;(function paso(){if(i<F.length){F[i].classList.add('ok');marca(F[i].dataset.f);i++;id=setTimeout(paso,quieto?0:430)}else{marca();d.classList.remove('leyendo');d.classList.add('leido');b.dataset.i='d1r';b.textContent=TX[L].d1r}})()}
 b.onclick=leer;
 $$('[data-f]',d).forEach(e=>{e.addEventListener('pointerenter',()=>d.classList.contains('leido')&&marca(e.dataset.f));e.addEventListener('pointerleave',()=>d.classList.contains('leido')&&marca())});
 new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();leer()}},{threshold:.55}).observe(d)}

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
