import assert from "node:assert/strict"
import test from "node:test"
import { activePassword, beginReset, finishReset } from "./admin.js"

test("a saved password replaces the original one", () => {
  assert.equal(activePassword({ password: "new-secret" }, "old-secret"), "new-secret")
  assert.equal(activePassword({}, "old-secret"), "old-secret")
})

test("a reset link sets the password once", async () => {
  const now = 1_000
  const started = await beginReset({}, now)
  const saved = await finishReset(started.auth, started.token, "long-enough", now + 1000)
  assert.equal("auth" in saved && saved.auth.password, "long-enough")
  const again = await finishReset("auth" in saved ? saved.auth : {}, started.token, "another-one", now + 1000)
  assert.equal("error" in again, true)
})

test("a short or expired reset is refused", async () => {
  const started = await beginReset({}, 1_000)
  const short = await finishReset(started.auth, started.token, "short", 1_500)
  assert.equal("error" in short && short.error, "Use at least 8 characters.")
  const expired = await finishReset(started.auth, started.token, "long-enough", started.auth.resetExp + 1)
  assert.equal("error" in expired && expired.error, "This link has expired. Email a new one.")
})
