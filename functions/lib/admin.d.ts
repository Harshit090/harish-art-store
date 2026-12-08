export function sessionToken(password: string): Promise<string>
export function readCookie(header: string | null | undefined, name: string): string
export function passwordMatches(given: unknown, expected: string): boolean
export function isAdmin(cookieHeader: string | null | undefined, password: string): Promise<boolean>
export function sessionCookie(token: string, maxAge: number, secure: boolean): string
