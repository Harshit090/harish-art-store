export function sessionToken(password: string): Promise<string>
export function readCookie(header: string | null | undefined, name: string): string
export function passwordMatches(given: unknown, expected: string): boolean
export function isAdmin(cookieHeader: string | null | undefined, password: string): Promise<boolean>
export function sessionCookie(token: string, maxAge: number, secure: boolean): string

export type AuthRecord = { password?: string; resetHash?: string; resetExp?: number }

export function activePassword(auth: AuthRecord | null | undefined, fallback: string): string
export function loadAuth(kv: { get(key: string): Promise<string | null> } | undefined): Promise<AuthRecord>
export function writeAuth(kv: { put(key: string, value: string): Promise<unknown> }, auth: AuthRecord): Promise<void>
export function hashToken(token: string): Promise<string>
export function freshToken(): string
export function beginReset(auth: AuthRecord, now: number): Promise<{ token: string; auth: AuthRecord }>
export function finishReset(
  auth: AuthRecord | null | undefined,
  token: unknown,
  next: unknown,
  now: number,
): Promise<{ error: string } | { auth: AuthRecord }>
