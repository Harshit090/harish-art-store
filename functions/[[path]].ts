import type { PagesFunction } from "./env.ts"

// This Wrangler rejects `/* /index.html 200` as a redirect loop, so unknown routes serve the app shell here.
export const onRequest: PagesFunction = async ({ request, next, env }) => {
  const response = await next()
  if (response.status !== 404 || request.method !== "GET") return response
  const { pathname } = new URL(request.url)
  if (pathname.includes(".")) return response
  const url = new URL(request.url)
  url.pathname = "/index.html"
  return env.ASSETS.fetch(new Request(url, request))
}
