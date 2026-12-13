import type { PagesFunction } from "../../env.ts"
import { activePassword, isAdmin, loadAuth } from "../../lib/admin.js"
import { json } from "../../lib/http.ts"
import { catalogStorageReady, imageStorageReady } from "../../lib/storage.ts"

export const onRequestGet: PagesFunction = async ({ request, env }) => {
  const password = activePassword(await loadAuth(env.MEDIA), env.ADMIN_PASSWORD ?? "")
  const ok = await isAdmin(request.headers.get("cookie"), password)
  return json({
    ok,
    catalogStorage: catalogStorageReady(env),
    imageStorage: imageStorageReady(env),
  })
}
