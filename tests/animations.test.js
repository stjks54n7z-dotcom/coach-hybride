import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { ANIMATIONS, position, numeroImage } from '../site/js/animations.js';
import { EXERCICES } from '../site/js/programme.js';

test('animations : exercices connus, planche présente, cycle complet', () => {
  for (const [cle, a] of Object.entries(ANIMATIONS)) {
    assert.ok(EXERCICES[cle], cle);
    assert.ok(a.description && a.forts && a.reperes.length);
    assert.ok(existsSync(new URL(`../site/mouvements/${a.planche ?? cle}.webp`, import.meta.url)), cle);
    const total = a.temps.reduce((x, y) => x + y), vues = new Set();
    for (let ms = 0; ms <= total; ms += 10) vues.add(numeroImage(a.temps, ms));
    assert.deepEqual([...vues].sort((x, y) => x - y), Array.from({ length: 20 }, (_, i) => i));
    assert.equal(position(a.temps, a.temps[0]), 1);
  }
});
test('animations : tous les exercices en ont une', () => assert.deepEqual(Object.keys(ANIMATIONS).sort(), Object.keys(EXERCICES).sort()));
test("animations : l'empreinte des images est à jour dans sw.js", () => {
  const d = new URL('../site/mouvements/', import.meta.url), h = createHash('sha256');
  for (const f of readdirSync(d).sort()) h.update(f).update(readFileSync(new URL(f, d)));
  const e = h.digest('hex').slice(0, 10);
  assert.ok(readFileSync(new URL('../site/sw.js', import.meta.url), 'utf8').includes(`'${e}'`), `dans site/sw.js, mettre l'empreinte ${e}`);
});
