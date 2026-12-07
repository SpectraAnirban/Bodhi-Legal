import { useCallback, useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { EASE } from './Columns'
import { bakeLayers } from './statueLayers'

const SRC = `${import.meta.env.BASE_URL}images/justice.png`
const ASPECT = 1080 / 1350 // width / height of the image
/** The figure's bounds (scales included) as fractions of the image. */
const FIG = { left: 0.28, right: 0.81, top: 0.015, bottom: 0.99 }
/** Each stacked copy of the image fills the box. */
const IMG = 'statue-img absolute inset-0 size-full max-w-none object-contain select-none'

/** Image box (cx = horizontal centre) that puts the figure itself at fcx / ftop with height fh. */
function fromFigure(fcx, ftop, fh) {
  const h = fh / (FIG.bottom - FIG.top)
  const offset = ((FIG.left + FIG.right) / 2 - 0.5) * h * ASPECT
  return { cx: fcx - offset, top: ftop - FIG.top * h, h }
}

/** Where the statue sits, in px, for each layout. */
function placement(open, mobile, vw, vh) {
  if (mobile) {
    return open ? fromFigure(vw * 0.74, vh * 0.04, vh * 0.31) : fromFigure(vw * 0.5, vh * 0.09, vh * 0.44)
  }
  if (open) {
    // Inner pages: zoomed in so the figure fills the 36vw sidebar from the
    // scales down to the thighs, the rest cropped off the bottom of the screen.
    const side = vw * 0.36
    const fh = Math.min(vh * 1.36, side * 1.53)
    return fromFigure(side / 2, fh * 0.07, fh)
  }
  // Zoomed in, centred: the scales near the top of the screen and the figure
  // cropped at the hips, filling the page.
  return fromFigure(vw * 0.5, vh * 0.066, vh * 1.79)
}

/**
 * Hovering a column no longer moves the statue sideways; she stays centred
 * and only lifts very slightly.
 */
function hoverPose(hovered, enabled) {
  if (!enabled || !hovered) return { x: 0, y: 0, rotateY: 0, scale: 1 }
  return { x: 0, y: -6, rotateY: 0, scale: 1 }
}

/** Low-res alpha map of the image, so hover follows the statue's shape, not its box. */
function useAlphaMap() {
  const map = useRef(null) // { data, w, h } once loaded
  useEffect(() => {
    const img = new Image()
    img.src = SRC
    img.onload = () => {
      const w = 108
      const h = 135
      const c = document.createElement('canvas')
      c.width = w
      c.height = h
      const ctx = c.getContext('2d', { willReadFrequently: true })
      if (!ctx) return
      ctx.drawImage(img, 0, 0, w, h)
      map.current = { data: ctx.getImageData(0, 0, w, h).data, w, h }
    }
  }, [])
  return map
}

/**
 * Lady Justice, lit like a statue in a dark gallery: the image rests dimmed,
 * and a soft pool of light follows the cursor to reveal the marble. The pool
 * opens wider when the cursor is on the statue itself.
 *
 * Props:
 * - open: a section page is open (she moves to the sidebar)
 * - mobile: phone layout
 * - canHover: false on touch screens: no cursor light, statue fully lit
 * - hovered: the hovered section id, or null
 * - onHover(over): called when the cursor moves on or off the statue
 */
export function Statue({ open, mobile, canHover, hovered, onHover }) {
  /** The moving element: the light is positioned relative to it. */
  const body = useRef(null)
  const alpha = useAlphaMap()
  const [size, setSize] = useState({ vw: window.innerWidth, vh: window.innerHeight })
  const [near, setNear] = useState(false)
  const [over, setOver] = useState(false)
  const overRef = useRef(false)
  const pointer = useRef(null) // { x, y } of the cursor, or null
  const [baked, setBaked] = useState(null)
  // True while gliding between home and a section: the cursor light fades out
  // for the move so its masks aren't repainted on every frame.
  const [moving, setMoving] = useState(false)
  const mounted = useRef(false)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    setMoving(true)
    const id = window.setTimeout(() => setMoving(false), 1050) // just past the 1s move
    return () => window.clearTimeout(id)
  }, [open])

  const movingRef = useRef(false)
  movingRef.current = moving

  // Pre-render the graded layers once the entrance animation has settled.
  // Swapping them in re-rasterises four large images, so a result that arrives
  // mid-move waits until she has arrived.
  const [ready, setReady] = useState(null)
  useEffect(() => {
    let cancelled = false
    const id = window.setTimeout(() => {
      bakeLayers(SRC)
        .then((layers) => !cancelled && layers && setReady(layers))
        .catch(() => {}) // keep the CSS-filter fallback
    }, 1600)
    return () => {
      cancelled = true
      window.clearTimeout(id)
    }
  }, [])
  useEffect(() => {
    if (ready && !moving) setBaked(ready)
  }, [ready, moving])

  useEffect(() => {
    const resize = () => setSize({ vw: window.innerWidth, vh: window.innerHeight })
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [])

  /** Aim the light at the cursor and work out whether it is on the statue. */
  const track = useCallback(() => {
    const el = body.current
    const pt = pointer.current
    if (!el || !pt || movingRef.current) return
    // The box is moved and scaled with transforms, so convert the cursor from
    // screen pixels into the box's own (unscaled) pixels for the CSS masks.
    const r = el.getBoundingClientRect()
    const k = r.width > 0 ? el.offsetWidth / r.width : 1
    const x = (pt.x - r.left) * k
    const y = (pt.y - r.top) * k
    el.style.setProperty('--mx', `${x}px`)
    el.style.setProperty('--my', `${y}px`)
    el.style.setProperty('--k', `${k}`)

    let hit = false
    const a = alpha.current
    const bw = el.offsetWidth
    const bh = el.offsetHeight
    if (a && x >= 0 && y >= 0 && x < bw && y < bh) {
      const ix = Math.floor((x / bw) * a.w)
      const iy = Math.floor((y / bh) * a.h)
      hit = a.data[(iy * a.w + ix) * 4 + 3] > 40
    }
    if (hit !== overRef.current) {
      overRef.current = hit
      setOver(hit)
      onHover(hit)
    }
  }, [alpha, onHover])

  useEffect(() => {
    if (!canHover) return
    const move = (e) => {
      pointer.current = { x: e.clientX, y: e.clientY }
      setNear(true)
      track()
    }
    const leave = () => {
      pointer.current = null
      setNear(false)
      if (overRef.current) {
        overRef.current = false
        setOver(false)
        onHover(false)
      }
    }
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [canHover, track, onHover])

  // Re-aim the light once she has arrived.
  useEffect(() => {
    if (!moving) requestAnimationFrame(track)
  }, [moving, track])

  // The box is laid out once at its home size and never resized: moving to the
  // sidebar is done purely with translate + scale, which the GPU composites
  // without repainting the image layers on each frame.
  const home = placement(false, mobile, size.vw, size.vh)
  const homeW = home.h * ASPECT
  const homeLeft = home.cx - homeW / 2
  const target = placement(open, mobile, size.vw, size.vh)
  const s = target.h / home.h
  const tx = target.cx - (target.h * ASPECT) / 2 - homeLeft
  const ty = target.top - home.top
  const pose = hoverPose(hovered, canHover && !open && !mobile)
  const layers = baked ?? { rim: SRC, base: SRC, key: SRC, lit: SRC }

  return (
    <motion.div
      // `statue` and the state classes drive the lighting in styles.css.
      className={`statue pointer-events-none fixed z-[2]${canHover ? '' : ' statue--static'}${near ? ' is-near' : ''}${over ? ' is-lit' : ''}${baked ? ' is-baked' : ''}${moving ? ' is-moving' : ''}`}
      aria-hidden
      style={{ left: homeLeft, top: home.top, width: homeW, height: home.h, originX: 0, originY: 0 }}
      initial={{ opacity: 0, x: tx, y: ty + 60, scale: s }}
      animate={{ opacity: 1, x: tx, y: ty, scale: s }}
      transition={{ duration: 1, ease: EASE, opacity: { duration: 1.4 } }}
    >
      <motion.div
        ref={body}
        className="absolute inset-0"
        style={{ transformPerspective: 1400 }}
        animate={pose}
        transition={{ type: 'spring', stiffness: 55, damping: 16, mass: 1 }}
        onUpdate={track}
      >
        <motion.div
          className="absolute inset-0 will-change-transform"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Back to front: air glow around the cursor, backlight halo, the dim
              statue, a fixed key light from above, then the cursor's pin light. */}
          <span className="statue-glow" />
          <img className={`${IMG} statue-rim`} src={layers.rim} alt="" draggable={false} decoding="async" />
          <img className={`${IMG} statue-base`} src={layers.base} alt="" draggable={false} decoding="async" />
          <img className={`${IMG} statue-key`} src={layers.key} alt="" draggable={false} decoding="async" />
          <img className={`${IMG} statue-lit`} src={layers.lit} alt="" draggable={false} decoding="async" />
        </motion.div>
      </motion.div>
    </motion.div>
  )
}
