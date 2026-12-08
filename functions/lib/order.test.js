import assert from "node:assert/strict"
import test from "node:test"
import { orderAmount } from "./order.js"

test("amount is the stored price times a small quantity", () => {
  assert.equal(orderAmount(49900, 1), 49900)
  assert.equal(orderAmount(49900, 2), 99800)
  assert.equal(orderAmount(49900, 6), null)
  assert.equal(orderAmount(50, 1), null)
  assert.equal(orderAmount(49900.5, 1), null)
})
