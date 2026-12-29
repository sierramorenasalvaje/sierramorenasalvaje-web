"""Prepara fotos para la web: recorta, redimensiona, convierte a WebP y elimina los metadatos (incluida la ubicación GPS).

Uso:
    python herramientas/preparar_fotos.py FOTO NOMBRE --carpeta especies|diario|lugares [--recortar-marca]

Genera assets/img/<carpeta>/<NOMBRE>-1600.webp y <NOMBRE>-640.webp.
--recortar-marca quita la franja inferior con la marca de agua del móvil.
"""
import argparse
from pathlib import Path

from PIL import Image, ImageOps

RAIZ = Path(__file__).resolve().parent.parent
TAMANOS = (1600, 640)


def main():
    p = argparse.ArgumentParser()
    p.add_argument("foto")
    p.add_argument("nombre")
    p.add_argument("--carpeta", choices=["especies", "diario", "lugares"], required=True)
    p.add_argument("--recortar-marca", action="store_true")
    a = p.parse_args()

    im = ImageOps.exif_transpose(Image.open(a.foto)).convert("RGB")  # orienta y descarta EXIF
    if a.recortar_marca:
        w, h = im.size
        im = im.crop((0, 0, w, int(h * 0.93)))
    destino = RAIZ / "assets" / "img" / a.carpeta
    destino.mkdir(parents=True, exist_ok=True)
    for t in TAMANOS:
        c = im.copy()
        c.thumbnail((t, t), Image.LANCZOS)
        salida = destino / f"{a.nombre}-{t}.webp"
        c.save(salida, "WEBP", quality=80, method=6)  # sin exif: no se copia la ubicación
        print(salida.relative_to(RAIZ))


if __name__ == "__main__":
    main()
