/**
 * The statue is drawn as three stacked copies of one image, each graded
 * differently (dim base, key light, cursor light). Applied as live
 * CSS filters, the browser re-runs them on every repaint, which made movement
 * and hover stutter. Instead each grade is rendered into its own image once,
 * in a background worker, so the page only moves and masks plain images.
 *
 * Keep these in step with the matching CSS fallbacks in styles.css, which are
 * used until baking finishes and on browsers that can't bake.
 */
export const LAYER_FILTERS = {
  base: 'brightness(0.3) saturate(0.45) sepia(0.2)',
  key: 'brightness(1.38) contrast(1.08) saturate(0.62) sepia(0.12)',
  lit: 'brightness(1.4) contrast(1.08) saturate(0.62) sepia(0.12)',
}

/**
 * Resolves to an object URL for each graded layer ({ base, key, lit }),
 * or null if the browser can't bake.
 */
export function bakeLayers(src) {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return Promise.resolve(null)

  return new Promise((resolve) => {
    let worker
    try {
      worker = new Worker(new URL('./bakeWorker.js', import.meta.url), { type: 'module' })
    } catch {
      resolve(null)
      return
    }
    worker.onerror = () => {
      worker.terminate()
      resolve(null)
    }
    worker.onmessage = async (e) => {
      worker.terminate()
      if (!e.data.ok || !e.data.out) return resolve(null)
      const urls = Object.fromEntries(
        Object.entries(e.data.out).map(([k, blob]) => [k, URL.createObjectURL(blob)]),
      )
      // Decode before swapping in, so there is no flash.
      try {
        await Promise.all(
          Object.values(urls).map((url) => {
            const img = new Image()
            img.src = url
            return img.decode()
          }),
        )
        resolve(urls)
      } catch {
        resolve(null)
      }
    }
    worker.postMessage({ src: new URL(src, window.location.href).href, filters: LAYER_FILTERS })
  })
}
