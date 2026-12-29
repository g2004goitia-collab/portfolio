// Animaciones de cada apartado. Independiente de pagina.js y de la escena 3D; se carga tal cual, sin empaquetar.
const $=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const quieto=matchMedia('(prefers-reduced-motion:reduce)').matches,raiz=document.documentElement;
raiz.classList.add('js');if(!quieto)raiz.classList.add('anima');
const TINTA='#14171a',GRIS='#50575c',CLARO='#b9bfc3',NAR='#f4500f',PI=Math.PI,TAU=PI*2;
const lim=(v,a,b)=>Math.min(b,Math.max(a,v)),suave=t=>{t=lim(t,0,1);return t*t*(3-2*t)},mez=(a,b,t)=>a+(b-a)*t;

/* un solo bucle: solo trabaja lo que está en pantalla */
const activos=new Set();let marcha=0,antes=0;
const ojo=new IntersectionObserver(es=>{es.forEach(e=>{const f=e.target._f;e.isIntersecting?activos.add(f):activos.delete(f)});if(activos.size&&!marcha){antes=performance.now();marcha=requestAnimationFrame(bucle)}},{rootMargin:'40px'});
function bucle(t){const dt=lim((t-antes)/1000,0,.04);antes=t;activos.forEach(f=>f(dt));marcha=activos.size?requestAnimationFrame(bucle):0}
const vive=(el,f)=>{el._f=f;ojo.observe(el)};
// lienzo 2D nítido; pinta(c,w,h,t). fijo = instante que se dibuja cuando se pide menos movimiento
function lienzo(cv,pinta,fijo=2){const c=cv.getContext('2d');let t=0,w=0,h=0,v=1;const fila=cv.closest('.sk div');
  const uno=()=>{if(!w)return;c.save();c.clearRect(0,0,cv.width,cv.height);c.scale(cv.width/w,cv.width/w);c.lineWidth=1.5;c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle=TINTA;pinta(c,w,h,t);c.restore()};
  new ResizeObserver(()=>{w=cv.clientWidth;h=cv.clientHeight;const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(w*d);cv.height=Math.round(h*d);if(quieto)t=fijo;uno()}).observe(cv);if(quieto)new MutationObserver(uno).observe(raiz,{attributeFilter:['lang']});
  cv.addEventListener('pinta',uno);if(quieto)return;
  if(fila){fila.addEventListener('pointerenter',()=>v=2.6);fila.addEventListener('pointerleave',()=>v=1)}
  vive(cv,dt=>{t+=dt*v;uno()})}
const linea=(c,p,col,g)=>{c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(col)c.strokeStyle=col;if(g)c.lineWidth=g;c.stroke()};
const punto=(c,x,y,r,col)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);if(col)c.fillStyle=col;c.fill()};

/* entradas: cada tipo de elemento tiene la suya en portada.css */
const entra=new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('ve');o.unobserve(e.target)}}),{threshold:.2});
$$('h2,.sk,.linea,.idi,.marcas').forEach(e=>entra.observe(e));

/* Onistek: las piezas caen sobre la mesa y se dejan arrastrar */
{const m=$('.mesa');if(m){const P=$$('img',m).map((e,i)=>({e,i,x:0,y:0,a:0,vx:0,vy:0,va:0,z:.5+(i*37%10)/10,esp:.12+i*.13,cae:!quieto,ag:false}));
  let px=0,py=0,visto=false,cima=10;
  new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){visto=true;o.disconnect()}},{threshold:.3}).observe(m);
  const pon=p=>p.e.style.transform=`translate(${(p.x+px*p.z).toFixed(1)}px,${(p.y+py*p.z).toFixed(1)}px) rotate(${p.a.toFixed(2)}deg)`;
  P.forEach(p=>{if(p.cae){p.y=-260;p.a=(p.i%2?-1:1)*(35+p.i*9);p.e.style.opacity=0}
    let ux,uy;p.e.draggable=false;
    p.e.addEventListener('pointerdown',e=>{p.ag=true;ux=e.clientX;uy=e.clientY;p.e.setPointerCapture(e.pointerId);p.e.style.zIndex=++cima});
    p.e.addEventListener('pointermove',e=>{if(!p.ag)return;const dx=e.clientX-ux,dy=e.clientY-uy;ux=e.clientX;uy=e.clientY;p.x+=dx;p.y+=dy;p.vx=dx*45;p.vy=dy*45;p.a+=dx*.12;if(quieto)pon(p)});
    const fin=()=>{p.ag=false;if(quieto){p.x=p.y=p.a=0;pon(p)}};p.e.addEventListener('pointerup',fin);p.e.addEventListener('pointercancel',fin)});
  if(!quieto){let mx=0,my=0;m.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const r=m.getBoundingClientRect();mx=((e.clientX-r.left)/r.width-.5)*-16;my=((e.clientY-r.top)/r.height-.5)*-12});m.addEventListener('pointerleave',()=>mx=my=0);
    vive(m,dt=>{px+=(mx-px)*Math.min(1,dt*6);py+=(my-py)*Math.min(1,dt*6);
      P.forEach(p=>{if(p.cae){if(!visto||(p.esp-=dt)>0)return;p.cae=false;p.e.style.opacity=1}
        if(!p.ag){p.vx+=(-90*p.x-11*p.vx)*dt;p.vy+=(-90*p.y-11*p.vy)*dt;p.va+=(-70*p.a-9*p.va)*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.a+=p.va*dt}pon(p)})})}}}

// avance de un elemento por la pantalla: 0 cuando su borde superior está en a·alto, 1 cuando llega a b·alto
const paso=(r,a,b)=>lim((innerHeight*a-r.top)/(innerHeight*(a-b)),0,1);

