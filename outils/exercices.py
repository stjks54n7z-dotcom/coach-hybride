"""Poses de chaque exercice : t va de 0 (départ) à 1 (fin de la première phase)."""
from mannequin import *
mix = lambda a, b, t: A(a, float) + (A(b, float) - A(a, float)) * t
def deux(f): return {'L': f(1), 'R': f(-1)}
def solve(f, a, b):
    fa = f(a)
    for _ in range(40):
        m = (a + b) / 2; fm = f(m)
        if fa * fm > 0: a, fa = m, fm
        else: b = m
    return m

def squat(m, t):
    lean, hz = float(mix(3, 40, t)), float(mix(.925, .44, t)); jam = deux(lambda s: dict(cheville=(s * .19, 0, .072), pole=(s * .55, -1, 0), pied=rz(s * 18)))
    dos = (0, .085, 1.435) # appui de la barre, dans la pose de repos
    def pose(y, B=None):
        g = lambda s: dict(prise=(s * .40, B[1], B[2]) if B is not None else (s * .4, y, 1.3), d=(-s * .1, .25, 1), p=(0, -1, .25), pole=(s * .35, .6, -1))
        return m.poser(lean * .9, lean, (0, y, hz), deux(g), jam, tete=lean * .35, epaules=6)
    pose(0); y = -.075 - m.point('spine01', dos)[1]; pose(y); B = m.point('spine01', dos); pose(y, B); return {'barre': (B, (1, 0, 0))}

def souleve(m, t):
    lean = float(np.interp(t, [0, .45, 1], [60, 50, 0])); by = float(np.interp(t, [0, .45, 1], [-.115, -.12, -.125])); hy = float(np.interp(t, [0, .45, 1], [.27, .25, -.01]))
    bz = float(np.interp(t, [0, 1], [.225, .80])); jam = deux(lambda s: dict(cheville=(s * .13, 0, .072), pole=(s * .3, -1, 0), pied=rz(s * 10)))
    def pose(hz, muet=False):
        g = lambda s: dict(prise=(s * .27, by, bz), d=(0, 0, -1), p=(0, 1, 0), pole=(s * .6, 1, 0))
        return m.poser(lean * .92, lean, (0, hy, hz), deux(g), jam, tete=lean * .55, epaules=-3)
    import io, contextlib
    def ecart(hz):
        with contextlib.redirect_stdout(io.StringIO()): pose(hz)
        return np.linalg.norm(m.T['upperarm01.L'] - (A([.27, by, bz]) + [0, -.03, .082])) - .528
    hz = min(solve(ecart, .35, 1.05), .932); pose(hz); return {'barre': ((0, by, bz), (1, 0, 0))}

def haltSol(m, t):
    jam = deux(lambda s: dict(cheville=(s * .15, -.43, .072), pole=(s * .12, 0, 1), pied=rz(s * 6)))
    h = {}
    def g(s):
        p = mix((s * .40, .30, .345), (s * .20, .44, .72), t); d, pa = unit(mix((s * .06, 0, 1), (0, 0, 1), t)), unit(mix((-s, -.7, 0), (-s, -.35, 0), t))
        h['haltere' + ('G' if s > 0 else 'D')] = (p, tuple(np.cross(d, pa))); return dict(prise=p, d=d, p=pa, pole=(s * .7, -.5, -.8))
    m.poser(-90, -90, (0, 0, .125), deux(g), jam, tete=-88); return h


# ---------- Aides ----------
import io, contextlib
def corps(m, bassin, tronc, pos, jam, mains, tete=None, epaules=0):
    """mains(c, s, S) : main du côté c (s = 1 à gauche, -1 à droite), S = position de l'épaule."""
    neutre = deux(lambda s: dict(prise=(s * .3, 0, .9), d=(0, 0, -1), p=(-s, 0, 0), pole=(0, 1, 0)))
    with contextlib.redirect_stdout(io.StringIO()): m.poser(bassin, tronc, pos, neutre, jam, tete, epaules)
    S = {c: m.T[f'upperarm01.{c}'].copy() for c in 'LR'}
    return m.poser(bassin, tronc, pos, {c: mains(c, s, S[c]) for c, s in (('L', 1), ('R', -1))}, jam, tete, epaules)
