import * as W from './wod.js';
import { duree } from './calculs.js';
import { etat, changerReglages, noterMeta } from './stockage.js';
import { html, avis, icone, aller, demander } from './ui.js';
import { preparer, jouer, sonBloque, musique, surMusique, choisirPistes, lireOuPause, changerPiste, lecteur } from './sons.js';

const reg = () => etat.reglages.minuteur;
const garder = m => changerReglages({ minuteur: { ...reg(), ...m } });
let brouillon = null;

/* ---------- Réglage d'un mode ---------- */
function champ({ cle, nom, type, pas, aide }, valeur, prefixe = '') {
  const id = `${prefixe}${cle}`, b = (s, t) => html`<button type="button" class="pas-rond" id="${id}${s}" data-act="pas" data-v="${id}|${s}${pas}" aria-label="${s === '-' ? 'Diminuer' : 'Augmenter'} : ${nom}">${t}</button>`;
  return html`<div class="champ" role="group" aria-label="${nom}"><span class="etiquette">${nom}${aide ? html` <span class="doux petit-texte">(${aide})</span>` : ''}</span><div class="reglette">${b('-', '−')}
    ${type === 'duree' ? html`<input id="${id}.m" type="text" inputmode="numeric" value="${Math.floor(valeur / 60)}" aria-label="${nom}, minutes" data-change="saisir"><span aria-hidden="true">:</span><input id="${id}.s" type="text" inputmode="numeric" value="${String(valeur % 60).padStart(2, '0')}" aria-label="${nom}, secondes" data-change="saisir">`
      : html`<input id="${id}.n" type="text" inputmode="numeric" value="${valeur}" aria-label="${nom}" data-change="saisir">`}${b('+', '+')}</div></div>`;
}
const total = c => { const t = W.dureeTotale(c); return Number.isFinite(t) ? `Durée totale : ${duree(t)}` : 'Le temps monte jusqu’à ce que tu touches Terminé.'; };

function vueReglage(mode) {
  if (brouillon?.mode !== mode) brouillon = structuredClone(reg().derniers[mode] ?? W.configDefaut(mode));
  const c = brouillon, m = W.MODES[mode];
  return html`<header class="entete"><a class="retour" href="#minuteur">${icone('gauche')}Minuteur</a><h1>${m.nom}</h1><p>${m.but}</p></header><div class="contenu">
    ${mode === 'perso' ? html`${c.blocs.map((b, i) => html`<section class="carte bloc-${b.genre}"><div class="ligne entre"><h2>Intervalle ${i + 1}</h2><div class="rangee">
        <button class="bouton petit secondaire" id="haut-${i}" data-act="monter" data-v="${i}" aria-label="Monter l'intervalle ${i + 1}" ${i ? '' : html`disabled`}>↑</button><button class="bouton petit secondaire" data-act="retirer" data-v="${i}" aria-label="Retirer l'intervalle ${i + 1}" ${c.blocs.length > 1 ? '' : html`disabled`}>Retirer</button></div></div>
      <div class="segments" role="group" aria-label="Genre">${[['travail', 'Effort'], ['repos', 'Repos']].map(([g, t]) => html`<button id="g-${i}-${g}" aria-pressed="${String(b.genre === g)}" data-act="genre" data-v="${i}|${g}">${t}</button>`)}</div>
      <div class="champ"><label for="nom-${i}">Nom</label><input id="nom-${i}" type="text" maxlength="40" value="${b.nom}" data-change="nommer" data-i="${i}" placeholder="Burpees, corde…"></div>
      ${champ({ cle: 'duree', nom: 'Durée', type: 'duree', pas: 5 }, b.duree, `${i}~`)}</section>`)}
      <button class="bouton secondaire" data-act="ajouter">Ajouter un intervalle</button>` : ''}
    <section class="carte">${m.champs.map(x => champ(x, c[x.cle]))}</section>
    <p><strong>${total(c)}</strong></p>
    <button class="bouton large grand" data-act="demarrer">Démarrer</button>
    <div class="champ"><label for="nom-favori">Garder ce minuteur</label><div class="ligne"><input id="nom-favori" type="text" maxlength="40" placeholder="Nom du WOD"><button class="bouton secondaire" data-act="favori">Garder</button></div></div></div>`;
}

