function readAssetRetry() {
  try {
    const { start, attempt = 0, reloading = false } = JSON.parse(sessionStorage.getItem('assetRetry') || '{}')
    // Only the document opened by our reload should continue the previous retry.
    if (reloading) sessionStorage.setItem('assetRetry', JSON.stringify({ start, attempt }))
    return { start, attempt, reloading }
  } catch {
    return
  }
}

const retry = readAssetRetry()
const retryDelays = [1000, 3000, 8000]
const stylesheetRetries = new WeakMap<HTMLLinkElement, { start: number; attempt: number }>()
let pending: { timer: number; error: unknown; target?: URL } | undefined

function retryAssetLoad(error?: unknown) {
  if (!retry || pending) return
  const now = Date.now()
  let { start = now, attempt } = retry
  if (now - start >= 60_000) {
    if (retry.reloading) return
    start = now
    attempt = 0
  }
  const delay = retryDelays[attempt]
  if (delay === undefined) {
    retry.reloading = false
    return
  }
  const timer = window.setTimeout(() => {
    try {
      sessionStorage.setItem('assetRetry', JSON.stringify({ start, attempt: attempt + 1, reloading: true }))
    } catch {
      return
    }
    if (pending?.target && pending.target.href !== location.href) location.assign(pending.target.href)
    else location.reload()
  }, Math.max(0, start + delay - now))
  pending = { timer, error }
}

function cancelRetry() {
  clearTimeout(pending?.timer)
  pending = undefined
}

window.addEventListener('app:routeStart', () => {
  if (pending?.target) cancelRetry()
})
window.addEventListener('app:routeError', event => {
  if (!(event instanceof CustomEvent) || !pending || pending.error !== event.detail.error) return
  if (!event.detail.fullPath) return cancelRetry()
  const target = new URL(event.detail.fullPath, location.origin)
  if (target.origin === location.origin) pending.target = target
})
window.addEventListener('app:routeReady', () => {
  cancelRetry()
  if (retry) retry.reloading = false
})
window.addEventListener('app:localeFallback', event => {
  if (event instanceof CustomEvent && pending?.error === event.detail) cancelRetry()
})
window.addEventListener('vite:preloadError', (event: Event & { payload?: unknown }) => retryAssetLoad(event.payload))
window.addEventListener('error', ({ target }) => {
  if (target instanceof HTMLScriptElement && target.type === 'module'
    && target.src && new URL(target.src).origin === location.origin) retryAssetLoad()
  if (!(target instanceof HTMLLinkElement) || target.rel !== 'stylesheet' || !target.href) return
  const { href } = target
  const url = new URL(href)
  if (url.origin !== location.origin || !/^\/assets\/index-[\w-]+\.css$/.test(url.pathname)) return

  const { start = Date.now(), attempt = 0 } = stylesheetRetries.get(target) || {}
  const delay = retryDelays[attempt]
  if (delay === undefined) return
  stylesheetRetries.set(target, { start, attempt: attempt + 1 })
  url.searchParams.set('retry', `${start}-${attempt + 1}`)
  window.setTimeout(() => {
    if (target.isConnected && target.href === href) target.href = url.href
  }, Math.max(0, start + delay - Date.now()))
}, true)