def pieds(x, y, z=.072, ouvre=8, pole=(.2, -1, 0), incl=0): return deux(lambda s: dict(cheville=(s * x, y, z), pole=(s * pole[0], pole[1], pole[2]), pied=rz(s * ouvre) @ rx(incl)))
def lien(d, p): return tuple(np.cross(unit(d), unit(p)))
I = lambda t, a, b: float(np.interp(t, [0, 1], [a, b]))
BANC = lambda y, long, z=.43, large=.30: {'boite_banc': ((large, long, .08), (0, y, z - .04), 0), 'poteau_1': ((0, y - long * .36, 0), (0, y - long * .36, z - .08)), 'poteau_2': ((0, y + long * .36, 0), (0, y + long * .36, z - .08)),
    'poteau_3': ((-.2, y - long * .36, .03), (.2, y - long * .36, .03)), 'poteau_4': ((-.2, y + long * .36, .03), (.2, y + long * .36, .03))}
NEUTRE = lambda s: (-s, 0, 0)

# ---------- Poussées ----------
def devHalteres(m, t):
    h = BANC(.40, 1.25)
    def g(c, s, S):
        p = mix(S + [s * .13, -.13, .15], S + [-s * .01, -.05, .61], t); d = (s * I(t, .06, 0), 0, 1); h['haltere_' + c] = (p, lien(d, NEUTRE(s))); return dict(prise=p, d=d, p=NEUTRE(s), pole=(s * .8, -.5, -.9))
    corps(m, -90, -90, (0, 0, .545), pieds(.23, -.36, ouvre=14, pole=(.2, -.6, 1)), g, tete=-88); return h
def couche(m, t):
    h = BANC(.40, 1.25)
    def g(c, s, S): h['barre'] = p = mix((0, S[1] - .14, S[2] + .15), (0, S[1] - .02, S[2] + .575), t), (1, 0, 0); return dict(prise=p[0] + [s * .39, 0, 0], d=(0, 0, 1), p=(0, -1, 0), pole=(s * .9, -.45, -.9))
    corps(m, -90, -90, (0, 0, .545), pieds(.23, -.36, ouvre=14, pole=(.2, -.6, 1)), g, tete=-88); return h
def planchePied(a, y0, z0=.17, l=.862): return (0, y0 - l * math.sin(math.radians(a)), z0 + l * math.cos(math.radians(a)))
def pompes(m, t):
    a = I(t, 60, 71); y0 = .60
    g = lambda c, s, S: dict(prise=(s * .25, y0 - 1.17, .43), d=(0, -1, 0), p=(0, 0, -1), pole=(s * .7, 1, .3), ferme=False)
    corps(m, a, a, planchePied(a, y0), pieds(.09, y0, .17, 0, incl=62), g, tete=a - 12); return {'boite_b': ((.95, .36, .42), (0, y0 - 1.24, .21), 0)}
def landmine(m, t):
    P = A([0, -1.72, .03]); an = math.radians(I(t, 40.5, 50)); L = 1.86; b = P + L * A([0, math.cos(an), math.sin(an)]); u = unit(b - P)
    g = lambda c, s, S: dict(prise=b - u * .07 + [s * .012, 0, 0], d=unit(A([0, -.35, 1])), p=NEUTRE(s), pole=(s * .8, .3, -1))
    j = {'L': dict(cheville=(.13, -.10, .072), pole=(.2, -1, 0), pied=rz(8)), 'R': dict(cheville=(-.13, .16, .085), pole=(-.2, -1, 0), pied=rz(-10) @ rx(8))}
    corps(m, I(t, 0, 7), I(t, -3, 9), (0, .02, .90), j, g, tete=0); return {'tige_b': (P, b), 'boite_p': ((.22, .22, .05), (0, -1.74, .025), 0)}

