import { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'motion/react'
import { EASE } from '../Columns'
import Coverflow from './Coverflow'
import { JUDGMENTS } from '../../data/practice'

/* Landmark Cases: the matters in the 3D coverflow slider. It loops on its own and stops while
   hovered. Each card shows the matter's title on two lines; clicking the centre card opens the
   full matter; clicking a side card brings it to the centre. */

function MatterBody({ item: j }) {
  return (
    // title in the middle of the card, "Read about it" at the bottom
    <div className="flex min-h-0 flex-1 flex-col items-center text-center">
      <div className="flex flex-1 flex-col items-center justify-center pt-3">
      {/* the two parts of the title, always on two lines */}
      <h2 className="font-serif text-[36px] leading-[1.04] font-medium text-white md:text-[clamp(24px,min(3cqw,5.2dvh),44px)]">
        {j.title.map((line) => (
          <span key={line} className="block">{line}</span>
        ))}
      </h2>
      <span aria-hidden="true" className="mt-3 block h-px w-20 bg-linear-to-r from-gold to-[#8c6a2c]" />
      </div>

      <span className="inline-flex items-center gap-2 pt-3 text-[12px] uppercase tracking-[0.2em] text-gold">
        Read about it
        <svg viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-500 group-hover:translate-x-1" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  )
}

/* The full matter: title and complete summary. Esc / backdrop / Close dismiss it. */
function MatterViewer({ matter, onClose }) {
  const closeRef = useRef(null)
  const panelRef = useRef(null)

  // lock page scroll, focus Close, Esc closes, Tab stays inside, focus returns to the trigger
  useEffect(() => {
    const trigger = document.activeElement
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key === 'Tab' && panelRef.current) {
        const f = panelRef.current.querySelectorAll('button:not([disabled]), [tabindex="0"]')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      document.removeEventListener('keydown', onKey)
      trigger?.focus?.()
    }
  }, [onClose])

  const title = matter.title.join(' ')
  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35, ease: EASE }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-3 backdrop-blur-md sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="rm-viewer-title"
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.5, ease: EASE }}
        className="card relative flex max-h-full w-full max-w-[820px] flex-col overflow-hidden rounded-[24px] bg-[#0b0b0b]/95"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-[42px] w-[42px] items-center justify-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur transition-colors duration-500 hover:border-gold hover:bg-gold hover:text-panel sm:right-4 sm:top-4"
        >
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
          </svg>
        </button>

        {/* words */}
        <div className="flex min-h-0 flex-1 flex-col p-5 sm:p-8 lg:p-10">
          <h2 id="rm-viewer-title" className="pr-12 font-serif font-medium text-[28px] leading-[1.1] text-white sm:text-[36px]">
            {title}
          </h2>
          <span aria-hidden="true" className="mt-4 block h-px w-20 shrink-0 bg-linear-to-r from-gold to-[#8c6a2c]" />
          <div tabIndex={0} className="att-scroll mt-5 min-h-0 flex-1 space-y-4 overflow-y-auto pr-3 text-[15px] leading-[1.7] text-white/75 outline-none sm:text-[16px]">
            {matter.summary.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  )
}

export function ReportedMatters() {
  const [open, setOpen] = useState(null)
  const close = useCallback(() => setOpen(null), [])
  return (
    <div className="@container flex w-full flex-1 flex-col justify-center">
      <Coverflow
        items={JUDGMENTS}
        getKey={(j) => j.slug}
        getLabel={() => ''}
        renderCard={MatterBody}
        liveText={(j) => `${j.title.join(' ')}: ${j.tag}`}
        ariaLabel="Landmark cases"
        itemName="matter"
        onOpen={setOpen}
        hold={open !== null}
        cardClass="aspect-[0.8]"
        numbers={false}
      />
      <AnimatePresence>{open !== null && <MatterViewer key={open} matter={JUDGMENTS[open]} onClose={close} />}</AnimatePresence>
    </div>
  )
}
