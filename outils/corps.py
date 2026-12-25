"""Construit le mannequin (corps MakeHuman, licence CC0) : maillage lissé, squelette et poids.
Usage : python corps.py <dossier makehuman/data> <sortie.npz>"""
import sys, json, numpy as np, bpy
from scipy.spatial import cKDTree
D, SORTIE = sys.argv[1:3]
v, faces, groupe = [], [], None
for l in open(f'{D}/3dobjs/base.obj'):
    p = l.split()
    if not p: continue
    if p[0] == 'v': v.append([float(x) for x in p[1:4]])
    elif p[0] == 'g': groupe = p[1]
    elif p[0] == 'f' and groupe == 'body': faces.append([int(x.split('/')[0]) - 1 for x in p[1:]])
v = np.array(v)
def morph(nom, k):
    for l in open(f'{D}/targets/{nom}.target'):
        p = l.split()
        if len(p) == 4 and p[0].isdigit(): v[int(p[0])] += k * np.array([float(x) for x in p[1:]])
for e in ('african', 'asian', 'caucasian'): morph(f'macrodetails/{e}-male-young', 1 / 3)
morph('macrodetails/universal-male-young-maxmuscle-averageweight', 1)
morph('macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions', .8)
morph('torso/torso-vshape-incr', .3)
v = np.stack([v[:, 0], -v[:, 2], v[:, 1]], 1) * .1       # mètres, z vers le haut, face vers -y
rig = json.load(open(f'{D}/rigs/default.mhskel')); poids = json.load(open(f'{D}/rigs/default_weights.mhw'))['weights']
J = {k: v[i].mean(0) for k, i in rig['joints'].items()}
os_ = {n: (b['parent'], J[b['head']], J[b['tail']]) for n, b in rig['bones'].items()}
def garde(n): # tout ce qui est dans la tête suit l'os « head »
    while n:
        if n == 'head': return 'head'
        n = os_[n][0]
noms = [n for n in os_ if garde(n) is None or n == 'head']
W = np.zeros((len(v), len(noms)))
for n, l in poids.items():
    c = noms.index('head' if garde(n) else n)
    for i, w in l: W[i, c] += w
sol = v[[i for f in faces for i in f]][:, 2].min()
v[:, 2] -= sol
for n in os_: os_[n] = (os_[n][0], os_[n][1] - [0, 0, sol], os_[n][2] - [0, 0, sol])
# Tête neutre : on remplace le visage par un ovoïde.
tete = W[:, noms.index('head')]
utiles = [f for f in faces if max(tete[i] for i in f) < .55]
h = v[[i for f in faces for i in f if tete[i] > .9]]
bas, haut = h.min(0), h.max(0)
bpy.ops.wm.read_factory_settings(use_empty=True)
def objet(nom, vs, fs):
    m = bpy.data.meshes.new(nom); m.from_pydata([tuple(x) for x in vs], [], fs); m.update()
    o = bpy.data.objects.new(nom, m); bpy.context.collection.objects.link(o); return o
corps = objet('corps', v, utiles)
import bmesh # le corps doit être fermé pour être refondu
b = bmesh.new(); b.from_mesh(corps.data); bmesh.ops.delete(b, geom=[x for x in b.verts if not x.link_faces], context='VERTS')
bmesh.ops.holes_fill(b, edges=[e for e in b.edges if e.is_boundary], sides=0); print('bords ouverts', sum(e.is_boundary for e in b.edges)); b.to_mesh(corps.data); b.free()
c = (bas + haut) / 2; ry = (haut[1] - bas[1]) / 2 * .93; rz = (haut[2] - bas[2]) / 2
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=(0, 0, 0)); t = bpy.context.object
for p in t.data.vertices:
    x, y, z = p.co; bas_ = max(0, -z)
    p.co = (x * .078 * (1 - .24 * bas_), c[1] + y * ry * (1 - .2 * bas_) - .012 * bas_, c[2] + .004 + z * rz * 1.0)
n1 = os_['neck01'][1]; n3 = os_['head'][1]
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=.058, depth=.17, location=tuple((n1 + n3) / 2 + [0, .0, .035])); cou = bpy.context.object
d = n3 - n1; cou.rotation_euler = (-np.arctan2(d[1], d[2]), 0, 0)
bpy.ops.object.select_all(action='DESELECT')
for o in (corps, t, cou): o.select_set(True)
bpy.context.view_layer.objects.active = corps; bpy.ops.object.join()
bouche = corps.modifiers.new('r', 'REMESH'); bouche.mode = 'VOXEL'; bouche.voxel_size = .005; bouche.use_smooth_shade = True
s = corps.modifiers.new('s', 'SMOOTH'); s.factor = .5; s.iterations = 2
m = corps.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
V = np.array([tuple(p.co) for p in m.vertices]); F = np.array([list(p.vertices) for p in m.polygons if len(p.vertices) == 4])
# Relief musculaire accentué, et cou adouci pour effacer le raccord avec la tête.
from scipy.sparse import coo_matrix, diags
e = np.concatenate([F[:, [a, (a + 1) % 4]] for a in range(4)]); e = np.concatenate([e, e[:, ::-1]])
A_ = (coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), shape=(len(V),) * 2) > 0).astype(float); A_ = diags(1 / np.maximum(1, A_.sum(1).A1 if hasattr(A_.sum(1), 'A1') else np.asarray(A_.sum(1)).ravel())) @ A_
flou = V.copy()
for _ in range(70): flou = .4 * flou + .6 * (A_ @ flou)
zone = np.clip((n1[2] + .02 - V[:, 2]) / .06, 0, 1) * np.clip((V[:, 2] - .14) / .08, 0, 1) * np.clip((.42 - abs(V[:, 0])) / .06, 0, 1)
V = V + 1.1 * zone[:, None] * (V - flou)
cou_ = np.clip(1 - abs(V[:, 2] - (n3[2] - .02)) / .075, 0, 1)[:, None] ** .5
for _ in range(60): V = V + .6 * cou_ * (A_ @ V - V)
util = np.array(sorted({i for f in faces for i in f}))
dist, k = cKDTree(v[util]).query(V, k=6)
q = 1 / (dist + 1e-4) ** 2; q /= q.sum(1, keepdims=True)
P = (W[util][k] * q[..., None]).sum(1); P /= P.sum(1, keepdims=True)
# la tête et le cou refaits : poids selon la hauteur
np.savez_compressed(SORTIE, V=V, F=F, P=P.astype('f4'), noms=noms, parents=[os_[n][0] or '' for n in noms], tetes=[os_[n][1] for n in noms], bouts=[os_[n][2] for n in noms])
print('sommets', len(V), 'faces', len(F), 'taille', V.max(0) - V.min(0))
for n in ('upperleg01.L', 'lowerleg01.L', 'foot.L', 'upperarm01.L', 'lowerarm01.L', 'wrist.L', 'spine05', 'neck01', 'head', 'clavicle.L', 'shoulder01.L'): print(n, os_[n][1].round(3))