# ---------- Tirages ----------
def rowingHaltere(m, t):
    h = BANC(-.16, 1.15, .43); hz = .895
    j = {'L': dict(cheville=(.10, .46, .505), pole=(0, -.5, -1), pied=rx(95)), 'R': dict(cheville=(-.27, .14, .072), pole=(-.2, -1, 0), pied=rz(-10))}
    def g(c, s, S):
        if s > 0: return dict(prise=(.17, S[1] - .03, .43), d=(0, -1, 0), p=(0, 0, -1), pole=(1, .3, 0), ferme=False)
        p = mix(S + [-.04, -.03, -.595], S + [-.03, .20, -.27], t); h['haltere_1'] = (p, lien((0, 0, -1), NEUTRE(s))); return dict(prise=p, d=(0, I(t, 0, -.12), -1), p=NEUTRE(s), pole=(-.12, .8, .8))
    corps(m, 78, 80, (0, .02, hz), j, g, tete=62); return h
def rowingPoitrine(m, t):
    a = 52; hip = A([0, .30, .80]); h = {}; ax = A([0, -math.sin(math.radians(a)), math.cos(math.radians(a))]); av = A([0, -math.cos(math.radians(a)), -math.sin(math.radians(a))])
    c0 = hip + ax * .27 + av * .20; h['boite_d'] = ((.28, .08, .72), c0, a); h['poteau_a'] = (c0 + av * .04, (0, c0[1] - .02, .03)); h['poteau_b'] = ((-.24, c0[1] - .02, .03), (.24, c0[1] - .02, .03)); h['poteau_c'] = ((0, c0[1] - .25, .03), (0, c0[1] + .45, .03))
    def g(c, s, S): p = mix(S + [s * .04, -.02, -.60], S + [s * .10, .17, -.28], t); h['haltere_' + c] = (p, lien((0, 0, -1), NEUTRE(s))); return dict(prise=p, d=(0, I(t, 0, -.1), -1), p=NEUTRE(s), pole=(s * .3, .8, .8))
    corps(m, a, a, hip, pieds(.17, .73, .12, 6, incl=30), g, tete=a - 14); return h
def tirage(m, t):
    h = {'boite_siege': ((.36, .36, .08), (0, .02, .46), 0), 'poteau_s': ((0, .02, 0), (0, .02, .42)), 'rouleau_g': ((-.27, -.27, .69), (.27, -.27, .69)), 'poteau_g': ((0, -.60, 0), (0, -.60, 2.2)), 'poteau_h': ((0, -.60, 2.2), (0, -.2, 2.2)), 'poteau_r': ((0, -.60, .69), (0, -.27, .69))}
    def g(c, s, S):
        p = mix((s * .15, S[1] - .10, S[2] + .60), (s * .15, S[1] - .24, S[2] + .02), t); h['tige_' + c] = (p - [0, .07, 0], p + [0, .07, 0]); h['tige_x'] = (A([-.15, p[1] - .07, p[2]]), A([.15, p[1] - .07, p[2]])); h['cable'] = ((0, p[1] - .07, p[2]), (0, -.21, 2.2)); return dict(prise=p, d=(0, -.05, 1), p=NEUTRE(s), pole=(s * .6, .5, -1))
    corps(m, I(t, -4, -10), I(t, -5, -16), (0, 0, .585), pieds(.17, -.40, pole=(.1, -1, .6)), g, tete=-6, epaules=I(t, 10, -4)); return h
def tirageTendus(m, t):
    th = math.radians(I(t, 38, -68)); h = {'poteau_g': ((0, -1.05, 0), (0, -1.05, 2.15)), 'poteau_h': ((0, -1.05, 2.15), (0, -.88, 2.15))}; d = A([0, -math.cos(th), math.sin(th)]); q = A([0, -math.sin(th), -math.cos(th)])
    def g(c, s, S): p = A([s * .20, S[1], S[2]]) + d * .60; h['tige_x'] = ((-.30, p[1], p[2]), (.30, p[1], p[2])); h['cable'] = ((0, p[1], p[2]), (0, -.90, 2.15)); return dict(prise=p, d=d, p=q, pole=(s, .3, .2))
    corps(m, 18, I(t, 24, 16), (0, .08, .885), pieds(.12, 0), g, tete=6); return h
