// Hors ligne : tous les fichiers sont copiés à l'installation, puis servis depuis cette copie.
// VERSION est remplacée automatiquement à chaque publication (voir le workflow GitHub).
const VERSION = 'dev';
const PREFIXE = 'coach-hybride-';
const CACHE = PREFIXE + VERSION;
const FICHIERS = [
  './', 'index.html', 'style.css', 'manifest.webmanifest',
  'icones/icone-180.png', 'icones/icone-192.png', 'icones/icone-512.png',
  'js/animations.js', 'js/app.js', 'js/calculs.js', 'js/ecranComposer.js', 'js/ecranImport.js', 'js/ecranMinuteur.js', 'js/ecranProgramme.js', 'js/ecranReglages.js', 'js/ecranSeance.js', 'js/ecranSemaine.js',
  'js/ecranSuivi.js', 'js/graphiques.js', 'js/hevy.js', 'js/programme.js', 'js/sante.js', 'js/santeWorker.js', 'js/sauvegarde.js', 'js/sons.js', 'js/stockage.js', 'js/suiviCalculs.js', 'js/ui.js', 'js/wod.js',
];
// Les images des mouvements sont rangées à part : une mise à jour de l'appli ne les télécharge pas à nouveau.
// Leur empreinte est vérifiée par « npm test », qui donne la nouvelle valeur si une image change.
const IMAGES = PREFIXE + 'mouvements-' + '5e168c63da';
const MOUVEMENTS = [
  'mouvements/squat.webp', 'mouvements/souleve.webp', 'mouvements/haltSol.webp', 'mouvements/couche.webp', 'mouvements/devHalteres.webp',
  'mouvements/rowingHaltere.webp', 'mouvements/elevations.webp', 'mouvements/mollets.webp', 'mouvements/tirage.webp', 'mouvements/fentes.webp',
  'mouvements/landmine.webp', 'mouvements/planche.webp', 'mouvements/roumain.webp', 'mouvements/rowingAssis.webp', 'mouvements/facePull.webp',
  'mouvements/presse.webp', 'mouvements/trapBar.webp', 'mouvements/goblet.webp', 'mouvements/pompes.webp', 'mouvements/rowingPoitrine.webp',
  'mouvements/molletsPresse.webp', 'mouvements/tirageTendus.webp', 'mouvements/monteesBanc.webp', 'mouvements/elevationsOmoplate.webp', 'mouvements/deadBug.webp',
  'mouvements/legCurl.webp', 'mouvements/rowingMachine.webp', 'mouvements/oiseau.webp',
];
async function copierImages() {
  const c = await caches.open(IMAGES);
  for (const f of MOUVEMENTS) if (!await c.match(f)) await c.add(new Request(f, { cache: 'reload' }));
}
self.addEventListener('install', e => e.waitUntil(Promise.all([
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))), copierImages()])));
// La nouvelle version attend le bouton « Mettre à jour ». Seules les copies de fichiers sont supprimées, jamais les données.
self.addEventListener('message', e => { if (e.data === 'activer') self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(l => Promise.all(l.filter(k => k.startsWith(PREFIXE) && k !== CACHE && k !== IMAGES).map(k => caches.delete(k))))));
self.addEventListener('fetch', e => {
  const { request } = e;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(request.url.endsWith('.webp') ? IMAGES : CACHE).then(async c =>
    await c.match(request.mode === 'navigate' ? 'index.html' : request, { ignoreSearch: true }) ?? fetch(request)));
});
