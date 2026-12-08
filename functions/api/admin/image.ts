import type { PagesFunction } from "../../env.ts"
import { clearImage, saveImage } from "../../lib/images.ts"

export const onRequestPost: PagesFunction = ({ request, env }) => saveImage(request, env)
export const onRequestDelete: PagesFunction = ({ request, env }) => clearImage(request, env)
