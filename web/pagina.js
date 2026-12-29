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

/* índice de la cabecera; en pantallas estrechas se abre con un botón */
const sec=$$('main>section');const guia=$$('.indice a:not(.ini)');
{const b=$('.menu'),abre=v=>{b.setAttribute('aria-expanded',v)};b.onclick=()=>abre(b.getAttribute('aria-expanded')!=='true');
 document.addEventListener('click',e=>{if(!b.contains(e.target))abre(false)});addEventListener('keydown',e=>{if(e.key==='Escape'&&b.getAttribute('aria-expanded')==='true'){abre(false);b.focus()}})}
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)guia.forEach(a=>a.hash==='#'+e.target.id?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'))}),{rootMargin:'-45% 0px -50% 0px'});sec.forEach(s=>io.observe(s));
addEventListener('scroll',()=>{document.body.classList.toggle('bajando',scrollY>innerHeight*.45)},{passive:true});
idioma(new URLSearchParams(location.search).get('l')||'en');

/* escena 3D: un solo lienzo que pasa del plano al cierre; se carga cuando hace falta */
{const lienzo=$('#escena'),H=$$('.hueco'),nada=e=>{if(e)console.warn('Sin 3D:',e);document.body.classList.add('sin3d')};
 const o=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){o.disconnect();arranca().catch(nada)}},{rootMargin:'100% 0px'});H.forEach(h=>o.observe(h));
 async function arranca(){
  if(!document.createElement('canvas').getContext('webgl2'))return nada();
  const m3=await import('./escena.js'),api=await m3.montar({lienzo,quieto,url:'web/conjunto.glb'});
  let t0=0,emp=0,ult=scrollY,vel=0,q=1,lento=0;const giros=[.5,-.8,.6,.25,-.4];
  // más nitidez si la tarjeta gráfica puede; baja sola si se queda corta
  const base=Math.min(2,Math.max(1.5,devicePixelRatio)),res=dt=>{if(t0-emp>3500){dt>.028?lento++:lento=Math.max(0,lento-.5);if(lento>24&&q>.5){q-=.25;lento=0}}return base*q};
  function cuadro(t){requestAnimationFrame(cuadro);if(document.hidden)return;if(api.perdido){document.body.classList.remove('vivo');return}
    const dt=Math.min(.05,(t-t0)/1000||0),A=innerHeight;t0=t;vel+=((scrollY-ult)*.0016-vel)*Math.min(1,dt*7);ult=scrollY;
    const h=H.find(h=>{const r=h.getBoundingClientRect();return r.bottom>0&&r.top<A});if(!h)return;if(!emp)emp=t;
    if(lienzo.parentNode!==h)h.append(lienzo);const r=h.getBoundingClientRect(),z={x:0,y:0,w:r.width,h:r.height};
    // el conjunto termina de montarse justo al llegar al final de la página
    const queda=document.documentElement.scrollHeight-A-scrollY,ini=A*.9,m=h.dataset.e==='fin'?Math.min(1,Math.max(0,(ini-r.top)/Math.max(1,ini-(r.top-queda)-20))):0;
    if(!quieto)Object.values(api.G).forEach((g,i)=>{g.giro+=dt*giros[i]*.32*(1-m)+dt*m*m*1.5+vel*(1-m)*giros[i]});
    api.talla(Math.round(r.width),Math.round(r.height),res(dt));api.pinta(h.dataset.e,h.dataset.e,0,z,z,m);document.body.classList.add('vivo')}
  requestAnimationFrame(cuadro)}}
