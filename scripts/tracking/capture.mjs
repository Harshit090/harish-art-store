import { mkdir, writeFile, readFile } from "node:fs/promises"
import path from "node:path"
import { routes, desktopViewports, mobileViewports, shotName, settle, domContract, contractKey, playwright, base, tracking } from "./lib.mjs"

export async function capture({ refreshContracts = false } = {}) {
  const shotDir = path.join(tracking, "baseline/screenshots")
  await mkdir(shotDir, { recursive: true })
  const { chromium } = await playwright()
  const browser = await chromium.launch()
  const page = await (await browser.newContext()).newPage()
  const contracts = {}
  const shots = []

  async function shoot(kind, viewports) {
    for (const [name, route] of routes) {
      for (const [width, height] of viewports) {
        await page.setViewportSize({ width, height })
        await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 30000 })
        await settle(page)
        const file = shotName(kind, name, width, height)
        await page.screenshot({ path: path.join(shotDir, file), animations: "disabled" })
        contracts[contractKey(name, width, height)] = await domContract(page)
        shots.push(file)
        process.stdout.write(`${file}\n`)
      }
    }
  }

  await shoot("desktop", desktopViewports)
  await shoot("mobile", mobileViewports)

  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(base + "/gallery", { waitUntil: "domcontentloaded" })
  await settle(page)
  const open = page.getByRole("button").filter({ hasText: "Store interior" }).first()
  if (await open.count()) {
    await open.click()
    await page.waitForTimeout(300)
    await page.screenshot({ path: path.join(shotDir, "desktop__gallery__1440x900__lightbox.png"), animations: "disabled" })
    shots.push("desktop__gallery__1440x900__lightbox.png")
    await page.keyboard.press("Escape")
  }

  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(base + "/", { waitUntil: "domcontentloaded" })
  await settle(page)
  const menu = page.getByRole("button", { name: "Menu" })
  if (await menu.count()) {
    await menu.click()
    await page.screenshot({ path: path.join(shotDir, "mobile__home__390x844__menu.png"), animations: "disabled" })
    shots.push("mobile__home__390x844__menu.png")
  }

  await browser.close()
  await writeFile(path.join(tracking, "baseline/dom-contract.json"), JSON.stringify(contracts, null, 2))

  if (refreshContracts) {
    const productsRes = await fetch(`${base}/api/products`)
    const productsBody = await productsRes.json()
    const products = {}
    for (const product of productsBody.products || []) {
      products[product.id] = {
        purchaseMode: product.purchaseMode,
        hasPrice: product.pricePaise != null,
        published: true,
        occasions: product.occasions,
      }
    }
    await writeFile(
      path.join(tracking, "baseline/product-modes.json"),
      JSON.stringify({ count: Object.keys(products).length, products }, null, 2),
    )
    const cases = [
      { case: "create-order no keys", method: "POST", path: "/api/create-order", body: { productId: "detailed-photo-frames", quantity: 1 }, status: 503 },
      { case: "verify no keys", method: "POST", path: "/api/verify-payment", body: { razorpay_order_id: "o", razorpay_payment_id: "p", razorpay_signature: "x" }, status: 503 },
      { case: "webhook no secret", method: "POST", path: "/api/razorpay-webhook", body: { event: "payment.captured" }, status: 503 },
      { case: "invalid phone", method: "POST", path: "/api/lead", body: { phone: "123", occasion: "wedding", interests: [] }, status: 400 },
      { case: "valid phone, no Turnstile secret", method: "POST", path: "/api/lead", body: { phone: "9876543210", occasion: "wedding", interests: [], budget: "", timeline: "", sourcePage: "/contact" }, status: [200, 429], bodyKeys: ["ok", "delivered"] },
      { case: "list", method: "GET", path: "/api/products", status: 200, bodyKeys: ["products"] },
    ]
    const recorded = []
    for (const test of cases) {
      const res = await fetch(`${base}${test.path}`, {
        method: test.method,
        headers: test.body ? { "content-type": "application/json" } : undefined,
        body: test.body ? JSON.stringify(test.body) : undefined,
      })
      recorded.push({ ...test, observed: res.status })
    }
    await writeFile(path.join(tracking, "baseline/api-contract.json"), JSON.stringify({ cases: recorded }, null, 2))
  }

  return { shots: shots.length, contracts: Object.keys(contracts).length }
}

if (process.argv[1] && process.argv[1].endsWith("capture.mjs")) {
  const result = await capture({ refreshContracts: true })
  console.log(result)
  await readFile(path.join(tracking, "baseline/dom-contract.json"))
}