/* USA Group: las fotos avanzan en horizontal mientras la página baja. En táctil se deslizan con el dedo */
{const t=$('.tira'),r=$('.rail');if(t&&!quieto){const ancho=matchMedia('(min-width:1001px)');let x=null;
  vive(t,dt=>{t.classList.toggle('mueve',ancho.matches);if(!ancho.matches){r.style.transform='';x=null;return}
    const c=t.getBoundingClientRect(),q=lim((innerHeight*.92-c.top)/(innerHeight*.84+c.height*.4),0,1),m=-q*Math.max(0,r.scrollWidth-t.clientWidth);x=x===null?m:x+(m-x)*Math.min(1,dt*9);r.style.transform=`translateX(${x.toFixed(1)}px)`})}}

/* StudyFlow: cuatro escenas, una por función. Cada una dura DUR segundos y recibe su propio tiempo */
{const f=$('.flujo'),cv=$('#flujo');if(cv){const TX=JSON.parse($('#tx').textContent),x=k=>(TX[raiz.lang]||TX.en)[k],LIMA='#c6eb2f',DUR=7,B=$$('button',f),HG='"Hanken Grotesk",sans-serif';
  const caja=(c,X,Y,W,H,r,col,borde)=>{c.beginPath();c.roundRect(X,Y,W,H,r);if(col){c.fillStyle=col;c.fill()}if(borde){c.strokeStyle=borde;c.lineWidth=1.2;c.stroke()}};
  const sombra=(c,f)=>{c.save();c.shadowColor='#14171a2e';c.shadowBlur=14;c.shadowOffsetY=5;f();c.restore()};
  const txt=(c,s,X,Y,px,col=TINTA,al='left',g=600)=>{c.font=`${g} ${px}px ${HG}`;c.textAlign=al;c.textBaseline='middle';c.fillStyle=col;c.fillText(s,X,Y)};
  const parte=(c,s,W,px,g=500)=>{c.font=`${g} ${px}px ${HG}`;const o=[];let l='';for(const p of s.split(' ')){const n=l?l+' '+p:p;if(c.measureText(n).width>W&&l){o.push(l);l=p}else l=n}o.push(l);return o};
  const salto=t=>{t=lim(t,0,1);return t<=0?0:1+Math.pow(2,-9*t)*Math.sin((t*9-.75)*TAU/3)};// entra pasándose un poco
  const visto=(c,X,Y,r,q)=>{if(q<=0)return;punto(c,X,Y,r*salto(q),TINTA);c.save();c.globalAlpha*=suave(q*2-.6);linea(c,[[X-r*.42,Y+.2],[X-r*.08,Y+r*.36],[X+r*.46,Y-r*.36]],LIMA,2);c.restore()};
  // 1 · documentos sueltos → temas ordenados → apuntes y soluciones
  function material(c,w,h,t){const px=w<460?12.5:14.5,sep=w<460?8:18,cw=(w-sep*4)/3,fh=(h-112)/5,y0=88,X=k=>sep+k*(cw+sep);
    for(let k=0;k<3;k++){c.globalAlpha=suave((t-.7-k*.15)/.5);txt(c,x('fc')+' '+(k+1),X(k)+2,38,px-1,GRIS,'left',500);txt(c,x('fb'+k),X(k)+2,60,px+1.5,TINTA,'left',700)}c.globalAlpha=1;
    for(let k=0;k<3;k++)for(let j=3;j<5;j++){const q=lim((t-3.7-(k*2+j-3)*.17)/.6,0,1);if(!q)continue;const s=salto(q),yy=y0+j*fh,H=fh-8;c.save();c.translate(X(k)+cw/2,yy+H/2);c.scale(s,s);caja(c,-cw/2,-H/2,cw,H,9,LIMA);txt(c,x('fa'+j),-cw/2+(w<460?9:14),1,px,TINTA,'left',680);c.restore()}
    for(let i=8;i>=0;i--){const k=i%3,j=(i/3|0),o=(i*5)%9,q=suave((t-1.1-o*.17)/.75),a=i*2.4+.6,sx=w*(.5+.37*Math.cos(a)*(.55+.45*((i*7%5)/4))),sy=h*(.52+.31*Math.sin(a*1.3+1))+Math.sin(t*1.6+i)*5,W=mez(w<460?52:66,cw,q),H=mez(w<460?66:84,fh-8,q),cx=mez(sx,X(k)+cw/2,q),cy=mez(sy,y0+j*fh+(fh-8)/2,q)-Math.sin(q*PI)*46;
      c.save();c.translate(cx,cy);c.rotate(((i*47%60)-30)/57*(1-q)+Math.sin(q*PI)*.25);sombra(c,()=>caja(c,-W/2,-H/2,W,H,mez(4,9,q),'#fff'));caja(c,-W/2,-H/2,W,H,mez(4,9,q),null,'#14171a26');
      c.globalAlpha=1-suave(q*3);for(let n=0;n<5;n++)linea(c,[[-W/2+9,-H/2+24+n*9.5],[W/2-(n===4?26:9),-H/2+24+n*9.5]],CLARO,2);c.fillStyle=NAR;c.fillRect(-W/2+9,-H/2+9,18,7);
      c.globalAlpha=suave(q*3-2);txt(c,x('fa'+j),-cw/2+(w<460?9:14),1,px,TINTA,'left',600);c.restore()}}
  // 2 · LITS explica la entrada en pérdida
  const perfil=[];for(let i=0;i<=40;i++){const u=(1+Math.cos(PI*i/40))/2;perfil.push([u,-(.594*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)*1.15+.045*Math.sin(PI*u))])}for(let i=1;i<=40;i++){const u=(1-Math.cos(PI*i/40))/2;perfil.push([u,.594*(.2969*Math.sqrt(u)-.126*u-.3516*u*u+.2843*u**3-.1036*u**4)*.8-.03*Math.sin(PI*u)])}
  function lits(c,w,h,t){const m=w<460?14:26,px=w<460?14:16,Q=x('fd0'),q0=salto(t/.5);c.font=`600 ${px}px ${HG}`;const qw=c.measureText(Q).width+30;c.save();c.translate(w-m,m);c.scale(q0,q0);caja(c,-qw,0,qw,38,[15,15,4,15],TINTA);txt(c,Q,-qw+15,20,px,'#fff');c.restore();
    const R=parte(c,x('fd1'),w-m*2-34,px),hr=R.length*px*1.42+22,yr=h-m-hr,yp=m+52,hp=yr-yp-12,ap=suave((t-.7)/.5);if(ap<=0)return;
    c.globalAlpha=ap;sombra(c,()=>caja(c,m,yp,w-m*2,hp,14,'#fff'));c.save();c.beginPath();c.roundRect(m,yp,w-m*2,hp,14);c.clip();
    const al=mez(2,20,suave((t-1.2)/3.6)),d=suave((al-13.5)/4),wf=(w-m*2)*.62,L=wf*.5,ox=m+wf*.27,oy=yp+hp*.54,A=al/57.3,ca=Math.cos(A),sa=Math.sin(A);
    for(let k=-5;k<=5;k++){const b=k*hp*.082+hp*.012,p=[];for(let i=0;i<=46;i++){const X=m+wf*1.02*i/46,u=(X-ox)/L,campo=Math.exp(-Math.pow((u-.32)/.62,2))*Math.exp(-Math.abs(k)*.2),arr=k<=0;let Y=oy+b-campo*(arr?hp*.13:-hp*.045)+Math.max(0,u-.1)*sa*L*.55*Math.exp(-Math.abs(k)*.14);
        if(arr&&u>.25&&d>0)Y+=d*Math.min(1,(u-.25)*1.7)*(Math.sin(u*13-t*9+k*1.9)*hp*.045-hp*.07*Math.exp(k*.3));p.push([X,Y])}
      c.globalAlpha=ap;c.setLineDash([]);linea(c,p,'#d5dade',1.3);c.setLineDash([13,30]);c.lineDashOffset=-t*95-k*11;linea(c,p,k<=0&&d>.35?NAR:GRIS,1.7);c.setLineDash([])}
    c.beginPath();perfil.forEach(([u,v],i)=>{const a=(u-.3)*L,b=v*L,X=ox+.3*L+a*ca-b*sa,Y=oy+a*sa+b*ca;i?c.lineTo(X,Y):c.moveTo(X,Y)});c.closePath();c.fillStyle=TINTA;c.fill();
    // sustentación frente al ángulo
    const gx=m+wf*1.12,gw=w-m-gx-(w<460?12:26),gy=yp+hp*.8,gh=hp*.5,F=a=>a<14?a/14.6:.96-.42*suave((a-14)/6.5);linea(c,[[gx,gy-gh-8],[gx,gy],[gx+gw,gy]],GRIS,1.3);const p=[];for(let a=0;a<=al;a+=.5)p.push([gx+gw*a/22,gy-gh*F(a)]);if(p.length>1)linea(c,p,NAR,2.6);const e=p.at(-1);if(e)punto(c,e[0],e[1],4.5,NAR);txt(c,x('fi'),gx,yp+hp*.13,w<460?11.5:13.5,GRIS);txt(c,Math.round(al)+'°',gx+gw,gy+15,w<460?12:13.5,TINTA,'right',700);c.restore();
    c.globalAlpha=suave((t-2.2)/.4);caja(c,m,yr,w-m*2,hr,[15,15,15,4],LIMA);c.save();let n=Math.floor((t-2.4)*38);R.forEach((l,i)=>{if(n>0)txt(c,l.slice(0,n),m+17,yr+11+px*1.42*(i+.5),px,TINTA,'left',560);n-=l.length});c.restore();c.globalAlpha=1}
  // 3 · la semana se organiza hacia atrás desde el examen
  function plan(c,w,h,t){const m=w<460?9:22,g=w<460?5:10,cw=(w-m*2-g*4)/5,px=w<460?11:14.5,y0=62,H=h-y0-m,b=(H-g*5)/4;
    const barre=lim((t-3.7)/2.4,0,1)*5;for(let d=0;d<5;d++){const X=m+d*(cw+g);txt(c,x('fe'+d),X+cw/2,36,px+2.5,barre>d&&barre<d+1?TINTA:GRIS,'center',700);sombra(c,()=>caja(c,X,y0,cw,H,12,'#fff'))}
    const pon=(d,r,t0,n,col,tx,ct=TINTA)=>{const q=(t-t0)/.55;if(q<=0)return;const X=m+d*(cw+g)+4,Y=y0+g+r*(b+g)-(1-suave(q))*(h*.7),k=q>.8&&q<1.5?Math.sin((q-.8)/.7*PI)*.07:0;c.save();c.translate(X+(cw-8)/2,Y+b);c.scale(1+k,1-k);caja(c,-(cw-8)/2,-b,cw-8,b,9,col);if(tx)txt(c,tx,0,-b*.5-(n?0:0),px,ct,'center',660);c.restore()};
    pon(4,1,.35,0,NAR,x('ff4'));[[3,0,'ff3'],[2,2,'ff2'],[1,1,'ff1'],[0,0,'ff0'],[3,2,'ff2'],[1,3,'ff2'],[0,2,'ff1']].forEach(([d,r,k],i)=>pon(d,r,1+i*.3,0,LIMA,x(k)));[[0,1],[2,0],[2,3],[3,3],[4,3]].forEach(([d,r],i)=>pon(d,r,1.3+i*.3,0,'#e4e8eb'));
    if(barre>0&&barre<5){const X=m+barre*(cw+g)-g/2;linea(c,[[X,y0-6],[X,h-m+4]],TINTA,2);punto(c,X,y0-8,4.5,TINTA)}
    [[0,0],[0,2],[1,1],[1,3],[2,2],[3,0],[3,2]].forEach(([d,r])=>visto(c,m+d*(cw+g)+cw-9,y0+g+r*(b+g)+5,w<460?8:10,(barre-d-.7)*1.6))}
  // 4 · el agente corrige a mano sobre la hoja
  function bloc(c,w,h,t){const m=w<460?14:34,W=w-m*2,H=h-24,s=Math.min(1,W/560),px=54*s+7,ren=H/6;c.save();c.translate(w/2,h+30);c.rotate(-.012);c.translate(-w/2,-h-30);sombra(c,()=>caja(c,m,24,W,H+30,8,'#fff'));c.save();c.beginPath();c.rect(m,24,W,H+30);c.clip();for(let i=1;i<7;i++)linea(c,[[m,24+i*ren],[m+W,24+i*ren]],'#d9e4ee',1.2);linea(c,[[m+W*.09,24],[m+W*.09,h+40]],'#f3b9a5',1.2);c.restore();
    const x0=m+W*.14,Y=i=>24+ren*i-6,escribe=(s,X,y,t0,v,col)=>{c.font=`600 ${px}px Caveat,cursive`;c.textAlign='left';c.textBaseline='alphabetic';const a=c.measureText(s).width,q=lim((t-t0)*v*px/a,0,1);if(q<=0)return a;c.save();c.beginPath();c.rect(X-px*.3,y-px*1.2,a*q+px*(q<1?.3:.9),px*2);c.clip();c.fillStyle=col;c.fillText(s,X,y);c.restore();if(q<1){const u=X+a*q,z=y-px*.22+Math.sin(t*34)*px*.17;c.save();c.translate(u,z);c.rotate(.62);caja(c,-3,-46,7,40,3,col);c.beginPath();c.moveTo(-3,-7);c.lineTo(4,-7);c.lineTo(.5,1);c.closePath();c.fillStyle=col;c.fill();c.restore()}return a};
    escribe('E = ½ m v²',x0,Y(1.95),.2,5.5,TINTA);escribe('E = ½ · 2 · 3²',x0,Y(2.95),1.15,6,TINTA);const a1=(c.font=`600 ${px}px Caveat,cursive`,c.measureText('E = ').width);escribe('E = 6 J',x0,Y(3.95),2.2,5.5,TINTA);const a6=c.measureText('6 J').width;
    const r=lim((t-3.2)/.5,0,1);if(r){c.beginPath();c.ellipse(x0+a1+a6/2,Y(3.95)-px*.27,a6*.78,px*.52,-.08,-2,-2+TAU*1.04*r);c.strokeStyle=NAR;c.lineWidth=3;c.stroke()}
    const q=lim((t-4.9)/.35,0,1);escribe('3² = 9',x0+a1+a6*2.1,Y(3.95),3.8,4.6,NAR);if(q)linea(c,[[x0+a1,Y(4.95)+7],[x0+a1+a6*1.15*q,Y(4.95)+5]],LIMA,13*s+4);escribe('E = 9 J',x0,Y(4.95),4.6,5,NAR);visto(c,x0+a1+a6*1.75,Y(4.95)-px*.25,15*s+4,(t-5.6)*2);c.restore()}
  const E=[material,lits,plan,bloc];let k=0,t=0,solo=!quieto;
  const ir=i=>{B[k].removeAttribute('aria-current');k=i;t=0;B[k].setAttribute('aria-current','step')};
  if(solo)f.classList.add('sola');let ta=0;document.fonts?.load('600 40px Caveat','E½²').then(()=>quieto&&cv.dispatchEvent(new Event('pinta')));
  lienzo(cv,(c,w,h,T)=>{t+=Math.max(0,T-ta);ta=T;if(solo&&t>DUR)ir((k+1)%4);const u=quieto?DUR-.6:Math.min(t,solo?DUR:DUR-.5);f.style.setProperty('--p',lim(t/DUR,0,1));const z=Math.max(1,w/780);c.save();c.scale(z,z);E[k](c,w/z,h/z,u);c.restore();
    const v=quieto?0:Math.max(1-t/.3,solo?(t-DUR+.3)/.3:0);if(v>0){c.globalCompositeOperation='destination-out';c.globalAlpha=lim(v,0,1);c.fillStyle='#000';c.fillRect(0,0,w,h)}},0);
  // la ventana crece hasta ocupar su sitio según se baja
  if(!quieto){const a=$('.app',f);let g=0;vive(f,dt=>{const m=suave(paso(f.getBoundingClientRect(),1,.3));g+=(m-g)*Math.min(1,dt*10);a.style.transform=`scale(${mez(.62,1,g).toFixed(4)})`})}
  // al elegir una función se queda en ella
  B.forEach((b,i)=>b.onclick=()=>{solo=false;f.classList.remove('sola');ir(i);if(quieto)cv.dispatchEvent(new Event('pinta'))})}}

