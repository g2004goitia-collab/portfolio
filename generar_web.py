# Genera index.html (portada en 3D, inglés por defecto) a partir de textos.py y textos_web.py
import json
from textos import T,WEB
from textos_web import W
from generar import SITIO
IDS=['p1','p2','p3','p4','p5','p6']; MAIL='g2004goitia@gmail.com'; GH='https://github.com/g2004goitia-collab'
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
POS=[(21.3,75,36.5,80.5,15,''),(31.2,66,41.5,70.5,18,''),(42.6,68,54.5,59.5,12,''),(62,43,50,41,10,' l'),(79.6,30,69,20.5,14,' l')]
tags=''.join(f'<a class="tag{c}" href="#{IDS[i]}" style="--x:{a};--y:{b};--mx:{mx};--my:{my};--ml:{ml}"><span><i>{i+1}</i>{x(f"h{i}")}</span></a>' for i,(a,b,mx,my,ml,c) in enumerate(POS))
langs='<div class="langs" role="group" data-a="idioma" aria-label="Language">'+''.join(f'<button type="button" data-l="{l}" lang="{l}" aria-pressed="{str(l=="en").lower()}" title="{n}">{l.upper()}</button>' for l,n in (('en','English'),('es','Español'),('fr','Français')))+'</div>'
usados|={'idioma','indice','dalt','dalt2','dalt3','d3a','d1r','dia','dias','r2','c_alt'}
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
RUTA=f'<figure class="ruta" data-a="rta" aria-label="{E["rta"]}"><div class="vista">'+''.join(img(f'usa-{p}.webp',768,432) for p in PASOS)+'<i class="filo"></i></div><ol>'+''.join(f'<li><button type="button"{" aria-current=step" if not i else ""}>{x(f"rt{i}")}</button></li>' for i in range(6))+f'</ol>{x("rtp","figcaption")}</figure>'
DEPO=f'<canvas class="fig" id="deposito" role="img" data-a="vl0" aria-label="{E["vl0"]}"></canvas>{x("vl1","p","pie")}'
CUER=f'<canvas class="fig" id="cuerdas" role="img" data-a="gt0" aria-label="{E["gt0"]}"></canvas>{x("gt1","p","pie")}'
ROLLO=f'<a class="rollo" href="https://g2004goitia-collab.github.io/explica-tema/" data-a="et" aria-label="{E["et"]}">{img("explica-tema.webp",800,1140)}</a>'
LICEO=f'<figure class="liceo iris">{img("liceo.webp",1280,853,chr(32)+"data-a=li0",E["li0"])}<figcaption>{x("li1")} <a href="https://commons.wikimedia.org/wiki/File:Entrada_principal_del_Colegio_franc%C3%A9s_de_Bilbao.jpg">Lyceefrancaisbilbao</a>, <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></figcaption></figure>'
usados|={'pz0','rta','vl0','gt0','et','li0'}
sec=lambda i,e,cont,cls='':f'<section id="{IDS[i]}" data-e="{e}" class="pieza {cls}"><div class="hueco"></div><div class="txt">{cont}</div></section>'
idi=''.join(f'<li><button type="button" data-l="{l}" lang="{l}" aria-pressed="{str(l=="en").lower()}">{n}</button>{x(f"c_lang{i}1")}</li>' for i,(l,n) in enumerate((('es','Español'),('fr','Français'),('en','English'))))
cuerpo=f'''<header class="barra"><a class="yo" href="#inicio">Guillermo Goitia Angoña</a><nav><a href="{WEB[0]}">LinkedIn</a><a href="{GH}">GitHub</a><a href="mailto:{MAIL}">{x("mail")}</a><a href="pdf/CV-Guillermo-Goitia-EN.pdf" data-pdf>{x("cv")}</a></nav>{langs}</header>
<div class="fondo" aria-hidden="true"><canvas id="escena"></canvas></div>
<nav class="eje" data-a="indice" aria-label="Parts">{''.join(f'<a href="#{IDS[i]}"><b>{i+1}</b>{x(f"h{i}")}</a>' for i in range(5))}</nav>
<main>
<section id="inicio" data-e="inicio" class="inicio"><div class="id"><h1>Guillermo<br>Goitia Angoña</h1><p class="role">{x("c_rol0")}<br>{x("c_rol1")}</p><p class="acc"><a class="bot" href="pdf/CV-Guillermo-Goitia-EN.pdf" data-pdf>{x("cv")}</a><a href="{WEB[0]}">LinkedIn</a><a href="mailto:{MAIL}">{x("mail")}</a></p></div>
<div class="hueco pic"><picture class="foto"><source media="(max-width:700px)" srcset="despiece-v.webp"><img src="despiece.webp" width="2400" height="1260" alt="{E['c_alt']}"></picture>{tags}</div>
<p class="lead">{x("c_lead")}</p></section>
{sec(0,'gear',f"""{h2(0)}<div class="emp"><h3>{x("s1")}</h3><img src="fotos/logo-onistek.png" width="436" height="123" alt=""></div>{x("s1m","p","meta")}{x("s1p","p","ent")}{MESA}
<div class="demo" id="plano"><div class="cab">{x("d1","h4")}{x("d1p","p")}</div>{PLANO}{campos}<button type="button" class="bot" data-i="d1b">{E["d1b"]}</button></div>
{duo('c_oni2',(0,2,3)).replace('class="duo"','class="filas"')}
<div class="otro"><h3>USAgroup</h3>{x("c_usa0","p","meta")}{x("c_usa1","p")}{RUTA}</div>""")}
{sec(1,'bearing',f"""{h2(1)}<h3>{x("s2")}</h3>{x("s2m","p","meta")}{duo('c_sf2',range(4))}
<div class="demo" id="repaso"><div class="cab">{x("d2","h4")}{x("d2p","p")}</div>
<svg viewBox="0 0 560 200" role="img" data-a="dalt2" aria-label="{E['dalt2']}"><g class="rejilla"></g><path class="curva"/><g class="pts"></g></svg>{x("ej2","p","pie")}
<div class="fila"><output></output><div class="bots"><button type="button" class="bot" data-g="1" data-i="b20">{E["b20"]}</button><button type="button" class="bot" data-g="3" data-i="b21">{E["b21"]}</button><button type="button" class="bot" data-g="4" data-i="b22">{E["b22"]}</button><button type="button" class="reini" data-i="reini">{E["reini"]}</button></div></div>{x("d2n","p","pie")}</div>
{x("c_sf3","p","pie")}
<div class="otro"><h3>Vellum, IndesIAHack 2026</h3>{x("c_ve1","p","meta")}{x("c_ve2","p")}{DEPO}</div>
<div class="otro duo"><div><h4>TabAI</h4>{x("c_tab","p")}{CUER}</div><div><h4><a href="{GH}/explica-tema">explica-tema</a></h4>{x("c_exp","p")}{ROLLO}</div></div>""",'inv')}
{sec(2,'wheel',f"""{h2(2)}<h3>{x("c_edu00")}</h3>{x("c_edu01","p","meta")}<div class="otro">{x("c_edu10","h3")}{x("c_edu11","p","meta")}{LICEO}</div>
<div class="demo" id="viga"><div class="cab">{x("d3","h4")}{x("d3p","p")}</div>
<svg viewBox="0 0 560 240" role="img" data-a="dalt3" aria-label="{E['dalt3']}"><path class="apoyo" d="M40 86l-11 18h22zM520 86l-11 18h22zM24 104H56M504 104H536"/><path class="viga"/><circle class="galga" cx="280" r="4"/><g class="carga"><path d="M0-46V-6"/><path class="p" d="M0 0l-6-13h12z"/><text x="10" y="-34">1 kN</text></g><path class="mom"/><path class="base" d="M40 158H520"/></svg>
<label class="desl">{x("d3a")}<input type="range" min="50" max="950" step="10" value="330"></label>
<dl class="res">{''.join(f'<div>{x(f"r3{i}","dt")}<dd></dd></div>' for i in range(4))}</dl></div>""")}
{sec(3,'shaft',f"""{h2(3)}<div class="dos"><div>{x("c_aero0","h3")}{sk('c_aero1',('estructuras','materiales','fluidos','mecanica','ensayos','diseno'))}</div><div><h3>{x("c_soft0")} <small>({x("c_soft1")})</small></h3>{sk('c_soft2',('codigo','agentes','git'))}</div></div>""",'larga')}
{sec(4,'nut',f"""{h2(4)}<ul class="idi">{idi}</ul>{x("s5p","p")}<div class="balon"><canvas class="fig" data-g="balon" aria-hidden="true"></canvas><p class="pie"><b>{x("c_bal0")}.</b> {x("c_bal1")}</p></div>""",'inv')}
<section id="p6" data-e="fin" class="fin"><div class="hueco"></div><div class="txt"><h2>{x("h5")}</h2><a class="correo" href="mailto:{MAIL}">{MAIL}</a><p><a href="{WEB[0]}">LinkedIn</a><a href="{GH}">GitHub</a></p><p class="pie">CV: <a href="pdf/CV-Guillermo-Goitia-EN.pdf">English</a><a href="pdf/CV-Guillermo-Goitia-ES.pdf">Español</a><a href="pdf/CV-Guillermo-Goitia-FR.pdf">Français</a></p></div></section>
</main>'''
usados|={'d1b','b20','b21','b22','reini'}
falta=[k for k in __import__('re').findall(r'data-[ia]="(\w+)"',cuerpo) if k not in usados]; assert not falta,falta
TX={l:{k:v for k,v in d.items() if k in usados} for l,d in TX.items()}
desc=E['c_lead']
open('index.html','w').write(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Guillermo Goitia Angoña</title>
<meta name="description" content="{desc}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="{SITIO}">
<meta property="og:type" content="profile"><meta property="og:title" content="Guillermo Goitia Angoña"><meta property="og:description" content="{desc}"><meta property="og:url" content="{SITIO}"><meta property="og:image" content="{SITIO}portada.jpg"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%23f4500f' stroke-width='8' stroke-dasharray='5.76 2.88'/%3E%3Ccircle cx='16' cy='16' r='8' fill='none' stroke='%23f4500f' stroke-width='5'/%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Hanken+Grotesk:wght@400..700&display=swap">
<link rel="stylesheet" href="web/portada.css">
</head>
<body>
{cuerpo}
<script type="application/json" id="tx">{json.dumps(TX,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')}</script>
<script type="module" src="js/pagina.js"></script>
<script type="module" src="web/vida.js"></script>
</body>
</html>
''')
