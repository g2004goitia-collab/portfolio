# Genera index.html (portada en 3D, inglés por defecto) a partir de textos.py y textos_web.py
import json,hashlib
from textos import T,WEB
from textos_web import W
from generar import SITIO
IDS=['p1','p2','p3','p4','p5']; MAIL='g2004goitia@gmail.com'; SF='https://web-lits.vercel.app/'; GH='https://github.com/g2004goitia-collab'
def plano(l):
    t,w=T[l],W[l]; o={}
    def pon(k,v):
        if isinstance(v,(list,tuple)):
            for i,x in enumerate(v): pon(f'{k}{i}',x)
        else: o[k]=v.replace(' – ','\u00a0– ').replace(' :','\u00a0:')
    for k,v in w.items(): pon(k,v)
    for k in ('rol','lead','oni','usa','sf','ve','tab','exp','edu','aero','soft','lang','bal','alt','ciudad'): pon('c_'+k,t[k])
    return o
TX={l:plano(l) for l in T}; E=TX['en']; usados=set()
def x(k,tag='span',c=''): usados.add(k); return f'<{tag}{f" class={c}" if c else ""} data-i="{k}">{E[k]}</{tag}>'
def duo(k,ii): return '<div class="duo">'+''.join(f'<div>{x(f"{k}{i}0","h4")}{x(f"{k}{i}1","p")}</div>' for i in ii)+'</div>'
def sk(k,g): return '<dl class="sk">'+''.join(f'<div><canvas class="fig" data-g="{c}" aria-hidden="true"></canvas>{x(f"{k}{i}0","dt")}{x(f"{k}{i}1","dd")}</div>' for i,c in enumerate(g))+'</dl>'
def h2(i): return f'<h2><i>{i+1}</i>{x(f"h{i}")}</h2>'
# lo esencial de un vistazo: cada dato lleva a su apartado
CLAVES=[('<b>Onistek</b>','s1m'),('<b>StudyFlow</b>','k1'),(x('c_edu00','b'),'c_edu01'),(x('k30','b'),'k31')]
claves='<div class="claves">'+''.join(f'<a href="#{IDS[i]}">{x(f"h{i}")}{t}{x(k)}</a>' for i,(t,k) in enumerate(CLAVES))+'</div>'
langs='<div class="langs" role="group" data-a="idioma" aria-label="Language">'+''.join(f'<button type="button" data-l="{l}" lang="{l}" aria-pressed="{str(l=="en").lower()}" title="{n}">{l.upper()}</button>' for l,n in (('en','English'),('es','Español'),('fr','Français')))+'</div>'
usados|={'idioma','indice','dalt','d1r'}
# plano del engranaje: 1,25 px/mm; medidas reales de render/piezas.py
hol=''.join(f'<circle cx="{104+46.25*c:.1f}" cy="{112+46.25*s:.1f}" r="10.25"/>' for c,s in ((.970,.242),(.276,.961),(-.695,.719),(-.970,-.242),(-.276,-.961),(.695,-.719)))
PLANO=f'''<svg viewBox="0 0 560 250" role="img" data-a="dalt" aria-label="{E['dalt']}">
<defs><pattern id="r" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V6" stroke="currentColor" stroke-width=".9"/></pattern></defs>
<g class="g"><circle cx="104" cy="112" r="80"/><circle cx="104" cy="112" r="60"/><circle cx="104" cy="112" r="27.5"/><path d="M99.6 97.7a15 15 0 1 0 8.8 0v-5h-8.8z"/></g>
<g class="ej"><circle cx="104" cy="112" r="75"/><circle cx="104" cy="112" r="46.25"/><path d="M14 112H194M104 22V202M252 112H312"/></g>
<g data-f="7" class="g">{hol}</g>
<g class="g" fill="url(#r)"><path d="M263 32h37.5v28h-37.5zM263 164h37.5v28h-37.5z"/><path d="M274.5 60h15v24.500h11v12.500h-45v-12.500h18.500zM274.500 164h15v-24.500h11v-12.500h-45v12.500h18.500z"/></g><path class="g" d="M255.500 97v30M300.500 84v56"/>
<g data-f="7" class="c"><path d="M71 144L38 214h-8"/><text x="8" y="232">6 × Ø16.4</text></g>
<g data-f="5" class="c"><path d="M99.600 92V8M108.400 92V8M86 14h13.600M122 14h-13.600"/><text x="126" y="19">7</text></g>
<g data-f="3" class="c"><path d="M304 32H346M304 192H346M340 32V192"/><path class="p" d="M340 32l-3 10h6zM340 192l-3-10h6z"/><text transform="translate(334 112) rotate(-90)" text-anchor="middle">Ø128</text></g>
<g data-f="4" class="c"><path d="M252 97H226M252 127H226M232 97V127"/><path class="p" d="M232 97l-3 9h6zM232 127l-3-9h6z"/><text transform="translate(222 112) rotate(-90)" text-anchor="middle">Ø24</text></g>
<g data-f="6" class="c"><path d="M263 196V222M300.500 196V222M263 216H300.500"/><path class="p" d="M263 216l9-3v6zM300.500 216l-9-3v6z"/><text x="281.700" y="238" text-anchor="middle">30</text></g>
<g class="cu"><path d="M392 60H548M392 92H548M392 124H548M392 156H548M392 60V156M548 60V156M470 60V156"/></g>
<g data-f="0" class="c"><text x="402" y="82">z</text><text x="482" y="82">30</text></g><g data-f="1" class="c"><text x="402" y="114">m</text><text x="482" y="114">4</text></g><g data-f="2" class="c"><text x="402" y="146">β</text><text x="482" y="146">14°</text></g>
</svg>'''
VAL=['30','4','14°','128 mm','24 mm','7 mm','30 mm','6 × Ø16.4 mm']
campos='<dl class="campos">'+''.join(f'<div data-f="{i}">{x(f"f{i}","dt")}<dd>{v}</dd></div>' for i,v in enumerate(VAL))+f'<div data-f="8" class="falta">{x("f8","dt")}{x("f9","dd")}</div></dl>'
img=lambda f,w,h,extra='',alt='': f'<img src="fotos/{f}" width="{w}" height="{h}" alt="{alt}" loading="lazy" decoding="async"{extra}>'
# piezas de la foto de catálogo de Onistek, recortadas: archivo, px, posición y ancho en % de la mesa
MESA=[('engranaje',488,468,33,17,34),('brida',432,358,2,2,29),('corona',408,275,69,58,29),('cuna',383,288,72,3,25),('tapon',269,296,6,55,21),('racor',439,128,31,83,27),('helicoidal',215,357,60,1,11.5)]
MESA=f'<figure><div class="mesa" role="img" data-a="pz0" aria-label="{E["pz0"]}">'+''.join(img(f'oni-{n}.webp',w,h,f' style="--x:{a};--y:{b};--w:{c}"') for n,w,h,a,b,c in MESA)+f'</div>{x("pz1","figcaption")}</figure>'
PASOS=['1-diseno','2-material','3-utillaje','4-mecanizado','5-inspeccion','6-almacen']
RUTA=f'<div class="tira" tabindex="0" role="group" data-a="rta" aria-label="{E["rta"]}"><div class="rail">'+''.join(f'<figure>{img(f"usa-{p}.webp",768,432)}<figcaption>{x(f"rt{i}")}</figcaption></figure>' for i,p in enumerate(PASOS))+'</div></div>'
DEPO=f'<canvas class="fig" id="deposito" role="img" data-a="vl0" aria-label="{E["vl0"]}"></canvas>{x("vl1","p","pie")}'
COMPARA=f'<figure class="compara"><div class="hojas"><img src="fotos/eje-cliente.svg" width="297" height="210" alt="" loading="lazy" decoding="async"><img class="prov" src="fotos/eje-proveedor.svg" width="297" height="210" alt="" loading="lazy" decoding="async"><i class="raya"></i>{x("cp0")}{x("cp1")}<input type="range" min="0" max="100" value="50" step="1" data-a="cp3" aria-label="{E["cp3"]}"></div>{x("cp2","figcaption")}</figure>'
EJE=f'<canvas class="fig" id="eje" role="img" data-a="ej0" aria-label="{E["ej0"]}"></canvas>{x("ej1","p","pie")}'
VORA='<div class="vora"><div class="papel" aria-hidden="true">'+x("vo4","b")+'<i></i><i></i><i style="width:62%"></i>'+x("vo5","p")+'<i></i><i style="width:84%"></i><i></i><i style="width:47%"></i><u></u></div><div class="term"><p class="q">'+x("vo2")+'</p><p class="r">'+x("vo3")+'</p><p class="cita">'+x("vo4")+f'</p><button type="button" data-i="vo6">{E["vo6"]}</button></div></div>'
usados|={'cp3','ej0','vo6'}
ROLLO=f'<a class="rollo" href="https://g2004goitia-collab.github.io/explica-tema/" data-a="et" aria-label="{E["et"]}">{img("explica-tema.webp",800,1140)}</a>'
FLUJO=f'<figure class="flujo"><a class="app" href="{SF}" target="_blank" rel="noopener" tabindex="-1" data-a="fj" aria-label="{E["fj"]}"><canvas class="fig" id="flujo" role="img" data-a="fh" aria-label="{E["fh"]}"></canvas></a><ol>'+''.join(f'<li><button type="button"{" aria-current=step" if not i else ""}>{x(f"c_sf2{i}0","b")}{x(f"c_sf2{i}1")}</button></li>' for i in range(4))+f'</ol>{x("fg","figcaption")}</figure>'
usados|={'pz0','rta','vl0','et','fh','fc','fi',*(f'f{a}{i}' for a,n in (('a',5),('b',3),('d',2),('e',5),('f',5)) for i in range(n))}
NIV=(6,5,4) # español nativo, francés C1, inglés B2
def nivel(i): return f'<div class="nivel{"" if i else " nat"}" aria-hidden="true">'+''.join(f'<s{" class=y" if k<NIV[i] else ""}>{n if i else ""}</s>' for k,n in enumerate(('A1','A2','B1','B2','C1','C2')))+'</div>'
idi=''.join(f'<li><button type="button" data-l="{l}" lang="{l}" aria-pressed="{str(l=="en").lower()}">{n}</button>{x(f"c_lang{i}1")}{nivel(i)}</li>' for i,(l,n) in enumerate((('es','Español'),('fr','Français'),('en','English'))))
MARCAS='<div class="marcas" aria-hidden="true">'+''.join(f'<i{" class=y" if k<18 else ""}></i>' for k in range(20))+'<b>18/20</b></div>'
cuerpo=f'''<header class="barra"><a class="yo" href="#inicio">Guillermo Goitia Angoña</a><button type="button" class="menu" aria-expanded="false" aria-controls="indice">{x("indice")}</button><nav id="indice" class="indice" data-a="indice" aria-label="{E['indice']}"><a class="ini" href="#inicio">Guillermo Goitia Angoña</a>{''.join(f'<a href="#{IDS[i]}">{x(f"h{i}")}</a>' for i in range(5))}</nav>{langs}</header>
<main>
<section id="inicio" class="inicio"><h1>Guillermo<br>Goitia Angoña</h1><div class="sub"><p class="role">{x("c_rol0")}<br>{x("c_rol1")}</p><p class="acc"><a class="bot" href="pdf/CV-Guillermo-Goitia-EN.pdf" data-pdf>{x("cv")}</a><a href="{WEB[0]}">LinkedIn</a><a class="gh" href="{GH}">GitHub</a><a href="mailto:{MAIL}">{x("mail")}</a></p></div>
<p class="lead">{x("c_lead")}</p>
{claves}</section>
<section id="p1"><div class="caja">
<div class="cabeza"><div>{h2(0)}<div class="emp"><h3>{x("s1")}</h3><img src="fotos/logo-onistek.png" width="436" height="123" alt=""></div>{x("s1m","p","meta")}{x("s1p","p","ent")}</div>{MESA}</div>
{duo('c_oni2',(0,2,3)).replace('class="duo"','class="duo tres"')}
<div class="demo" id="plano"><div class="cab"><div>{x("d1","h4")}{x("d1p","p")}</div><button type="button" class="bot" data-i="d1b">{E["d1b"]}</button></div>
<div class="lectura">{PLANO}<div class="hueco" data-e="gear" aria-hidden="true"><canvas id="escena"></canvas></div></div>{campos}</div>
<div class="usa"><h3>USAgroup</h3><div>{x("c_usa0","p","meta")}{x("c_usa1","p")}</div></div></div>
{RUTA}<p class="caja pie">{x("rtp")}</p></section>
<section id="p2"><div class="banda"><div class="caja">{h2(1)}<div class="emp"><h3 class="sfm"><a href="{SF}" target="_blank" rel="noopener">studyflow<i></i></a></h3><a class="bot" href="{SF}" target="_blank" rel="noopener">{x("fj")}</a></div>{x("s2m","p","meta")}{FLUJO}{x("c_sf3","p","pie")}</div></div>
<div class="caja vellum oni"><div>{x("on","h3","gran")}{x("on0","p","meta")}{x("on1","p")}{EJE}</div>{COMPARA}</div>
<div class="caja expl rag"><div>{x("vo0","h4")}{x("vo1","p")}{x("onp","p","pie")}</div>{VORA}</div>
<div class="caja vellum"><div><h3 class="gran">Vellum <small>IndesIAHack 2026</small></h3>{x("c_ve1","p","meta")}{x("c_ve2","p")}{MARCAS}</div><div>{DEPO}</div></div>
<div class="caja expl"><div><h3><a href="{GH}/explica-tema">explica-tema</a></h3>{x("c_exp","p")}</div>{ROLLO}</div></section>
<section id="p3"><div class="caja">{h2(2)}<ol class="linea"><li>{x("c_edu10","h3")}{x("c_edu11","p","meta")}</li><li><div class="emp uax">{x("c_edu00","h3")}<img src="fotos/logo-uax.svg" width="90" height="34" alt=""></div>{x("c_edu01","p","meta")}</li></ol>
{x("c_aero0","h3")}{sk('c_aero1',('estructuras','materiales','fluidos','mecanica','ensayos','diseno'))}<h3>{x("c_soft0")} <small>({x("c_soft1")})</small></h3>{sk('c_soft2',('codigo','agentes','git'))}</div></section>
<section id="p4"><div class="caja">{h2(3)}<ul class="idi">{idi}</ul><div class="balon"><canvas class="fig" data-g="balon" aria-hidden="true"></canvas><p class="pie"><b>{x("c_bal0")}.</b> {x("c_bal1")}</p></div></div></section>
<section id="p5" class="fin"><div class="caja"><div>{h2(4)}<a class="correo" href="mailto:{MAIL}">{MAIL}</a><p><a href="{WEB[0]}">LinkedIn</a><a href="{GH}">GitHub</a></p><p class="pie">CV: <a href="pdf/CV-Guillermo-Goitia-EN.pdf">English</a><a href="pdf/CV-Guillermo-Goitia-ES.pdf">Español</a><a href="pdf/CV-Guillermo-Goitia-FR.pdf">Français</a></p></div><div class="hueco" data-e="fin" aria-hidden="true"></div></div></section>
</main>'''
usados|={'d1b'}
falta=[k for k in __import__('re').findall(r'data-[ia]="(\w+)"',cuerpo) if k not in usados]; assert not falta,falta
TX={l:{k:v for k,v in d.items() if k in usados} for l,d in TX.items()}
desc=E['c_lead']
# la dirección cambia con el contenido: así el navegador nunca mezcla una página nueva con un archivo viejo guardado
ver=lambda f: f'{f}?v={hashlib.md5(open(f,"rb").read()).hexdigest()[:8]}'
open('index.html','w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Guillermo Goitia Angoña</title>
<meta name="description" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{SITIO}">
<meta property="og:type" content="profile"><meta property="og:title" content="Guillermo Goitia Angoña"><meta property="og:description" content="{desc}"><meta property="og:url" content="{SITIO}"><meta property="og:image" content="{SITIO}{ver("portada.jpg")}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Guillermo Goitia Angoña"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%23f4500f' stroke-width='8' stroke-dasharray='5.76 2.88'/%3E%3Ccircle cx='16' cy='16' r='8' fill='none' stroke='%23f4500f' stroke-width='5'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Hanken+Grotesk:wght@400..700&family=Caveat:wght@600&display=swap">
<link rel="stylesheet" href="{ver("web/portada.css")}">
</head>
<body>
{cuerpo}
<script type="application/json" id="tx">{json.dumps(TX,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')}</script>
<script type="module" src="{ver("js/pagina.js")}"></script>
<script type="module" src="{ver("web/vida.js")}"></script>
</body>
</html>
''')
