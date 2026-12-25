"""python planche.py <dossier des images> <site/mouvements> <exercice>... : une planche WebP par exercice, images côte à côte."""
import sys, glob
import numpy as np
from PIL import Image
src, dst = sys.argv[1:3]; L, H, FOND = 480, 384, '#ececea'
fondu = lambda n, m: np.clip(np.minimum(np.arange(n) + .5, n - .5 - np.arange(n)) / m, 0, 1)
bord = np.minimum(fondu(L, 36)[None, :], fondu(H, 24)[:, None]) # les ombres s'estompent au bord du cadre
for e in sys.argv[3:]:
    l = sorted(glob.glob(f'{src}/{e}-*.png')); r = Image.new('RGB', (L * 5, H * -(-len(l) // 5)), FOND)
    for i, f in enumerate(l):
        a = np.array(Image.open(f).convert('RGBA').resize((L, H), Image.LANCZOS)); ombre = a[..., :3].max(-1) < 14
        a[..., 3] = np.where(ombre, a[..., 3] * bord, a[..., 3]); a = Image.fromarray(a); r.paste(a, (L * (i % 5), H * (i // 5)), a)
    r.save(f'{dst}/{e}.webp', quality=80, method=6)