def rowingAssis(m, t):
    h = {'boite_siege': ((.34, .75, .08), (0, .12, .38), 0), 'poteau_s': ((0, .25, 0), (0, .25, .34)), 'boite_pied': ((.55, .05, .36), (0, -.79, .28), -12), 'poteau_g': ((0, -1.12, 0), (0, -1.12, 1.0)), 'poteau_b': ((0, .3, .03), (0, -1.12, .03))}
    def g(c, s, S): p = mix((s * .035, S[1] - .565, S[2] - .16), (s * .035, S[1] - .25, S[2] - .32), t); h['tige_' + c] = (p + [0, 0, -.06], p + [0, 0, .06]); h['tige_x' + c] = (p, (0, p[1] - .12, p[2])); h['cable'] = ((0, p[1] - .12, p[2]), (0, -1.10, .72)); return dict(prise=p, d=(0, -1, I(t, -.15, 0)), p=NEUTRE(s), pole=(s * .45, 1, -.6))
    corps(m, I(t, 8, -3), I(t, 16, -5), (0, .12, .515), pieds(.13, -.68, .33, 4, pole=(.1, 0, 1), incl=-78), g, tete=0, epaules=I(t, 0, -3)); return h
def rowingMachine(m, t):
    h = {'boite_siege': ((.36, .36, .08), (0, .05, .46), 0), 'poteau_s': ((0, .05, 0), (0, .05, .42)), 'boite_app': ((.26, .09, .36), (0, -.205, .98), 4), 'poteau_g': ((0, -.62, 0), (0, -.62, 1.0)), 'poteau_h': ((0, -.62, .98), (0, -.24, .98)), 'poteau_b': ((0, .05, .03), (0, -.62, .03))}
    def g(c, s, S): p = mix((s * .20, S[1] - .58, S[2] - .12), (s * .27, S[1] - .13, S[2] - .22), t); h['tige_' + c] = (p + [0, 0, -.07], p + [0, 0, .07]); h['tige_l' + c] = (p + [0, 0, -.07], (s * .24, -.75, .30)); return dict(prise=p, d=(0, -1, 0), p=NEUTRE(s), pole=(s * .4, 1, -.45))
    corps(m, 3, 5, (0, .05, .585), pieds(.22, -.34, pole=(.15, -1, .6)), g, tete=0, epaules=I(t, 0, -3)); return h
def facePull(m, t):
    h = {'poteau_g': ((0, -1.30, 0), (0, -1.30, 1.9))}
    def g(c, s, S):
        p = mix((s * .05, S[1] - .575, S[2] + .10), (s * .30, S[1] - .13, S[2] + .24), t); n = A([0, S[1] - I(t, .78, .42), S[2] + .15]); d = unit(mix((0, -1, .05), (-s * .25, -.35, 1), t)); h['cable_' + c] = (p, n); h['cable_x'] = (n, (0, -1.28, 1.62)); h['leger_' + c] = None; del h['leger_' + c]
        return dict(prise=p, d=d, p=unit(mix(NEUTRE(s), (-s * .8, -.6, 0), t)), pole=(s, .25, I(t, -.1, .05)))
    corps(m, -2, -3, (0, .03, .905), {'L': dict(cheville=(.12, -.12, .072), pole=(.2, -1, 0), pied=rz(8)), 'R': dict(cheville=(-.12, .18, .08), pole=(-.2, -1, 0), pied=rz(-10))}, g, tete=0); return h
