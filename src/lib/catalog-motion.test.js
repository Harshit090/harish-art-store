import assert from "node:assert/strict"
import test from "node:test"
import { afterClose, closedPanel, pickProduct } from "./catalog-motion.js"

const row = ["a", "b", "c"]

test("same row slides the open strip toward the new product", () => {
  const open = { ...closedPanel(), openId: "a", rowKey: "a|b|c" }
  const next = pickProduct(open, "c", row, false)
  assert.equal(next.mode, "slide")
  assert.equal(next.openId, "c")
  assert.equal(next.leavingId, "a")
  assert.equal(next.dir, 1)
  const back = pickProduct(open, "a", row, false)
  assert.equal(back.mode, "shut")
  assert.equal(back.pendingId, "")
})

test("a different row closes before the next strip is chosen", () => {
  const open = { ...closedPanel(), openId: "a", rowKey: "a|b|c" }
  const next = pickProduct(open, "d", ["d"], false)
  assert.equal(next.mode, "shut")
  assert.equal(next.pendingId, "d")
  assert.equal(next.openId, "a")
  const risen = afterClose(next)
  assert.equal(risen.mode, "rise")
  assert.equal(risen.openId, "d")
  assert.equal(afterClose(pickProduct(open, "a", row, false)).mode, "idle")
})
