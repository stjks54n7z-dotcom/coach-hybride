"""Mannequin 3D : squelette, cinématique inverse, muscles colorés et rendu Blender."""
import numpy as np, bpy, math
from mathutils import Matrix, Vector
A = np.array
unit = lambda x: A(x, float) / np.linalg.norm(x)
def rx(d): a = math.radians(d); return A([[1, 0, 0], [0, math.cos(a), -math.sin(a)], [0, math.sin(a), math.cos(a)]])
def rz(d): a = math.radians(d); return A([[math.cos(a), -math.sin(a), 0], [math.sin(a), math.cos(a), 0], [0, 0, 1]])
def axe(u, d):
    return A(Matrix.Rotation(math.radians(d), 3, Vector(u)))
def repere(d, n): d = unit(d); n = A(n, float); n = unit(n - d * (n @ d)); return np.stack([d, n, np.cross(d, n)], 1)
aligner = lambda d0, n0, d1, n1: repere(d1, n1) @ repere(d0, n0).T
lisse = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))

# Muscles : segments dans la pose de repos, côté gauche (x > 0), rayon en mètres. La face avant est vers -y.
MUSCLES = {
    'quadriceps': [((.115, -.075, .84), (.150, -.085, .57), .085)],
    'fessiers': [((.085, .13, .93), (.10, .125, .86), .095)],
    'ischios': [((.12, .10, .78), (.155, .07, .56), .062)],
    'lombaires': [((.035, .10, 1.02), (.035, .11, 1.24), .055)],
    'dorsaux': [((.10, .10, 1.32), (.06, .11, 1.12), .08)],
    'trapezes': [((.03, .09, 1.45), (.10, .05, 1.47), .055)],
    'pectoraux': [((.05, -.13, 1.33), (.13, -.10, 1.34), .068)],
    'triceps': [((.255, .045, 1.33), (.34, .035, 1.24), .05)],
    'biceps': [((.26, -.065, 1.31), (.335, -.065, 1.22), .045)],
    'deltoides': [((.20, -.03, 1.42), (.245, -.03, 1.37), .068)],
    'deltoideAvant': [((.185, -.075, 1.40), (.225, -.08, 1.35), .052)],
    'deltoideArriere': [((.195, .05, 1.41), (.245, .045, 1.35), .058)],
    'mollets': [((.165, .05, .42), (.175, .045, .30), .06)],
    'abdominaux': [((.035, -.12, 1.20), (.035, -.10, .98), .06)],
}

