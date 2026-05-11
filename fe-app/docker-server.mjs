import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { join, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = fileURLToPath(new URL('.', import.meta.url))
const PORT = process.env.PORT || 3001
const CLIENT_DIR = join(__dirname, '../client')

const MIME = {
  '.js': 'application/javascript',
  '.mjs': 'application/javascript',
  '.css': 'text/css',
  '.html': 'text/html; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.svg': 'image/svg+xml',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain',
  '.webmanifest': 'application/manifest+json',
}

function tryServeStatic(urlPath, res) {
  try {
    const filePath = join(CLIENT_DIR, urlPath)
    const stat = statSync(filePath)
    if (!stat.isFile()) return false
    res.writeHead(200, {
      'Content-Type': MIME[extname(filePath)] || 'application/octet-stream',
      'Content-Length': stat.size,
    })
    createReadStream(filePath).pipe(res)
    return true
  } catch {
    return false
  }
}

const { default: ssrEntry } = await import('./handler.js')

const server = createServer(async (nodeReq, nodeRes) => {
  try {
    const url = new URL(nodeReq.url, `http://${nodeReq.headers.host || 'localhost'}`)

    if (tryServeStatic(url.pathname, nodeRes)) return

    const headers = new Headers()
    for (const [k, v] of Object.entries(nodeReq.headers)) {
      if (v != null) Array.isArray(v) ? v.forEach(vi => headers.append(k, vi)) : headers.set(k, v)
    }

    const init = { method: nodeReq.method, headers }
    if (!['GET', 'HEAD'].includes(nodeReq.method)) {
      const chunks = []
      for await (const chunk of nodeReq) chunks.push(chunk)
      init.body = Buffer.concat(chunks)
    }

    const response = await ssrEntry.fetch(new Request(url.toString(), init))

    nodeRes.statusCode = response.status
    response.headers.forEach((v, k) => nodeRes.setHeader(k, v))

    if (response.body) {
      const reader = response.body.getReader()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        nodeRes.write(value)
      }
    }
    nodeRes.end()
  } catch (err) {
    console.error(err)
    if (!nodeRes.headersSent) nodeRes.writeHead(500, { 'Content-Type': 'text/plain' })
    nodeRes.end('Internal Server Error')
  }
})

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Server listening on http://0.0.0.0:${PORT}`)
})