def lateral(avance, lean=1, hanche=(0, 0, .925), fin=84):
    def f(m, t):
        h, ph = {}, math.radians(I(t, 7, fin)); av = math.radians(avance)
        def g(c, s, S):
            cote = A([s * math.cos(av), -math.sin(av), 0]); d = cote * math.sin(ph) - A([0, 0, math.cos(ph)]); q = -cote * math.cos(ph) - A([0, 0, math.sin(ph)])
            if avance: q = A([-s * math.sin(av), -math.cos(av), 0]) * .8 + A([-s * .6, 0, 0]) * (1 - t)
            p = S + d * .605; h['leger_' + c] = (p, lien(d, q - d * (q @ d))); return dict(prise=p, d=d, p=q, pole=(0, .4 if lean < 30 else 0, .1 if lean < 30 else 1))
        corps(m, lean, lean, hanche, pieds(.13, 0), g, tete=lean * .75); return h
    return f

# ---------- Jambes ----------
def presseCadre(hip, d, x, a): # x : distance hanche-plateau
    dos = A([0, -math.sin(math.radians(a)), math.cos(math.radians(a))]); av = A([0, -math.cos(math.radians(a)), -math.sin(math.radians(a))]); c = hip + dos * .33 - av * .165; q = hip + d * x
    lat = [('G', -.33), ('D', .33)]
    h = {'boite_dos': ((.42, .09, .85), c, a), 'boite_assise': ((.42, .36, .09), hip + [0, -.06, -.17], 14), 'boite_plateau': ((.62, .05, .46), q, math.degrees(math.atan2(d[2], -d[1])) * -1), 'boite_socle': ((.40, .55, .16), hip + [0, .02, -.33], 0)}
    for n, k in lat: h['poteau_r' + n] = (hip + d * .42 + [k, 0, -.12], hip + d * 1.28 + [k, 0, -.12]); h['poteau_p' + n] = ((k, (hip + d * 1.2)[1], 0), hip + d * 1.2 + [k, 0, -.12])
    h['disque_1'] = (q + d * .06 + [.40, 0, 0], (1, 0, 0)); h['disque_2'] = (q + d * .06 + [-.40, 0, 0], (1, 0, 0)); h['tige_d'] = (q + d * .06 - [.46, 0, 0], q + d * .06 + [.46, 0, 0]); return h
HANCHE, DIRP = A([0, .30, .44]), unit(A([0, -.78, .62])); THP = -128.5
def poignees(h):
    def g(c, s, S): p = A([s * .28, HANCHE[1] + .01, HANCHE[2] - .02]); h['tige_m' + c] = (p + [0, -.07, 0], p + [0, .07, 0]); return dict(prise=p, d=(0, -.35, -1), p=NEUTRE(s), pole=(s * .6, 1, 0))
    return g
def presse(m, t):
    L = I(t, .835, .47); h = presseCadre(HANCHE, DIRP, L + .10, -48); a = HANCHE + DIRP * L; corps(m, -42, -46, HANCHE, pieds(.17, a[1], a[2], 10, pole=(.28, .62, .78), incl=THP), poignees(h), tete=-25); return h
def molletsPresse(m, t):
    ang = THP + I(t, -14, 32); a = HANCHE + DIRP * .848; bal = a + rx(ang) @ A([0, -.125, -.055]); h = presseCadre(HANCHE, DIRP, (bal - HANCHE) @ DIRP + .03, -48)
    corps(m, -42, -46, HANCHE, pieds(.12, a[1], a[2], 4, pole=(.1, .62, .78), incl=ang), poignees(h), tete=-25); return h