/* ---------- Accueil du minuteur ---------- */
const lignesMusique = () => { const m = musique(); return m.pistes.length ? html`<p>${m.rang + 1} sur ${m.pistes.length} : <strong>${m.pistes[m.rang]}</strong></p>
  <div class="rangee"><button class="bouton petit secondaire" data-act="piste" data-v="-1" aria-label="Morceau précédent">Précédent</button><button class="bouton petit" data-act="lire">${m.joue ? 'Pause' : 'Lire'}</button><button class="bouton petit secondaire" data-act="piste" data-v="1" aria-label="Morceau suivant">Suivant</button></div>` : ''; };
function accueil() {
  const r = reg(), c = etat.meta.wod;
  return html`<header class="entete"><h1>Minuteur</h1><p>Pour un WOD ou des intervalles, en dehors du programme.</p></header><div class="contenu">
    ${c ? html`<a class="bouton large" href="#minuteur/marche">Revenir au minuteur en cours</a>` : ''}
    <div class="modes">${Object.entries(W.MODES).map(([k, m]) => html`<a class="carte" href="#minuteur/${k}"><h2>${m.nom}</h2><p class="doux petit-texte">${W.resume(r.derniers[k] ?? W.configDefaut(k))}</p></a>`)}</div>
    ${r.favoris.length ? html`<section class="carte"><h2>Mes minuteurs</h2><ul class="liste">${r.favoris.map((f, i) => html`<li><div class="item"><span><strong>${f.nom}</strong><br><span class="doux petit-texte">${W.MODES[f.config.mode].nom}, ${W.resume(f.config)}</span></span><span class="ligne"><button class="bouton petit" data-act="ouvrir" data-v="${i}" aria-label="Ouvrir ${f.nom}">Ouvrir</button><button class="bouton petit secondaire" data-act="oublier" data-v="${i}" aria-label="Supprimer ${f.nom}">×</button></span></div></li>`)}</ul></section>` : ''}
    <section class="carte"><h2>Musique</h2>
      <p><strong>Avec une appli de musique :</strong> lance ta musique, puis reviens ici. Les bips passent par-dessus.</p>
      <div class="rangee"><a class="bouton petit secondaire" href="music://">Apple Music</a><a class="bouton petit secondaire" href="spotify://">Spotify</a><a class="bouton petit secondaire" href="deezer://">Deezer</a></div>
      <div class="champ"><label for="pistes">Ou des morceaux rangés dans Fichiers</label><input type="file" id="pistes" accept="audio/*" multiple data-change="pistes"><p class="doux petit-texte">À choisir à chaque ouverture de l'appli. Les titres Apple Music et Spotify sont protégés : ils se lisent dans leur appli.</p></div>
      <div id="musique">${lignesMusique()}</div></section>
    <section class="carte"><h2>Sons</h2>
      ${Object.entries(W.MOMENTS).map(([k, nom]) => html`<div class="champ"><label for="son-${k}">${nom}</label><div class="ligne"><select id="son-${k}" data-change="son" data-k="${k}">${Object.entries(W.SONS).map(([s, t]) => html`<option value="${s}" ${r.sons[k] === s ? html`selected` : ''}>${t}</option>`)}</select><button class="bouton petit secondaire" data-act="ecouter" data-v="${k}" aria-label="Écouter : ${nom}">Écouter</button></div></div>`)}
      <div class="champ"><label for="volume">Volume des bips</label><input type="range" id="volume" min="0" max="100" step="5" value="${r.volume}" data-change="volume"></div>
      <label class="option" for="seul"><input type="checkbox" id="seul" data-change="seul" ${r.seul ? html`checked` : ''}><span>Bips même en mode silencieux</span></label><p class="doux petit-texte">Dans ce cas, la musique d'une autre appli peut s'arrêter. Sinon, pense à désactiver le mode silencieux de l'iPhone.</p>
      <div class="champ"><label for="prepa">Préparation avant le départ</label><select id="prepa" data-change="prepa">${[0, 3, 5, 10, 15, 20, 30, 60].map(s => html`<option value="${s}" ${r.prepa === s ? html`selected` : ''}>${s ? `${s} s` : 'Aucune'}</option>`)}</select></div></section></div>`;
}

