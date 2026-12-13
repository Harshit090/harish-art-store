import type { PagesFunction } from "../../env.ts"
import { saveCatalog } from "../../lib/catalog.ts"

export const onRequestPut: PagesFunction = ({ request, env }) => saveCatalog(request, env)