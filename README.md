# Ruta Burger Deluxe

Página estática con el juego WebGL compilado en Unity 6, el tráiler
cinematográfico de los seis distritos e instrucciones de teclado.

## GitHub Pages

Sube el contenido de esta carpeta a la raíz de una rama del repositorio.
En GitHub abre **Settings → Pages → Deploy from a branch**, elige esa rama
y selecciona **/(root)**.

El archivo `.nojekyll` conserva la publicación estática. Los archivos de
Unity están en `juego/Build/`. El cargador reúne las partes comprimidas
y las descomprime en el navegador sin encabezados especiales. Las rutas son relativas y funcionan bajo la ruta del
repositorio.

## Prueba local

Abre una terminal en la carpeta que contiene este README y ejecuta
`python -m http.server 8000`. Abre `http://localhost:8000/` y pulsa
**Iniciar juego**. Usa un navegador de escritorio con WebGL habilitado.

El vídeo `media/trailer.mp4` usa ilustraciones de los distritos, el
retrato de Cheems y música original de la intro.
