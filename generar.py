# Genera cv.html (CV en una página: inglés por defecto, selector EN/ES/FR) a partir de textos.py y estilo.css.
# Si existe telefono.txt (no se sube a git), genera también privado.html, con el teléfono, para los PDF que se envían a mano.
import os
from textos import T,WEB
P=[(21.3,75,36.5,80.5,15,''),(31.2,66,41.5,70.5,18,''),(42.6,68,54.5,59.5,12,''),(62,43,50,41,10,' l'),(79.6,30,69,20.5,14,' l')]
NB='\u00a0'
def duo(l): return '<div class="duo">'+''.join(f'<p><b>{a}</b> {b}</p>' for a,b in l)+'</div>'
def sk(l): return '<dl class="sk">'+''.join(f'<div><dt>{a}</dt> <dd>{b}</dd></div>' for a,b in l)+'</dl>'
def escala(n,t):
    N=['A1','A2','B1','B2','C1','C2']; k=N.index(n)
    return f'<div class="scale" role="img" aria-label="{t.format(n)}">'+''.join(f'<s class="{"y" if i<k else "z" if i==k else ""}">{x}</s>' for i,x in enumerate(N))+'</div>'
def doc(l,tel):
    t=T[l]; S=t['sec']; h=lambda i:f'<section id="{l}-{i+1}"><h2><i{" class=hot" if i==0 else ""}>{i+1}</i>{S[i]}</h2>'
    tags=''.join(f'<a class="tag{c}" href="#{l}-{i+1}" style="--x:{x};--y:{y};--mx:{mx};--my:{my};--ml:{ml}"><span><i>{i+1}</i>{S[i]}</span></a>\n' for i,(x,y,mx,my,ml,c) in enumerate(P))
    o,u,f,v=t['oni'],t['usa'],t['sf'],t['ve']
    L=t['lang']
    return f'''<div class="doc" lang="{l}" data-title="{t['titulo']}"{'' if l=='en' else ' hidden'}>
<header class="hero">
<div class="id"><h1>Guillermo<br>Goitia Angoña</h1><p class="role">{'<br>'.join(t['rol'])}</p></div>
<div class="contact"><p><a href="mailto:g2004goitia@gmail.com">g2004goitia@gmail.com</a>{tel} <span>{t['ciudad']}</span><br><a href="{WEB[0]}">{WEB[1]}</a> <a href="https://github.com/g2004goitia-collab">github.com/g2004goitia-collab</a></p></div>
<div class="pic"><picture><source media="screen and (max-width:700px)" srcset="despiece-v.webp"><img src="despiece.webp" width="2400" height="1260" alt="{t['alt']}"></picture>
{tags}</div>
</header>
<main class="sheet">
<p class="lead">{t['lead']}</p>
<div class="cols">
<div>
{h(0)}
<article><div class="job"><h3>Onistek (Jamaguipa, S.L.)</h3><p class="meta">{o[0]}</p></div><p class="meta">{o[1]}</p>{duo(o[2])}</article>
<article><div class="job"><h3>USAgroup</h3><p class="meta">{u[0]}</p></div><p class="txt">{u[1]}</p></article>
</section>
{h(1)}
<article class="star"><div class="job"><h3>StudyFlow</h3><p class="meta">{f[0]}</p></div><p class="meta">{f[1]}</p>{duo(f[2])}<p class="stack">{f[3]}</p></article>
<article class="minor"><div class="job"><h3>Vellum, IndesIAHack 2026</h3><p class="meta">{v[0]}</p></div><p class="meta">{v[1]}</p><p class="txt">{v[2]}</p></article>
<div class="run"><p><b>TabAI.</b> {t['tab']}</p><p><b><a href="https://github.com/g2004goitia-collab/explica-tema">explica-tema</a>.</b> {t['exp']}</p></div>
</section>
</div>
<div>
{h(2)}
{''.join(f'<article><h3>{a}</h3><p class="meta">{b}</p></article>' for a,b in t['edu'])}
</section>
{h(3)}
<article><h3>{t['aero'][0]}</h3>{sk(t['aero'][1])}</article>
<article><h3>{t['soft'][0]} <small>({t['soft'][1]})</small></h3>{sk(t['soft'][2])}</article>
</section>
{h(4)}
<div class="lang"><p><b>{L[0][0]}</b> <span>{L[0][1]}</span></p>
<div><p><b>{L[1][0]}</b> <span>{L[1][1]}</span></p>{escala('C1',t['esc'])}</div>
<div><p><b>{L[2][0]}</b> <span>{L[2][1]}</span></p>{escala('B2',t['esc'])}</div></div>
<p class="sport"><b>{t['bal'][0]}.</b> {t['bal'][1]}</p>
</section>
</div>
</div>
</main>
</div>'''.replace(' – ',f'{NB}– ').replace(' :',f'{NB}:')
JS='''const D=[...document.querySelectorAll('.doc')],N={en:'English',es:'Español',fr:'Français'};
function ver(l){for(const d of D){d.hidden=d.lang!==l;if(!d.hidden)document.title=d.dataset.title}
document.documentElement.lang=l;document.querySelectorAll('.langs button').forEach(b=>b.setAttribute('aria-pressed',b.lang===l))}
for(const d of D){const n=document.createElement('nav');n.className='langs';n.setAttribute('aria-label','Language');
for(const l in N){const b=document.createElement('button');b.type='button';b.lang=l;b.textContent=l.toUpperCase();b.title=N[l];b.setAttribute('aria-label',N[l]);
b.onclick=()=>{ver(l);document.querySelector('.doc:not([hidden]) .langs [lang='+l+']').focus({preventScroll:true})};n.append(b)}
/*pdf*/d.querySelector('.contact').append(n)}
const q=new URLSearchParams(location.search).get('l');ver(N[q]?q:'en')'''
SITIO='https://g2004goitia-collab.github.io/portfolio/'
CV=SITIO+'cv.html'
OG=f'''<meta name="description" content="{T['en']['lead']}">
<link rel="canonical" href="{CV}">
<meta property="og:type" content="profile">
<meta property="og:title" content="Guillermo Goitia Angoña">
<meta property="og:description" content="{T['en']['lead']}">
<meta property="og:url" content="{CV}">
<meta property="og:image" content="{SITIO}portada.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='11' fill='none' stroke='%23f4500f' stroke-width='8' stroke-dasharray='5.76 2.88'/%3E%3Ccircle cx='16' cy='16' r='8' fill='none' stroke='%23f4500f' stroke-width='5'/%3E%3C/svg%3E">
'''
ENLACE='''const p=document.createElement('a');p.className='pdf';p.textContent='PDF';p.href='pdf/CV-Guillermo-Goitia-'+d.lang.toUpperCase()+'.pdf';n.append(p);'''
def pagina(tel,publica): return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>CV Guillermo Goitia</title>
{OG if publica else ''}<meta name="claude:search" content="CV of Guillermo Goitia Angoña, Aerospace Engineering student, in English (default), Spanish and French with a language switch. Currículum en inglés, español y francés; CV en anglais, espagnol et français. Experience at Onistek and USAgroup, StudyFlow as main project, Vellum, education, skills and languages, LinkedIn and GitHub links. The cover is a 3D render of an exploded mechanical assembly whose numbered parts link to each section. Resume, portfolio de una página.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,400..800&family=Hanken+Grotesk:wght@400..700&display=swap">
<style>
{open('estilo.css').read()}</style>
</head>
<body>
{chr(10).join(doc(l,tel) for l in ('en','es','fr'))}
<script>
{JS.replace('/*pdf*/',ENLACE if publica else '')}
</script>
</body>
</html>
'''
open('cv.html','w').write(pagina('',True))
if os.path.exists('telefono.txt'):
    n=open('telefono.txt').read().strip()
    open('privado.html','w').write(pagina(f' <a href="tel:{n.replace(" ","")}">{n}</a>',False))
