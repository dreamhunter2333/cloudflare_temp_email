function retryAssetLoad() {
  const now = Date.now()
  try {
    if (now - Number(sessionStorage.getItem('assetRetry')) < 60_000) return
    sessionStorage.setItem('assetRetry', String(now))
  } catch {
    return
  }
  location.reload()
}

window.addEventListener('vite:preloadError', retryAssetLoad)
window.addEventListener('error', ({ target }) => {
  if (target instanceof HTMLScriptElement && target.type === 'module'
    && target.src && new URL(target.src).origin === location.origin) retryAssetLoad()
}, true)
