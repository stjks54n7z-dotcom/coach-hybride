import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ANIMATIONS, position, numeroImage } from '../site/js/animations.js';
import { EXERCICES } from '../site/js/programme.js';

test('animations : exercices connus, planche présente, cycle complet', () => {
  for (const [cle, a] of Object.entries(ANIMATIONS)) {
    assert.ok(EXERCICES[cle], cle);
    assert.ok(a.description && a.forts && a.reperes.length);
    assert.ok(existsSync(new URL(`../site/mouvements/${cle}.webp`, import.meta.url)), cle);
    const total = a.temps.reduce((x, y) => x + y), vues = new Set();
    for (let ms = 0; ms <= total; ms += 10) vues.add(numeroImage(a.temps, ms));
    assert.deepEqual([...vues].sort((x, y) => x - y), Array.from({ length: 20 }, (_, i) => i));
    assert.equal(position(a.temps, a.temps[0]), 1);
  }
});