/* Onistek: comparar el plano del cliente con el que se genera para el proveedor. Al llegar, la línea hace una pasada */
{const f=$('.compara');if(f){const r=$('input',f),pon=v=>f.style.setProperty('--c',v+'%');let t=quieto?9:-1;r.addEventListener('input',()=>{t=9;pon(r.value)});
  if(!quieto){pon(100);r.value=100;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){t=0;o.disconnect()}},{threshold:.45}).observe(f);
    vive(f,dt=>{if(t<0||t>3)return;t+=dt;const v=t<1.7?mez(100,8,suave(t/1.7)):mez(8,50,suave((t-1.7)/1.1));pon(v.toFixed(1));r.value=v})}}}

/* Onistek: el eje de prueba, girado desde su perfil [x, radio] en mm */
{const cv=$('#eje');if(cv){const P=[[0,0],[0,14],[1,15],[40,15],[40,20],[80,20],[80,12.5],[119,12.5],[120,11.5],[120,0]],n=44;let mano=0,ag=false,ux=0;
  cv.addEventListener('pointerdown',e=>{ag=true;ux=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(ag){mano+=(e.clientX-ux)*.01;ux=e.clientX;if(quieto)cv.dispatchEvent(new Event('pinta'))}});cv.addEventListener('pointerup',()=>ag=false);cv.addEventListener('pointercancel',()=>ag=false);
  lienzo(cv,(c,w,h,t)=>{const a=.75+Math.sin(t*.45)*.55+mano,ca=Math.cos(a),sa=Math.sin(a),ci=Math.cos(.42),si=Math.sin(.42),k=Math.min(w/132,h/74),C=[];
    const gira=(x,y,z)=>{const X=x*ca+z*sa,Z=-x*sa+z*ca;return[X,y*ci-Z*si,y*si+Z*ci]};
    for(let i=0;i<P.length-1;i++){const [x0,r0]=P[i],[x1,r1]=P[i+1],L=Math.hypot(x1-x0,r1-r0),nx=(r0-r1)/L,nr=(x1-x0)/L;
      for(let j=0;j<n;j++){const A=j/n*TAU,B=(j+1)/n*TAU,m=(A+B)/2,N=gira(nx,nr*Math.cos(m),nr*Math.sin(m));if(N[2]<=0)continue;
        const q=[[x0,r0,A],[x1,r1,A],[x1,r1,B],[x0,r0,B]].map(([x,r,g])=>gira(x-60,r*Math.cos(g),r*Math.sin(g))),luz=Math.max(0,N[0]*-.35+N[1]*.72+N[2]*.6),b=Math.pow(luz,14)*.5,v=[74,82,90].map(u=>Math.round(Math.min(255,u+luz*118+b*130)));C.push([q[0][2]+q[1][2]+q[2][2]+q[3][2],q,`rgb(${v})`])}}
    C.sort((p,q)=>p[0]-q[0]);c.lineWidth=.8;for(const [,q,col] of C){c.beginPath();q.forEach((p,i)=>c[i?'lineTo':'moveTo'](w/2+p[0]*k,h/2-p[1]*k));c.closePath();c.fillStyle=c.strokeStyle=col;c.fill();c.stroke()}},0)}}