def trapBar(m, t):
    lean = float(np.interp(t, [0, .5, 1], [46, 38, 0])); hy = float(np.interp(t, [0, .5, 1], [.22, .19, -.005])); bz = I(t, .225, .80); by = -.045; h = {}
    def pose(hz): return corps(m, lean * .9, lean, (0, hy, hz), pieds(.13, 0), lambda c, s, S: dict(prise=(s * .315, by, bz), d=(0, 0, -1), p=NEUTRE(s), pole=(s * .5, 1, 0)), tete=lean * .5, epaules=-3)
    def ecart(hz):
        with contextlib.redirect_stdout(io.StringIO()): pose(hz)
        return np.linalg.norm(m.T['upperarm01.L'] - A([.285, by, bz + .082])) - .51
    pose(min(solve(ecart, .35, 1.05), .93)); P = [(-.56, 0), (-.30, -.36), (.30, -.36), (.56, 0), (.30, .36), (-.30, .36)]
    for i in range(6): a, b = P[i], P[(i + 1) % 6]; h[f'tige_{i}'] = ((a[0], a[1] + by, bz), (b[0], b[1] + by, bz))
    for s, n in ((1, 'g'), (-1, 'd')): h['tige_m' + n] = ((s * .315, by - .34, bz), (s * .315, by + .34, bz)); h['tige_s' + n] = ((s * .56, by, bz), (s * .86, by, bz)); h['disque_' + n] = ((s * .68, by, bz), (1, 0, 0))
    return h
def goblet(m, t):
    lean, hz = I(t, 2, 27), I(t, .925, .43); h = {}
    def pose(y):
        def g(c, s, S): p = A([s * .035, S[1] - .24, S[2] - .09]); h['haltere_1'] = ((0, S[1] - .24, S[2] - .13), (0, 0, 1)); return dict(prise=p, d=(0, -.35, 1), p=NEUTRE(s), pole=(s * .35, .1, -1))
        return corps(m, lean * .9, lean, (0, y, hz), pieds(.19, 0, ouvre=20, pole=(.62, -1, 0)), g, tete=lean * .3)
    pose(0); pose(-.02 - m.T['upperarm01.L'][1]); return h
def fentes(m, t):
    h = BANC(.62, .40, .42, .75)
    j = {'R': dict(cheville=(-.11, -.27, .072), pole=(-.1, -1, 0), pied=rz(-4)), 'L': dict(cheville=(.11, .60, .50), pole=(.05, -.6, -1), pied=rx(165))}
    def g(c, s, S): p = S + [s * .06, -.01, -.60]; h['haltere_' + c] = (p, lien((0, 0, -1), NEUTRE(s))); return dict(prise=p, d=(0, 0, -1), p=NEUTRE(s), pole=(s * .3, 1, 0))
    corps(m, I(t, 5, 14), I(t, 6, 18), (0, I(t, -.02, .05), I(t, .875, .51)), j, g, tete=6); return h
def monteesBanc(m, t):
    h = {'boite_b': ((.75, .46, .40), (0, -.46, .20), 0)}
    y = float(np.interp(t, [0, .55, .8, 1], [.16, .12, -.05, -.30])); z = float(np.interp(t, [0, .55, .8, 1], [.085, .36, .56, .472])); hy = float(np.interp(t, [0, .5, 1], [.03, -.17, -.295]))
    j = {'R': dict(cheville=(-.11, -.30, .472), pole=(-.1, -1, .2), pied=rz(-5)), 'L': dict(cheville=(.11, y, z), pole=(.05, -1, .2), pied=rx(float(np.interp(t, [0, .3, .8, 1], [8, 38, 18, 0]))))}
    def g(c, s, S): p = S + [s * .06, -.01, -.60]; h['haltere_' + c] = (p, lien((0, 0, -1), NEUTRE(s))); return dict(prise=p, d=(0, 0, -1), p=NEUTRE(s), pole=(s * .3, 1, 0))
    corps(m, float(np.interp(t, [0, .4, 1], [14, 18, 1])), float(np.interp(t, [0, .4, 1], [18, 22, 2])), (0, hy, I(t, .90, 1.325)), j, g, tete=5); return h
def roumain(m, t):
    lean = I(t, 2, 72); h = {}
    def g(c, s, S): y = I(t, -.125, -.10); z = S[2] - math.sqrt(.597 ** 2 - (y - S[1]) ** 2 - .05 ** 2); h['barre'] = ((0, y, z), (1, 0, 0)); return dict(prise=(s * .26, y, z), d=(0, 0, -1), p=(0, 1, 0), pole=(s * .6, 1, 0))
    corps(m, lean * .97, lean, (0, I(t, -.005, .245), I(t, .925, .865)), pieds(.12, 0), g, tete=lean * .75, epaules=-3); return h