class Mannequin:
    def __init__(s, chemin):
        z = np.load(chemin); s.noms = list(z['noms']); s.i = {n: k for k, n in enumerate(s.noms)}
        s.parent = dict(zip(s.noms, z['parents'])); s.t0 = {n: A(x, float) for n, x in zip(s.noms, z['tetes'])}; s.b0 = {n: A(x, float) for n, x in zip(s.noms, z['bouts'])}
        s.V, s.F, s.P = z['V'], z['F'], z['P']
        s.ordre = []
        def aj(n):
            if n in s.ordre: return
            if s.parent[n]: aj(s.parent[n])
            s.ordre.append(n)
        for n in s.noms: aj(n)
        for c in 'LR': # repères de repos des mains
            d = unit(s.t0[f'finger3-1.{c}'] - s.t0[f'wrist.{c}']); lat = s.t0[f'finger5-1.{c}'] - s.t0[f'finger2-1.{c}']
            p = np.cross(lat, d) * (1 if c == 'L' else -1); setattr(s, 'main' + c, (d, unit(p - d * (p @ d))))

    def poser(s, bassin, tronc, position, bras, jambes, tete=None, epaules=0):
        """bassin, tronc, tete : inclinaisons en degrés (positif = vers l'avant). position : milieu des hanches.
        jambes[c] : cheville, pole (direction du genou), pied (rotation). bras[c] : prise, d (sens des doigts), p (paume), pole (coude)."""
        R, T = {}, {}
        tete = tronc if tete is None else tete
        inc = {'root': bassin, 'spine05': bassin, 'neck01': .7 * tronc + .3 * tete, 'neck02': .4 * tronc + .6 * tete, 'neck03': .15 * tronc + .85 * tete, 'head': tete}
        for k, n in enumerate(['spine04', 'spine03', 'spine02', 'spine01']): inc[n] = bassin + (tronc - bassin) * (k + 1) / 4
        milieu = (s.t0['upperleg01.L'] + s.t0['upperleg01.R']) / 2
        def place(n):
            p = s.parent[n]
            T[n] = T[p] + R[p] @ (s.t0[n] - s.t0[p]) if p else A(position, float) + rx(bassin) @ (s.t0[n] - milieu)
        for n in s.ordre:
            c = n[-1] if n[-2:] in ('.L', '.R') else None
            place(n); p = s.parent[n]; sg = 1 if c == 'L' else -1
            if n in inc: R[n] = rx(inc[n]); continue
            R[n] = R[p]
            if n.startswith('clavicle'): R[n] = R[p] @ axe([0, 1, 0], -sg * epaules)
            elif n.startswith('upperleg01') or n.startswith('upperarm01'):
                j = n.startswith('upperleg'); o = (jambes if j else bras)[c]
                a, b, f = (('upperleg01', 'lowerleg01', 'foot') if j else ('upperarm01', 'lowerarm01', 'wrist'))
                a, b, f = [f'{x}.{c}' for x in (a, b, f)]
                l1 = np.linalg.norm(s.t0[b] - s.t0[a]); l2 = np.linalg.norm(s.t0[f] - s.t0[b])
                if j: but, Rf = A(o['cheville'], float), o.get('pied', np.eye(3))
                else:
                    d0, p0 = getattr(s, 'main' + c); Rf = aligner(d0, p0, o['d'], o['p'])
                    but = A(o['prise'], float) - unit(o['d']) * .082 - unit(o['p']) * .030
                v = but - T[n]; L = np.linalg.norm(v); Lm = min(L, (l1 + l2) * .9985)
                if L > Lm + .004: print('  hors de portée', n, round(L - Lm, 3))
                u = v / L; x = (l1 ** 2 - l2 ** 2 + Lm ** 2) / (2 * Lm); h = math.sqrt(max(0, l1 ** 2 - x ** 2))
                pole = A(o['pole'], float); pole = unit(pole - u * (pole @ u)); art = u * x + pole * h
                d1, d2 = art, u * Lm - art
                # axe de flexion : perpendiculaire au plan du membre
                ch = np.cross(d1, pole) * (1 if j else -1) ; ch = ch if np.linalg.norm(ch) > 1e-6 else A([1, 0, 0])
                e1, e2 = s.t0[b] - s.t0[a], s.t0[f] - s.t0[b]
                c0 = np.cross(e1, A([0, -1, 0])) * 1 if j else np.cross(e1, A([0, -.55, .83]))
                R[n] = aligner(e1, c0, d1, ch if j else ch); s._m = getattr(s, '_m', {}); s._m[n] = (aligner(e2, c0, d2, ch), Rf)
            elif n.startswith('lowerleg') or n.startswith('lowerarm'):
                cle = ('upperleg01.' if 'leg' in n else 'upperarm01.') + c; Ra, Rf = s._m[cle]; R[n] = Ra
                if n.startswith('lowerarm02'): # moitié de la rotation du poignet, autour de l'avant-bras
                    e = unit(Ra @ (s.b0[n] - s.t0[n])); q = Matrix(Rf @ Ra.T).to_quaternion(); w = 2 * math.atan2(Vector(e).dot(Vector(q[1:])), q[0]); w = (w + math.pi) % (2 * math.pi) - math.pi
                    R[n] = axe(e, math.degrees(w) * .6) @ Ra
            elif n.startswith('foot') or n.startswith('wrist'): R[n] = s._m[('upperleg01.' if n[0] == 'f' else 'upperarm01.') + c][1]
            elif n.startswith('finger') and bras[c].get('ferme', True):
                g, ph = int(n[6]), int(n[8]); d0, p0 = getattr(s, 'main' + c); d, pa = R[f'wrist.{c}'] @ d0, R[f'wrist.{c}'] @ p0
                if g > 1: R[n] = axe(np.cross(d, pa), [62, 78, 45][ph - 1]) @ R[p]
                else: R[n] = axe(np.cross(d, pa), [28, 30, 38][ph - 1]) @ (axe(d, -sg * 40) if ph == 1 else np.eye(3)) @ R[p]
        s.R, s.T = R, T
        return s
    def point(s, os, p): return s.T[os] + s.R[os] @ (A(p, float) - s.t0[os])
    def sommets(s):
        M = np.stack([s.R[n] for n in s.noms]); O = np.stack([s.T[n] - s.R[n] @ s.t0[n] for n in s.noms])
        return np.einsum('vb,vbi->vi', s.P, np.einsum('bij,vj->vbi', M, s.V) + O)
    def masque(s, forts, legers=()):
        r = np.zeros(len(s.V)); X = s.V * [1, 1, 1]; X[:, 0] = abs(X[:, 0])
        for l, k in ((forts, 1), (legers, .45)):
            for m in l:
                for a, b, ray in MUSCLES[m]:
                    a, b = A(a), A(b); t = np.clip(((X - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
                    r = np.maximum(r, k * (1 - lisse(.55 * ray, 1.12 * ray, np.linalg.norm(X - a - t[:, None] * (b - a), axis=1))))
        return r

def matiere(nom, couleur, rugosite=.5, metal=0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*couleur, 1); b.inputs['Roughness'].default_value = rugosite; b.inputs['Metallic'].default_value = metal
    return m

class Scene:
    def __init__(s, man, masque, vise, distance, azimut, hauteur, taille=None, focale=70, echant=48):
        import os; taille = taille or tuple(int(x) for x in os.environ.get('TAILLE', '480x384').split('x'))
        bpy.ops.wm.read_factory_settings(use_empty=True); s.man, s.outils = man, []
        sc = s.sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = echant; sc.cycles.use_denoising = True
        sc.cycles.max_bounces = 4; sc.render.resolution_x, sc.render.resolution_y = taille; sc.render.film_transparent = True
        sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.view_settings.view_transform = 'Standard'; sc.render.use_persistent_data = True
        w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.95, .97, 1, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .32
        a = math.radians(azimut); vise = Vector(vise)
        cam = bpy.data.objects.new('c', bpy.data.cameras.new('c')); cam.data.lens = focale; sc.collection.objects.link(cam); sc.camera = cam
        cam.location = vise + Vector((math.sin(a) * distance, -math.cos(a) * distance, hauteur)); cam.rotation_euler = (vise - cam.location).to_track_quat('-Z', 'Y').to_euler()
        for az, h, d, e, t in ((azimut - 55, 2.3, 3, 105, 1.0), (azimut + 70, 1.4, 3, 22, 1.6), (azimut + 170, 2.4, 2.6, 90, 1.2)):
            l = bpy.data.lights.new('l', 'AREA'); l.energy, l.size = e, t; o = bpy.data.objects.new('l', l); sc.collection.objects.link(o)
            o.location = vise + Vector((math.sin(math.radians(az)) * d, -math.cos(math.radians(az)) * d, h)); o.rotation_euler = (vise - o.location).to_track_quat('-Z', 'Y').to_euler()
        me = bpy.data.meshes.new('corps'); me.from_pydata(man.V.tolist(), [], man.F.tolist()); me.shade_smooth(); s.me = me
        at = me.color_attributes.new('muscle', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.stack([masque] * 3 + [np.ones_like(masque)], 1).astype('f4').ravel())
        o = bpy.data.objects.new('corps', me); sc.collection.objects.link(o)
        cs = o.modifiers.new('c', 'CORRECTIVE_SMOOTH'); cs.iterations = 6; cs.factor = .5; cs.rest_source = 'ORCO'
        m = matiere('peau', (.27, .30, .32), .52); n, li = m.node_tree.nodes, m.node_tree.links; b = n['Principled BSDF']
        ca = n.new('ShaderNodeVertexColor'); ca.layer_name = 'muscle'; mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        mx.inputs[6].default_value = (.27, .30, .32, 1); mx.inputs[7].default_value = (.92, .11, .09, 1)
        li.new(ca.outputs[0], mx.inputs[0]); li.new(mx.outputs[2], b.inputs['Base Color']); b.inputs['Emission Color'].default_value = (1, .12, .08, 1)
        k = n.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.inputs[1].default_value = .22; li.new(ca.outputs[0], k.inputs[0]); li.new(k.outputs[0], b.inputs['Emission Strength'])
        me.materials.append(m)
        bpy.ops.mesh.primitive_plane_add(size=12, location=(0, 0, 0)); bpy.context.object.is_shadow_catcher = True
        s.acier, s.fonte, s.mousse = matiere('acier', (.55, .57, .6), .3, .8), matiere('fonte', (.12, .13, .14), .45), matiere('mousse', (.2, .21, .23), .7)
    def _cyl(s, r, l, x, mat, parent):
        bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=r, depth=l, location=(x, 0, 0), rotation=(0, math.pi / 2, 0)); o = bpy.context.object
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(.008, l * .25, r * .3); b.segments = 3; o.data.shade_smooth(); o.data.materials.append(mat); o.parent = parent; return o
    def barre(s, rayon=.225, demi=.80):
        e = bpy.data.objects.new('barre', None); s.sc.collection.objects.link(e); s._cyl(.0145, 2 * demi + .28, 0, s.acier, e)
        for g in (-1, 1): s._cyl(rayon, .045, g * demi, s.fonte, e); s._cyl(rayon * .3, .062, g * demi, s.acier, e)
        return e
    def haltere(s, r=.062):
        e = bpy.data.objects.new('h', None); s.sc.collection.objects.link(e); s._cyl(.015, .2, 0, s.acier, e)
        for g in (-1, 1): s._cyl(r, .075, g * .10, s.fonte, e)
        return e
    def boite(s, dim, p, incl=0, mat=None):
        bpy.ops.mesh.primitive_cube_add(size=1); o = bpy.context.object; o.scale = dim; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        b = o.modifiers.new('b', 'BEVEL'); b.width = min(.02, min(dim) * .3); b.segments = 3; o.data.shade_smooth(); o.data.materials.append(mat or s.mousse); s.poserBoite(o, p, incl); return o
    @staticmethod
    def poserBoite(o, p, incl=0): o.location = Vector(p); o.rotation_euler = (math.radians(incl), 0, 0)
    def tige(s, r, mat=None):
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=r, depth=1); o = bpy.context.object; o.data.shade_smooth(); o.data.materials.append(mat or s.acier); return o
    @staticmethod
    def tendre(o, a, b): # tige ou câble entre deux points
        a, b = Vector(a), Vector(b); o.location = (a + b) / 2; o.scale = (1, 1, max(.001, (b - a).length)); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((0, 0, 1)).rotation_difference(b - a)
    def placer(s, objets, nom, x):
        """Le début du nom dit quoi dessiner : barre, haltere, disque (position, axe) ; tige, cable, rouleau (a, b) ; boite (dimensions, position, inclinaison)."""
        g = nom.split('_')[0]
        if nom not in objets:
            if g == 'barre': objets[nom] = s.barre()
            elif g in ('haltere', 'leger'): objets[nom] = s.haltere(.062 if g == 'haltere' else .042)
            elif g == 'disque': objets[nom] = e = bpy.data.objects.new('d', None); s.sc.collection.objects.link(e); s._cyl(.225, .045, 0, s.fonte, e); s._cyl(.0675, .062, 0, s.acier, e)
            elif g == 'boite': objets[nom] = s.boite(x[0], x[1], x[2])
            else: objets[nom] = s.tige({'tige': .0145, 'cable': .005, 'rouleau': .055, 'poteau': .03}[g], s.mousse if g == 'rouleau' else s.fonte if g in ('cable', 'poteau') else s.acier)
        o = objets[nom]
        if g == 'boite': s.poserBoite(o, x[1], x[2])
        elif g in ('tige', 'cable', 'rouleau', 'poteau'): s.tendre(o, *x)
        else: s.mettre(o, *x)
    @staticmethod
    def mettre(o, p, ax=(1, 0, 0)): o.location = Vector(p); o.rotation_mode = 'QUATERNION'; o.rotation_quaternion = Vector((1, 0, 0)).rotation_difference(Vector(ax))
    def rendre(s, fichier):
        s.me.vertices.foreach_set('co', s.man.sommets().astype('f4').ravel()); s.me.update()
        s.sc.render.filepath = fichier; bpy.ops.render.render(write_still=True)
