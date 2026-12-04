// Renders each graded statue layer off the main thread, so baking never
// stalls an animation. Receives { src, filters } and replies with one WebP
// blob per layer, or ok: false if this browser can't apply filters to an
// OffscreenCanvas.

self.onmessage = async (e) => {
  try {
    const { src, filters } = e.data
    const bitmap = await createImageBitmap(await (await fetch(src)).blob())
    const out = {}
    for (const [layer, filter] of Object.entries(filters)) {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
      const ctx = canvas.getContext('2d')
      if (!ctx || typeof ctx.filter !== 'string') throw new Error('no canvas filters')
      ctx.filter = filter
      ctx.drawImage(bitmap, 0, 0)
      out[layer] = await canvas.convertToBlob({ type: 'image/webp', quality: 0.92 })
    }
    self.postMessage({ ok: true, out })
  } catch {
    self.postMessage({ ok: false })
  }
}
