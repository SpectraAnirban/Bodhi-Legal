// Renders each graded statue layer off the main thread, so baking never
// stalls an animation. Replies with one WebP blob per layer, or ok: false if
// this browser can't apply filters to an OffscreenCanvas.

interface Request {
  src: string
  filters: Record<string, string>
}

const worker = self as unknown as {
  onmessage: ((e: MessageEvent<Request>) => void) | null
  postMessage: (message: unknown) => void
}

worker.onmessage = async (e: MessageEvent<Request>) => {
  try {
    const { src, filters } = e.data
    const bitmap = await createImageBitmap(await (await fetch(src)).blob())
    const out: Record<string, Blob> = {}
    for (const [layer, filter] of Object.entries(filters)) {
      const canvas = new OffscreenCanvas(bitmap.width, bitmap.height)
      const ctx = canvas.getContext('2d')
      if (!ctx || typeof ctx.filter !== 'string') throw new Error('no canvas filters')
      ctx.filter = filter
      ctx.drawImage(bitmap, 0, 0)
      out[layer] = await canvas.convertToBlob({ type: 'image/webp', quality: 0.92 })
    }
    worker.postMessage({ ok: true, out })
  } catch {
    worker.postMessage({ ok: false })
  }
}
