"""Stellt ein Auto auf seinem Foto frei: python freistellen.py modell.onnx foto.jpg ziel.webp [oben] [unten]

oben/unten schneidet vorher Pixel ab (Schrift der Werbemontage). Braucht: onnxruntime, pillow, numpy.
Modell: isnet-general-use.onnx aus github.com/danielgatis/rembg, Release v0.0.0.
Danach in lib/freisteller.ts eintragen und das Ergebnis immer ansehen.
"""
import sys
import numpy as np
import onnxruntime as ort
from PIL import Image, ImageDraw, ImageFilter

model, source, target = sys.argv[1:4]
top, bottom = (int(x) for x in (sys.argv[4:6] + ["0", "0"])[:2])
photo = Image.open(source).convert("RGB")
photo = photo.crop((0, top, photo.width, photo.height - bottom))
session = ort.InferenceSession(model, providers=["CPUExecutionProvider"])
x = np.asarray(photo.resize((1024, 1024), Image.LANCZOS)).astype("float32")
x = (x / x.max() - 0.5).transpose(2, 0, 1)[None]
mask = session.run(None, {session.get_inputs()[0].name: x})[0][0, 0]
mask = (mask - mask.min()) / (mask.max() - mask.min())
mask = Image.fromarray((np.clip((mask - 0.2) / 0.7, 0, 1) * 255).astype("uint8")).resize(photo.size, Image.LANCZOS)

# Nur die zusammenhängende Fläche um die Bildmitte behalten: das Auto, keine Reste von Schrift oder Häusern.
solid = mask.point(lambda v: 255 if v > 60 else 0).convert("L")
a = np.asarray(solid)
cy, cx = (int(np.median(i)) for i in np.nonzero(a))
if a[cy, cx] == 0:
    sys.exit("Auto nicht in der Bildmitte gefunden")
ImageDraw.floodfill(solid, (cx, cy), 128)
keep = solid.point(lambda v: 255 if v == 128 else 0).filter(ImageFilter.MaxFilter(3))
mask = Image.fromarray(np.minimum(np.asarray(mask), np.asarray(keep)))
photo.putalpha(mask)
car = photo.crop(mask.point(lambda v: 255 if v > 40 else 0).getbbox())
if car.width < 1100:
    car = car.resize((1100, round(car.height * 1100 / car.width)), Image.LANCZOS)
    r, g, b, al = car.convert("RGBA").split()
    rgb = Image.merge("RGB", (r, g, b)).filter(ImageFilter.UnsharpMask(1.6, 60, 2))
    car = Image.merge("RGBA", (*rgb.split(), al))
car.save(target, "WEBP", quality=82, alpha_quality=90, method=6)
print(target, car.size)
