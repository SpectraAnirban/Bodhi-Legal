import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, MotionConfig } from 'motion/react'
import { SECTION_BY_ID, type SectionId } from './data/sections'
import { Columns } from './components/Columns'
import { SectionPage } from './components/SectionPage'
import { CursorLight } from './components/CursorLight'
import { Statue } from './components/Statue'
import { Logo } from './components/Logo'

function idFromHash(): SectionId | null {
  const id = window.location.hash.replace(/^#\/?/, '')
  return id in SECTION_BY_ID ? (id as SectionId) : null
}

function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setMatch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [query])
  return match
}

export default function App() {
  const [active, setActive] = useState<SectionId | null>(idFromHash)
  const [hovered, setHovered] = useState<SectionId | null>(null)
  const [statueHover, setStatueHover] = useState(false)
  const mobile = useMediaQuery('(max-width: 820px)')
  const canHover = useMediaQuery('(hover: hover) and (pointer: fine)')

  const open = useCallback((id: SectionId) => {
    setHovered(null)
    window.history.pushState(null, '', `#/${id}`)
    setActive(id)
  }, [])

  const close = useCallback(() => {
    window.history.pushState(null, '', window.location.pathname + window.location.search)
    setActive(null)
  }, [])

  useEffect(() => {
    const onPop = () => setActive(idFromHash())
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    window.addEventListener('popstate', onPop)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('keydown', onKey)
    }
  }, [close])

  useEffect(() => {
    document.title = active ? `${SECTION_BY_ID[active].word} · Bodhi Legal` : 'Bodhi Legal'
  }, [active])

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app${active ? ' is-open' : ''}${canHover ? ' has-cursor' : ''}`}>
        <h1 className="sr-only">Bodhi Legal</h1>

        <div className="law-bg" aria-hidden />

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
          onClose={close}
        />

        <AnimatePresence mode="wait">
          {active && <SectionPage key={active} section={SECTION_BY_ID[active]} onClose={close} />}
        </AnimatePresence>

        <Logo onHome={() => active && close()} />

        {canHover && <CursorLight over={statueHover} onSection={hovered !== null} />}
      </div>
    </MotionConfig>
  )
}
