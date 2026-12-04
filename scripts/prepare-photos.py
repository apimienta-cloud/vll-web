"""
Reduce las fotos originales (materiales/, hasta 34 MB) a JPG de máx. 2560 px
en src/assets/photos/. Astro genera desde ahí AVIF/WebP + srcset en el build.

Uso:  python scripts/prepare-photos.py
Requiere: pip install pillow
"""
from pathlib import Path
from PIL import Image, ImageOps

Image.MAX_IMAGE_PIXELS = None
ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "materiales" / "Materiales Estética" / "Imágenes"
DST = ROOT / "src" / "assets" / "photos"
MAX = 2560

# nombre original -> nombre de salida según lo que MUESTRA la foto
# (ojo: las descripciones del brief no coincidían con los nombres de archivo)
NAMES = {
    "shutterstock_1084420415.jpg": "palacio-salvo-palmeras.jpg",  # Salvo en contrapicado, palmeras, cielo azul (láminas 1 y 6)
    "shutterstock_1897647961.jpg": "plaza-independencia-salvo.jpg",  # Plaza Independencia a nivel calle, Salvo y palmeras
    "shutterstock_332159846.jpg": "plaza-independencia-artigas.jpg",  # Monumento a Artigas y edificio Ciudadela
    "VLL-30.jpg": "plaza-independencia-aerea-puerto.jpg",  # Plaza desde arriba con el puerto (vertical)
    "shutterstock_2525007081.jpg": "plaza-independencia-cenital.jpg",  # Plaza cenital
    "Montevideo.png": "ciudad-vieja-aerea-atardecer.jpg",  # Aérea Ciudad Vieja al atardecer (lámina 3)
    "shutterstock_2400400839.jpg": "bahia-montevideo-salvo.jpg",  # Bahía con el Salvo y el puerto (lámina 10)
    "VLL-29.jpg": "fachadas-vidrio.jpg",  # Fachadas de vidrio (lámina 7, vertical)
    "shutterstock_2570376343.jpg": "reunion-negocios.jpg",  # Reunión de negocios (manos, escritorio)
    "shutterstock_1942591492.jpg": "rambla-aerea-atardecer.jpg",  # Rambla aérea al atardecer
    "beautiful-sunset-over-the-beach-in-montevideo-uru-2024-10-18-05-13-42-utc.jpg": "rambla-atardecer.jpg",
    "shutterstock_1918350098.jpg": "rambla-panoramica.jpg",  # Rambla panorámica, cielo azul
    # "aerial-view-of-montevideo-...jpg" es la misma toma que Montevideo.png → se omite
}

DST.mkdir(parents=True, exist_ok=True)
for src_name, dst_name in NAMES.items():
    src = SRC / src_name
    dst = DST / dst_name
    if not src.exists():
        print("FALTA", src_name)
        continue
    if dst.exists() and dst.stat().st_mtime > src.stat().st_mtime:
        print("ok (ya existe)", dst_name)
        continue
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    # Limita el ANCHO a 2560 (las verticales se usan recortadas en bandas anchas)
    im.thumbnail((MAX, MAX * 2), Image.LANCZOS)
    im.save(dst, "JPEG", quality=88, optimize=True, progressive=True)
    print(f"{dst_name}: {im.size[0]}x{im.size[1]}  {dst.stat().st_size // 1024} KB")
