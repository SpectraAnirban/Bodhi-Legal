import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { item as rise, list as stagger } from '../pageMotion'
import { INDIVIDUALS } from '../../data/practice'

/* Distinguished Individuals (ported from the old site). Narrow panel: a swipeable carousel, tap a
   card for the bio. Wide panel: one row of slim strips with vertical names; hover / focus opens a
   strip to the portrait plus its bio. */

/** Image with a soft placeholder until it loads. */
function SmartImage({ src, alt, className = 'relative', imgClassName = '', priority = false }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  return (
    <div className={`overflow-hidden bg-[#141414] ${className}`}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-[transform,opacity] duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:scale-[1.06] ${
            loaded ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}
      {(!loaded || failed) && (
        <div className="absolute inset-0 bg-linear-to-br from-[#1c1c1c] via-[#111] to-[#1a1712]" aria-hidden="true" />
      )}
    </div>
  )
}

const AUTOPLAY_MS = 4500 // time to glide one card width

/* Small screens (carousel): expanded card = 3.5 x resting width and 1.1 x height, via --zoom
   (registered in index.css so it animates; equal negative margins keep the row height).
   wide panel (compact): every person is a slim tall strip (--card wide, --h tall) in one centred row,
   with the name running vertically. Hover / focus opens a strip to a portrait (--open) plus
   the bio panel (--panel); the others keep their slim width. */
/* Wide panel: the strips share the full width (flex-grow), so the row runs edge to edge; an open
   strip takes portrait + bio (--open + --panel) and the others narrow to share what is left. */
const EXPAND =
  'is-expandable @min-[700px]:hover:grow-0 @min-[700px]:focus-within:grow-0 @min-[700px]:hover:basis-[calc(var(--open)+var(--panel))] @min-[700px]:focus-within:basis-[calc(var(--open)+var(--panel))]'

const EASE_CSS = 'ease-[cubic-bezier(.22,1,.36,1)]'

/* Portrait column width: the card's resting width, or the whole card when it is narrower
   (a neighbour is expanded). --card is set on the track. */
const portraitW = 'w-[min(100%,calc(var(--card)*var(--zoom,1)))] @min-[700px]:w-[min(100%,var(--open))]'

/* Wide panel thumbnail: a small portrait at the top of the strip, its sides and foot faded into the
   card. When the strip opens it grows to --thumb and settles at the top-left corner; the bio text
   flows beside it and then spans the full width below it (OpenPanel floats a matching spacer).
   --st follows the bio's scroll so the picture scrolls with the text. */
const THUMB_OPEN =
  'group-hover/item:left-[var(--pad)] group-hover/item:top-[var(--pad)] group-hover/item:w-[var(--thumb)] group-hover/item:translate-y-[calc(-1*var(--st,0px))] ' +
  'group-focus-within/item:left-[var(--pad)] group-focus-within/item:top-[var(--pad)] group-focus-within/item:w-[var(--thumb)] group-focus-within/item:translate-y-[calc(-1*var(--st,0px))]'
const THUMB_MASK =
  '[mask-image:radial-gradient(ellipse_62%_68%_at_50%_42%,#000_55%,transparent_100%)]'

