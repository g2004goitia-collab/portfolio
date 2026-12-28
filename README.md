# Guillermo Goitia Angoña, CV

Portfolio and CV in English, Spanish and French.

The home page is a mechanical assembly in live 3D: it comes apart on load, each part leads to a section, and it goes back together at the end. Three sections include something to try: a drawing that is read field by field, a spaced review curve (FSRS-5) and a beam with a moving load. A one-page CV is available [on screen](https://g2004goitia-collab.github.io/portfolio/cv.html) and in PDF.

| Language | PDF |
| --- | --- |
| English | [CV-Guillermo-Goitia-EN.pdf](pdf/CV-Guillermo-Goitia-EN.pdf) |
| Español | [CV-Guillermo-Goitia-ES.pdf](pdf/CV-Guillermo-Goitia-ES.pdf) |
| Français | [CV-Guillermo-Goitia-FR.pdf](pdf/CV-Guillermo-Goitia-FR.pdf) |

Website: https://g2004goitia-collab.github.io/portfolio/ · [LinkedIn](https://www.linkedin.com/in/guillermo-goitia-ango%C3%B1a-659589122/)

## Structure

| File | Purpose |
| --- | --- |
| `textos.py`, `textos_web.py` | Content in the three languages |
| `generar_web.py` | Builds `index.html`, the home page |
| `web/escena.js` | 3D scene (three.js): materials, studio lighting, camera positions |
| `web/pagina.js` | Languages, the three demos, and the link between scroll and scene |
| `web/vida.js` | Animations of each section (parts, manufacturing route, vessel, strings, skill figures). Loaded as is, no build |
| `web/portada.css` | Home page styles |
| `fotos/` | Photos. Onistek parts and logo: Onistek. Factory: USA Group. School: [Lyceefrancaisbilbao](https://commons.wikimedia.org/wiki/File:Entrada_principal_del_Colegio_franc%C3%A9s_de_Bilbao.jpg), CC BY-SA 4.0, resized |
| `web/conjunto.glb`, `web/ao.webp` | Model of the parts and its baked ambient occlusion |
| `js/` | Bundled scripts, built with `npm run build` in `web/` |
| `generar.py`, `estilo.css` | Build `cv.html`, the one-page CV |
| `hacer-pdf.sh` | Rebuilds the pages and the three PDFs (needs Google Chrome and `pdfinfo`) |
| `servir.sh` | Rebuilds everything and serves it at `localhost:3300` |
| `render/piezas.py` | CAD model of the parts (build123d), exported to STL |
| `render/glb.py` | STL to GLB with baked ambient occlusion (Blender) |
| `render/escena.py` | Studio scene and still render (Blender, Cycles) |

Without WebGL, or with JavaScript turned off, the home page shows the still render instead of the live scene.