/* Onistek: pregunta, búsqueda en el documento y respuesta con su cita */
{const v=$('.vora');if(v){const TX=JSON.parse($('#tx').textContent),x=k=>(TX[raiz.lang]||TX.en)[k],q=$('.q span',v),r=$('.r span',v);let id=0;
  const escribe=(e,k,sigue)=>{let n=0;const paso=()=>{const s=x(k);e.textContent=s.slice(0,++n);if(n<s.length)id=setTimeout(paso,24);else sigue()};paso()},fase=k=>v.dataset.fase=k;
  function corre(){clearTimeout(id);q.textContent=r.textContent='';fase('pregunta');escribe(q,'vo2',()=>{fase('busca');id=setTimeout(()=>{fase('halla');id=setTimeout(()=>{fase('responde');escribe(r,'vo3',()=>fase('fin'))},650)},1500)})}
  $('button',v).onclick=()=>{if(!quieto)corre()};if(quieto)$('button',v).hidden=true;
  else{fase('pregunta');new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();corre()}},{threshold:.4}).observe(v)}}}

/* Vellum: el alzado de un depósito se levanta hasta ser un modelo 3D al ritmo del desplazamiento */
{const cv=$('#deposito');if(cv){let giro=0,ag=false,ux=0,mano=0;
  cv.addEventListener('pointerdown',e=>{ag=true;ux=e.clientX;cv.setPointerCapture(e.pointerId)});cv.addEventListener('pointermove',e=>{if(ag){mano+=(e.clientX-ux)*.01;ux=e.clientX}});cv.addEventListener('pointerup',()=>ag=false);cv.addEventListener('pointercancel',()=>ag=false);
  const L=2,R=1,K=.5,C=[];// curvas: {p:[x,y,z],n:normal,g:tipo}
  const aro=(x,r,g)=>C.push({g,q:Array.from({length:49},(_,i)=>{const a=i/48*TAU;return[[x,r*Math.sin(a),r*Math.cos(a)],[0,Math.sin(a),Math.cos(a)]]})});
  [-L,-1,0,1,L].forEach((x,i)=>aro(x,R,i%4?'int':'ext'));[.5,.86].forEach(f=>[-1,1].forEach(s=>aro(s*(L+K*f),R*Math.sqrt(1-f*f),'int')));
  for(let j=0;j<12;j++){const a=j/12*TAU+PI/2,s=Math.sin(a),k=Math.cos(a),q=[];for(let i=0;i<=10;i++){const f=PI/2*(1-i/10);q.push([[-L-K*Math.sin(f),R*Math.cos(f)*s,R*Math.cos(f)*k],[-Math.sin(f),s,k]])}for(let i=0;i<=10;i++){const f=PI/2*i/10;q.push([[L+K*Math.sin(f),R*Math.cos(f)*s,R*Math.cos(f)*k],[Math.sin(f),s,k]])}C.push({g:j%6?'int':'ext',q})}
  const tubo=(x,r,y0,y1)=>{[y0,y1].forEach(y=>C.push({g:'ext',q:Array.from({length:25},(_,i)=>{const a=i/24*TAU;return[[x+r*Math.cos(a),y,r*Math.sin(a)],[Math.cos(a),0,Math.sin(a)]]})}));for(let i=0;i<4;i++){const a=i/4*TAU;C.push({g:i%2?'int':'ext',q:[[[x+r*Math.cos(a),y0,r*Math.sin(a)],[Math.cos(a),0,Math.sin(a)]],[[x+r*Math.cos(a),y1,r*Math.sin(a)],[Math.cos(a),0,Math.sin(a)]]]})}};
  tubo(-1.2,.24,.97,1.42);tubo(-1.2,.36,1.42,1.5);tubo(1.1,.16,.98,1.36);tubo(1.1,.27,1.36,1.43);
  [-1.25,1.25].forEach(x=>{[-.14,.14].forEach(d=>C.push({g:'ext',q:[[[x+d,-.62,-.78],[0,0,-1]],[[x+d,-1.45,-.78],[0,0,-1]],[[x+d,-1.45,.78],[0,0,1]],[[x+d,-.62,.78],[0,0,1]]]}));[-.78,.78].forEach(z=>C.push({g:'ext',q:[[[x-.14,-1.45,z],[0,-1,z]],[[x+.14,-1.45,z],[0,-1,z]]]}))});
  lienzo(cv,(c,w,h,t)=>{const q=quieto?1:paso(cv.getBoundingClientRect(),.92,.2),s=suave((q-.42)/.5),dib=suave(q/.42);giro=s*(.55+Math.sin(t*.42)*.3)+mano*s;
    const inc=s*.34,e=Math.min(w/6.6,h/mez(4.1,5,s)),cg=Math.cos(giro),sg=Math.sin(giro),ci=Math.cos(inc),si=Math.sin(inc),ox=w/2,oy=h*mez(.5,.47,s);
    const pr=([x,y,z])=>{z*=s;if(y===-.62)y=mez(-1,y,s);const X=x*cg+z*sg,Z=-x*sg+z*cg;return[ox+X*e,oy-(y*ci-Z*si)*e]},prof=([x,y,z])=>{const Z=-x*sg+z*cg;return y*si+Z*ci};
    c.lineWidth=1.4;for(const k of C){const alfa=k.g==='ext'?1:s;if(alfa<.02)continue;const n=Math.max(2,Math.ceil(k.q.length*dib));
      for(const del of [false,true]){c.beginPath();let ab=false;for(let i=0;i<n-1;i++){const f=s<.05||prof(k.q[i][1])+prof(k.q[i+1][1])>-.02;if(f!==del){ab=false;continue}const a=pr(k.q[i][0]),b=pr(k.q[i+1][0]);if(!ab)c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);ab=true}
        c.globalAlpha=alfa*(del?(k.g==='ext'?1:.55):.16);c.strokeStyle=TINTA;c.stroke()}}
    // cada cota sigue unida a su punto cuando el plano se levanta
    c.globalAlpha=lim(dib*2-1,0,1);c.font='600 14px "Hanken Grotesk",sans-serif';c.textAlign='center';
    [[[-L,0,R*s],[-L,-1.78,R*s],[L,0,R*s],[L,-1.78,R*s],'4000'],[[-1.2,1.5,0],[-2,1.72,0],null,null,'N1'],[[1.1,1.43,0],[1.85,1.72,0],null,null,'N2']].forEach(([a,b,d,f,tx])=>{const A=pr(a),B=pr(b);linea(c,[A,B],NAR,1);punto(c,A[0],A[1],2.6,NAR);
      if(d){const D=pr(d),E=pr(f);linea(c,[D,E],NAR,1);linea(c,[B,E],NAR,1);punto(c,D[0],D[1],2.6,NAR);const mx=(B[0]+E[0])/2,my=(B[1]+E[1])/2;c.clearRect(mx-22,my-9,44,18);c.fillStyle=TINTA;c.fillText(tx,mx,my+5)}else{c.fillStyle=TINTA;c.fillText(tx,B[0]+(B[0]<A[0]?-13:13),B[1]+5)}})},7)}}

