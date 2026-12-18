const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const CANONICAL_WHATSAPP = '918857029826';
const allowedPhones = new Set([CANONICAL_WHATSAPP, CANONICAL_WHATSAPP.slice(2)]);
const ignored = new Set(['.env.example', 'package-lock.json', 'README.md', 'CLIENT-HANDOFF.md', 'RAZORPAY-UI-PLAN.md']);
const ignoredDirs = ['tests/', 'docs/', 'e2e/', 'node_modules/'];
const binaryExt = new Set(['.jpeg', '.jpg', '.png']);
const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).trim().split('\n');
const runtimeFiles = tracked.filter((file) =>
  !ignored.has(file) &&
  !ignoredDirs.some((dir) => file.startsWith(dir)) &&
  !binaryExt.has(file.slice(file.lastIndexOf('.'))));

// Built in pieces so this test does not match its own pattern.
const jwt = new RegExp('ey' + 'J[A-Za-z0-9_-]{20,}');
const publishableKey = /sb_(?:publishable|secret)_[A-Za-z0-9_-]{10,}/;
const supabaseUrl = /https:\/\/[a-z0-9-]+\.supabase\.co/;
const phoneLike = /(?<!\d)(?:\+?91[\s-]?)?\d{5}[\s-]?\d{5}(?!\d)/g;

function sourceOf(file) {
  return fs.readFileSync(file, 'utf8');
}

test('guard patterns detect a hardcoded key, URL and wrong number', () => {
  assert.equal(jwt.test('eyJ' + 'a'.repeat(21)), true);
  assert.equal(publishableKey.test('sb_publishable_' + 'a'.repeat(12)), true);
  assert.equal(supabaseUrl.test('https://abc.supabase.co'), true);
  assert.equal([...'wa.me/919999988888'.matchAll(phoneLike)].length, 1);
});

test('runtime files contain no committed Supabase URL or key', () => {
  const offenders = runtimeFiles.filter((file) => {
    const source = sourceOf(file);
    return jwt.test(source) || publishableKey.test(source) || supabaseUrl.test(source);
  });
  assert.deepEqual(offenders, []);
});

test('business phone numbers in runtime files use only the canonical fallback', () => {
  const offenders = [];
  for (const file of runtimeFiles) {
    for (const match of sourceOf(file).matchAll(phoneLike)) {
      const digits = match[0].replace(/\D/g, '');
      if (!allowedPhones.has(digits)) offenders.push(`${file}: ${match[0]}`);
    }
  }
  assert.deepEqual(offenders, []);
});
