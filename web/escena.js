// Conjunto mecánico en vivo. Coordenadas en mm, eje del conjunto = X, Z hacia arriba (las mismas de render/escena.py).
import {WebGLRenderer,Scene,PerspectiveCamera,Group,Mesh,PlaneGeometry,MeshBasicMaterial,MeshPhysicalMaterial,ShadowMaterial,DirectionalLight,PMREMGenerator,Color,Vector3,DoubleSide,BackSide,SphereGeometry,NeutralToneMapping,VSMShadowMap,MathUtils,TextureLoader,BufferAttribute,NoColorSpace} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';
const {lerp,clamp,smoothstep}=MathUtils, RAD=Math.PI/180, AX=78;
const N=['gear','bearing','wheel','shaft','nut'];
const MONT={gear:176,bearing:210,wheel:237,shaft:170,nut:372}, DESP={gear:0,bearing:104,wheel:186,shaft:282,nut:552};
const ROT={gear:14,bearing:0,wheel:14,shaft:14,nut:12};
const DE={gear:'gear',race:'bearing',balls:'bearing',cage:'bearing',blades:'wheel',hubw:'wheel',shaft:'shaft',nut:'nut'};
const mat=(r,g,b,rough,metal,x={})=>new MeshPhysicalMaterial({color:new Color().setRGB(r,g,b),roughness:rough,metalness:metal,...x});
const MAT={gear:mat(1,.135,.004,.42,.18,{clearcoat:.45,clearcoatRoughness:.2}),race:mat(.62,.63,.64,.25,1,{anisotropy:.62,anisotropyRotation:Math.PI/2}),hubw:mat(.60,.61,.62,.27,1,{anisotropy:.6,anisotropyRotation:Math.PI/2}),shaft:mat(.62,.63,.64,.25,1,{anisotropy:.66,anisotropyRotation:Math.PI/2}),nut:mat(.34,.35,.37,.30,1),balls:mat(.86,.87,.88,.05,1),cage:mat(.86,.58,.22,.28,1,{anisotropy:.4,anisotropyRotation:Math.PI/2}),blades:mat(.56,.56,.57,.24,1)};
// dirección del torneado: tangente a la circunferencia alrededor del eje de la pieza
function tornea(g){const p=g.attributes.position,n=g.attributes.normal,t=new Float32Array(p.count*4);for(let i=0;i<p.count;i++){let x=-p.getY(i),y=p.getX(i),z=0;const nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i),d=x*nx+y*ny;x-=d*nx;y-=d*ny;z-=d*nz;let l=Math.hypot(x,y,z);if(l<1e-6){x=nz;y=0;z=-nx;l=Math.hypot(x,z)||1}t.set([x/l,y/l,z/l,1],i*4)}g.setAttribute('tangent',new BufferAttribute(t,4))}
// separa las demás piezas cuando una está en primer plano
const foco=k=>{const i=N.indexOf(k);return Object.fromEntries(N.map((n,j)=>[n,DESP[n]+(j<i?-900:j>i?900:0)]))};
// az/el = desde dónde mira la cámara; w/h = mm que deben caber en el hueco; D = distancia
const EST={
 inicio:{x:DESP,t:[290,0,70],dz:-17,az:50,el:23,w:640,h:336,D:2100,s:0},
 inicioV:{x:DESP,t:[285,0,62],dz:0,az:25,el:50,w:476,h:600,D:2300,s:0},
 gear:{x:foco('gear'),t:[12,0,AX],dz:-8,az:38,el:16,w:190,h:176,D:1100,s:4},
 bearing:{x:foco('bearing'),t:[113,0,AX],dz:-6,az:128,el:18,w:122,h:122,D:900,s:30},
 wheel:{x:foco('wheel'),t:[198,0,AX],dz:-8,az:24,el:20,w:190,h:180,D:1100,s:2},
 shaft:{x:foco('shaft'),t:[396,0,AX],dz:-6,az:78,el:15,w:262,h:92,D:1300,s:46},
 nut:{x:foco('nut'),t:[560,0,AX],dz:-4,az:42,el:24,w:98,h:92,D:800,s:50},
 fin:{x:MONT,t:[272,0,AX],dz:-10,az:52,el:20,w:320,h:214,D:1500,s:6}};
function entorno(rend){
  const s=new Scene(), P=(p,t,sx,sy,k,c=[1,1,1])=>{const m=new Mesh(new PlaneGeometry(sx,sy),new MeshBasicMaterial({color:new Color().setRGB(c[0]*k,c[1]*k,c[2]*k),side:DoubleSide}));m.position.set(...p);m.up.set(0,0,1);m.lookAt(...t);s.add(m)};
  const cie=new Mesh(new SphereGeometry(4000,32,16),new MeshBasicMaterial({color:new Color().setRGB(.34,.355,.375),side:BackSide}));s.add(cie);
  const su=new Mesh(new PlaneGeometry(6000,6000),new MeshBasicMaterial({color:new Color().setRGB(.50,.51,.52),side:DoubleSide}));su.position.z=-120;s.add(su);
  P([-160,320,840],[0,0,0],900,380,12.5);P([-980,-260,360],[-220,0,10],220,700,7.4,[1,.97,.93]);P([420,-900,200],[50,0,0],1000,90,9.2,[.93,.97,1]);P([900,520,160],[0,0,0],240,700,3.2);
  P([-130,-700,470],[0,0,0],1500,170,.02);P([-700,-620,240],[-220,0,0],170,720,.02);P([200,900,120],[0,0,0],1400,120,.05);
  const g=new PMREMGenerator(rend),t=g.fromScene(s,.012,1,9000).texture;g.dispose();return t}
