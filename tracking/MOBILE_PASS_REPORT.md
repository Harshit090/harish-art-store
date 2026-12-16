# Mobile pass report

Date: 2026-12-16. Branch: `mobile-pass`. Tag before the work: `pre-mobile-pass` at `8a49e85`. Nothing was pushed.

Starting state, before any mobile edit: `npm run build` succeeded, `tsc --noEmit` was clean, `npm test` was 24/24. oxlint was already failing on `HorizontalRail.tsx` and was left alone.

## 1. Summary

| Item | Result | Reason |
|---|---|---|
| M-01 Footer jump / CLS | FAILED-REVERTED | Loading min-heights did not get Home, Shop, and Product under CLS 0.1. With them in the build, Home CLS went from 0.404 to 0.535. The classes were removed. |
| M-02 Split GSAP and Lenis off phones | SKIPPED | Those libraries are imported statically by the desktop scroll path. A dynamic import would delay desktop startup. The item says to skip if desktop cannot stay the same. |
| M-03 Faster phone text | SKIPPED | `font-display: swap` is already on the Google Fonts URL. Stopping the render-blocking stylesheet means self-hosting the files. That was out of scope, and `public/_headers` was not to be edited. |
| M-04 Mobile scroll story | FAILED-REVERTED | The sticky stage worked (counter “Occasion 1 of 4”, scene text in the DOM). Home mobile CLS rose from 0.404 to 0.535. The item required no layout shift, so `MobileScrollStory` was removed and Home again uses `ScrollStory`. |
| M-05 Tap targets | APPLIED | Footer links and both contact Back buttons use `max-md:` minimum 44px and wider gaps. Cart was already 44px. |
| M-06 Step fade on phones | APPLIED | Under 768px, `.animate-step` starts at opacity 0.65. The base rule is unchanged. |
| M-07 Landscape phones | APPLIED | Narrow layout also matches landscape and `max-height: 500px`. Measured at 844×390: 1 `h1`, 0 inert panels. At 1024×768: 6 `h1`s and 3 inert panels, same as before. |
| M-08 Safe areas | VERIFY-ONLY | `viewport-fit=cover`, header `env(safe-area-inset-top)`, footer bottom inset, and the WhatsApp inset were already in the baseline. No `100vh` in `src`. |
| M-09 Image attributes | APPLIED | When a slot has a real URL, the img gets dimensions, `sizes`, `decoding="async"`, and lazy loading (hero stays eager). The placeholder div is unchanged when there is no image. |
| M-10 Extra mobile tests | VERIFY-ONLY | WebKit opened Home once. Slow 3G, CPU throttle, 200% zoom, rotation, and the 10-navigation leak check were not run. |

Desktop unchanged: **yes**.

## 2. Desktop safety proof

Final `verify:desktop` after the reverts: every route at 1280×800, 1440×900, 1920×1080, 768×1024, and 1024×768 was **0.000%** pixel difference and the DOM contract matched. Log: `tracking/desktop-verify.json`.

`track:check` passed. `GET /api/products` still matches `product-modes.json` (39 products). API cases: create-order 503, verify 503, webhook 503, bad phone 400, valid phone 200 `{ok, delivered}`, products 200.

Screenshots ignore channel differences of 24 or less so font antialiasing does not fail a 0.2% budget. Shots are the viewport at scroll 0, after fonts and network idle, with animations disabled. That is what made the baseline repeat at 0.000%.

## 3. Transactions proof

No file under `functions/` changed (`git diff` is empty there). Purchase modes are still all `whatsapp`, none priced, 39 published.

`T-LEAD-API` includes `ContactFlow.tsx`. That file’s hash changed because the Back button gained `max-md:` classes. The submit function, payload, validation, and `wa.me` call were not edited. The live contract still returns 400 and 200 as above.

Every other transaction file is the same bytes as `pre-mobile-pass`.

## 4. Mobile results

Lighthouse mobile, simulated, while M-04 was still in the build (then reverted, so these are not the finished tree):

| Page | Before perf | After perf | Before LCP | After LCP | Before CLS | After CLS | Before TBT | After TBT | Before bytes | After bytes |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | 71 | 71 | 3138 | 2953 | 0.404 | 0.535 | 37 | 0 | 316 KB | 316 KB |
| Shop | 68 | 67 | 3592 | 3379 | 0.404 | 0.535 | 0 | 0 | 349 KB | 349 KB |
| Product | 77 | 71 | 3459 | 3432 | 0.236 | 0.382 | 0 | 0 | 282 KB | 312 KB |
| Contact | 94 | 93 | 2818 | 2841 | 0.000 | 0.000 | 0 | 0 | 308 KB | 308 KB |

Targets (Performance ≥ 85, LCP < 2.5s, CLS < 0.1) still fail on Home, Shop, and Product. Contact passes performance and CLS, and misses LCP. A Lighthouse run of the finished tree, after the story revert, was not done.

Main chunk: 454.93 KB before (`index-BBLwwBgp.js`), 455.49 KB after (`index-Zh3LTJIQ.js`). GSAP and Lenis are still in that chunk (M-02 skipped).

Tap targets: audit measured the Terms link at 39×20. Footer links and Back now have `max-md:min-h-11` (44px) and `max-md:min-w-11` on the policy links. Short pages changed in the top viewport because the footer is on screen: not-found 390×844 was 19.376% different, confirmation 390×844 was 7.507%, celebrations 390×844 was 12.375%. Home, gallery, and product tops stayed 0.000% (the footer is below the fold). Shop at 844×390 was 14.036% (narrow layout). Shots: `tracking/mobile-before-after/`.

Landscape proof, taken while the story component was mounted and the narrow rule was already active: 844×390 had 1 `h1` and 0 inert panels. 1024×768 stayed on the desktop track.

WebKit: one launch succeeded in 7.3s and rendered the Home title. The earlier audit hang did not repeat when WebKit was launched on its own.

## 5. Not verified

- Lighthouse on the finished tree after M-01 and M-04 were reverted.
- Slow 3G, CPU 4× and 6×, 200% zoom, rotation mid-scroll, rapid tapping, and 10 route changes for duplicate ScrollTriggers.
- WebKit on shop, product, and contact, and on every mobile viewport.
- A bounding-box measurement of the footer links after the class change (the probe crashed before that read). The pixel diffs on short pages are the evidence that the footer changed.
- Whether a real slot image still matches today’s pixels. The baseline has no real images, so the new img attributes were not in the screenshots.

## 6. Noticed, not changed

- Adding `aria-live` on the contact step title would change the desktop DOM contract. Left as it was.
- Copper and muted contrast (AUD-006) still fails. Deferred on purpose.
- Home and Shop still shift when the catalogue arrives. The spacer attempt made the score worse, so it was removed.
- Google Fonts are still render-blocking. Self-hosting is the fix that does not need a CSP edit.
- `gsap` and `lenis` are still in the main chunk on phones.
- The public footer still links to `/admin` (AUD-020).

## 7. Registry state

19 places, 8 transactions, all `LOCKED`. Deferred audit ids are listed in `tracking/registry.json` and `tracking/REGISTRY.md`. Baseline: 173 screenshots, 171 DOM contracts, 39 product modes.

## 8. Decision needed

The mobile scroll story is the feature phones are missing, and it raised Home CLS from 0.404 to 0.535, so it was reverted. If you want it anyway, send a request id and say the CLS trade is accepted. I would then put `MobileScrollStory` back behind the same narrow gate.

Change-control files: `tracking/`, `scripts/tracking/`, `.cursor/rules/change-control.mdc`, and the `track:*` / `verify:*` scripts in `package.json`.
