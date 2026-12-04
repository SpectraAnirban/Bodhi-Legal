/**
 * The statue is drawn as four stacked copies of one image, each graded
 * differently (backlight, dim base, key light, cursor light). Applied as live
 * CSS filters, the browser re-runs them on every repaint, which made movement
 * and hover stutter. Instead each grade is rendered into its own image once,
 * in a background worker, so the page only moves and masks plain images.
 *
 * Keep these in step with the matching CSS fallbacks in styles.css, which are
 * used until baking finishes and on browsers that can't bake.
 */
export const LAYER_FILTERS = {
  rim: 'brightness(0) invert(1) sepia(0.7) blur(16px)',
  base: 'brightness(0.3) saturate(0.45) sepia(0.2)',
  key: 'brightness(0.95) contrast(1.05) saturate(0.5) sepia(0.15)',
  lit: 'brightness(1.12) contrast(1.05) saturate(0.55) sepia(0.15) drop-shadow(0 0 24px rgba(255, 236, 205, 0.18))',
} as const

export type Layer = keyof typeof LAYER_FILTERS
export type BakedLayers = Record<Layer, string>

/** Returns object URLs for each graded layer, or null if the browser can't bake. */
export function bakeLayers(src: string): Promise<BakedLayers | null> {
  if (typeof Worker === 'undefined' || typeof OffscreenCanvas === 'undefined') return Promise.resolve(null)

  return new Promise((resolve) => {
    let worker: Worker
    try {
      worker = new Worker(new URL('./bakeWorker.ts', import.meta.url), { type: 'module' })
    } catch {
      resolve(null)
      return
    }
    worker.onerror = () => {
      worker.terminate()
      resolve(null)
    }
    worker.onmessage = async (e: MessageEvent<{ ok: boolean; out?: Record<Layer, Blob> }>) => {
      worker.terminate()
      if (!e.data.ok || !e.data.out) return resolve(null)
      const urls = Object.fromEntries(
        Object.entries(e.data.out).map(([k, blob]) => [k, URL.createObjectURL(blob)]),
      ) as BakedLayers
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
