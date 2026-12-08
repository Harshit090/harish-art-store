import type { PagesFunction } from "../../env.ts"
import { sessionCookie } from "../../lib/admin.js"
import { json } from "../../lib/http.ts"

export const onRequestPost: PagesFunction = ({ request }) => {
  const secure = new URL(request.url).protocol === "https:"
  return json({ ok: true }, 200, { "set-cookie": sessionCookie("", 0, secure) })
}
