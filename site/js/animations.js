// Animations des exercices : images calculées à l'avance (voir outils/), rangées côte à côte dans une planche WebP.
export const LARGEUR = 480, HAUTEUR = 384;
const COLONNES = 5, IMAGES = 20;

// temps : [première phase, pause, retour, pause], en ms.
export const ANIMATIONS = {
  squat: {
    temps: [1700, 250, 1200, 600], forts: 'quadriceps, fessiers', legers: 'arrière des cuisses, bas du dos',
    description: 'Un mannequin, barre sur le haut du dos, descend entre ses jambes puis se relève.',
    reperes: ['Pied entier au sol, barre au-dessus du milieu du pied.', 'Les genoux suivent la direction des pieds.', 'Dos gainé, du départ à la remontée.'],
  },
  souleve: {
    temps: [1400, 450, 1700, 500], forts: 'fessiers, arrière des cuisses, bas du dos', legers: 'quadriceps, haut du dos',
    description: 'Un mannequin vu de dos soulève une barre du sol, se redresse, puis la repose.',
    reperes: ['Barre proche des tibias, bras tendus.', 'Dos plat, pousse le sol avec les jambes.', 'En haut, tiens-toi droit, sans te pencher en arrière.'],
  },
  haltSol: {
    temps: [1200, 350, 1700, 400], forts: 'pectoraux, triceps', legers: "avant de l'épaule",
    description: 'Un mannequin allongé sur le dos, genoux pliés, pousse deux haltères vers le haut puis redescend jusqu’à poser les bras au sol.',
    reperes: ['Haut des bras posé au sol, courte pause, puis pousse.', 'Paumes face à face, poignets au-dessus des coudes.', 'Sans gêne à l’épaule. Sinon, choisis l’alternative.'],
  },
};

const lisse = x => (1 - Math.cos(Math.PI * x)) / 2;
// Avancement du mouvement, de 0 à 1, à un instant donné.
export function position(temps, ms) {
  const [a, b, c, d] = temps;
  let x = ms % (a + b + c + d);
  if (x < a) return lisse(x / a);
  if ((x -= a) < b) return 1;
  if ((x -= b) < c) return 1 - lisse(x / c);
  return 0;
}
export const numeroImage = (temps, ms) => Math.round(position(temps, ms) * (IMAGES - 1));

/* ---------- Lecture : une seule boucle pour toutes les animations ouvertes ---------- */
const etats = new Map(); // exercice -> { ms, joue }, conservé quand l'écran est redessiné
const planches = new Map();
let boucle = 0, avant = 0;
export const enLecture = cle => {
  if (!etats.has(cle)) etats.set(cle, { ms: 0, joue: !matchMedia('(prefers-reduced-motion: reduce)').matches });
  return etats.get(cle).joue;
};
export function basculerLecture(cle) { const e = etats.get(cle); e.joue = !e.joue; demarrer(); return e.joue; }
export function demarrer() { cancelAnimationFrame(boucle); avant = 0; boucle = requestAnimationFrame(tour); }
function planche(cle) {
  if (!planches.has(cle)) {
    const i = new Image();
    i.onload = demarrer;
    i.src = new URL(`../mouvements/${cle}.webp`, import.meta.url).href;
    planches.set(cle, i);
  }
  return planches.get(cle);
}
function dessiner(toile, cle, n) {
  if (toile.dataset.n === String(n)) return;
  const i = planche(cle);
  if (!i.complete || !i.naturalWidth) return;
  const c = toile.getContext('2d');
  c.clearRect(0, 0, LARGEUR, HAUTEUR);
  c.drawImage(i, n % COLONNES * LARGEUR, Math.floor(n / COLONNES) * HAUTEUR, LARGEUR, HAUTEUR, 0, 0, LARGEUR, HAUTEUR);
  toile.dataset.n = n;
}
function tour(maintenant) {
  const ecart = avant ? Math.min(100, maintenant - avant) : 0;
  avant = maintenant;
  let actif = false;
  for (const toile of document.querySelectorAll('canvas[data-anim]')) {
    const cle = toile.dataset.anim, joue = enLecture(cle), e = etats.get(cle);
    if (joue) { e.ms += ecart; actif = true; }
    dessiner(toile, cle, numeroImage(ANIMATIONS[cle].temps, e.ms));
  }
  if (actif) boucle = requestAnimationFrame(tour);
}