/* TabAI: la tablatura avanza, la nota detectada hace vibrar su cuerda; también se tocan con el puntero */
{const cv=$('#cuerdas');if(cv){const A=new Float32Array(6),F=new Float32Array(6),N=[[5,0],[3,2],[2,0],[1,0],[2,0],[3,2],[4,3],[2,0],[1,1],[0,0],[1,1],[2,0]],PASO=.42;let ult=-1,yp=null,alto=1;
  const toca=(i,f=1)=>{A[i]=Math.max(A[i],f);F[i]=0},yc=i=>alto*(.14+.72*i/5);
  cv.addEventListener('pointermove',e=>{const y=e.clientY-cv.getBoundingClientRect().top;if(yp!==null)for(let i=0;i<6;i++)if((yc(i)-y)*(yc(i)-yp)<=0)toca(i,1.5);yp=y});cv.addEventListener('pointerleave',()=>yp=null);
  let ta=0;lienzo(cv,(c,w,h,t)=>{alto=h;const dt=t-ta;ta=t;const xr=w*.24,sep=Math.min(w/5.2,118),av=t/PASO,k=Math.floor(av);if(k!==ult){ult=k;if(!quieto)toca(N[k%N.length][0])}
    for(let i=0;i<6;i++){A[i]*=Math.exp(-dt*3.2);F[i]+=dt;c.beginPath();const am=A[i]*4.5*Math.cos(F[i]*(58-i*5));for(let x=0;x<=w;x+=6)c[x?'lineTo':'moveTo'](x,yc(i)+am*Math.sin(PI*x/w)+am*.35*Math.sin(3*PI*x/w));c.strokeStyle=A[i]>.25?TINTA:GRIS;c.lineWidth=.8+i*.28;c.stroke()}
    linea(c,[[xr,2],[xr,h-2]],NAR,1.5);c.font='700 14px "Hanken Grotesk",sans-serif';c.textAlign='center';c.textBaseline='middle';
    for(let j=k-Math.ceil(xr/sep)-1;j<k+w/sep+1;j++){if(j<0)continue;const [q,f]=N[j%N.length],x=xr+(j-av)*sep+(quieto?sep*.5:0);if(x<-10||x>w+10)continue;const on=j===k;c.globalAlpha=lim((x+6)/40,0,1);punto(c,x,yc(q),on?11:9.5,on?NAR:'#e6e9eb');c.fillStyle=TINTA;c.fillText(f,x,yc(q)+1)}c.globalAlpha=1},1)}}

