import { createHmac } from 'node:crypto'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('./session-store', async () =>
  (await import('./session-store.fixture')).sessionStoreFixture(),
)

async function loadSession() {
  vi.resetModules()
  return import('./session')
}

const ORIGINAL_ENV = { ...process.env }

beforeEach(() => {
  process.env.NODE_ENV = 'test'
  process.env.ADMIN_PASSWORD = 'correct horse battery staple'
  process.env.SESSION_SECRET = 'a'.repeat(48)
})

afterEach(() => {
  vi.unstubAllEnvs()
  process.env = { ...ORIGINAL_ENV }
  vi.useRealTimers()
})

describe('verifyPassword', () => {
  it('accepts the configured password and refuses anything else', async () => {
    const { verifyPassword } = await loadSession()
    expect(verifyPassword('correct horse battery staple')).toBe(true)
    expect(verifyPassword('correct horse battery stapl')).toBe(false)
    expect(verifyPassword('')).toBe(false)
    expect(verifyPassword('correct horse battery staple ')).toBe(false)
  })
})

describe('createSession / verifySession', () => {
  it('accepts a token it issued itself', async () => {
    const { createSession, verifySession } = await loadSession()
    await expect(verifySession(await createSession())).resolves.toBe(true)
  })

  it('issues a distinct token every time', async () => {
    const { createSession } = await loadSession()
    const tokens = new Set(await Promise.all(Array.from({ length: 20 }, () => createSession())))
    expect(tokens.size).toBe(20)
  })

  it('uses a distinct signature from the previous stateless implementation', async () => {
    const { createSession, verifySession } = await loadSession()
    const [expiresAt, nonce, binding, signature] = (await createSession()).split('.')
    const payload = `${expiresAt}.${nonce}.${binding}`
    const previousSignature = createHmac('sha256', process.env.SESSION_SECRET!)
      .update(payload)
      .digest('base64url')

    expect(signature).not.toBe(previousSignature)
    await expect(verifySession(`${payload}.${previousSignature}`)).resolves.toBe(false)
  })

  it('refuses absent, malformed or truncated values', async () => {
    const { createSession, verifySession } = await loadSession()
    const token = await createSession()
    const values = [undefined, '', 'a.b.c', 'a.b.c.d.e', token.slice(0, -1)]
    values.push(`not-a-number.${token.split('.').slice(1).join('.')}`)
    for (const value of values) await expect(verifySession(value)).resolves.toBe(false)
  })

  it('refuses a token whose signature was replaced', async () => {
    const { createSession, verifySession } = await loadSession()
    const [expiresAt, nonce, binding] = (await createSession()).split('.')
    await expect(verifySession(`${expiresAt}.${nonce}.${binding}.forged`)).resolves.toBe(false)
  })

  it('refuses a token whose payload was edited to extend its life', async () => {
    const { createSession, verifySession } = await loadSession()
    const [expiresAt, nonce, binding, signature] = (await createSession()).split('.')
    const later = String(Number(expiresAt) + 86_400)
    await expect(verifySession(`${later}.${nonce}.${binding}.${signature}`)).resolves.toBe(false)
  })

  it('refuses a token past its expiry', async () => {
    vi.useFakeTimers()
    const { createSession, verifySession } = await loadSession()
    vi.setSystemTime(new Date('2026-12-06T09:30:00Z'))
    const token = await createSession()
    vi.advanceTimersByTime(12 * 60 * 60 * 1000 - 1)
    await expect(verifySession(token)).resolves.toBe(true)
    vi.advanceTimersByTime(1)
    await expect(verifySession(token)).resolves.toBe(false)
  })

  it('refuses a token issued against the previous password', async () => {
    const { createSession, verifySession } = await loadSession()
    const tokens = [await createSession(), await createSession()]

    process.env.ADMIN_PASSWORD = 'a completely different password'
    for (const token of tokens) await expect(verifySession(token)).resolves.toBe(false)
    await expect(verifySession(await createSession())).resolves.toBe(true)
  })

  it('refuses a token signed with a different secret', async () => {
    const { createSession, verifySession } = await loadSession()
    const token = await createSession()

    process.env.SESSION_SECRET = 'b'.repeat(48)
    await expect(verifySession(token)).resolves.toBe(false)
  })

  it('keeps revoked sessions ended after restoring the old credentials', async () => {
    const { createSession, revokeSession, verifySession } = await loadSession()
    const token = await createSession()
    await revokeSession(token)
    vi.stubEnv('ADMIN_PASSWORD', 'a completely different password')
    vi.stubEnv('SESSION_SECRET', 'b'.repeat(48))
    await expect(verifySession(token)).resolves.toBe(false)
    vi.unstubAllEnvs()
    await expect(verifySession(token)).resolves.toBe(false)
  })
})

describe('production secrets', () => {
  it('refuses to run without them, and refuses weak ones', async () => {
    process.env.NODE_ENV = 'production'
    delete process.env.SESSION_SECRET
    const { createSession } = await loadSession()
    await expect(createSession()).rejects.toThrow(/SESSION_SECRET is required/)

    process.env.SESSION_SECRET = 'too-short'
    const short = await loadSession()
    await expect(short.createSession()).rejects.toThrow(/at least 32 characters/)

    process.env.SESSION_SECRET = 'a'.repeat(48)
    process.env.ADMIN_PASSWORD = 'short'
    const weak = await loadSession()
    await expect(weak.createSession()).rejects.toThrow(/at least 12 characters/)
  })
})

describe('sessionCookieOptions', () => {
  it('keeps the cookie out of scripts and off cross-site requests', async () => {
    const { sessionCookieOptions } = await loadSession()
    expect(sessionCookieOptions.httpOnly).toBe(true)
    expect(sessionCookieOptions.sameSite).toBe('strict')
    expect(sessionCookieOptions.path).toBe('/')
  })

  it('marks the cookie secure in production', async () => {
    process.env.NODE_ENV = 'production'
    const { sessionCookieOptions } = await loadSession()
    expect(sessionCookieOptions.secure).toBe(true)
  })
})
