import type { PagesFunction } from "../../env.ts"
import { clearProductImage, saveProductImage } from "../../lib/catalog.ts"

export const onRequestPost: PagesFunction = ({ request, env }) => saveProductImage(request, env)
export const onRequestDelete: PagesFunction = ({ request, env }) => clearProductImage(request, env)