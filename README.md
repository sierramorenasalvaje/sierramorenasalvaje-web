# Era Grande – Sierra Morena Salvaje

Web del proyecto de regeneración ecológica de la finca Era Grande (Villaviciosa de Córdoba, Sierra Morena).

Web estática, sin dependencias, publicada con GitHub Pages.

## Estructura

| Ruta | Contenido |
|---|---|
| `index.html` | Inicio: proyecto, actuaciones, últimas entradas, muestra del catálogo, próximamente y contacto |
| `diario.html` | Diario del proyecto (lista y entradas con `?entrada=<id>`) |
| `fauna-y-flora.html` | Catálogo de especies con filtros, buscador y fichas |
| `data/diario.json` | Entradas del diario |
| `data/especies.json` | Especies del catálogo |
| `assets/` | Estilos, scripts, fuentes e imágenes |
| `herramientas/preparar_fotos.py` | Convierte fotos a WebP y elimina metadatos y ubicación GPS |

## Añadir una especie

1. Preparar las fotos:
   `python herramientas/preparar_fotos.py "foto.jpg" nombre-cientifico --carpeta especies --recortar-marca`
2. Añadir una entrada a `data/especies.json`:
   - `grupo`: `hongos`, `plantas`, `liquenes`, `invertebrados`, `anfibios`, `reptiles`, `aves` o `mamiferos`
   - `identificacion`: `confirmada`, `probable` o `genero`
   - `deteccion`: `foto`, `rastro`, `fototrampeo` o `canto`
   - `meses`: meses en los que se ha observado (1–12)

## Añadir una entrada al diario

Preparar la imagen con `--carpeta diario` y añadir la entrada a `data/diario.json`.

## Añadir un lugar a «Qué ver»

Preparar las fotos con `--carpeta lugares`, añadirlas en `fotos` (`archivo` y `pie`) dentro de `data/que-ver.json` y poner `publicado` en `true`.
Las fichas sin publicar solo se ven en `conoce-villaviciosa.html?borrador`.

## Normas de publicación

- **Nunca** publicar coordenadas ni descripciones que permitan localizar nidos, refugios, madrigueras, bañas o puntos sensibles.
- Las fotos siempre pasan por `preparar_fotos.py`, que elimina los metadatos y la ubicación GPS.
- No publicar actividades con precio hasta tener el alta de turismo activo y los seguros.

## Formulario de contacto

Desactivado hasta configurar Formspree: poner la dirección en `FORMULARIO_ENDPOINT` (`assets/js/web.js`) y añadir la página de privacidad.

## Fuentes

Zilla Slab y Source Sans 3 (SIL Open Font License), alojadas en la propia web.
