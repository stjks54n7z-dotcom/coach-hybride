import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ANIMATIONS, position, image, imageFixe } from '../site/js/animations.js';
import { EXERCICES } from '../site/js/programme.js';

test('animations : exercices connus, dessins valides sur tout le cycle', () => {
  for (const [cle, a] of Object.entries(ANIMATIONS)) {
    assert.ok(EXERCICES[cle], cle);
    assert.ok(a.description && a.reperes.length);
    const total = a.temps.reduce((x, y) => x + y);
    for (let ms = 0; ms <= total; ms += 50) assert.doesNotMatch(image(cle, ms), /NaN|undefined|Infinity/);
    assert.equal(position(a.temps, 0), 0);
    assert.equal(position(a.temps, a.temps[0]), 1);
    assert.doesNotMatch(imageFixe(cle), /NaN/);
  }
});