/* ---------- Minuteur en marche ---------- */
let cours = null, horloge, veille = null, dernier = 0;
const COULEURS = { prepa: 'prepa', travail: 'travail', repos: 'repos' };
function ouvrirCours() {
  const e = etat.meta.wod;
  if (!e) return null;
  if (cours?.e !== e) { const l = W.phases(e.config, e.prepa); cours = { e, l, sons: W.signaux(l) }; dernier = W.ecoule(e, Date.now()); }
  return cours;
}
function marche() {
  const c = ouvrirCours();
  if (!c) return html`<div class="contenu"><p>Aucun minuteur en cours. <a href="#minuteur">Choisir un mode</a></p></div>`;
  const m = W.MODES[c.e.config.mode];
  setTimeout(battre);
  return html`<div class="wod" id="wod"><p class="wod-mode">${m.nom}, ${W.resume(c.e.config)}</p>
    <div class="wod-centre"><p id="wod-nom" aria-live="polite"></p><p id="wod-temps" role="timer"></p><p id="wod-repere"></p><p id="wod-suite"></p></div>
    <div id="wod-tours"></div><p id="wod-son" hidden><button class="wod-bouton" data-act="son_ok">Son coupé par l'iPhone : toucher pour l'activer</button></p>
    <div class="wod-actions" id="wod-actions"></div></div>`;
}
const poser = (id, t) => { const x = document.getElementById(id); if (x && x.textContent !== t) x.textContent = t; };
const total2 = ms => duree(Math.floor(ms / 1000));
function battre() {
  clearTimeout(horloge);
  const c = ouvrirCours();
  if (!c) return;
  const { e, l } = c, t = W.ecoule(e, Date.now()), s = W.situer(l, t), marcheEnCours = !e.pauseLe && !e.finLe;
  // Sons : un peu en avance, calés sur l'horloge audio. Ceux manqués de plus de 0,3 s (écran verrouillé) sont ignorés.
  if (marcheEnCours) {
    const jusque = t + 260;
    for (const x of c.sons) if (x.ms >= dernier && x.ms < jusque && x.ms > t - 300) jouer(reg().sons[x.son], x.ms - t);
    dernier = Math.max(dernier, jusque);
  }
  const fini = s.fini || !!e.finLe, z = document.getElementById('wod');
  document.body.classList.toggle('plein', !!z);
  if (fini && !e.finLe) { e.finLe = e.debut + e.pause + s.total; noterMeta('wod', e).catch(console.error); }
  if (fini || !marcheEnCours) eteindre(); else garderAllume();
  if (z) {
    const p = s.phase, prepa = (l[0]?.genre === 'prepa' ? l[0].duree : 0) * 1000;
    z.className = `wod ${fini ? 'fini' : COULEURS[p.genre]}${e.pauseLe && !fini ? ' pause' : ''}`;
    if (fini) { poser('wod-nom', 'Terminé'); poser('wod-temps', total2(Math.max(0, t - prepa))); poser('wod-repere', 'Temps total'); poser('wod-suite', ''); }
    else {
      poser('wod-nom', e.pauseLe ? 'En pause' : p.nom); poser('wod-repere', p.repere);
      poser('wod-temps', p.monte ? total2(s.ecoule) : duree(Math.ceil(s.reste / 1000)));
      const suite = l[s.i + 1]; poser('wod-suite', suite ? `Ensuite : ${suite.nom}, ${Number.isFinite(suite.duree) ? duree(suite.duree) : 'temps libre'}` : '');
    }
    const compte = W.MODES[e.config.mode].tours, cle = `${fini}|${!!e.pauseLe}|${p?.genre}|${e.tours.length}`;
    if (z.dataset.cle !== cle) {
      z.dataset.cle = cle;
      document.getElementById('wod-tours').innerHTML = compte && (p?.genre !== 'prepa' || fini) ? html`${fini ? '' : html`<button class="wod-tour" id="tour" data-act="tour">Tour fini</button>`}<p>${e.tours.length ? html`<strong>${e.tours.length} tour${e.tours.length > 1 ? 's' : ''}</strong>, le dernier à ${total2(e.tours.at(-1))}` : fini ? '' : 'Touche à chaque tour terminé'}</p>${e.tours.length && !fini ? html`<button class="wod-lien" data-act="annulerTour">Annuler le dernier tour</button>` : ''}` : '';
      document.getElementById('wod-actions').innerHTML = fini ? html`<button class="wod-bouton" data-act="refaire">Refaire</button><button class="wod-bouton" data-act="fermer">Fermer</button>`
        : html`<button class="wod-bouton" id="pause" data-act="pause">${e.pauseLe ? 'Reprendre' : 'Pause'}</button>${e.config.mode === 'fortime' && p.genre !== 'prepa' ? html`<button class="wod-bouton" data-act="terminer">Terminé</button>` : ''}<button class="wod-bouton" data-act="arreter">Arrêter</button>`;
    }
    document.getElementById('wod-son').hidden = !(marcheEnCours && !fini && sonBloque());
  }
  if (marcheEnCours && !fini) horloge = setTimeout(battre, 100);
}
// Écran allumé pendant le WOD, si l'iPhone le permet.
async function garderAllume() { if (veille || document.hidden || !navigator.wakeLock) return; veille = 'demande'; try { const v = await navigator.wakeLock.request('screen'); v.addEventListener('release', () => { if (veille === v) veille = null; }); veille = v; } catch { veille = 'refus'; } }
function eteindre() { if (veille?.release) veille.release().catch(() => {}); veille = null; }
document.addEventListener('visibilitychange', () => { if (!document.hidden && etat.meta.wod) { if (!etat.meta.wod.finLe) Promise.resolve(preparer(reg())).catch(() => {}); if (cours) battre(); } });
surMusique(() => { const z = document.getElementById('musique'); if (z) z.innerHTML = lignesMusique(); });

