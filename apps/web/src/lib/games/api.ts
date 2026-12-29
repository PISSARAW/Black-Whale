import type { Account, Command } from './platform'

export class Failure extends Error {
  constructor(readonly status: number) {
    super(String(status))
  }
}
async function response<T>(request: Promise<Response>): Promise<T> {
  const result = await request
  if (!result.ok) throw new Failure(result.status)
  return result.json()
}
export async function account() {
  return (
    await response<{ profile: Account | null }>(fetch('/hunter/session', { cache: 'no-store' }))
  ).profile
}
export function read<T>(scope: string, params: Record<string, string> = {}) {
  const query = new URLSearchParams({ scope, ...params })
  return response<T>(fetch('/hunter/games?' + query, { cache: 'no-store' }))
}
export function send<T>(id: string, command: Command) {
  return response<T>(
    fetch('/hunter/games', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...command, id }),
    }),
  )
}
