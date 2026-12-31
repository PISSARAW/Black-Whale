import { once } from 'node:events'
import { createConnection, createServer, type Socket } from 'node:net'

// WebKit's setOffline rejects navigations before dispatching the service
// worker's fetch event. Disconnect this test's own loopback origin instead.
export async function offlineOrigin(baseURL: string) {
  const port = Number(new URL(baseURL).port)
  const sockets = new Set<Socket>()
  const server = createServer((client) => {
    const upstream = createConnection({ host: '127.0.0.1', port })
    sockets.add(client)
    client.on('close', () => {
      sockets.delete(client)
      upstream.destroy()
    })
    client.on('error', () => upstream.destroy())
    upstream.on('error', () => client.destroy())
    upstream.on('close', () => client.destroy())
    client.pipe(upstream).pipe(client)
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const address = server.address()
  if (!address || typeof address === 'string') throw new Error('Missing local game server port')
  return {
    url: 'http://localhost:' + address.port,
    disconnect() {
      if (server.listening) server.close()
      for (const socket of sockets) socket.destroy()
    },
  }
}
