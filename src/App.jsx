import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { SECTION_BY_ID } from './data/sections'
import { PRACTICE_PAGE_BY_SLUG } from './data/practice'
import { Columns } from './components/Columns'
import { SectionPage } from './components/SectionPage'
import { CursorLight } from './components/CursorLight'
import { Statue } from './components/Statue'
import { Logo } from './components/Logo'
import { HomeFooter } from './components/HomeFooter'

/** Inner pages a section can open (#/practice/individuals), by section id. */
const SUB_PAGES = { practice: PRACTICE_PAGE_BY_SLUG }

/** The open section and inner page from the URL (#/practice/individuals). */
function routeFromHash() {
  const [id, sub] = window.location.hash.replace(/^#\/?/, '').split('/')
  if (!(id in SECTION_BY_ID)) return { id: null, sub: null }
  return { id, sub: sub && SUB_PAGES[id]?.[sub] ? sub : null }
}

function useMediaQuery(query) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

/**
 * Whether to use the hover effects. Touch-screen laptops often report their
 * primary pointer as coarse even when used with a touchpad or mouse, so the
 * media query alone isn't trusted: any real mouse movement turns hover on,
 * and a touch turns it back off.
 */
function useCanHover() {
  const query = useMediaQuery('(hover: hover) and (pointer: fine)')
  const anyHover = useMediaQuery('(any-hover: hover)')
  const [mouse, setMouse] = useState(null) // null until the first pointer event
  useEffect(() => {
    const on = (e) => {
      if (e.pointerType === 'mouse') setMouse(true)
      else if (e.pointerType === 'touch') setMouse(false)
    }
    window.addEventListener('pointermove', on, { passive: true })
    window.addEventListener('pointerdown', on, { passive: true })
    return () => {
      window.removeEventListener('pointermove', on)
      window.removeEventListener('pointerdown', on)
    }
  }, [])
  return mouse ?? (query || anyHover)
}

export default function App() {
  const [route, setRoute] = useState(routeFromHash)
  const active = route.id // open section id, or null
  const sub = route.sub // open inner page slug, or null
  const [hovered, setHovered] = useState(null) // hovered section id, or null
  const [statueHover, setStatueHover] = useState(false)
  const mobile = useMediaQuery('(max-width: 820px)')
  const canHover = useCanHover()

  const open = useCallback((id) => {
    setHovered(null)
    window.history.pushState(null, '', `#/${id}`)
    setRoute({ id, sub: null })
  }, [])

  const close = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname + window.location.search)
    setRoute({ id: null, sub: null })
  }, [])

  /** Within the open section: show an inner page, or the section's own page (slug null). */
  const navigate = useCallback((slug) => {
    const { id } = routeFromHash()
    if (!id) return
    window.history.pushState(null, '', slug ? `#/${id}/${slug}` : `#/${id}`)
    setRoute({ id, sub: slug })
  }, [])

  useEffect(() => {
    const onPop = () => setRoute(routeFromHash())
    // Esc steps back one level: inner page -> its section -> home
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      const r = routeFromHash()
      if (r.sub) navigate(null)
      else close()
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('keydown', onKey)
    }
  }, [close, navigate])

  useEffect(() => {
    const parts = [sub && SUB_PAGES[active][sub].card, active && SECTION_BY_ID[active].word, 'Bodhi Legal']
    document.title = parts.filter(Boolean).join(' · ')
  }, [active, sub])

  return (
    <MotionConfig reducedMotion="user">
      {/* With a mouse, the glowing gold dot replaces the cursor. */}
      <div className={`fixed inset-0 overflow-hidden ${canHover ? 'cursor-none' : ''}`}>
        <h1 className="sr-only">Bodhi Legal</h1>

        <div
          aria-hidden
          className={`bg-law pointer-events-none fixed inset-0 z-0 transition-opacity duration-1000 ${
            active ? 'opacity-0' : 'opacity-[0.26] max-md:opacity-[0.24]'
          }`}
        />

        <Columns layer="glass" active={active} hovered={hovered} mobile={mobile} canHover={canHover} />

        <Statue
          open={active !== null}
          mobile={mobile}
          canHover={canHover}
          hovered={hovered}
          onHover={setStatueHover}
        />

        <Columns
          layer="labels"
          active={active}
          hovered={hovered}
          mobile={mobile}
          canHover={canHover}
          onHover={setHovered}
          onOpen={open}
        />

        <AnimatePresence mode="wait">
          {active && <SectionPage key={active} section={SECTION_BY_ID[active]} sub={sub} onNavigate={navigate} onClose={close} />}
        </AnimatePresence>

        <HomeFooter visible={!active} />

        <Logo onHome={() => active && close()} />

        {canHover && <CursorLight over={statueHover} onSection={hovered !== null} />}
      </div>
    </MotionConfig>
  )
}
