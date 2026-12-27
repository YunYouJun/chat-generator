// node scripts/check-routes.mjs [https://chat.yunyoujun.cn]
import { readdir, readFile } from 'node:fs/promises'
import process from 'node:process'

const base = new URL(process.argv[2] ?? 'http://127.0.0.1:3000')
const local = base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname)
if ((!local && base.protocol !== 'https:') || base.href !== `${base.origin}/`)
  throw new Error('Pass an HTTPS origin or a local development origin, without a path or query.')

const toc = JSON.parse(await readFile(new URL('../packages/datasets/toc.json', import.meta.url), 'utf8'))
const pages = await readdir(new URL('../app/pages/', import.meta.url))
const paths = [
  ...pages.filter(name => name.endsWith('.vue') && name !== 'index.vue').map(name => `/${name.slice(0, -4)}`),
  ...toc.map(({ id }) => `/dataset/${encodeURIComponent(id)}`),
]
const routes = ['/', ...paths.flatMap(path => [path, `${path}/`]), '/user?meQQ=0&sheQQ=0']
const checks = [
  ...routes.map(path => ({ path, mime: 'text/html', body: /id="__nuxt"/ })),
  { path: '/favicon.svg', mime: 'image/svg+xml', body: /<svg\b/ },
  { path: '/robots.txt', mime: 'text/plain', body: /^User-agent:/im },
]

async function check({ path, mime, body }) {
  const target = new URL(path, base)
  const signal = AbortSignal.timeout(15000)
  let url = target
  for (let hops = 0; hops < 3; hops++) {
    const response = await fetch(url, { redirect: 'manual', signal })
    const content = await response.text()
    const location = response.headers.get('location')
    if (location && [301, 302, 303, 307, 308].includes(response.status)) {
      url = new URL(location, url)
      // Accept slash normalization, but never a redirect to home or a lost share query.
      if (url.origin !== target.origin || url.pathname.replace(/\/$/, '') !== target.pathname.replace(/\/$/, '') || url.search !== target.search)
        throw new Error(`Unexpected redirect to ${url.pathname}${url.search}`)
      continue
    }

    // EdgeOne can send the correct SPA shell with an HTTP 404.
    const type = response.headers.get('content-type')?.split(';')[0]
    if (response.status !== 200 || type !== mime)
      throw new Error(`HTTP ${response.status}, ${type ?? 'missing content-type'}`)
    if (!body.test(content))
      throw new Error(`Unexpected ${mime} content`)
    return
  }
  throw new Error('Too many redirects')
}

let failed = 0
for (let i = 0; i < checks.length; i += 3) {
  await Promise.all(checks.slice(i, i + 3).map(async (entry) => {
    try {
      await check(entry)
    }
    catch (error) {
      failed++
      console.error(`FAIL ${entry.path} — ${error.message}`, error.cause?.code ?? '')
    }
  }))
}
console.log(`${base.origin} — ${checks.length - failed}/${checks.length} passed (${routes.length} page URLs, ${checks.length - routes.length} assets)`)
if (failed)
  process.exitCode = 1
