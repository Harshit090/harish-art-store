const buckets = new Map<string, number[]>()

// shortcut: remembered inside one isolate only, move to KV when enquiries are steady
export function rateLimited(ip: string, limit = 5, windowMs = 10 * 60 * 1000) {
  const now = Date.now()
  const recent = (buckets.get(ip) ?? []).filter((time) => now - time < windowMs)
  if (recent.length >= limit) {
    buckets.set(ip, recent)
    return true
  }
  recent.push(now)
  buckets.set(ip, recent)
  return false
}
