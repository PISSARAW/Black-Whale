import { get, createServer } from 'node:http'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'

// WebKit's offline emulation can abort navigations before dispatching a service
// worker fetch. Disconnect a private origin instead, keeping the browser online.
export async function offlineOrigin(baseURL: string) {
  const upstream = new URL(baseURL)
  if (!['localhost', '127.0.0.1'].includes(upstream.hostname))
    throw Error('Local test server required')
  const server = createServer((request, response) => {
    const target = new URL(request.url!, upstream)
    if (request.method !== 'GET' || target.origin !== upstream.origin) {
      response.writeHead(403).end()
      return
    }
    get(target, (source) => {
      response.writeHead(source.statusCode!, source.headers)
      source.pipe(response)
    }).on('error', () => response.destroy())
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const { port } = server.address() as AddressInfo
  function disconnect() {
    if (!server.listening) return
    server.close()
    server.closeAllConnections()
  }
  return { origin: 'http://localhost:' + port, disconnect }
}