def mollets(m, t):
    ang = I(t, -16, 36); B = A([0, -.13, .135]); a = B - rx(ang) @ A([0, -.125, -.055]); h = {'boite_m': ((.62, .30, .115), (0, -.21, .0575), 0)}
    def g(c, s, S): p = S + [s * .06, -.01, -.60]; h['haltere_' + c] = (p, lien((0, 0, -1), NEUTRE(s))); return dict(prise=p, d=(0, 0, -1), p=NEUTRE(s), pole=(s * .3, 1, 0))
    corps(m, 1, 1, (0, a[1] - .02, a[2] + .852), pieds(.10, a[1], a[2], 4, incl=ang), g, tete=0); return h
def legCurl(m, t):
    ph = math.radians(I(t, 4, 112)); hip = A([0, .05, .625]); u = A([0, math.cos(ph), math.sin(ph)]); a = hip + [0, .42, -.03] + u * .444; h = BANC(-.17, 1.12, .50, .36)
    dos = A([0, -math.sin(ph), math.cos(ph)]); r = a - u * .05 + dos * .10; h['rouleau_r'] = (r - [.24, 0, 0], r + [.24, 0, 0]); k = hip + [0, .42, -.03]; h['poteau_k'] = (k + [.27, 0, 0], r + [.27, 0, 0]); h['poteau_v'] = (k + [.27, 0, 0], (.27, k[1], .03)); h['poteau_w'] = ((.27, k[1], .03), (0, .20, .03)); h['tige_r'] = (r, r + [.27, 0, 0])
    corps(m, 90, 90, hip, pieds(.10, a[1], a[2], 0, pole=(0, .1, -1), incl=90 + math.degrees(ph)), lambda c, s, S: dict(prise=(s * .19, S[1] - .10, .47), d=(0, -1, -.6), p=NEUTRE(s), pole=(s, .1, -.4)), tete=86); return h

# ---------- Gainage ----------
def planche(m, t):
    a = 84.5 - t * 1.2
    corps(m, a, a, planchePied(a, .62, .165), pieds(.08, .62, .165, 0, incl=70), lambda c, s, S: dict(prise=(s * .17, S[1] - .372, .055), d=(0, -1, 0), p=NEUTRE(s), pole=(s * .1, .25, -1)), tete=a - 4); return {}
def deadBug(m, t):
    j = {'L': dict(cheville=mix((.11, -.43, .52), (.11, -.845, .20), t), pole=(0, .3, 1), pied=rx(-90)), 'R': dict(cheville=(-.11, -.43, .52), pole=(0, .3, 1), pied=rx(-90))}
    def g(c, s, S):
        an = math.radians(I(t, 90, 14)) if s < 0 else math.pi / 2; d = A([0, math.cos(an), math.sin(an)]); return dict(prise=S + d * .61, d=d, p=NEUTRE(s), pole=(s, -.2, 0), ferme=False)
    corps(m, -90, -90, (0, 0, .125), j, g, tete=-84); return {}

