const test = require('node:test');
const assert = require('node:assert');
const { validateTitle } = require('../validate');

test('valid title accept hota hai aur trim hota hai', () => {
  const r = validateTitle('  Jenkins setup karo  ');
  assert.strictEqual(r.ok, true);
  assert.strictEqual(r.value, 'Jenkins setup karo');
});

test('khali title reject hota hai', () => {
  assert.strictEqual(validateTitle('   ').ok, false);
});

test('text ke ilawa kuch reject hota hai', () => {
  assert.strictEqual(validateTitle(123).ok, false);
  assert.strictEqual(validateTitle(undefined).ok, false);
});

test('bohat lamba title reject hota hai', () => {
  assert.strictEqual(validateTitle('a'.repeat(101)).ok, false);
});
