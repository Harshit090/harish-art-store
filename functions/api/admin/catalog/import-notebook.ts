import type { PagesFunction } from "../../../env.ts"
import { importNotebook } from "../../../lib/catalog.ts"

export const onRequestPost: PagesFunction = ({ request, env }) => importNotebook(request, env)