/* explica-tema: la captura se recorre al bajar la página */
{const v=$('.rollo');if(v&&!quieto){const i=$('img',v);let y=0;vive(v,dt=>{const r=v.getBoundingClientRect(),q=lim((innerHeight*.85-r.top)/(innerHeight*.75),0,1),m=-q*(i.offsetHeight-r.height);y+=(m-y)*Math.min(1,dt*5);i.style.transform=`translateY(${y.toFixed(1)}px)`})}}

/* competencias: una figura por línea */
const FIG={
 estructuras(c,w,h,t){const x0=8,x1=w-8,y=h*.38,a=.5+.34*Math.sin(t*.9),d=x=>{const b=1-a;return(x<=a?b*x*(1-b*b-x*x):a*(1-x)*(1-a*a-(1-x)**2))*h*2.6},p=[];for(let i=0;i<=30;i++)p.push([mez(x0,x1,i/30),y+d(i/30)]);
  linea(c,p,TINTA,4);[x0,x1].forEach(x=>linea(c,[[x,y+3],[x-6,y+13],[x+6,y+13],[x,y+3]],GRIS,1.2));const X=mez(x0,x1,a),Y=y+d(a)-4;linea(c,[[X,Y-17],[X,Y-2]],NAR,2);linea(c,[[X-4,Y-7],[X,Y-2],[X+4,Y-7]],NAR,2);
  c.beginPath();c.moveTo(x0,h*.76);c.lineTo(X,h*.76+a*(1-a)*h*.8);c.lineTo(x1,h*.76);c.closePath();c.fillStyle=NAR+'33';c.fill();c.lineWidth=1;c.stroke()},
 materiales(c,w,h,t){const n=8,m=5,s=Math.min((w-10)/(n+1),(h-8)/(m-1+.3)),x0=5+s*.65,y0=(h-s*(m-1)*.92)/2,f=(t*.42)%1.6*(n+3)-1.5;for(let j=0;j<m;j++)for(let i=0;i<n;i++){const sup=j<2,q=sup?suave((f-i)/2.2+.5):0,v=sup?suave((t*.42%1.6-1.35)/.25):0,x=x0+(i+(j%2)*.5+q*.98*(1-v))*s-s*.35,y=y0+j*s*.92,cerca=(j===1||j===2)&&Math.abs(f-i)<1.1;punto(c,x,y,s*.3,cerca?NAR:sup?TINTA:GRIS)}},
 fluidos(c,w,h,t){const cx=w*.42,cy=h/2,R=h*.2;for(let k=-4;k<=4;k++){if(!k)continue;let x=-3.2,y=k*.42,p=[];for(let i=0;i<110;i++){const r2=x*x+y*y,r4=r2*r2,u=1-(x*x-y*y)/r4,v=-2*x*y/r4;p.push([cx+x*R,cy+y*R]);x+=u*.07;y+=v*.07;if(cx+x*R>w)break}c.setLineDash([]);linea(c,p,CLARO,1.2);c.setLineDash([7,34]);c.lineDashOffset=-t*34-k*13;linea(c,p,k===1||k===-1?NAR:TINTA,1.6);c.setLineDash([])}punto(c,cx,cy,R*.97,TINTA)},
 mecanica(c,w,h,t){const r=h*.27,cx=r+7,cy=h/2,l=w*.42,a=t*2.2,bx=cx+r*Math.cos(a),by=cy+r*Math.sin(a),px=bx+Math.sqrt(l*l-(by-cy)**2);c.beginPath();c.arc(cx,cy,r,0,TAU);c.strokeStyle=CLARO;c.lineWidth=1.2;c.stroke();linea(c,[[cx+r+l-r*2-8,cy+9],[w-2,cy+9]],GRIS,1.2);linea(c,[[cx+r+l-r*2-8,cy-9],[w-2,cy-9]],GRIS,1.2);linea(c,[[cx,cy],[bx,by]],NAR,4);linea(c,[[bx,by],[px,cy]],TINTA,3);c.fillStyle=TINTA;c.fillRect(px-3,cy-7.500,14,15);punto(c,cx,cy,3.5,TINTA);punto(c,bx,by,3.5,TINTA)},
 ensayos(c,w,h,t){const T=(t*.32)%1.35,e=lim(T,0,1),roto=T>1,x=18,al=h*.5*(1+e*.16),y0=h*.12,cu=1-e*e*.45,s=roto?5:0;c.fillStyle=TINTA;c.fillRect(x-9,y0-4,18,7);c.fillRect(x-9,y0+al+s,18,7);
  const m=y0+al/2;c.beginPath();c.moveTo(x-5,y0);c.quadraticCurveTo(x-5,m-6,x-5*cu,m);c.lineTo(x+5*cu,m);c.quadraticCurveTo(x+5,m-6,x+5,y0);c.fillStyle=GRIS;c.fill();c.beginPath();c.moveTo(x-5,y0+al+s);c.quadraticCurveTo(x-5,m+6+s,x-5*cu,m+s);c.lineTo(x+5*cu,m+s);c.quadraticCurveTo(x+5,m+6+s,x+5,y0+al+s);c.fill();
  const gx=42,gy=h-9,W=w-gx-6,H=h-18,F=u=>u<.18?u/.18*.68:.68+.32*Math.sin((u-.18)/.82*PI*.68);linea(c,[[gx,8],[gx,gy],[w-3,gy]],GRIS,1.2);const p=[];for(let i=0;i<=40*e;i++)p.push([gx+W*i/40,gy-H*F(i/40)]);if(p.length>1)linea(c,p,NAR,2);const q=p.at(-1);punto(c,q[0],q[1],3,NAR)},
 diseno(c,w,h,t){const a=t*.6,ca=Math.cos(a),sa=Math.sin(a),k=h*.3,P=(x,y,z)=>[w/2+(x*ca+z*sa)*k,h*.52-(y*.92-(-x*sa+z*ca)*.38)*k],f=[[-1.2,-.9],[1.2,-.9],[1.2,-.35],[-.6,-.35],[-.6,1],[-1.2,1]];for(const z of[-.7,.7])linea(c,[...f,f[0]].map(([x,y])=>P(x,y,z)),TINTA,1.5);f.forEach(([x,y])=>linea(c,[P(x,y,-.7),P(x,y,.7)],GRIS,1.1));const o=[];for(let i=0;i<=20;i++)o.push(P(.35+.3*Math.cos(i/20*TAU),-.35,.3*Math.sin(i/20*TAU)));linea(c,o,NAR,1.8)},
 codigo(c,w,h,t){const L=[[0,.3,.22],[1,.2,.36],[1,.42,.12],[2,.26,.24],[1,.14,.3],[0,.2]],n=L.length,g=h/(n+.6),T=(t*.55)%(n+1.6);L.forEach((l,i)=>{let x=6+l[0]*11,q=lim(T-i,0,1);const tot=l[1]+(l[2]||0);l.slice(1).forEach((a,j)=>{const an=Math.min(a,Math.max(0,q*tot-(j?l[1]:0)))*w*.95;if(an>1)linea(c,[[x+2,g*(i+.8)],[x+an,g*(i+.8)]],j?NAR:TINTA,4.5);x+=a*w*.95+7});if(T>=i&&(T<i+1||i===n-1)&&t%.9<.55){c.fillStyle=TINTA;const cx=6+l[0]*11+q*tot*w*.95+(q*tot>l[1]?7:0)+6;c.fillRect(cx,g*(i+.8)-5.500,2,11)}})},
 agentes(c,w,h,t){const o=[w*.5,h*.5],N=[[.1,.2],[.1,.8],[.88,.14],[.92,.52],[.86,.88]].map(([x,y])=>[x*w,y*h]);N.forEach((n,i)=>{linea(c,[n,o],CLARO,1.4);const u=(t*.55+i*.29)%1,q=i<2?u:1-u,s=suave(q);punto(c,mez(n[0],o[0],s),mez(n[1],o[1],s),3,NAR);punto(c,n[0],n[1],5+1.6*Math.max(0,1-(i<2?u:1-u)*5),i<2?GRIS:TINTA)});const l=1+.08*Math.sin(t*5);c.beginPath();c.arc(o[0],o[1],11*l,0,TAU);c.fillStyle=TINTA;c.fill();c.beginPath();c.arc(o[0],o[1],15,t*2,t*2+1.8);c.strokeStyle=NAR;c.lineWidth=2;c.stroke()},
 git(c,w,h,t){const T=(t*.5)%4.6,X=u=>8+(w-16)*u,a=h*.68,b=h*.26,fr=lim(T/3,0,1),col=(p,k,d,f)=>{const q=p.filter(z=>z[2]<=fr);if(q.length>1)linea(c,q,k,2);d.forEach(u=>{if(fr>=u){const r=4.5*Math.min(1,(fr-u)*14+.3);punto(c,X(u),f(u),r,k)}})};
  const y=u=>u<.22?a:u<.4?mez(a,b,suave((u-.22)/.18)):u<.66?b:mez(b,a,suave((u-.66)/.18)),r=[],m=[];for(let i=0;i<=60;i++){const u=i/60;m.push([X(u),a,u]);if(u>=.22&&u<=.85)r.push([X(u),y(u),u])}col(r,NAR,[.42,.54,.65],y);col(m,TINTA,[.02,.2,.5,.86,.99],()=>a)},
 balon(c,w,h,t){const T=(t%2.9)/1,sy=h-9,ax=w-26,ay=h*.36,r=7;linea(c,[[2,sy],[w-2,sy]],CLARO,1.2);linea(c,[[w-6,sy],[w-6,ay-20]],GRIS,2);linea(c,[[w-6,ay],[ax-11,ay]],TINTA,2);const red=T>1.05&&T<1.4?4*Math.sin((T-1.05)/.35*PI):0;[-10,-3.500,3.500,10].forEach(d=>linea(c,[[ax+d,ay],[ax+d*.6,ay+15+red]],GRIS,1));
  let x,y;if(T<1.05){const u=T/1.05;x=mez(18,ax,u);y=mez(h*.62,ay,u)-4*(h*.42)*u*(1-u)}else{const u=T-1.05,g=h*5.2;x=ax-Math.max(0,u-.35)*34;let q=ay+.5*g*u*u*.55,s=sy-r,tc=Math.sqrt((s-ay)/(.275*g));if(u<tc)y=q;else{let v=u-tc,d=.42,al=h*.3;while(v>d&&d>.06){v-=d;d*=.7;al*=.45}y=d>.06?s-4*al*(v/d)*(1-v/d):s}}
  c.globalAlpha=1-suave((T-2.5)/.35);punto(c,x,y,r,NAR);c.save();c.translate(x,y);c.rotate(T*4);linea(c,[[-r,0],[r,0]],TINTA,1);c.beginPath();c.arc(0,-r*1.3,r*1.25,.75,PI-.75);c.stroke();c.restore();c.globalAlpha=1}};
$$('canvas[data-g]').forEach(c=>FIG[c.dataset.g]&&lienzo(c,FIG[c.dataset.g],c.dataset.g==='balon'?.7:2.3));
