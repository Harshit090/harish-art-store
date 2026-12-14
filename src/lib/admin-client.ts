export async function readAdminJson(res: Response) {
  try {
    return (await res.json()) as {
      ok?: boolean
      error?: string
      mailed?: boolean
      catalogStorage?: boolean
      imageStorage?: boolean
    }
  } catch {
    return {}
  }
}

export function fetchAdminSession() {
  return fetch("/api/admin/session").then(readAdminJson)
}