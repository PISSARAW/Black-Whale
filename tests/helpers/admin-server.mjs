import { execFileSync } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { createServer } from 'node:https'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// Delete the private directory before the server starts, even if OpenSSL fails.
function loopbackCertificate() {
  const directory = mkdtempSync(join(tmpdir(), 'bw-admin-tls-'))
  const key = join(directory, 'key.pem')
  try {
    const cert = execFileSync(
      'openssl',
      [
        'req',
        '-newkey',
        'rsa:2048',
        '-x509',
        '-nodes',
        '-days',
        '1',
        '-sha256',
        '-keyout',
        key,
        '-subj',
        '/CN=127.0.0.1',
        '-addext',
        'subjectAltName=IP:127.0.0.1',
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] },
    )
    return { key: readFileSync(key), cert }
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

const port = Number(process.env.PORT)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid admin test port')
const host = '127.0.0.1'
process.env.NODE_ENV = 'production'
process.env.ORIGIN = `https://${host}:${port}`
process.env.SESSION_SECRET = randomBytes(32).toString('base64url')

// pnpm executes this helper in apps/admin, alongside the adapter-node build.
const { handler } = await import(pathToFileURL(resolve('build/handler.js')).href)
createServer(loopbackCertificate(), handler).listen(port, host)
