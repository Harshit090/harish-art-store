export const imageTypes: readonly string[]
export const maxImageBytes: number

export function imageError(slot: string, type: string, bytes: number, allowed: readonly string[]): string

export function publicUrls(
  manifest: Record<string, { type?: string; updated?: number } | undefined>,
): Record<string, string>
