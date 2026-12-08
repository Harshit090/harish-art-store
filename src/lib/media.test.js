import assert from "node:assert/strict"
import test from "node:test"
import { imageError, publicUrls } from "./media.js"

const allowed = ["hero"]

test("image uploads only accept a known section and a photo file", () => {
  assert.equal(imageError("nope", "image/jpeg", 10, allowed), "That section is not on the page.")
  assert.equal(imageError("hero", "image/gif", 10, allowed), "Use a JPEG, PNG, WebP, or AVIF.")
  assert.equal(imageError("hero", "image/jpeg", 0, allowed), "That file is empty.")
  assert.equal(imageError("hero", "image/jpeg", 10, allowed), "")
})

test("a saved photo is served from its section address", () => {
  assert.deepEqual(publicUrls({ hero: { type: "image/jpeg", updated: 5 }, blank: {} }), {
    hero: "/api/media-file/hero?v=5",
  })
})
