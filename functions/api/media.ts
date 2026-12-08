import type { PagesFunction } from "../env.ts"
import { mediaList } from "../lib/images.ts"

export const onRequestGet: PagesFunction = ({ env }) => mediaList(env)
