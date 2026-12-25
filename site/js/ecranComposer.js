// Choix des exercices de chaque séance : retirer, ajouter, déplacer, créer.
import * as C from './calculs.js';
import * as P from './programme.js';
import { etat, changerReglages } from './stockage.js';
import { html, avis, icone, demander } from './ui.js';

const cles = t => C.compositionDe(t, etat.reglages);
const changer = (t, l) => changerReglages({ composition: { ...etat.reglages.composition, [t]: l } });
const nomDe = c => P.EXERCICES[c].nom;

// Exercices que l'on peut encore ajouter, les siens en premier.
export function menuExercices(dejaLa) {
  const siens = etat.reglages.persos.filter(p => !p.cache).map(p => p.cle), autres = Object.keys(P.EXERCICES).filter(c => !P.estPerso(c)).sort((a, b) => nomDe(a).localeCompare(nomDe(b), 'fr'));
  const options = l => l.filter(c => !dejaLa.includes(c)).map(c => html`<option value="${c}">${nomDe(c)}</option>`);
  return html`<div class="champ"><label for="choix-exo">Exercice à ajouter</label><select id="choix-exo"><option value="">Choisir…</option>${siens.length ? html`<optgroup label="Mes exercices">${options(siens)}</optgroup>` : ''}<optgroup label="Exercices de l'appli">${options(autres)}</optgroup></select></div>`;
}

export function rendre([type]) {
  if (!Object.hasOwn(P.COMPOSITION, type ?? '')) type = 'A';
  const l = cles(type), siens = etat.reglages.persos.filter(p => !p.cache);
  return html`<header class="entete"><a class="retour" href="#programme">${icone('gauche')}Programme</a><h1>Mes exercices</h1><p>Les changements valent pour toutes les semaines.</p></header><div class="contenu">
    <div class="segments" role="group" aria-label="Séance">${Object.keys(P.COMPOSITION).map(t => html`<a href="#composer/${t}" ${t === type ? html`aria-current="true"` : ''}>Séance ${t}</a>`)}</div>
    <section class="carte ${type}"><h2>${P.SEANCES[type].nom}</h2><ul class="liste">${l.map((c, i) => html`<li><div class="item"><span>${nomDe(c)}</span><span class="ligne">
      <button class="bouton petit secondaire" id="monter-${c}" data-act="monter" data-v="${type}|${i}" aria-label="Monter ${nomDe(c)}" ${i ? '' : html`disabled`}>↑</button><button class="bouton petit secondaire" data-act="retirer" data-v="${type}|${i}" aria-label="Retirer ${nomDe(c)}" ${l.length > 1 ? '' : html`disabled`}>Retirer</button></span></div></li>`)}</ul>
      ${menuExercices(l)}<button class="bouton secondaire" data-act="ajouter" data-v="${type}">Ajouter à la séance ${type}</button>
      ${etat.reglages.composition[type] ? html`<button class="bouton secondaire" data-act="origine" data-v="${type}">Revenir aux exercices prévus</button>` : ''}
      <p class="doux petit-texte">Ce qui est déjà noté reste dans ton historique, même si tu retires un exercice.</p></section>
    <section class="carte"><h2>Créer un exercice</h2><form class="pile" data-envoi="creer"><input type="hidden" name="type" value="${type}">
      <div class="champ"><label for="p-nom">Nom</label><input id="p-nom" name="nom" type="text" maxlength="60" autocomplete="off"></div>
      <div class="champ"><label for="p-unite">Charge</label><select id="p-unite" name="unite"><option value="libre">Une charge en kg</option><option value="paire">Deux haltères</option><option value="aucune">Sans charge</option></select></div>
      <div class="champ"><label for="p-duree">Compter en</label><select id="p-duree" name="duree"><option value="">Reps</option><option value="1">Secondes</option></select></div>
      <div class="grille2"><div class="champ"><label for="p-min">De</label><input id="p-min" name="min" type="text" inputmode="numeric" value="8"></div><div class="champ"><label for="p-max">à</label><input id="p-max" name="max" type="text" inputmode="numeric" value="12"></div></div>
      <button class="bouton">Créer et ajouter à la séance ${type}</button></form>
      ${siens.length ? html`<ul class="liste">${siens.map(p => html`<li><div class="item"><span>${p.nom}</span><button class="bouton petit secondaire" data-act="supprimer" data-v="${p.cle}" aria-label="Supprimer ${p.nom}">Supprimer</button></div></li>`)}</ul>` : ''}</section></div>`;
}

export const actions = {
  async monter(v, { rendre }) { const [t, i] = v.split('|'), l = [...cles(t)]; [l[i - 1], l[i]] = [l[i], l[i - 1]]; await changer(t, l); rendre(); },
  async retirer(v, { rendre }) { const [t, i] = v.split('|'), l = [...cles(t)], [c] = l.splice(i, 1); await changer(t, l); avis(`${nomDe(c)} : retiré.`); rendre(); },
  async ajouter(t, { rendre }) { const c = document.getElementById('choix-exo').value; if (!c) { avis('Choisis un exercice.'); return; } if (cles(t).length >= P.MAX_EXERCICES) { avis(`${P.MAX_EXERCICES} exercices au maximum.`); return; } await changer(t, [...cles(t), c]); avis(`${nomDe(c)} : ajouté.`); rendre(); },
  async origine(t, { rendre }) { const c = { ...etat.reglages.composition }; delete c[t]; await changerReglages({ composition: c }); rendre(); },
  async creer(f, { rendre }) {
    const nom = f.get('nom').trim(), min = C.lireNombre(f.get('min')), max = C.lireNombre(f.get('max')), t = f.get('type');
    if (!nom) { avis("Donne un nom à l'exercice."); return; }
    if (Object.keys(P.EXERCICES).some(c => nomDe(c).toLowerCase() === nom.toLowerCase() && !etat.reglages.persos.find(p => p.cle === c)?.cache)) { avis('Cet exercice existe déjà.'); return; }
    if (![min, max].every(n => Number.isInteger(n) && n >= 1 && n <= 600) || max < min) { avis('Vérifie les deux nombres, par exemple de 8 à 12.'); return; }
    if (cles(t).length >= P.MAX_EXERCICES) { avis(`${P.MAX_EXERCICES} exercices au maximum.`); return; }
    const cle = `perso-${Date.now().toString(36)}`;
    await changerReglages({ persos: [...etat.reglages.persos, { cle, nom, unite: f.get('unite'), duree: !!f.get('duree'), reps: [min, max] }] });
    await changer(t, [...cles(t), cle]); avis(`${nom} : créé et ajouté.`); rendre();
  },
  // Masqué, jamais effacé : l'historique garde son nom.
  async supprimer(cle, { rendre }) {
    if (!await demander(`Supprimer « ${nomDe(cle)} » ?`, "Il sera retiré de tes séances. Ce qui est déjà noté reste dans l'historique.", [{ valeur: 'oui', texte: 'Supprimer', classe: 'danger' }])) return;
    const composition = {};
    for (const t of Object.keys(etat.reglages.composition)) { const l = cles(t).filter(c => c !== cle); if (l.length) composition[t] = l; }
    await changerReglages({ composition, persos: etat.reglages.persos.map(p => p.cle === cle ? { ...p, cache: true } : p) }); rendre();
  },
};
