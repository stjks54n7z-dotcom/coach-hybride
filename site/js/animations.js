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
  couche: {
    temps: [1200, 350, 1700, 400], forts: 'pectoraux, triceps', legers: 'avant de l’épaule',
    description: 'Un mannequin allongé sur un banc pousse une barre au-dessus de la poitrine, puis la redescend.',
    reperes: ['Pieds au sol, omoplates serrées contre le banc.', 'La barre descend vers le bas de la poitrine.', 'Poignets droits, au-dessus des coudes.'],
  },
  devHalteres: {
    temps: [1200, 350, 1700, 400], forts: 'pectoraux, triceps', legers: 'avant de l’épaule',
    description: 'Un mannequin allongé sur un banc pousse deux haltères, paumes face à face, puis redescend.',
    reperes: ['Paumes face à face, coudes proches du corps.', 'Descends sans forcer sur l’épaule.', 'Pieds au sol, dos calé sur le banc.'],
  },
  rowingHaltere: {
    temps: [1100, 400, 1600, 400], forts: 'dos, arrière de l’épaule', legers: 'biceps, haut du dos',
    description: 'Un mannequin, un genou et une main sur un banc, tire un haltère vers la hanche.',
    reperes: ['Dos plat, buste immobile.', 'Tire le coude vers la hanche.', 'Redescends lentement, bras tendu.'],
  },
  elevations: {
    temps: [1100, 400, 1600, 400], forts: 'épaules', legers: 'haut du dos',
    description: 'Un mannequin debout lève deux haltères légers sur les côtés, jusqu’à hauteur d’épaules.',
    reperes: ['Charge légère, coudes à peine pliés.', 'Arrête-toi à hauteur d’épaules, ou avant.', 'Descends lentement, sans élan.'],
  },
  mollets: {
    temps: [900, 600, 3000, 200], forts: 'mollets', legers: '',
    description: 'Un mannequin, avant des pieds sur une cale, monte sur la pointe des pieds puis redescend lentement.',
    reperes: ['Avant du pied sur la cale, talons dans le vide.', 'Monte haut, courte pause.', 'Descends en 3 s.'],
  },
  tirage: {
    temps: [1100, 400, 1600, 400], forts: 'dos', legers: 'biceps, haut du dos, arrière de l’épaule',
    description: 'Un mannequin assis tire une poignée du haut vers le haut de la poitrine.',
    reperes: ['Cuisses calées, paumes face à face.', 'Tire les coudes vers le bas, devant toi.', 'Remonte lentement, sans te laisser tirer.'],
  },
  fentes: {
    temps: [1700, 250, 1200, 600], forts: 'quadriceps, fessiers', legers: 'arrière des cuisses',
    description: 'Un mannequin, pied arrière posé sur un banc, descend sur la jambe avant puis remonte.',
    reperes: ['Le poids reste sur le pied avant, à plat.', 'Le genou avant suit la direction du pied.', 'Descends droit, buste à peine penché.'],
  },
  landmine: {
    temps: [1200, 350, 1700, 400], forts: 'avant de l’épaule, triceps', legers: 'pectoraux',
    description: 'Un mannequin debout pousse à deux mains le bout d’une barre dont l’autre extrémité reste au sol.',
    reperes: ['Un pied devant l’autre, ventre gainé.', 'Pousse vers l’avant et vers le haut.', 'Reviens lentement devant la poitrine.'],
  },
  planche: {
    temps: [1600, 400, 1600, 400], forts: 'abdominaux', legers: 'avant de l’épaule, fessiers',
    description: 'Un mannequin tient en appui sur les avant-bras et la pointe des pieds, corps aligné.',
    reperes: ['Tiens la position, sans bouger.', 'Corps aligné, de la tête aux talons.', 'Serre le ventre et les fessiers, continue de respirer.'],
  },
  roumain: {
    temps: [1900, 250, 1300, 500], forts: 'arrière des cuisses, fessiers', legers: 'bas du dos',
    description: 'Un mannequin debout recule les hanches et descend une barre le long des jambes, puis se redresse.',
    reperes: ['Recule les hanches, genoux à peine pliés.', 'Barre contre les jambes, dos plat.', 'Arrête-toi avant que le dos s’arrondisse.'],
  },
  rowingAssis: {
    temps: [1100, 400, 1600, 400], forts: 'dos, haut du dos', legers: 'biceps, arrière de l’épaule',
    description: 'Un mannequin assis, jambes presque tendues, tire une poignée vers le ventre.',
    reperes: ['Buste droit, sans te balancer.', 'Tire vers le ventre, coudes près du corps.', 'Serre les omoplates, puis reviens lentement.'],
  },
  facePull: {
    temps: [1100, 400, 1600, 400], forts: 'arrière de l’épaule, haut du dos', legers: 'biceps',
    description: 'Un mannequin debout tire une corde vers le visage en écartant les mains.',
    reperes: ['Charge légère, corde à hauteur du visage.', 'Écarte les mains en tirant.', 'Coudes à hauteur d’épaules, ou un peu plus bas.'],
  },
  presse: {
    temps: [1700, 250, 1200, 600], forts: 'quadriceps, fessiers', legers: 'arrière des cuisses',
    description: 'Un mannequin assis dans une presse plie les jambes, puis repousse le plateau.',
    reperes: ['Pieds à plat, largeur du bassin ou un peu plus.', 'Le bas du dos reste collé au dossier.', 'Remonte sans verrouiller les genoux.'],
  },
  trapBar: {
    temps: [1400, 450, 1700, 500], forts: 'quadriceps, fessiers', legers: 'arrière des cuisses, bas et haut du dos',
    description: 'Un mannequin, debout au centre d’une barre hexagonale, la soulève du sol puis la repose.',
    reperes: ['Pieds au centre, mains au milieu des poignées.', 'Dos plat, pousse le sol avec les jambes.', 'En haut, tiens-toi droit.'],
  },
  goblet: {
    temps: [1700, 250, 1200, 600], forts: 'quadriceps, fessiers', legers: 'abdominaux',
    description: 'Un mannequin tient un haltère contre la poitrine, descend entre ses jambes puis se relève.',
    reperes: ['Haltère contre la poitrine, coudes vers le bas.', 'Les genoux suivent la direction des pieds.', 'Pied entier au sol.'],
  },
  pompes: {
    temps: [1700, 250, 1200, 600], forts: 'pectoraux, triceps', legers: 'avant de l’épaule, abdominaux',
    description: 'Un mannequin, mains sur un support et pieds au sol, descend la poitrine vers le support puis repousse.',
    reperes: ['Support stable, qui ne glisse pas.', 'Corps aligné, ventre gainé.', 'Plus le support est haut, plus c’est facile.'],
  },
  rowingPoitrine: {
    temps: [1100, 400, 1600, 400], forts: 'dos, haut du dos', legers: 'biceps, arrière de l’épaule',
    description: 'Un mannequin, poitrine appuyée sur un banc incliné, tire deux haltères vers les hanches.',
    reperes: ['La poitrine reste collée au banc.', 'Tire les coudes vers les hanches.', 'Redescends lentement, bras tendus.'],
  },
  molletsPresse: {
    temps: [900, 600, 3000, 200], forts: 'mollets', legers: '',
    description: 'Un mannequin assis dans une presse, jambes presque tendues, pousse le plateau avec l’avant des pieds.',
    reperes: ['Avant du pied sur le bas du plateau.', 'Genoux presque tendus, sans les verrouiller.', 'Pousse, courte pause, puis reviens lentement.'],
  },
  tirageTendus: {
    temps: [1100, 400, 1600, 400], forts: 'dos', legers: 'triceps',
    description: 'Un mannequin debout abaisse une barre à bras tendus, de devant le visage jusqu’aux cuisses.',
    reperes: ['Charge légère, bras presque tendus.', 'Descends la barre jusqu’aux cuisses.', 'Ventre gainé, buste immobile.'],
  },
  monteesBanc: {
    temps: [1400, 450, 1700, 500], forts: 'quadriceps, fessiers', legers: 'arrière des cuisses',
    description: 'Un mannequin, un pied sur un banc, monte dessus avec deux haltères puis redescend.',
    reperes: ['Pied entier sur le banc, bien stable.', 'Pousse avec la jambe du haut.', 'Redescends en contrôlant.'],
  },
  elevationsOmoplate: {
    temps: [1100, 400, 1600, 400], forts: 'épaules', legers: 'haut du dos',
    description: 'Un mannequin debout lève deux haltères légers en diagonale, entre l’avant et le côté.',
    reperes: ['Bras un peu vers l’avant, pas tout à fait sur le côté.', 'Charge légère, sans élan.', 'Arrête-toi à hauteur d’épaules, ou avant.'],
  },
  deadBug: {
    temps: [1700, 250, 1200, 600], forts: 'abdominaux', legers: '',
    description: 'Un mannequin allongé sur le dos tend un bras et la jambe opposée, puis revient.',
    reperes: ['Le bas du dos reste plaqué au sol.', 'Tends un bras et la jambe opposée, puis change de côté.', 'Expire en tendant, sans te presser.'],
  },
  legCurl: {
    temps: [1100, 400, 1600, 400], forts: 'arrière des cuisses', legers: 'mollets',
    description: 'Un mannequin allongé sur le ventre plie les genoux contre un rouleau, puis redescend.',
    reperes: ['Hanches collées au banc.', 'Plie sans à-coup.', 'Redescends lentement.'],
  },
  rowingMachine: {
    temps: [1100, 400, 1600, 400], forts: 'dos, haut du dos', legers: 'biceps, arrière de l’épaule',
    description: 'Un mannequin assis, poitrine contre un appui, tire deux poignées vers lui.',
    reperes: ['Poitrine contre l’appui.', 'Tire les coudes vers l’arrière.', 'Serre les omoplates, puis reviens lentement.'],
  },
  oiseau: {
    temps: [1100, 400, 1600, 400], forts: 'arrière de l’épaule', legers: 'haut du dos',
    description: 'Un mannequin penché vers l’avant écarte deux haltères légers sur les côtés.',
    reperes: ['Charge légère, dos plat.', 'Écarte les bras, coudes à peine pliés.', 'Descends lentement, sans élan.'],
  },
};
// Même mouvement que le squat, plus léger.
ANIMATIONS.squatTech = { ...ANIMATIONS.squat, planche: 'squat', reperes: ['Charge légère : cherche un geste propre.', ...ANIMATIONS.squat.reperes.slice(0, 2)] };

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
function planche(exo) {
  const cle = ANIMATIONS[exo].planche ?? exo;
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
