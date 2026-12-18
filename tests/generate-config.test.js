const test = require('node:test');
const assert = require('node:assert/strict');
const { buildConfig, render, firstEnv } = require('../scripts/generate-config.js');

test('accepts the original env names', () => {
  const { config, missing } = buildConfig({
    SUPABASE_URL: 'https://a.supabase.co',
    SUPABASE_ANON_KEY: 'public-key',
    WHATSAPP_NUMBER: '9988776655',
  });
  assert.deepEqual(missing, []);
  assert.equal(config.supabaseUrl, 'https://a.supabase.co');
  assert.equal(config.supabaseAnonKey, 'public-key');
  assert.equal(config.whatsappNumber, '9988776655');
});

test('accepts the NEXT_PUBLIC env names including publishable key', () => {
  const { config, missing } = buildConfig({
    NEXT_PUBLIC_SUPABASE_URL: 'https://b.supabase.co',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'sb_publishable_abc',
  });
  assert.deepEqual(missing, []);
  assert.equal(config.supabaseUrl, 'https://b.supabase.co');
  assert.equal(config.supabaseAnonKey, 'sb_publishable_abc');
});

test('accepts NEXT_PUBLIC_SUPABASE_ANON_KEY', () => {
  const { config, missing } = buildConfig({
    NEXT_PUBLIC_SUPABASE_URL: 'https://c.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'legacy-public-key',
  });
  assert.deepEqual(missing, []);
  assert.equal(config.supabaseAnonKey, 'legacy-public-key');
});

test('original env names take precedence over NEXT_PUBLIC names', () => {
  const { config } = buildConfig({
    SUPABASE_URL: 'https://primary.supabase.co',
    NEXT_PUBLIC_SUPABASE_URL: 'https://secondary.supabase.co',
    SUPABASE_ANON_KEY: 'primary-key',
    NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: 'secondary-key',
  });
  assert.equal(config.supabaseUrl, 'https://primary.supabase.co');
  assert.equal(config.supabaseAnonKey, 'primary-key');
});

test('WhatsApp number is optional', () => {
  const { config, missing } = buildConfig({
    SUPABASE_URL: 'https://d.supabase.co',
    SUPABASE_ANON_KEY: 'key',
    WHATSAPP_NUMBER: '',
  });
  assert.deepEqual(missing, []);
  assert.equal(config.whatsappNumber, '');
});

test('reports both missing required values', () => {
  const { missing } = buildConfig({ WHATSAPP_NUMBER: '' });
  assert.equal(missing.length, 2);
  assert.match(missing[0], /SUPABASE_URL/);
  assert.match(missing[1], /SUPABASE_ANON_KEY/);
});

test('escapes angle brackets in rendered config', () => {
  const output = render({ supabaseUrl: '</script>', supabaseAnonKey: 'x', whatsappNumber: '' });
  assert.ok(!output.includes('</script>'));
  assert.match(output, /window\.PTOWN_CONFIG = /);
});

test('ignores blank values and trims whitespace', () => {
  assert.equal(firstEnv({ A: '  ', B: ' value ' }, 'A', 'B'), 'value');
});
