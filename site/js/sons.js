// Sons fabriqués par l'appli (aucun fichier) et lecture de musiques choisies dans Fichiers.
let ctx, sortie;
const enveloppe = (t, dur, fort, attaque = .005) => {
  const g = ctx.createGain(); g.connect(sortie);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(fort, t + attaque); g.gain.setValueAtTime(fort, t + Math.max(attaque, dur * .6)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  return g;
};
const cloche = (t, dur, fort) => { const g = ctx.createGain(); g.connect(sortie); g.gain.setValueAtTime(fort, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); return g; };
function onde(g, t, dur, freq, type = 'sine', vers) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  if (vers) o.frequency.linearRampToValueAtTime(vers, t + dur);
  o.connect(g); o.start(t); o.stop(t + dur + .02);
}
const FABRIQUE = {
  bip: t => onde(enveloppe(t, .16, .8), t, .16, 1000),
  grave: t => onde(enveloppe(t, .22, .9), t, .22, 520, 'triangle'),
  double: t => { for (const k of [0, .17]) onde(enveloppe(t + k, .11, .8), t + k, .11, 1250); },
  cloche: t => [[880, .6], [2217, .3], [3520, .15]].forEach(([f, v]) => onde(cloche(t, 1.1, v), t, 1.1, f)),
  gong: t => [[146, .7], [220, .4], [311, .3], [523, .15]].forEach(([f, v]) => onde(cloche(t, 2.4, v), t, 2.4, f, 'triangle')),
  corne: t => { const g = enveloppe(t, .75, .32, .03); for (const f of [233, 294, 349]) onde(g, t, .75, f, 'sawtooth'); },
  sifflet: t => { const g = enveloppe(t, .5, .5, .02); for (let k = 0; k < 10; k++) onde(g, t + k * .05, .045, k % 2 ? 2900 : 2650); },
  montee: t => [523, 659, 784].forEach((f, k) => onde(enveloppe(t + k * .12, .16, .7), t + k * .12, .16, f, 'triangle')),
};

// À appeler pendant un appui : l'iPhone n'autorise le son qu'à ce moment-là.
export function preparer({ volume, seul }) {
  // « transient » : les bips passent par-dessus la musique d'une autre appli. « playback » : son même en mode silencieux, mais coupe l'autre musique.
  try { if (navigator.audioSession) navigator.audioSession.type = seul || !lecteur.paused ? 'playback' : 'transient'; } catch { /* non pris en charge */ }
  if (!ctx) {
    ctx = new (window.AudioContext ?? window.webkitAudioContext)();
    const limite = ctx.createDynamicsCompressor(); limite.connect(ctx.destination);
    sortie = ctx.createGain(); sortie.connect(limite);
  }
  sortie.gain.value = (volume / 100) ** 2 * 1.4;
  if (ctx.state !== 'running') return ctx.resume().catch(() => {});
}
// dansMs : délai avant le son, calé sur l'horloge audio pour rester précis.
export function jouer(nom, dansMs = 0) { if (ctx?.state === 'running') FABRIQUE[nom]?.(ctx.currentTime + Math.max(0, dansMs) / 1000 + .01); }
export const sonBloque = () => !ctx || ctx.state !== 'running';

/* ---------- Musique de l'utilisateur ---------- */
export const lecteur = new Audio();
let pistes = [], rang = 0, prevenir = () => {};
export const musique = () => ({ pistes: pistes.map(p => p.name), rang, joue: !lecteur.paused });
export const surMusique = f => { prevenir = f; };
function charger() { if (lecteur.src) URL.revokeObjectURL(lecteur.src); lecteur.src = URL.createObjectURL(pistes[rang]); }
export function choisirPistes(fichiers) { lecteur.pause(); pistes = [...fichiers]; rang = 0; if (pistes.length) charger(); prevenir(); }
export async function lireOuPause() { if (lecteur.paused) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* idem */ } await lecteur.play(); } else lecteur.pause(); }
export async function changerPiste(pas) { if (!pistes.length) return; rang = (rang + pas + pistes.length) % pistes.length; charger(); await lecteur.play(); }
lecteur.addEventListener('ended', () => changerPiste(1).catch(() => {}));
for (const e of ['play', 'pause']) lecteur.addEventListener(e, () => prevenir());
