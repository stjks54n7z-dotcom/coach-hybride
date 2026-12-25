// Minuteur de WOD : modes, déroulé et instants des sons. Fonctions pures.
import { duree } from './calculs.js';

const d = (cle, nom, min, max, defaut, pas = 5, aide) => ({ cle, nom, type: 'duree', min, max, defaut, pas, aide });
const n = (cle, nom, max, defaut) => ({ cle, nom, type: 'nombre', min: 1, max, defaut, pas: 1 });
export const MODES = {
  fortime: { nom: 'For Time', but: 'Finir le plus vite possible. Le temps monte.', tours: true, champs: [d('limite', 'Temps limite', 0, 7200, 1200, 60, '0 = sans limite')] },
  amrap: { nom: 'AMRAP', but: 'Le plus de tours possible dans le temps donné.', tours: true, champs: [d('duree', 'Durée', 5, 7200, 720, 60), n('series', 'Nombre de blocs', 20, 1), d('repos', 'Repos entre les blocs', 0, 1800, 60, 15)] },
  emom: { nom: 'EMOM', but: 'Un travail à chaque départ. Le reste du temps, repos.', champs: [d('intervalle', 'Un départ toutes les', 5, 1800, 60, 15), n('tours', 'Nombre de départs', 100, 10)] },
  tabata: { nom: 'Tabata', but: 'Effort et repos qui alternent.', champs: [d('travail', 'Effort', 1, 1800, 20), d('repos', 'Repos', 0, 1800, 10), n('tours', 'Tours', 100, 8), n('series', 'Nombre de blocs', 20, 1), d('reposSeries', 'Repos entre les blocs', 0, 1800, 60, 15)] },
  perso: { nom: 'Personnalisé', but: 'Tes propres intervalles, répétés autant de fois que tu veux.', champs: [n('tours', 'Tours', 100, 3)] },
};
export const BLOCS_DEFAUT = [{ nom: 'Effort', duree: 40, genre: 'travail' }, { nom: 'Repos', duree: 20, genre: 'repos' }];
export const MAX_BLOCS = 30;

const borne = (x, min, max, defaut) => Number.isInteger(x) ? Math.min(max, Math.max(min, x)) : defaut;
export function normaliserConfig(c) {
  if (!c || !Object.hasOwn(MODES, c.mode)) return null;
  const r = { mode: c.mode };
  for (const x of MODES[c.mode].champs) r[x.cle] = borne(c[x.cle], x.min, x.max, x.defaut);
  if (c.mode === 'perso') {
    r.blocs = (Array.isArray(c.blocs) ? c.blocs : BLOCS_DEFAUT).slice(0, MAX_BLOCS)
      .map(b => ({ nom: typeof b?.nom === 'string' ? b.nom.slice(0, 40) : '', duree: borne(b?.duree, 1, 7200, 30), genre: b?.genre === 'repos' ? 'repos' : 'travail' }));
    if (!r.blocs.length) r.blocs = BLOCS_DEFAUT.map(b => ({ ...b }));
  }
  return r;
}
export const configDefaut = mode => normaliserConfig({ mode });

/* ---------- Réglages gardés avec les autres (donc dans la sauvegarde) ---------- */
export const SONS = { bip: 'Bip', grave: 'Bip grave', double: 'Double bip', cloche: 'Cloche', gong: 'Gong', corne: 'Corne', sifflet: 'Sifflet', montee: 'Montée', aucun: 'Aucun' };
export const MOMENTS = { compte: 'Décompte 3, 2, 1', depart: "Départ de l'effort", repos: 'Début du repos', dix: '10 dernières secondes', fin: 'Fin du WOD' };
export const minuteurDefaut = () => ({ prepa: 10, volume: 80, seul: false, sons: { compte: 'bip', depart: 'corne', repos: 'cloche', dix: 'aucun', fin: 'gong' }, derniers: {}, favoris: [] });
export function normaliserMinuteur(m) {
  const r = minuteurDefaut();
  if (!m || typeof m !== 'object') return r;
  r.prepa = borne(m.prepa, 0, 60, r.prepa); r.volume = borne(m.volume, 0, 100, r.volume); r.seul = m.seul === true;
  for (const k of Object.keys(MOMENTS)) if (Object.hasOwn(SONS, m.sons?.[k])) r.sons[k] = m.sons[k];
  for (const k of Object.keys(MODES)) { const c = normaliserConfig(m.derniers?.[k]); if (c?.mode === k) r.derniers[k] = c; }
  r.favoris = (Array.isArray(m.favoris) ? m.favoris : []).slice(0, 50).map(f => ({ nom: typeof f?.nom === 'string' ? f.nom.slice(0, 40) : '', config: normaliserConfig(f?.config) })).filter(f => f.nom && f.config);
  return r;
}

