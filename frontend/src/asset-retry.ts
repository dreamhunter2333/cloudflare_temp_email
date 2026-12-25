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
let pending: { timer: number; error: unknown } | undefined

function retryAssetLoad(error?: unknown) {
  if (!retry || pending) return
  const now = Date.now()
  let { start = now, attempt } = retry
  if (now - start >= 60_000) {
    if (retry.reloading) return
    start = now
    attempt = 0
  }
  const delay = [1000, 3000, 8000][attempt]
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
    location.reload()
  }, Math.max(0, start + delay - now))
  pending = { timer, error }
}

function cancelRetry() {
  clearTimeout(pending?.timer)
  pending = undefined
}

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
}, true)
