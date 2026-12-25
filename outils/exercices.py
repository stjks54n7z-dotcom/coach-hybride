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

# cle : (pose, muscles principaux, muscles secondaires, caméra)
EXOS = {
    'squat': (squat, ['quadriceps', 'fessiers'], ['ischios', 'lombaires'], dict(vise=(0, .02, .87), distance=5.3, azimut=-38, hauteur=.35)),
    'souleve': (souleve, ['fessiers', 'ischios', 'lombaires'], ['quadriceps', 'trapezes', 'dorsaux'], dict(vise=(0, .0, .86), distance=5.3, azimut=-128, hauteur=.55)),
    'haltSol': (haltSol, ['pectoraux', 'triceps'], ['deltoideAvant'], dict(vise=(.02, .10, .33), distance=3.7, azimut=-62, hauteur=1.15)),
}
