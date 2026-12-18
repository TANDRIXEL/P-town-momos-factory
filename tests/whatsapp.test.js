const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'whatsapp.js'), 'utf8');

function load(config = {}, entries = []) {
  const elements = entries.map(({ text, href, label }) => {
    const labelNode = label === undefined ? null : { textContent: label };
    return {
      dataset: { whatsappText: text || '' },
      href: href || '',
      labelNode,
      querySelector(selector) {
        return selector === '[data-whatsapp-number]' ? labelNode : null;
      },
    };
  });

  const sandbox = {
    window: { PTOWN_CONFIG: config },
    document: {
      readyState: 'complete',
      querySelectorAll(selector) {
        if (selector === '[data-whatsapp-number]') return elements.map((element) => element.labelNode).filter(Boolean);
        return elements;
      },
      addEventListener: () => {},
    },
  };
  vm.runInNewContext(source, sandbox);
  return { api: sandbox.window.PTOWN_WHATSAPP, elements };
}

test('uses the canonical business number by default', () => {
  const { api } = load();

  assert.equal(api.number, '918857029826');
  assert.equal(api.formatNumber(), '+91 88570 29826');
  assert.equal(api.link('Hi'), 'https://wa.me/918857029826?text=Hi');
});

test('normalizes a configured 10-digit number and rewrites CTAs', () => {
  const { api, elements } = load({ whatsappNumber: '8857029826' }, [{ text: 'Hello there' }]);
  const expected = 'https://wa.me/918857029826?text=Hello%20there';

  assert.equal(api.number, '918857029826');
  assert.equal(api.link('Hello there'), expected);
  assert.equal(elements[0].href, expected);
});

test('accepts a formatted configured number and updates the visible number', () => {
  const { api, elements } = load(
    { whatsappNumber: '+91 99999 88888' },
    [{ label: '+91 88570 29826' }],
  );

  assert.equal(api.number, '919999988888');
  assert.equal(elements[0].href, 'https://wa.me/919999988888');
  assert.equal(elements[0].labelNode.textContent, '+91 99999 88888');
});

test('falls back to the canonical number for invalid configuration', () => {
  const { api } = load({ whatsappNumber: '12345' });

  assert.equal(api.number, '918857029826');
});
