import type { Env } from "../env.ts"

export function catalogStorageReady(env: Env) {
  return Boolean(env.MEDIA)
}

export function imageStorageReady(env: Env) {
  return Boolean(env.MEDIA && env.IMAGES)
}