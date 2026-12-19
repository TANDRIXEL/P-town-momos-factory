const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sandbox = { window: {} };
vm.runInNewContext(
  fs.readFileSync(path.join(__dirname, '..', 'menu-catalog.js'), 'utf8'),
  sandbox,
);
const { merge } = sandbox.window.PTownMenuCatalog;

test('merge falls back to the local catalog when Supabase is empty', () => {
  const items = merge([]);
  assert.equal(items.length, 13);
  assert.ok(items.every((item) => item.name && Number.isFinite(item.price) && item.photo?.src));
  assert.equal(merge(undefined).length, 13);
});

test('merge enriches a Supabase row with a photo without changing its data', () => {
  const [item] = merge([{
    id: 42,
    name: 'Chicken Fried Momos',
    price: 120,
    category: 'Fried',
    vegetarian: false,
  }]);

  assert.equal(item.id, 42);
  assert.equal(item.name, 'Chicken Fried Momos');
  assert.equal(item.price, 120);
  assert.equal(item.category, 'Fried');
  assert.equal(item.vegetarian, false);
  assert.equal(item.photo.src, 'assets/dishes/CHICKEN-FRY-MOMOS-100-.jpeg');
});

test('merge matches catalog aliases and appends missing local dishes', () => {
  const items = merge([{ id: 7, name: 'Schezwan Fried Momos', price: 130 }]);

  assert.equal(items[0].photo.src, 'assets/dishes/VEG-SZECHUAN-MOMOS-140-.jpeg');
  assert.equal(items.length, 13);
  assert.equal(items.filter((item) => item.name === 'Schezwan Fried Momos').length, 1);
  assert.ok(items.some((item) => item.name === 'Chicken Kurkure Momos'));
});