vue = lambda vise, distance, azimut, hauteur=.4: dict(vise=vise, distance=distance, azimut=azimut, hauteur=hauteur)
# cle : (pose, muscles principaux, muscles secondaires, caméra)
EXOS = {
    'squat': (squat, ['quadriceps', 'fessiers'], ['ischios', 'lombaires'], dict(vise=(0, .02, .87), distance=5.3, azimut=-38, hauteur=.35)),
    'souleve': (souleve, ['fessiers', 'ischios', 'lombaires'], ['quadriceps', 'trapezes', 'dorsaux'], dict(vise=(0, .0, .86), distance=5.3, azimut=-128, hauteur=.55)),
    'haltSol': (haltSol, ['pectoraux', 'triceps'], ['deltoideAvant'], dict(vise=(.02, .10, .33), distance=3.7, azimut=-62, hauteur=1.15)),
    'couche': (couche, ['pectoraux', 'triceps'], ['deltoideAvant'], vue((0, .10, .62), 4.6, -42, 1.1)),
    'devHalteres': (devHalteres, ['pectoraux', 'triceps'], ['deltoideAvant'], vue((0, .10, .60), 4.0, -58, 1.0)),
    'rowingHaltere': (rowingHaltere, ['dorsaux', 'deltoideArriere'], ['biceps', 'trapezes'], vue((0, -.10, .62), 4.2, -115, .9)),
    'elevations': (lateral(0), ['deltoides'], ['trapezes'], vue((0, 0, .90), 5.0, -22)),
    'mollets': (mollets, ['mollets'], [], vue((0, 0, .95), 5.2, -140)),
    'tirage': (tirage, ['dorsaux'], ['biceps', 'trapezes', 'deltoideArriere'], vue((0, -.1, 1.12), 5.9, -140, .3)),
    'fentes': (fentes, ['quadriceps', 'fessiers'], ['ischios'], vue((0, .12, .82), 5.0, -62)),
    'landmine': (landmine, ['deltoideAvant', 'triceps'], ['pectoraux'], vue((0, -.55, .88), 5.4, -68)),
    'planche': (planche, ['abdominaux'], ['deltoideAvant', 'fessiers'], vue((0, -.22, .22), 4.7, -72, .55)),
    'roumain': (roumain, ['ischios', 'fessiers'], ['lombaires'], vue((0, 0, .86), 5.3, -122, .5)),
    'rowingAssis': (rowingAssis, ['dorsaux', 'trapezes'], ['biceps', 'deltoideArriere'], vue((0, -.33, .62), 4.7, -122, .7)),
    'facePull': (facePull, ['deltoideArriere', 'trapezes'], ['biceps'], vue((0, -.40, .98), 5.6, -138, .4)),
    'presse': (presse, ['quadriceps', 'fessiers'], ['ischios'], vue((0, -.02, .68), 5.0, -62, .8)),
    'trapBar': (trapBar, ['quadriceps', 'fessiers'], ['ischios', 'lombaires', 'trapezes'], vue((0, 0, .86), 5.3, -55, .6)),
    'goblet': (goblet, ['quadriceps', 'fessiers'], ['abdominaux'], vue((0, 0, .87), 5.0, -38)),
    'pompes': (pompes, ['pectoraux', 'triceps'], ['deltoideAvant', 'abdominaux'], vue((0, -.10, .48), 4.4, -62, .5)),
    'rowingPoitrine': (rowingPoitrine, ['dorsaux', 'trapezes'], ['biceps', 'deltoideArriere'], vue((0, .12, .72), 4.6, -118, .8)),
    'molletsPresse': (molletsPresse, ['mollets'], [], vue((0, -.20, .74), 4.5, -118, -.2)),
    'tirageTendus': (tirageTendus, ['dorsaux'], ['triceps'], vue((0, -.35, 1.08), 5.9, -118, .3)),
    'monteesBanc': (monteesBanc, ['quadriceps', 'fessiers'], ['ischios'], vue((0, -.15, 1.08), 5.9, -68)),
    'elevationsOmoplate': (lateral(35), ['deltoides', 'deltoideAvant'], ['trapezes'], vue((0, -.1, .90), 5.0, -28)),
    'deadBug': (deadBug, ['abdominaux'], [], vue((0, .02, .30), 4.6, -65, 1.1)),
    'legCurl': (legCurl, ['ischios'], ['mollets'], vue((0, .12, .58), 4.6, -118, .9)),
    'rowingMachine': (rowingMachine, ['dorsaux', 'trapezes'], ['biceps', 'deltoideArriere'], vue((0, -.22, .78), 4.8, -128, .5)),
    'oiseau': (lateral(0, 68, (0, .235, .87), 80), ['deltoideArriere'], ['trapezes'], vue((0, -.08, .74), 4.8, -28, .9)),
}
