import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixtures = JSON.parse(
  fs.readFileSync(path.join(__dirname, '..', 'fixtures', 'stripe-tax-states.json'), 'utf8')
);

test('covers all 5 US zero-statewide-sales-tax states plus WA border control', () => {
  const codes = new Set(fixtures.map((f) => f.stateCode));
  for (const required of ['DE', 'OR', 'NH', 'MT', 'AK', 'WA']) {
    assert.ok(codes.has(required), `Missing fixture state: ${required}`);
  }
});

test('preserves New Hampshire leading-zero 5-digit string ZIP (03101)', () => {
  const nh = fixtures.find((f) => f.stateCode === 'NH');
  assert.ok(nh, 'NH fixture missing');
  assert.equal(typeof nh.postalCode, 'string', 'ZIP must stay string, never cast to number');
  assert.match(nh.postalCode, /^0\d{4}$/, `Expected leading-zero 5-digit ZIP, got ${nh.postalCode}`);
});

test('uses only regulator-reserved NANP 555-01xx phone ranges & RFC 2606 email domains', () => {
  for (const f of fixtures) {
    assert.match(f.phone, /555-01\d{2}/, `Unsafe non-reserved phone for ${f.stateCode}: ${f.phone}`);
    assert.match(f.email, /(@example\.(com|org|net)|\.(test|example|invalid))$/, `Non-RFC2606 email for ${f.stateCode}: ${f.email}`);
  }
});

test('explicitly documents local municipal/resort tax caveats for AK and MT', () => {
  const ak = fixtures.find((f) => f.stateCode === 'AK');
  const mt = fixtures.find((f) => f.stateCode === 'MT');
  assert.equal(ak.hasLocalTaxCaveat, true);
  assert.equal(mt.hasLocalTaxCaveat, true);
  assert.equal(fixtures.find((f) => f.stateCode === 'DE').hasLocalTaxCaveat, false);
});