function Thumb({ p, priority }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute left-[18%] top-[clamp(14px,1.6vw,24px)] z-0 hidden aspect-[4/5] w-[64%] transition-[width,left,top] duration-700 ${EASE_CSS} motion-reduce:transition-none @min-[700px]:block ${THUMB_OPEN}`}
    >
      <img
        src={p.photo}
        alt=""
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className={`h-full w-full object-cover [object-position:var(--fx,50%)_0%] ${THUMB_MASK}`}
      />
    </div>
  )
}

/* In a narrow panel (under 700px) there is no room to widen a card, so tapping it opens a modal
   instead. Measured on the carousel itself, to match its container queries. */
const SMALL_W = 700
let carouselEl = null
const isSmallScreen = () => (carouselEl ? carouselEl.clientWidth < SMALL_W : true)

/**
 * Bio panel (wide panel only): sits to the right of the portrait and is uncovered as the card widens.
 * Text has a fixed width so it never re-wraps while the card animates. It matches the open card's
 * final width (small screens: 2.4 cards; wide panel: --panel), so its text is never cut off.
 */
function OpenPanel({ p }) {
  const show =
    'group-hover/item:opacity-100 group-hover/item:delay-200 group-focus-within/item:opacity-100 group-focus-within/item:delay-200'
  // the thumbnail is positioned outside this scroller, so it follows the scroll through --st
  const onScroll = (e) => {
    e.currentTarget.closest('figure')?.style.setProperty('--st', `${e.currentTarget.scrollTop}px`)
  }
  return (
    <div
      onScroll={onScroll}
      className={`absolute inset-y-0 left-0 z-10 hidden w-[calc(var(--open)+var(--panel))] overflow-y-auto p-[var(--pad)] opacity-0 transition-opacity duration-500 ${EASE_CSS} @min-[700px]:block ${show} motion-reduce:transition-none [scrollbar-width:thin]`}
    >
      {/* room for the thumbnail: text sits beside it, then runs full width underneath */}
      <span aria-hidden="true" className="float-left mb-3 mr-[clamp(16px,1.4vw,24px)] block aspect-[4/5] w-[var(--thumb)]" />
      {/* flow-root: the heading block sits beside the floated thumbnail, so its gold rule starts
          at the text's left edge instead of hiding behind the picture */}
      <div className="flow-root">
        <p className="pt-1 text-[12px] font-normal uppercase tracking-[0.22em] text-gold">{p.role}</p>
        <h3 className="title-gold mt-2 font-serif text-[clamp(26px,2.7cqw,38px)] font-medium leading-[1.05] tracking-[-0.03em]">{p.name}</h3>
        <span aria-hidden="true" className="mt-3 block h-px w-12 bg-gradient-to-r from-gold to-[#8c6a2c]" />
      </div>
      <div className="mt-4 space-y-3 text-[clamp(14px,1.15cqw,16px)] leading-[1.6] text-white/85">
        {p.bio.map((para) => (
          <p key={para.slice(0, 24)}>{para}</p>
        ))}
      </div>
    </div>
  )
}

/**
 * Small-screen modal: portrait, name, role and bio. Rendered on <body> (a portal) so the
 * page's transformed wrappers cannot offset its fixed position.
 * Closes on ✕, backdrop tap or Escape; locks page scroll, keeps Tab inside, and returns
 * focus to the card that opened it.
 */
function PersonModal({ person, onClose }) {
  const dialog = useRef(null)
  const closeBtn = useRef(null)

  useEffect(() => {
    if (!person) return
    const opener = document.activeElement
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus({ preventScroll: true })
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'Tab' && dialog.current) {
        const items = dialog.current.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])')
        const first = items[0]
        const last = items[items.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      opener?.focus?.({ preventScroll: true })
    }
  }, [person, onClose])

  return createPortal(
    <AnimatePresence>
      {person && (
        <motion.div
          key="backdrop"
          className="fixed inset-0 z-[90] flex items-end justify-center bg-black/75 px-4 pb-4 pt-12 backdrop-blur-sm sm:items-center sm:pb-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.3, delay: 0.1 } }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          onClick={onClose}
        >
          <motion.div
            ref={dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="person-modal-name"
            onClick={(e) => e.stopPropagation()}
            className="relative flex max-h-full w-full max-w-[440px] flex-col overflow-hidden border border-white/10 bg-[#0b0b0b]/80 backdrop-blur-xl shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]"
            initial={{ opacity: 0, y: 60, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.98, transition: { duration: 0.3, ease: [0.4, 0, 1, 1] } }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              ref={closeBtn}
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur transition-colors hover:border-gold hover:text-gold focus-visible:border-gold focus-visible:outline-none"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>

            {/* portrait with the name over its foot, as on the card */}
            <motion.div
              className="relative h-[min(46svh,360px)] shrink-0 overflow-hidden"
              initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
              animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            >
              <SmartImage src={person.photo} alt={`Illustrated portrait of ${person.name}`} className="absolute inset-0" imgClassName="object-top" />
              <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-linear-to-t from-[#050505] via-[#050505]/70 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 px-6 pb-4">
                <p className="text-[11px] font-normal uppercase tracking-[0.22em] text-gold">{person.role}</p>
                <h2 id="person-modal-name" className="title-gold font-serif font-medium mt-1 text-[28px] leading-[1.05] tracking-[-0.03em]">
                  {person.name}
                </h2>
              </div>
            </motion.div>

            <motion.div
              className="min-h-0 overflow-y-auto px-6 pb-7 pt-2"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
            >
              <span aria-hidden="true" className="mb-4 block h-px w-12 bg-gradient-to-r from-gold to-[#8c6a2c]" />
              <div className="space-y-3 text-[14px] leading-[1.55] text-white/80">
                {person.bio.map((para) => (
                  <p key={para.slice(0, 24)}>{para}</p>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  )
}

function PersonCard({ p, index, onOpen, copy = false }) {
  const hasBio = Boolean(p.bio?.length)
  // Small screens open the modal; wide panel uses the hover / focus expansion instead.
  const open = (e) => {
    if (!hasBio || !isSmallScreen()) return
    if (e.type === 'keydown' && e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    onOpen(p)
  }
  return (
    <motion.figure
      variants={rise}
      tabIndex={hasBio ? (copy ? -1 : 0) : undefined}
      role={hasBio ? 'button' : undefined}
      aria-haspopup={hasBio ? 'dialog' : undefined}
      aria-label={hasBio ? `${p.name}, ${p.role}. Read more.` : undefined}
      onClick={open}
      onKeyDown={open}
      style={p.frame ? { '--fs': p.frame.scale, '--fx': `${p.frame.x}%` } : undefined}
      className={`card group relative my-[calc(var(--card)*var(--ratio)*(1-var(--zoom,1))/2)] h-[calc(var(--card)*var(--ratio)*var(--zoom,1))] @max-[700px]:my-0 @max-[700px]:h-[clamp(260px,min(60svh,calc(100svh_-_300px)),620px)] @min-[700px]:my-0 @min-[700px]:h-[var(--h)] @min-[700px]:rounded-[14px] w-full outline-none transition-[border-color,box-shadow] duration-700 hover:border-gold/60 hover:shadow-[0_30px_60px_-30px_rgba(212,180,106,0.35)] focus-visible:border-gold/60 ${hasBio ? 'cursor-pointer' : ''}`}
    >
      <SmartImage
        src={p.photo}
        alt={`Illustrated portrait of ${p.name}`}
        priority={index < 4}
        className={`absolute inset-y-0 left-0 -z-10 bg-black! @min-[700px]:hidden ${portraitW}`}
        imgClassName="object-top"
      />
      {/* soft fade so the name reads over the portrait (small screens) */}
      <div aria-hidden="true" className={`person-shade absolute bottom-0 left-0 -z-10 h-1/2 bg-linear-to-t from-black via-black/75 to-transparent @min-[700px]:hidden ${portraitW}`} />
      {/* wide panel: small blended thumbnail that grows to the top-left when the strip opens */}
      <Thumb p={p} priority={index < 4} />
      {/* the open panel carries its own name heading, so the strip's caption steps aside */}
      <figcaption className={`person-cap absolute bottom-0 left-0 px-4 pb-[clamp(12px,1.4vw,28px)] @min-[480px]:px-5 ${hasBio ? '@min-[700px]:group-hover/item:hidden @min-[700px]:group-focus-within/item:hidden' : ''} ${portraitW}`}>
        <span className="person-name block font-serif font-medium origin-bottom-left text-[19px] leading-[1] tracking-[-0.03em] @min-[480px]:text-[22px] @min-[700px]:text-[clamp(17px,2cqw,24px)]">
          {/* inline, so the gold text-clip covers a long word that overflows a narrowed card */}
          <span className="title-gold box-decoration-clone">{p.name}</span>
        </span>
      </figcaption>
      {hasBio && <OpenPanel p={p} />}
      {hasBio && (
        /* small screens: hint that the card opens */
        <span aria-hidden="true" className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white backdrop-blur-sm @min-[700px]:hidden">
          <svg viewBox="0 0 16 16" className="h-3.5 w-3.5"><path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
        </span>
      )}
    </motion.figure>
  )
}

/**
 * One track for every screen size. Cards per view: 1.6 (mobile, next card peeks) → 2.6 → 4 → 5 (laptop) → 7 (large desktop).
 * When everything fits (large desktop) it is a static row; otherwise it becomes a carousel with
 * native swipe, mouse grab-to-drag, snap, autoplay (paused on hover / focus / drag) and page dots.
 */
function PeopleCarousel({ people }) {
  const track = useRef(null)
  useEffect(() => {
    carouselEl = track.current
    return () => { carouselEl = null }
  }, [])
  const drag = useRef(null)
  const justDragged = useRef(false) // a drag's closing click must not centre a card
  const reduceMotion = useReducedMotion()
  const [scrollable, setScrollable] = useState(false)
  /* loop: when the cards overflow (small screens), the list is rendered twice and the track wraps
     seamlessly from the copy back to the original, so it scrolls on forever */
  const [loop, setLoop] = useState(false)
  const n = people.length
  const items = loop ? [...people, ...people] : people
  const [dragging, setDragging] = useState(false)
  // autoplay stops while the pointer is over the carousel or a card in it has focus
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const paused = hovered || focused
  const [page, setPage] = useState(0)
  const [pages, setPages] = useState(1)
  const [openPerson, setOpenPerson] = useState(null)
  const closePerson = useCallback(() => setOpenPerson(null), [])

  // distance from one card to the next (card width + gap)
  const step = useCallback(() => {
    const el = track.current
    const [a, b] = el?.children ?? []
    return a && b ? b.offsetLeft - a.offsetLeft : el?.clientWidth || 1
  }, [])

  // width of one full set of cards (where the copy starts)
  const setWidth = useCallback(() => {
    const kids = track.current?.children
    return kids && kids[n] ? kids[n].offsetLeft - kids[0].offsetLeft : 0
  }, [n])

  const measure = useCallback(() => {
    const el = track.current
    if (!el) return
    const s = step()
    const kids = el.children
    // does ONE set of cards overflow the track?
    const oneSet = kids[n - 1] ? kids[n - 1].offsetLeft + kids[n - 1].offsetWidth - kids[0].offsetLeft : 0
    const overflows = oneSet - el.clientWidth > 2
    setLoop(overflows)
    setScrollable(overflows)
    setPages(overflows ? n : 1)
    setPage(Math.round(el.scrollLeft / s) % n)
  }, [n, step])

  useEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(track.current)
    return () => ro.disconnect()
  }, [measure])

  // scroll to card i (of the original set), via whichever copy is nearest
  const goTo = useCallback(
    (i) => {
      const el = track.current
      const s = step()
      const w = setWidth()
      let left = i * s
      if (w && Math.abs(left + w - el.scrollLeft) < Math.abs(left - el.scrollLeft)) left += w
      el.scrollTo({ left, behavior: reduceMotion ? 'auto' : 'smooth' })
    },
    [reduceMotion, step, setWidth],
  )

  // once scrolling settles inside the copy, jump back by one set (identical view, so unseen)
  const settleTimer = useRef(0)
  const onScroll = () => {
    measure()
    clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => {
      const el = track.current
      const w = setWidth()
      if (!el || !loop || !w || drag.current) return
      if (el.scrollLeft >= w) {
        el.style.scrollBehavior = 'auto'
        el.scrollLeft -= w
        el.style.scrollBehavior = ''
      }
    }, 160)
  }
  useEffect(() => () => clearTimeout(settleTimer.current), [])

  /* wide panel: clicking a card (it expands on focus) glides the track so the expanded card ends up
     centred. The scroll runs frame-by-frame alongside the 700ms expansion, so it can reach
     positions that only exist once the card has widened. Snap is held off while it is centred. */
  const centerRaf = useRef(0)
  const releaseCenter = useCallback(() => {
    cancelAnimationFrame(centerRaf.current)
    if (track.current) {
      track.current.style.scrollSnapType = ''
      track.current.style.scrollBehavior = ''
    }
  }, [])
  const centerCard = useCallback(
    (i) => {
      const el = track.current
      if (!el || isSmallScreen() || el.scrollWidth - el.clientWidth <= 2) return
      const kids = el.children
      const n = kids.length
      if (n < 4) return
      // measure a resting card from two neighbours that are not the clicked one
      const j = i >= 2 ? 0 : n - 2
      const cardW = kids[j].offsetWidth
      const gap = kids[j + 1].offsetLeft - kids[j].offsetLeft - cardW
      const expandedW = isSmallScreen() ? cardW * 3.5 : el.querySelector(':scope > li:hover, :scope > li:focus-within')?.getBoundingClientRect().width || cardW * 3.5
      const target = i * (cardW + gap) - (el.clientWidth - expandedW) / 2
      el.style.scrollSnapType = 'none'
      el.style.scrollBehavior = 'auto'
      cancelAnimationFrame(centerRaf.current)
      if (reduceMotion) {
        requestAnimationFrame(() => { el.scrollLeft = target })
        return
      }
      const from = el.scrollLeft
      const t0 = performance.now()
      const DURATION = 750
      const tick = (now) => {
        const t = Math.min(1, (now - t0) / DURATION)
        const ease = 1 - Math.pow(1 - t, 3)
        el.scrollLeft = from + (target - from) * ease // the browser clamps to what exists so far
        if (t < 1) centerRaf.current = requestAnimationFrame(tick)
      }
      centerRaf.current = requestAnimationFrame(tick)
    },
    [reduceMotion],
  )
  useEffect(() => () => cancelAnimationFrame(centerRaf.current), [])

  // autoplay: a slow continuous glide (one card per AUTOPLAY_MS) that wraps seamlessly
  useEffect(() => {
    if (!loop || paused || dragging || reduceMotion || openPerson) return
    const el = track.current
    let pos = el.scrollLeft // float position (scrollLeft alone would round away slow speeds)
    let last = performance.now()
    let raf = 0
    const tick = (now) => {
      const dt = Math.min(64, now - last)
      last = now
      const w = setWidth()
      if (!document.hidden && w) {
        pos += (step() / AUTOPLAY_MS) * dt
        if (pos >= w) pos -= w
        el.scrollLeft = pos
      }
      raf = requestAnimationFrame(tick)
    }
    el.style.scrollBehavior = 'auto'
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.style.scrollBehavior = ''
    }
  }, [loop, paused, dragging, reduceMotion, openPerson, step, setWidth])

  /* ---- mouse grab-to-drag (touch uses native scrolling) ---- */
  const onPointerDown = (e) => {
    if (e.pointerType !== 'mouse' || e.button !== 0 || !scrollable) return
    const el = track.current
    // capture and drag mode start only once the pointer really moves, so a plain click still
    // reaches the card under it (and the card doesn't collapse on press)
    drag.current = { x: e.clientX, left: el.scrollLeft, moved: false, id: e.pointerId }
  }
  const onPointerMove = (e) => {
    if (!drag.current) return
    const dx = e.clientX - drag.current.x
    const el = track.current
    if (!drag.current.moved) {
      if (Math.abs(dx) <= 3) return
      drag.current.moved = true
      el.setPointerCapture(drag.current.id)
      el.style.scrollSnapType = 'none'
      el.style.scrollBehavior = 'auto'
      releaseCenter()
      setDragging(true)
    }
    let next = drag.current.left - dx
    const w = loop ? setWidth() : 0
    if (w) {
      // keep the drag inside the first set's range by shifting its origin a whole set
      if (next < 0) { drag.current.left += w; next += w }
      else if (next >= w) { drag.current.left -= w; next -= w }
    }
    el.scrollLeft = next
  }
  const endDrag = (e) => {
    if (!drag.current) return
    const el = track.current
    const { left, moved } = drag.current
    drag.current = null
    justDragged.current = moved
    setTimeout(() => { justDragged.current = false }, 0)
    if (!moved) return // a plain click: no settling scroll (the click may centre a card instead)
    el.releasePointerCapture?.(e.pointerId)
    setDragging(false)
    // settle on the nearest card, nudged in the direction of the drag
    const s = step()
    const delta = el.scrollLeft - left
    const target = Math.abs(delta) > s * 0.18 ? (delta > 0 ? Math.ceil(el.scrollLeft / s) : Math.floor(el.scrollLeft / s)) : Math.round(left / s)
    if (loop) el.scrollTo({ left: target * s, behavior: reduceMotion ? 'auto' : 'smooth' })
    else goTo(Math.max(0, Math.min(pages - 1, target)))
    setTimeout(() => {
      el.style.scrollSnapType = ''
      el.style.scrollBehavior = ''
    }, 500)
  }

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Individuals represented"
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(true)}
      // also catches a pointer that was already resting here when the page loaded
      onPointerMove={(e) => { if (e.pointerType === 'mouse' && !hovered) setHovered(true) }}
      onPointerLeave={(e) => { if (e.pointerType === 'mouse') { setHovered(false); if (!focused) releaseCenter() } }}
      // a focused card (clicked / tabbed to, so it stays expanded) pauses; focusing the bare track doesn't
      onFocus={(e) => setFocused(e.target !== track.current)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) { setFocused(false); releaseCenter() } }}
    >
      <motion.ul
        ref={track}
        variants={stagger}
        tabIndex={scrollable ? 0 : -1}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onDragStart={(e) => e.preventDefault()}
        style={{ '--n': people.length }}
        className={`people-track -my-3 @min-[700px]:-my-[clamp(56px,5vw,96px)] flex ${loop ? '' : 'snap-x snap-mandatory'} gap-[var(--gap)] py-3 @min-[700px]:py-[clamp(56px,5vw,96px)] overflow-x-auto overscroll-x-contain [container-type:inline-size] [--card:calc((100cqw-(var(--per)-1)*var(--gap))/var(--per))] [--gap:14px] [--per:1.6] [scrollbar-width:none] @min-[480px]:[--gap:20px] @min-[480px]:[--per:2.6] @min-[700px]:[--card:clamp(48px,6.4cqw,110px)] @min-[700px]:[--gap:10px] @min-[700px]:[--open:clamp(180px,24cqw,340px)] @min-[700px]:[--panel:clamp(260px,36cqw,540px)] @min-[700px]:[--thumb:clamp(120px,12cqw,180px)] @min-[700px]:[--pad:clamp(18px,1.6vw,28px)] @min-[700px]:[--h:clamp(240px,calc(100dvh_-_300px_-_24vh),400px)] [&::-webkit-scrollbar]:hidden ${
          scrollable ? (dragging ? 'cursor-grabbing select-none' : 'cursor-grab') : ''
        }`}
      >
        {items.map((p, i) => (
          <li
            key={`${p.name}-${i >= n ? 'copy' : 'main'}`}
            aria-hidden={i >= n || undefined}
            className={`group/item shrink-0 basis-[var(--card)] @min-[700px]:min-w-0 @min-[700px]:shrink @min-[700px]:grow @min-[700px]:basis-0 snap-start transition-[flex-basis,flex-grow,--zoom] duration-700 ${EASE_CSS} motion-reduce:transition-none ${
              p.bio && !dragging ? EXPAND : ''
            }`}
            aria-label={i < n ? `${i + 1} of ${n}` : undefined}
            onClick={() => { if (p.bio && !justDragged.current) centerCard(i) }}
          >
            <PersonCard p={p} index={i % n} onOpen={setOpenPerson} copy={i >= n} />
          </li>
        ))}
      </motion.ul>

      {scrollable && pages > 1 && (
        <div className="mt-3 flex justify-center gap-2 @min-[480px]:mt-5">
          {Array.from({ length: pages }, (_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show from card ${i + 1}`}
              aria-current={page === i || undefined}
              className="group flex h-6 items-center px-1"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
                  page === i ? 'w-8 bg-gold' : 'w-3 bg-white/25 group-hover:bg-white/60'
                }`}
              />
            </button>
          ))}
        </div>
      )}

      <PersonModal person={openPerson} onClose={closePerson} />
    </div>
  )
}


export function Individuals() {
  return (
    <div className="@container flex flex-1 flex-col justify-center">
      <PeopleCarousel people={INDIVIDUALS} />
    </div>
  )
}
