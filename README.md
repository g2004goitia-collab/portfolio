# Guillermo Goitia Angoña, CV

One-page CV in English, Spanish and French. The cover is a 3D render of an exploded mechanical assembly, and each numbered part links to a section.

| Language | PDF |
| --- | --- |
| English | [CV-Guillermo-Goitia-EN.pdf](pdf/CV-Guillermo-Goitia-EN.pdf) |
| Español | [CV-Guillermo-Goitia-ES.pdf](pdf/CV-Guillermo-Goitia-ES.pdf) |
| Français | [CV-Guillermo-Goitia-FR.pdf](pdf/CV-Guillermo-Goitia-FR.pdf) |

Website: https://g2004goitia-collab.github.io/portfolio/ · [LinkedIn](https://www.linkedin.com/in/guillermo-goitia-ango%C3%B1a-659589122/)

## Structure

| File | Purpose |
| --- | --- |
| `textos.py` | CV content in the three languages |
| `estilo.css` | Screen, mobile and A4 print styles |
| `generar.py` | Builds `index.html` from the two files above |
| `hacer-pdf.sh` | Rebuilds the page and the three PDFs (needs Google Chrome and `pdfinfo`) |
| `portada.jpg` | Preview image for shared links |
| `render/piezas.py` | CAD model of the parts (build123d), exported to STL |
| `render/escena.py` | Studio scene and final render (Blender, Cycles) |