export const reprendre = () => { if (etat.meta.wod && !etat.meta.wod.finLe) battre(); };
export function rendre([v]) {
  document.body.classList.toggle('plein', v === 'marche' && !!etat.meta.wod);
  return v === 'marche' ? marche() : Object.hasOwn(W.MODES, v ?? '') ? vueReglage(v) : accueil();
}
async function lancer(config, outils) {
  preparer(reg());
  if (etat.meta.wod && !etat.meta.wod.finLe && location.hash !== '#minuteur/marche' && !await demander('Un minuteur tourne déjà', 'Le remplacer par celui-ci ?', [{ valeur: 'oui', texte: 'Remplacer' }])) return;
  await garder({ derniers: { ...reg().derniers, [config.mode]: config } });
  const p = noterMeta('wod', { config: structuredClone(config), prepa: reg().prepa, debut: Date.now(), pause: 0, pauseLe: null, finLe: null, tours: [] });
  cours = null; ouvrirCours(); dernier = 0;
  if (location.hash === '#minuteur/marche') outils.rendre(); else aller('minuteur', 'marche');
  await p;
}
const lire = (id, defaut) => { const t = document.getElementById(id).value.trim(); return /^\d{1,4}$/.test(t) ? +t : t === '' ? 0 : defaut; };
// « 2~duree » : durée de l'intervalle 2 ; sinon, champ du mode.
function cible(id) { const [a, b] = id.split('~'); return b ? { o: brouillon.blocs[a], k: b } : { o: brouillon, k: a }; }
function fixer(id, valeur) { const { o, k } = cible(id); o[k] = valeur; brouillon = W.normaliserConfig(brouillon); }
const noterCours = () => noterMeta('wod', etat.meta.wod);

