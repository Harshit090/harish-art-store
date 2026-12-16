import { mkdir, writeFile, copyFile, readdir } from "node:fs/promises"
import path from "node:path"
import { tracking } from "./lib.mjs"
import { writeRegistry } from "./registry-build.mjs"
import { capture } from "./capture.mjs"

await mkdir(path.join(tracking, "baseline/screenshots"), { recursive: true })
await mkdir(path.join(tracking, "mobile-before-after"), { recursive: true })
writeRegistry()
const result = await capture({ refreshContracts: true })
const shots = await readdir(path.join(tracking, "baseline/screenshots"))
for (const name of shots) {
  if (!name.startsWith("mobile__")) continue
  const afterName = name.replace(/^mobile__/, "").replace(/\.png$/, "__before.png")
  await copyFile(path.join(tracking, "baseline/screenshots", name), path.join(tracking, "mobile-before-after", afterName))
}
await writeFile(
  path.join(tracking, "CHANGE_LOG.md"),
  `# Change log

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
`,
)
console.log(JSON.stringify({ ...result, copied: shots.filter((name) => name.startsWith("mobile__")).length }))
