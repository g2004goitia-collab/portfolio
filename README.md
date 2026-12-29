# Guillermo Goitia Angoña, CV

Portfolio and CV in English, Spanish and French.

The home page opens with the essentials in text. Further down, each block has its own movement, always tied to what it shows. A gear in live 3D sits next to its drawing, and a small mechanical assembly closes the page. Several sections move or can be tried: a drawing that is read field by field, StudyFlow at work, a vessel that goes from drawing to 3D and a small figure for each skill. A one-page CV is available [on screen](https://g2004goitia-collab.github.io/portfolio/cv.html) and in PDF.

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
| `web/pagina.js` | Languages, the drawing reader, and the link between scroll and scene |
| `web/vida.js` | Animations of each section (parts, manufacturing route, StudyFlow window, vessel, skill figures). Loaded as is, no build |
| `web/portada.css` | Home page styles |
| `fotos/` | Photos. Onistek parts and logo: Onistek. `eje-*.svg`: drawings of an invented test shaft. Factory: USA Group. University logo: UAX |
| `web/conjunto.glb`, `web/ao.webp` | Model of the parts and its baked ambient occlusion |
| `js/` | Bundled scripts, built with `npm run build` in `web/` |
| `generar.py`, `estilo.css` | Build `cv.html`, the one-page CV |
| `hacer-pdf.sh` | Rebuilds the pages and the three PDFs (needs Google Chrome and `pdfinfo`) |
| `hacer-portada.sh` | Rebuilds `portada.jpg`, the link preview image, from `render/portada.html` |
| `servir.sh` | Rebuilds everything and serves it at `localhost:3300` |
| `render/piezas.py` | CAD model of the parts (build123d), exported to STL |
| `render/glb.py` | STL to GLB with baked ambient occlusion (Blender) |
| `render/escena.py` | Studio scene and still render (Blender, Cycles) |

Without WebGL, or with JavaScript turned off, the page keeps all its text and leaves out the 3D parts.