export const actions = {
  pas(v, { rendre }) { const [id, d] = v.split('|'), { o, k } = cible(id); fixer(id, o[k] + Number(d)); rendre(); },
  saisir(c, { rendre }) { const [id, u] = c.id.split('.'), { o, k } = cible(id); fixer(id, u === 'n' ? lire(c.id, o[k]) : lire(`${id}.m`, 0) * 60 + lire(`${id}.s`, 0)); rendre(); },
  nommer(c) { brouillon.blocs[c.dataset.i].nom = c.value.trim(); },
  genre(v, { rendre }) { const [i, g] = v.split('|'), b = brouillon.blocs[i]; if (['Effort', 'Repos', ''].includes(b.nom)) b.nom = g === 'repos' ? 'Repos' : 'Effort'; b.genre = g; rendre(); },
  ajouter(_, { rendre }) { if (brouillon.blocs.length >= W.MAX_BLOCS) { avis(`${W.MAX_BLOCS} intervalles au maximum.`); return; } brouillon.blocs.push({ ...brouillon.blocs.at(-1) }); rendre(); },
  retirer(v, { rendre }) { brouillon.blocs.splice(v, 1); rendre(); },
  monter(v, { rendre }) { const l = brouillon.blocs; [l[v - 1], l[v]] = [l[v], l[v - 1]]; rendre(); },
  demarrer: (_, o) => lancer(brouillon, o),
  async favori(_, { rendre }) {
    const nom = document.getElementById('nom-favori').value.trim();
    if (!nom) { avis('Donne un nom à ce minuteur.'); return; }
    await garder({ favoris: [...reg().favoris.filter(f => f.nom !== nom), { nom, config: brouillon }] }); avis('Minuteur gardé.'); rendre();
  },
  ouvrir(v) { brouillon = structuredClone(reg().favoris[v].config); aller('minuteur', brouillon.mode); },
  async oublier(v, { rendre }) { const f = reg().favoris[v]; if (!await demander(`Supprimer « ${f.nom} » ?`, '', [{ valeur: 'oui', texte: 'Supprimer', classe: 'danger' }])) return; await garder({ favoris: reg().favoris.filter((_, i) => i !== +v) }); rendre(); },
  async son(c) { const p = preparer(reg()); await garder({ sons: { ...reg().sons, [c.dataset.k]: c.value } }); await p; jouer(c.value); },
  async ecouter(k) { await preparer(reg()); jouer(reg().sons[k]); },
  async volume(c) { await garder({ volume: +c.value }); await preparer(reg()); jouer(reg().sons.compte); },
  async seul(c) { await garder({ seul: c.checked }); await preparer(reg()); jouer('bip'); },
  async prepa(c) { await garder({ prepa: +c.value }); },
  pistes(c) { choisirPistes(c.files); },
  async lire() { await lireOuPause(); },
  async piste(v) { await changerPiste(+v); },
  async son_ok() { await preparer(reg()); battre(); },
  async pause() {
    const e = etat.meta.wod, t = Date.now();
    if (e.finLe) return;
    if (e.pauseLe) { e.pause += t - e.pauseLe; e.pauseLe = null; dernier = W.ecoule(e, t); preparer(reg()); } else e.pauseLe = t;
    battre(); await noterCours();
  },
  async tour() { const e = etat.meta.wod, prepa = (cours.l[0].genre === 'prepa' ? cours.l[0].duree : 0) * 1000; if (e.finLe) return; e.tours.push(W.ecoule(e, Date.now()) - prepa); battre(); await noterCours(); },
  async annulerTour() { etat.meta.wod.tours.pop(); battre(); await noterCours(); },
  async terminer() { const e = etat.meta.wod; e.finLe = e.pauseLe ?? Date.now(); e.pauseLe = null; jouer(reg().sons.fin); battre(); await noterCours(); },
  async arreter() {
    if (!await demander('Arrêter le minuteur ?', 'Le temps et les tours seront perdus.', [{ valeur: 'oui', texte: 'Arrêter', classe: 'danger' }], 'Continuer')) return;
    await fermer();
  },
  refaire: (_, o) => lancer(etat.meta.wod.config, o),
  fermer,
};
async function fermer() { clearTimeout(horloge); eteindre(); cours = null; const mode = etat.meta.wod?.config.mode; await noterMeta('wod', null); delete etat.meta.wod; aller('minuteur', mode ?? ''); }
