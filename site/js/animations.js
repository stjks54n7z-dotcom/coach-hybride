// Silhouettes animées, dessinées par le code. Vue de côté, sol à y = 180, dans un cadre de 240 x 200.
const CUISSE = 42, TIBIA = 42, DOS = 50, BRAS = 31, SOL = 180;
const mix = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const n = x => Math.round(x * 10) / 10;

// Articulation entre deux points (genou ou coude). sens : côté du pli.
function pli([ax, ay], [bx, by], l1, l2, sens) {
  const dx = bx - ax, dy = by - ay, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .01) || .01;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return [ax + dx / d * a - sens * dy / d * h, ay + dy / d * a + sens * dx / d * h];
}
const trait = (classe, ...pts) => `<polyline class="${classe}" points="${pts.map(p => p.map(n).join(',')).join(' ')}"/>`;
const membre = (classe, ...pts) => trait(`${classe} contour`, ...pts) + trait(classe, ...pts);
const rond = (classe, [x, y], r) => `<circle class="${classe}" cx="${n(x)}" cy="${n(y)}" r="${r}"/>`;
const disque = p => rond('an-disque', p, 26) + rond('an-moyeu', p, 7);
const barre = p => rond('an-barre', p, 4);
const haltere = ([x, y]) => `<path class="an-manche" d="M${n(x - 14)} ${n(y)}h28"/><rect class="an-disque" x="${n(x - 21)}" y="${n(y - 9)}" width="10" height="18" rx="3"/><rect class="an-disque" x="${n(x + 11)}" y="${n(y - 9)}" width="10" height="18" rx="3"/>`;
const tete = (ep, dir) => rond('an-tete', [ep[0] + dir[0] * 21, ep[1] + dir[1] * 21], 10.5);
const jambe = (hanche, cheville) => membre('an-jambe', hanche, pli(hanche, cheville, CUISSE, TIBIA, -1), cheville) + membre('an-pied', cheville, [cheville[0] + 21, cheville[1] + 1]);
const epauleDe = (h, x) => [x, h[1] - Math.sqrt(DOS * DOS - (x - h[0]) ** 2)];

// cadre : zone affichée, si elle diffère de 0 0 240 200.
// dessin(t) : t = 0 au départ, 1 à la fin de la première phase. temps : [première phase, pause, retour, pause], en ms.
export const ANIMATIONS = {
  squat: {
    temps: [1700, 250, 1200, 600],
    description: 'Silhouette de côté, barre sur le haut du dos. Elle descend entre ses jambes, puis se relève.',
    reperes: ['Pied entier au sol, barre au-dessus du milieu du pied.', 'Les genoux suivent la direction des pieds.', 'Dos gainé, du départ à la remontée.'],
    dessin(t) {
      const cheville = [110, 175], hanche = mix([112, 92], [80, 138], t), ep = epauleDe(hanche, mix([118], [115], t)[0]);
      const b = [ep[0] - 6, ep[1] + 1], main = [b[0] + 4, b[1] + 3], coude = mix([ep[0] - 8, ep[1] + 27], [ep[0] - 14, ep[1] + 25], t);
      return disque(b) + jambe(hanche, cheville) + membre('an-dos', hanche, ep) + tete(ep, mix([.12, -.99], [.42, -.91], t)) + membre('an-bras', ep, coude, main) + barre(b);
    },
  },
  souleve: {
    temps: [1400, 450, 1700, 500],
    description: 'Silhouette de côté, barre au sol. Elle pousse dans le sol, se redresse, puis repose la barre.',
    reperes: ['Barre proche des tibias, bras tendus.', 'Dos plat, pousse le sol avec les jambes.', 'En haut, tiens-toi droit, sans te pencher en arrière.'],
    dessin(t) {
      const k = [[82, 112, 128, 126], [86, 101, 127, 125], [113, 92, 116, 123]], i = t < .4 ? 0 : 1, u = i ? (t - .4) / .6 : t / .4;
      const [hx, hy, ex, bx] = mix(k[i], k[i + 1], u), hanche = [hx, hy], ep = epauleDe(hanche, ex);
      const b = [bx, Math.min(SOL - 26, ep[1] + Math.sqrt((2 * BRAS) ** 2 - (bx - ex) ** 2))];
      const dir = mix([.8, -.6], [.1, -.99], t), l = Math.hypot(...dir);
      return disque(b) + jambe(hanche, [110, 175]) + membre('an-dos', hanche, ep) + tete(ep, dir.map(x => x / l)) + membre('an-bras', ep, pli(ep, b, BRAS, BRAS, 1), b) + barre(b);
    },
  },
  haltSol: {
    cadre: '0 74 240 116',
    temps: [1200, 350, 1700, 400],
    description: 'Silhouette allongée sur le dos, genoux pliés. Elle pousse deux haltères vers le haut, puis redescend jusqu’à poser les bras au sol.',
    reperes: ['Haut des bras posé au sol, courte pause, puis pousse.', 'Paumes face à face, poignets au-dessus des coudes.', 'Sans gêne à l’épaule. Sinon, choisis l’alternative.'],
    dessin(t) {
      const ep = [84, 167], hanche = [134, 168], coude = mix([103, 173], [87, 137], t), main = mix([103, 142], [88, 106], t);
      return tete(ep, [-1, -.05]) + jambe(hanche, [176, 175]) + membre('an-dos', ep, hanche) + membre('an-bras', ep, coude, main) + haltere(main);
    },
  },
};

const lisse = x => (1 - Math.cos(Math.PI * x)) / 2;
export function position(temps, ms) {
  const [a, b, c, d] = temps;
  let x = ms % (a + b + c + d);
  if (x < a) return lisse(x / a);
  if ((x -= a) < b) return 1;
  if ((x -= b) < c) return 1 - lisse(x / c);
  return 0;
}
const SOL_SVG = `<path class="an-sol" d="M14 ${SOL + 1}H226"/>`;
// Image fixe : position de départ, et l'autre position en transparence.
export const imageFixe = cle => `${SOL_SVG}<g class="an-fantome">${ANIMATIONS[cle].dessin(1)}</g>${ANIMATIONS[cle].dessin(0)}`;
export const image = (cle, ms) => SOL_SVG + ANIMATIONS[cle].dessin(position(ANIMATIONS[cle].temps, ms));

/* ---------- Lecture : une seule boucle pour toutes les animations ouvertes ---------- */
const etats = new Map(); // exercice -> { ms, joue }, conservé quand l'écran est redessiné
let boucle = 0, avant = 0;
export const enLecture = cle => {
  if (!etats.has(cle)) etats.set(cle, { ms: 0, joue: !matchMedia('(prefers-reduced-motion: reduce)').matches });
  return etats.get(cle).joue;
};
export function basculerLecture(cle) { const e = etats.get(cle); e.joue = !e.joue; demarrer(); return e.joue; }
export function demarrer() { cancelAnimationFrame(boucle); avant = 0; boucle = requestAnimationFrame(tour); }
function tour(maintenant) {
  const ecart = avant ? Math.min(100, maintenant - avant) : 0;
  avant = maintenant;
  let actif = false;
  for (const svg of document.querySelectorAll('svg[data-anim]')) {
    const cle = svg.dataset.anim, joue = enLecture(cle), e = etats.get(cle);
    if (joue) { e.ms += ecart; actif = true; }
    svg.innerHTML = !joue && e.ms === 0 ? imageFixe(cle) : image(cle, e.ms);
  }
  if (actif) boucle = requestAnimationFrame(tour);
}
