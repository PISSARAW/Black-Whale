import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { storeAdminSession, hasAdminSession, deleteAdminSession } from './session-store'

export const ADMIN_SESSION_COOKIE = 'bw_admin_session'
const SESSION_TTL_SECONDS = 12 * 60 * 60
const MIN_SESSION_SECRET_LENGTH = 32
const MIN_ADMIN_PASSWORD_LENGTH = 12

function requiredSecret(name: 'ADMIN_PASSWORD' | 'SESSION_SECRET'): string {
  const value = process.env[name]
  if (process.env.NODE_ENV === 'production') {
    if (!value) throw new Error(`${name} is required in production`)
    if (name === 'SESSION_SECRET' && value.length < MIN_SESSION_SECRET_LENGTH) {
      throw new Error(
        `SESSION_SECRET must contain at least ${MIN_SESSION_SECRET_LENGTH} characters in production`,
      )
    }
    if (name === 'ADMIN_PASSWORD' && value.length < MIN_ADMIN_PASSWORD_LENGTH) {
      throw new Error(
        `ADMIN_PASSWORD must contain at least ${MIN_ADMIN_PASSWORD_LENGTH} characters in production`,
      )
    }
    return value
  }
  if (value) return value
  return name === 'ADMIN_PASSWORD' ? 'admin' : 'development-session-secret'
}

/**
 * Both sides are hashed before the comparison: `timingSafeEqual` refuses
 * buffers of different lengths, and comparing lengths first would leak the
 * secret's length through response timing. A fixed-length digest hides it.
 */
function equal(left: string, right: string): boolean {
  const leftDigest = createHash('sha256').update(left).digest()
  const rightDigest = createHash('sha256').update(right).digest()
  return timingSafeEqual(leftDigest, rightDigest)
}

/**
 * Sessions carry a binding to the current admin password, so rotating
 * ADMIN_PASSWORD invalidates every cookie issued beforehand. Without it a
 * stolen cookie stays valid for its full 12h TTL even after the credential it
 * was issued against has been changed.
 */
function passwordBinding(): string {
  return createHmac('sha256', requiredSecret('SESSION_SECRET'))
    .update(`pwd:${requiredSecret('ADMIN_PASSWORD')}`)
    .digest('base64url')
    .slice(0, 16)
}

function signature(payload: string): string {
  // An older admin process must never accept a token issued with server-side revocation.
  return createHmac('sha256', requiredSecret('SESSION_SECRET'))
    .update('admin-session:v2:')
    .update(payload)
    .digest('base64url')
}

export function verifyPassword(password: string): boolean {
  return equal(password, requiredSecret('ADMIN_PASSWORD'))
}

function sessionHash(value: string): string {
  return createHash('sha256').update(value).digest('hex')
}

export async function createSession(): Promise<string> {
  const now = new Date()
  const expiresAt = Math.floor(now.getTime() / 1000) + SESSION_TTL_SECONDS
  // The nonce makes every issued token distinct, so a valid cookie can never be
  // derived from a predictable value such as the expiry timestamp alone.
  const nonce = randomBytes(18).toString('base64url')
  const payload = `${expiresAt}.${nonce}.${passwordBinding()}`
  const value = `${payload}.${signature(payload)}`
  await storeAdminSession({ id: sessionHash(value), expiresAt: new Date(expiresAt * 1000) }, now)
  return value
}

function validCookie(value: string | undefined): value is string {
  if (!value) return false
  const parts = value.split('.')
  if (parts.length !== 4) return false
  const [expiresAt, nonce, binding, suppliedSignature] = parts as [string, string, string, string]
  if (!expiresAt || !nonce || !binding || !suppliedSignature) return false
  if (!/^\d+$/.test(expiresAt)) return false
  if (Number(expiresAt) <= Math.floor(Date.now() / 1000)) return false
  if (!equal(binding, passwordBinding())) return false
  return equal(suppliedSignature, signature(`${expiresAt}.${nonce}.${binding}`))
}

export async function verifySession(value: string | undefined): Promise<boolean> {
  return validCookie(value) && (await hasAdminSession(sessionHash(value), new Date()))
}

export async function revokeSession(value: string | undefined): Promise<void> {
  if (validCookie(value)) await deleteAdminSession(sessionHash(value))
}

export const sessionCookieOptions = {
  path: '/',
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: SESSION_TTL_SECONDS,
}
