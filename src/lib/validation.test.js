import assert from "node:assert/strict"
import test from "node:test"
import { isIndianMobile, normalizeIndianMobile } from "./validation.js"

test("normalises Indian mobiles", () => {
  assert.equal(normalizeIndianMobile("+91 98765 43210"), "9876543210")
  assert.equal(normalizeIndianMobile("09876543210"), "9876543210")
  assert.equal(isIndianMobile("9876543210"), true)
  assert.equal(isIndianMobile("5876543210"), false)
  assert.equal(isIndianMobile("987654321"), false)
})