/* ---------- Déroulé ---------- */
// Phases : { genre: 'prepa' | 'travail' | 'repos', duree en s, nom, repere, monte }
export function phases(c, prepa = 0) {
  const l = prepa ? [{ genre: 'prepa', duree: prepa, nom: 'Prépare-toi', repere: '' }] : [];
  const mettre = (genre, s, nom, repere = '', monte = false) => { if (s > 0) l.push({ genre, duree: s, nom, repere, monte }); };
  if (c.mode === 'fortime') mettre('travail', c.limite || Infinity, 'For Time', c.limite ? `Limite ${duree(c.limite)}` : '', true);
  if (c.mode === 'amrap') for (let s = 1; s <= c.series; s++) {
    mettre('travail', c.duree, 'AMRAP', c.series > 1 ? `Bloc ${s} sur ${c.series}` : '');
    if (s < c.series) mettre('repos', c.repos, 'Repos', `Bloc ${s + 1} ensuite`);
  }
  if (c.mode === 'emom') for (let t = 1; t <= c.tours; t++) mettre('travail', c.intervalle, 'EMOM', `Départ ${t} sur ${c.tours}`);
  if (c.mode === 'tabata') for (let s = 1; s <= c.series; s++) {
    const bloc = c.series > 1 ? `, bloc ${s} sur ${c.series}` : '';
    for (let t = 1; t <= c.tours; t++) { mettre('travail', c.travail, 'Effort', `Tour ${t} sur ${c.tours}${bloc}`); if (t < c.tours) mettre('repos', c.repos, 'Repos', `Tour ${t} sur ${c.tours}${bloc}`); }
    if (s < c.series) mettre('repos', c.reposSeries || c.repos, 'Repos', `Bloc ${s + 1} ensuite`);
  }
  if (c.mode === 'perso') for (let t = 1; t <= c.tours; t++) for (const b of c.blocs) mettre(b.genre, b.duree, b.nom || (b.genre === 'repos' ? 'Repos' : 'Effort'), `Tour ${t} sur ${c.tours}`);
  return l;
}
export const dureeTotale = c => phases(c).reduce((s, p) => s + p.duree, 0);

export function resume(c) {
  const x = duree;
  return {
    fortime: () => c.limite ? `Limite ${x(c.limite)}` : 'Sans limite',
    amrap: () => `${c.series > 1 ? `${c.series} x ` : ''}${x(c.duree)}${c.series > 1 && c.repos ? `, repos ${x(c.repos)}` : ''}`,
    emom: () => `${c.tours} x ${x(c.intervalle)}`,
    tabata: () => `${c.series > 1 ? `${c.series} blocs de ` : ''}${c.tours} x ${x(c.travail)} / ${x(c.repos)}`,
    perso: () => `${c.tours} x ${c.blocs.length} intervalle${c.blocs.length > 1 ? 's' : ''}`,
  }[c.mode]();
}

// Où en est-on après « ms » millisecondes ?
export function situer(l, ms) {
  let debut = 0;
  for (let i = 0; i < l.length; i++) {
    const long = l[i].duree * 1000;
    if (ms < debut + long) return { i, phase: l[i], ecoule: ms - debut, reste: debut + long - ms, fini: false };
    debut += long;
  }
  return { i: l.length, phase: null, ecoule: 0, reste: 0, fini: true, total: debut };
}
// Instants des sons, en ms depuis le départ.
export function signaux(l) {
  const r = [];
  let t = 0;
  l.forEach((p, i) => {
    if (p.genre !== 'prepa') r.push({ ms: t, son: p.genre === 'repos' ? 'repos' : 'depart' });
    const fin = t + p.duree * 1000;
    if (Number.isFinite(fin)) {
      if (p.genre === 'travail' && p.duree > 20) r.push({ ms: fin - 10000, son: 'dix' });
      for (const s of [3, 2, 1]) if (p.duree > s) r.push({ ms: fin - s * 1000, son: 'compte' });
      if (i === l.length - 1) r.push({ ms: fin, son: 'fin' });
    }
    t = fin;
  });
  return r;
}
// Temps écoulé, pauses déduites. L'heure de départ suffit : rien à compter pendant que l'appli est fermée.
export const ecoule = (e, maintenant) => (e.finLe ?? e.pauseLe ?? maintenant) - e.debut - e.pause;
