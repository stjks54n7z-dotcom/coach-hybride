"""python rendu.py <corps.npz> <dossier> <exercice> [nb images] [échantillons] [t...] : images PNG de chaque pose."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from exercices import *
corps, dossier, cle, nb, ech = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
pose, forts, legers, cam = EXOS[cle]; m = Mannequin(corps); sc = Scene(m, m.masque(forts, legers), echant=ech, **cam)
objets = {}
for i in range(nb):
    x = pose(m, i / (nb - 1))
    for n, v in x.items(): sc.placer(objets, n, v)
    sc.rendre(f'{dossier}/{cle}-{i:02d}.png')
