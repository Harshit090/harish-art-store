import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import test from "node:test"
import { hmacHex, safeEqual } from "./sign.js"

test("hmac matches node crypto", async () => {
  const expected = createHmac("sha256", "secret").update("order_1|pay_1").digest("hex")
  assert.equal(await hmacHex("secret", "order_1|pay_1"), expected)
  assert.notEqual(await hmacHex("secret", "order_1|pay_2"), expected)
})

test("safeEqual rejects mismatches", () => {
  assert.equal(safeEqual("abc", "abc"), true)
  assert.equal(safeEqual("abc", "abd"), false)
  assert.equal(safeEqual("abc", "abcd"), false)
})