export async function montar({lienzo,quieto,url}){
  const rend=new WebGLRenderer({canvas:lienzo,antialias:true,alpha:true,powerPreference:'high-performance'});
  rend.toneMapping=NeutralToneMapping;rend.toneMappingExposure=1.0;rend.shadowMap.enabled=true;rend.shadowMap.type=VSMShadowMap;
  const esc=new Scene();esc.environment=entorno(rend);
  const cam=new PerspectiveCamera(10,1,60,14000);cam.up.set(0,0,1);
  const luz=new DirectionalLight(0xffffff,1.1);luz.castShadow=true;luz.shadow.mapSize.set(512,512);luz.shadow.radius=20;luz.shadow.blurSamples=25;luz.shadow.bias=-.0004;esc.add(luz,luz.target);
  const suelo=new Mesh(new PlaneGeometry(1,1),new ShadowMaterial({opacity:.40,color:0x20262b}));suelo.receiveShadow=true;esc.add(suelo);
  const G={};for(const n of N){const p=new Group(),q=new Group();p.rotation.set(0,Math.PI/2,0);p.add(q);p.position.set(MONT[n],0,AX);esc.add(p);G[n]={p,q,giro:0,v:0}}
  const [ao,gl]=await Promise.all([new TextureLoader().loadAsync(url.replace('conjunto.glb','ao.webp')),new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(url)]);
  ao.flipY=false;ao.colorSpace=NoColorSpace;ao.anisotropy=4;for(const m of Object.values(MAT)){m.aoMap=ao;m.aoMapIntensity=1;if(m!==MAT.gear)m.map=ao}
  const ms=[];gl.scene.traverse(o=>{if(o.isMesh)ms.push(o)});
  for(const o of ms){let n=o.name in DE?o.name:o.parent.name;const g=G[DE[n]];o.material=MAT[n];o.castShadow=true;if(o.material.anisotropy)tornea(o.geometry);
    const c=o.clone();c.position.copy(o.position);c.quaternion.copy(o.quaternion);c.scale.copy(o.scale);if(o.parent&&o.name!==n){c.position.copy(o.parent.position);c.quaternion.copy(o.parent.quaternion);c.scale.copy(o.parent.scale)}g.q.add(c)}
  let W=0,H=0,R=0;const dir=new Vector3();
  const api={G,perdido:false,
   talla(w,h,dpr){if(w===W&&h===H&&dpr===R)return;W=w;H=h;R=dpr;rend.setPixelRatio(dpr);rend.setSize(w,h,false);cam.aspect=w/h},
   // a→b según t; ra/rb = huecos en pantalla {x,y,w,h}; m = avance del montaje final; ab = apertura inicial 0..1
   pinta(a,b,t,ra,rb,m,ab){
     const A=EST[a],B=EST[b],k=quieto?(t>.5?1:0):smoothstep(t,0,1),L=(p,q)=>lerp(p,q,k);
     const px=L(Math.min(ra.w/A.w,ra.h/A.h),Math.min(rb.w/B.w,rb.h/B.h)),D=L(A.D,B.D),az=L(A.az,B.az)*RAD,el=L(A.el,B.el)*RAD;
     const cx=L(ra.x+ra.w/2,rb.x+rb.w/2),cy=L(ra.y+ra.h/2,rb.y+rb.h/2);
     dir.set(-Math.cos(az)*Math.cos(el),-Math.sin(az)*Math.cos(el),Math.sin(el));
     const tx=L(A.t[0],B.t[0]),tz=L(A.t[2]+A.dz/Math.cos(A.el*RAD),B.t[2]+B.dz/Math.cos(B.el*RAD));
     cam.position.set(tx,0,tz).addScaledVector(dir,D);cam.lookAt(tx,0,tz);
     cam.fov=2*Math.atan(H/px/2/D)/RAD;cam.setViewOffset(W,H,W/2-cx,H/2-cy,W,H);
     const s=L(Math.max(A.w,A.h),Math.max(B.w,B.h))*.8+95,sc=luz.shadow.camera;sc.left=sc.bottom=-s;sc.right=sc.top=s;sc.near=100;sc.far=2400;sc.updateProjectionMatrix();
     luz.target.position.set(tx,0,40);luz.position.set(tx-190,330,980);const zs=L(A.s,B.s);suelo.position.set(tx,0,zs);suelo.scale.setScalar(s*1.9);
     N.forEach((n,i)=>{const g=G[n];let xa=lerp(MONT[n],A.x[n],a.startsWith('inicio')?ab:1),xb=B.x[n];
       if(b==='fin'){const o={shaft:0,wheel:.12,bearing:.24,gear:.36,nut:.5}[n];xb=lerp(DESP[n]+(DESP[n]-MONT[n])*.25,MONT[n],smoothstep(m,o,o+.5))}
       if(a==='fin'){const o={shaft:0,wheel:.12,bearing:.24,gear:.36,nut:.5}[n];xa=lerp(DESP[n]+(DESP[n]-MONT[n])*.25,MONT[n],smoothstep(m,o,o+.5))}
       g.p.position.x=L(xa,xb);g.q.rotation.z=(ROT[n]+90)*RAD+g.giro});
     rend.render(esc,cam)}};
  // si el navegador retira la tarjeta gráfica y la devuelve, los reflejos hay que volver a calcularlos
  lienzo.addEventListener('webglcontextlost',()=>{api.perdido=true});
  lienzo.addEventListener('webglcontextrestored',()=>{esc.environment=entorno(rend);W=0;api.perdido=false});
  return api}
