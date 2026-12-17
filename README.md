# Playwright & Stripe Tax — US 5 Tax-Free States QA Fixtures

[![Deterministic Seeds](https://img.shields.io/badge/Fixtures-Deterministic%20Seeds-16a34a)](https://addressqa.com/tax-free-states/)
[![Playwright Ready](https://img.shields.io/badge/E2E-Playwright%20%2B%20Stripe%20Tax-4f46e5)](https://addressqa.com/docs/playwright-checkout-address-fixtures/)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

Runnable Playwright + Node test fixtures for verifying **0% US sales-tax checkout flows, state-border tax transitions, and Northeast leading-zero ZIP regressions** without touching real customer PII — built with [AddressQA](https://addressqa.com/).

## The 5 Checkout Regressions This Suite Catches

| Test Case | Fixture Seed | Address Specimen | What Breaks in Production |
|---|---|---|---|
| **Strict 0% Control (DE)** | `qa-de-zero-01` | Wilmington, `DE 19801` | Baseline 0% state + 0% local sales tax across all 3 Delaware counties |
| **Border Tax Switch (OR ↔ WA)** | `qa-or-border-01` / `qa-wa-border-ctrl` | Portland, `OR 97204` vs Tacoma, `WA 98402` | Stale client-side tax cache when a buyer edits shipping state between 0% Oregon and taxable Washington |
| **Leading-Zero ZIP Guard (NH)** | `qa-nh-zero-01` | Manchester, `NH 03101` | Numeric casting (`Number("03101") → 3101`) or CSV/Excel stripping breaks Stripe Tax & USPS lookup |
| **Borough Local-Tax Caveat (AK)** | `qa-ak-local-01` | Fairbanks, `AK 99701` (0%) vs Juneau, `AK 99801` (5%) | Hardcoding `AK => 0%` fails because Alaska delegates municipal sales tax to boroughs |
| **Resort-District Caveat (MT)** | `qa-mt-resort-01` | Billings, `MT 59101` (0%) vs Big Sky, `MT 59716` (3–4%) | Hardcoding `MT => 0%` misses municipal resort taxes in tourist districts |

## Quick Start

Run the built-in Node 22+ fixture & API parity tests (zero external dependencies required):

```bash
node --test tests/tax-fixtures.test.mjs
```

Use the same deterministic loader directly inside your Playwright checkout specs:

```js
import { test, expect } from '@playwright/test';
import fixtures from './fixtures/stripe-tax-states.json' with { type: 'json' };

test('switches tax cleanly between Portland OR (0%) and Vancouver WA', async ({ page }) => {
  const oregon = fixtures.find((f) => f.stateCode === 'OR');
  await page.goto('/checkout');
  await page.fill('[name="shipping-line1"]', oregon.street);
  await page.fill('[name="shipping-city"]', oregon.city);
  await page.selectOption('[name="shipping-state"]', oregon.stateCode);
  await page.fill('[name="shipping-postal"]', oregon.postalCode);
  await expect(page.getByTestId('sales-tax-amount')).toHaveText('$0.00');
});
```

## Live Edge API Parity

You can also fetch identical seeded fixtures on demand in CI without committing large CSV matrices:

```bash
curl -s "https://addressqa.com/api/v1/fixtures?country=US&state=NH&seed=qa-nh-zero-01&count=1"
```

## Reference Guides

- US 5 Tax-Free States interactive hub & state-by-state caveats: [addressqa.com/tax-free-states/](https://addressqa.com/tax-free-states/)
- State detail generators: [Oregon](https://addressqa.com/states/oregon-address-generator/) · [Delaware](https://addressqa.com/states/delaware-address-generator/) · [New Hampshire](https://addressqa.com/states/new-hampshire-address-generator/) · [Montana](https://addressqa.com/states/montana-address-generator/) · [Alaska](https://addressqa.com/states/alaska-address-generator/)
- Playwright checkout testing guide: [addressqa.com/docs/playwright-checkout-address-fixtures/](https://addressqa.com/docs/playwright-checkout-address-fixtures/)
- Synthetic test persona console: [addressqa.com/identity-generator/](https://addressqa.com/identity-generator/)

## License

MIT. All addresses, NANP `555-01xx` phone numbers, and RFC 2606 emails are 100% synthetic QA test records containing zero real PII.
