// Keeps the site on the device so the walking tour works without a signal.
// Pages come from the network whenever there is one, so a new version is never held back.
const CACHE = 'st-paul-site'
const SHELL = '/'

/** Stores the page and every built file it points to, then drops files from older versions. */
async function store(page) {
  const cache = await caches.open(CACHE)
  const html = await page.clone().text()
  const files = new Set(html.match(/\/(?:assets\/[^"']+|favicon\.svg)/g))
  for (const css of [...files].filter((file) => file.endsWith('.css'))) {
    const text = await (await fetch(css)).text()
    for (const [, font] of text.matchAll(/url\(["']?(\/assets\/[^"')]+\.woff2)/g)) files.add(font)
  }
  const held = new Set((await cache.keys()).map(({ url }) => new URL(url).pathname))
  await cache.addAll([...files].filter((file) => !held.has(file)))
  await cache.put(SHELL, page)
  for (const path of held) if (path !== SHELL && !files.has(path)) await cache.delete(path)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    fetch(SHELL, { cache: 'no-cache' }).then((page) => {
      if (!page.ok) throw new Error(`The site answered ${page.status}`)
      return store(page)
    }),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((page) => {
          // Every address serves the same page, so any good one refreshes the stored copy.
          if (page.ok && page.headers.get('content-type')?.includes('text/html')) {
            event.waitUntil(store(page.clone()).catch(() => undefined))
          }
          return page
        })
        .catch(async () => (await caches.match(SHELL, { ignoreVary: true })) ?? Response.error()),
    )
  } else if (url.pathname.startsWith('/assets/') || url.pathname === '/favicon.svg') {
    // The stored copy is the same whoever asks, so a Vary header must not hide it.
    event.respondWith(caches.match(request, { ignoreVary: true }).then((held) => held ?? fetch(request)))
  }
})
