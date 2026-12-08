import type { PagesFunction } from "../../env.ts"
import { isAdmin } from "../../lib/admin.js"
import { json } from "../../lib/http.ts"

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  return json({ ok: await isAdmin(request.headers.get("cookie"), env.ADMIN_PASSWORD ?? "") })
}
