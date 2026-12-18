"""Erzeugt die verschwommenen Seitencover für den Startbildschirm.

Aus jedem Bildschirmfoto <id>-<hell|dunkel>.webp in diesem Ordner wird <id>-<theme>-blur.webp
(klein und stark weichgezeichnet, damit der Inhalt erst beim Öffnen zu sehen ist).
Nach neuen oder geänderten Bildschirmfotos einmal ausführen:  python3 start/shots/verwischen.py
Braucht Pillow (pip install pillow)."""
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance

ORDNER = Path(__file__).resolve().parent
BREITE = 180          # klein reicht: das Bild ist ohnehin unscharf
for src in sorted(ORDNER.glob('*.webp')):
    if src.stem.endswith('-blur'):
        continue
    im = Image.open(src).convert('RGB')
    h = round(im.height * BREITE / im.width)
    im = im.resize((BREITE, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(7))
    im = ImageEnhance.Brightness(im).enhance(0.8 if src.stem.endswith('dark') else 0.92)
    ziel = src.with_name(src.stem + '-blur.webp')
    im.save(ziel, 'WEBP', quality=70)
    print(ziel.name, ziel.stat().st_size, 'Bytes')
