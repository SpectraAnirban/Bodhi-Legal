import { useCallback, useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { item as rise } from '../pageMotion'

/* 3D coverflow carousel shared by the Landmark Cases page.
   Loops; auto-advances (pauses on hover / focus / touch); side cards, arrows, dots, swipe and
   the arrow keys all move it. Each page supplies the inside of its cards through `renderCard`. */

export const EASE_CLS = 'ease-[cubic-bezier(.22,1,.36,1)]'
export const pad = (i) => String(i + 1).padStart(2, '0')

/* true while the media query matches, kept in sync with the window size */
export function useMedia(query) {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

/* Where a card sits by its distance from the centre (in card widths): centre = full size, facing
   the viewer; neighbours turned in toward the centre and pushed back; the next ones further back
   and fainter. Every slot uses the same transform list so the browser animates between them. */
function slot(d, small) {
  const a = Math.abs(d)
  const sign = Math.sign(d)
  const scale = a === 0 ? 1 : a === 1 ? 0.84 : 0.68
  // phones: neighbours sit closer so they still peek in from the screen edges
  const x = a === 0 ? 0 : sign * (a === 1 ? (small ? 74 : 102) : small ? 130 : 178)
  const z = a === 0 ? 0 : a === 1 ? -140 : -260
  const ry = a === 0 ? 0 : -sign * (a === 1 ? 34 : 46)
  return {
    transform: `perspective(1400px) translateX(${x}%) translateZ(${z}px) rotateY(${ry}deg) scale(${scale})`,
    zIndex: 10 - a,
    opacity: a <= 1 ? 1 : 0.45,
  }
}

/* distance of card i from the active card, wrapped so the row loops */
function offsetOf(i, active, n) {
  let d = (((i - active) % n) + n) % n
  if (d > n / 2) d -= n
  return d
}

/* The card frame: glow, corner number, side shading, top bar and the "label 01/04" row. */
function CardShell({ index, n, d, label, onPick, onOpen, deep = false, numbers = true, children }) {
  const isActive = d === 0
  const opens = isActive && !!onOpen
  const onMove = (e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  return (
    <article
      onPointerMove={onMove}
      onClick={() => (isActive ? onOpen?.(index) : onPick(index))}
      aria-hidden={!isActive}
      className={`group relative isolate flex h-full w-full flex-col overflow-hidden rounded-[30px] border bg-linear-to-b from-[#171613] via-[#0f0f0f] to-[#0a0a0a] p-[clamp(20px,1.6vw,30px)] transition-[border-color,box-shadow,filter] duration-700 ${EASE_CLS} ${opens ? 'cursor-pointer' : ''} ${
        isActive
          ? deep
            ? 'border-gold/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.09),0_2px_4px_rgba(0,0,0,0.6),0_14px_24px_-8px_rgba(0,0,0,0.85),0_40px_70px_-20px_rgba(0,0,0,0.95),0_60px_110px_-40px_rgba(0,0,0,0.9),0_30px_70px_-30px_rgba(212,180,106,0.4)]'
            : 'border-gold/40 shadow-[0_2px_4px_rgba(0,0,0,0.5),0_24px_50px_-18px_rgba(0,0,0,0.9),0_30px_60px_-30px_rgba(212,180,106,0.35)]'
          : deep
            ? 'cursor-pointer border-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.06),0_2px_4px_rgba(0,0,0,0.55),0_12px_22px_-8px_rgba(0,0,0,0.8),0_34px_60px_-20px_rgba(0,0,0,0.9)] brightness-[0.6] hover:brightness-[0.8]'
            : 'cursor-pointer border-white/10 shadow-[0_20px_40px_-20px_rgba(0,0,0,0.9)] brightness-[0.6] hover:brightness-[0.8]'
      }`}
    >
      {/* pointer spotlight (centre card) */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 transition-opacity duration-500 ${isActive ? 'opacity-0 group-hover:opacity-100' : 'opacity-0'}`}
        style={{ background: 'radial-gradient(380px circle at var(--mx, 50%) var(--my, 0%), rgba(212,180,106,0.13), transparent 60%)' }}
      />
      {/* faint serif number in the corner */}
      {numbers && <span aria-hidden="true" className="pointer-events-none font-serif absolute -bottom-[0.2em] -right-[0.04em] -z-10 text-[clamp(120px,10vw,190px)] leading-none text-white/[0.035]">
        {pad(index)}
      </span>}
      {/* 3D lighting on side cards: the edge turned away falls into shadow */}
      {!isActive && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 z-10 ${d < 0 ? 'bg-linear-to-l' : 'bg-linear-to-r'} from-black/70 via-black/20 to-transparent`}
        />
      )}

      {/* slim top bar, a nod to a device frame */}
      <span aria-hidden="true" className={`mx-auto block h-[5px] w-14 shrink-0 rounded-full transition-colors duration-700 ${isActive ? 'bg-gold/40' : 'bg-white/10'}`} />

      {/* label row: hidden when there is neither a label nor numbers */}
      {(label || numbers) && (
        <div className="mt-[clamp(14px,2vh,22px)] flex shrink-0 items-center justify-between gap-3">
          <span className="truncate text-[11px] uppercase tracking-[0.22em] text-white/45">{label}</span>
          {numbers && (
            <span className="shrink-0 text-[12px] tracking-[0.2em] text-gold">
              {pad(index)}
              <span className="text-white/35">/{pad(n - 1)}</span>
            </span>
          )}
        </div>
      )}

      {children}
    </article>
  )
}

function NavButton({ dir, onClick, itemName }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${dir < 0 ? 'Previous' : 'Next'} ${itemName}`}
      className="group/nav flex h-[44px] w-[44px] items-center justify-center rounded-full border border-white/20 bg-white/[0.04] text-white transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-panel"
    >
      <svg viewBox="0 0 24 24" className={`h-5 w-5 transition-transform duration-500 ${dir < 0 ? 'group-hover/nav:-translate-x-0.5' : 'rotate-180 group-hover/nav:translate-x-0.5'}`} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M19 12H5M11 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

/**
 * items       the data rows
 * getKey      (item) => unique key
 * getLabel    (item) => small uppercase label at the top of the card
 * renderCard  ({ item, index, isActive, redraw }) => the card body under the label row
 * liveText    (item) => what screen readers announce when the card changes
 * ariaLabel   name of the carousel region; itemName: "principle", "matter"... for button labels
 * autoplayMs  time each card stays in the centre
 * cardClass   card size (aspect ratio) inside the stage
 * onOpen      optional (index) => void: clicking the centre card (or Enter on the carousel) calls it
 * hold        true stops autoplay (e.g. while a modal opened from a card is showing)
 * numbers     false hides the card numbers (the "01/04" counter and the faint corner number)
 */
export default function Coverflow({ items, getKey, getLabel, renderCard, liveText, ariaLabel, itemName, autoplayMs = 3500, cardClass = 'aspect-[0.66]', onOpen, hold = false, numbers = true }) {
  const n = items.length
  const reduce = useReducedMotion()
  const small = useMedia('(max-width: 639.98px)')
  const [active, setActive] = useState(0)
  const [redraw, setRedraw] = useState(1)
  const [paused, setPaused] = useState(false)
  const go = useCallback((i) => {
    setActive(((i % n) + n) % n)
    setRedraw((r) => r + 1)
  }, [n])

  useEffect(() => {
    if (paused || hold || reduce) return
    const t = setTimeout(() => go(active + 1), autoplayMs)
    return () => clearTimeout(t)
  }, [active, paused, hold, reduce, go, autoplayMs])

  // swipe / drag
  const drag = useRef(null)
  const moved = useRef(false) // the last press was a drag, so its click must not open the card
  const onDown = (e) => { drag.current = { x: e.clientX, y: e.clientY }; moved.current = false }
  const onUp = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    drag.current = null
    moved.current = Math.hypot(dx, dy) > 8
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1))
  }
  const open = onOpen && ((i) => !moved.current && onOpen(i))

  // a card wrapping from one end to the other jumps instead of sliding across the row
  const last = useRef({})
  const offsets = items.map((_, i) => offsetOf(i, active, n))
  useEffect(() => {
    offsets.forEach((d, i) => { last.current[i] = d })
  })

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(active + 1)
        if (e.key === 'ArrowLeft') go(active - 1)
        if (onOpen && e.key === 'Enter' && e.target === e.currentTarget) onOpen(active)
      }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="flex w-full flex-col items-center outline-none"
    >
      {/* stage */}
      <div
        onPointerDown={onDown}
        onPointerUp={onUp}
        onPointerCancel={() => { drag.current = null }}
        className="relative h-[350px] w-full touch-pan-y select-none overflow-x-clip md:h-[clamp(240px,calc(100dvh_-_210px_-_25vh),600px)]"
      >
        {items.map((item, i) => {
          const d = offsets[i]
          const wrapping = last.current[i] !== undefined && Math.abs(d - last.current[i]) > 1
          const { transform, zIndex, opacity } = slot(d, small)
          return (
            <div key={getKey(item)} style={{ zIndex }} className="absolute left-1/2 top-0 h-full -translate-x-1/2">
              <div
                style={wrapping ? { transform, opacity, transition: 'none' } : { transform, opacity }}
                className={`${cardClass} h-full max-w-[80cqw] origin-center transition-[transform,opacity] duration-[900ms] ${EASE_CLS} motion-reduce:transition-none`}
              >
                <motion.div variants={rise} className="relative h-full">
                  {/* soft contact shadow on the floor under the card, so it sits in space */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -bottom-[5%] left-[10%] right-[10%] -z-10 h-[9%] rounded-[50%] bg-black blur-2xl transition-opacity duration-700 ${d === 0 ? 'opacity-90' : 'opacity-60'}`}
                  />
                  <CardShell index={i} n={n} d={d} label={getLabel(item)} onPick={go} onOpen={open} deep numbers={numbers}>
                    {renderCard({ item, index: i, isActive: d === 0, redraw })}
                  </CardShell>
                </motion.div>
              </div>
            </div>
          )
        })}
      </div>

      {/* controls */}
      <div className="mt-6 flex items-center gap-5">
        <NavButton dir={-1} onClick={() => go(active - 1)} itemName={itemName} />
        <div className="flex items-center gap-2.5">
          {items.map((item, i) => (
            <button
              key={getKey(item)}
              type="button"
              onClick={() => go(i)}
              aria-label={`Show ${liveText(item).split(':')[0]}`}
              aria-current={i === active}
              className="group/dot flex h-6 items-center"
            >
              <span className={`block h-[3px] rounded-full transition-[width,background-color] duration-500 ${EASE_CLS} ${i === active ? 'w-8 bg-gold' : 'w-3 bg-white/25 group-hover/dot:bg-white/50'}`} />
            </button>
          ))}
        </div>
        <NavButton dir={1} onClick={() => go(active + 1)} itemName={itemName} />
      </div>
      <p className="sr-only" aria-live="polite">
        {liveText(items[active])}
      </p>
    </div>
  )
}
