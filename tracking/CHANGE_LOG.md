# Change log

## CHG-000 | 2026-12-16 | baseline captured
- Requested by: mobile-pass prompt, Step 2
- Registry items touched: none (snapshot only)
- Locked items touched without being named in the request? No
- Scope: SHARED-RISK
- Files changed: tracking/ only
- Before: no registry
- After: places, transactions, desktop and mobile screenshots, DOM and API contracts
- Transactions affected: None
- Desktop check: baseline is the reference
- Mobile check: baseline is the reference
- Rollback: git checkout pre-mobile-pass
- Status: APPLIED

## CHG-001 | 2026-12-16 | Reserve mobile space while the catalogue loads
- Requested by: M-01 (AUD-005) "Stop the footer jumping while the page loads"
- Registry items touched: P-HOME, P-SHOP, P-PRODUCT
- Locked items touched without being named in the request? No
- Scope: SHARED-RISK
- Files changed: src/pages/Home.tsx, src/pages/Shop.tsx, src/pages/Product.tsx
- Before: a short loading line, then the catalogue, which pushed the footer
- After: under 768px the loading state and the empty home rail keep a min-height. Loaded markup is the same height as before once products arrive.
- Transactions affected: None
- Desktop check: pending verify:desktop
- Mobile check: pending Lighthouse CLS
- Rollback: revert the three page files
- Status: FAILED-REVERTED
- Revert reason: after the change, Lighthouse mobile CLS was Home 0.535 (was 0.404), Shop 0.287 (was 0.404), Product 0.000 (was 0.236). The target was under 0.1 on all three. The min-height classes were removed.

## CHG-002 | 2026-12-16 | Mobile scroll story
- Requested by: M-04 "Mobile scroll story"
- Registry items touched: P-HOME, P-HOME-STORY
- Locked items touched without being named in the request? No
- Scope: MOBILE-ONLY
- Files changed: src/components/gallery/MobileScrollStory.tsx, src/pages/Home.tsx
- Before: phones got the stacked ScrollStory
- After: under the narrow layout, a sticky image stage and in-order scene text. Reduced motion still uses the stacked ScrollStory. Desktop still uses ScrollStory.
- Transactions affected: None
- Desktop check: pending verify:desktop
- Mobile check: pending screenshots
- Rollback: delete MobileScrollStory.tsx and restore Home.tsx story calls
- Status: FAILED-REVERTED
- Revert reason: Lighthouse mobile CLS rose from 0.404 to 0.535 on Home with the sticky stage in place. The item required no layout shift. Desktop ScrollStory was restored.

## CHG-003 | 2026-12-16 | Mobile tap targets
- Requested by: M-05 (AUD-016)
- Registry items touched: P-FOOTER, P-CONTACT
- Locked items touched without being named in the request? No
- Scope: MOBILE-ONLY
- Files changed: src/components/layout/Footer.tsx, src/components/contact/ContactFlow.tsx
- Before: footer links about 39×20 and Back had no minimum size
- After: max-md min height 44px and at least 8px of gap. Desktop classes do not apply at 768 and up.
- Transactions affected: T-LEAD-API file hash only (button class). Submit payload, validation, and wa.me call are unchanged.
- Desktop check: pending verify:desktop
- Mobile check: pending
- Rollback: revert Footer.tsx and ContactFlow.tsx class names
- Status: APPLIED

## CHG-004 | 2026-12-16 | Mobile step fade starts visible
- Requested by: M-06 (AUD-015)
- Registry items touched: P-LAYOUT
- Locked items touched without being named in the request? No
- Scope: MOBILE-ONLY
- Files changed: src/styles/index.css
- Before: .animate-step faded in from opacity 0 over 700ms at every width
- After: under 768px the step animation starts at opacity 0.65. The base rule is unchanged. aria-live was not added, because it would change the desktop DOM contract.
- Transactions affected: None
- Desktop check: pending verify:desktop
- Mobile check: pending
- Rollback: remove the max-width 767px block and mobile-step keyframes
- Status: APPLIED

## CHG-005 | 2026-12-16 | Short landscape uses the narrow layout
- Requested by: M-07 (AUD-012)
- Registry items touched: P-BROWSE
- Locked items touched without being named in the request? No
- Scope: MOBILE-ONLY
- Files changed: src/hooks/useMediaQuery.ts
- Before: narrow meant max-width 767px only, so 844×390 mounted three panels
- After: also narrow when landscape and max-height 500px. Tablets at 768×1024 and 1024×768 do not match.
- Transactions affected: None
- Desktop check: pending verify:desktop
- Mobile check: pending 844×390
- Rollback: restore the previous matchMedia string
- Status: APPLIED

## CHG-006 | 2026-12-16 | Real images can declare size and lazy loading
- Requested by: M-09
- Registry items touched: P-PLACEHOLDER
- Locked items touched without being named in the request? No
- Scope: SHARED-RISK
- Files changed: src/components/ui/Placeholder.tsx
- Before: an uploaded slot image was an img with src, alt, and class
- After: that img also has width, height, sizes, decoding, and loading. Hero is eager. The placeholder div, used when there is no image, is unchanged.
- Transactions affected: None
- Desktop check: pending verify:desktop
- Mobile check: pending
- Rollback: restore the previous img element
- Status: APPLIED
