"""Genera public/icon/{16,32,48,128}.png: una ochoko (vasito de sake) blanca
con sake rosa sobre fondo sakura. Uso: npm run icons (necesita Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw

SAKURA = (215, 92, 119, 255)
SAKE = (247, 196, 208, 255)
WHITE = (255, 255, 255, 255)
OUT = Path(__file__).resolve().parent.parent / 'public' / 'icon'


def draw(size: int) -> Image.Image:
    s = 512  # se dibuja grande y se reduce: bordes suaves
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((0, 0, s - 1, s - 1), radius=120, fill=SAKURA)
    # Vaso: trapecio que se estrecha hacia abajo, con base
    top, bottom = 150, 380
    d.polygon([(110, top), (402, top), (340, bottom), (172, bottom)], fill=WHITE)
    d.rounded_rectangle((196, bottom - 6, 316, bottom + 30), radius=10, fill=WHITE)
    # Sake: la boca del vaso vista desde arriba
    d.ellipse((110, top - 34, 402, top + 34), fill=WHITE)
    d.ellipse((134, top - 20, 378, top + 20), fill=SAKE)
    return img.resize((size, size), Image.LANCZOS)


OUT.mkdir(parents=True, exist_ok=True)
for n in (16, 32, 48, 128):
    draw(n).save(OUT / f'{n}.png')
print('ok', OUT)
