import { motion } from 'motion/react'
import { PageTitle } from '../PageTitle'
import { item, list } from '../pageMotion'
import { ABOUT_FIRM, PRACTICE_PAGES } from '../../data/practice'

const EASE_CLS = 'ease-[cubic-bezier(.22,1,.36,1)]'
const pad = (i) => String(i + 1).padStart(2, '0')

const ArrowIcon = (p) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden {...p}>
    <path d="M7 17 17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/* One row card per client group, stacked (as on the old site): number, title and a short gold
   line on the left, the round arrow on the right. Hover / focus: the
   card slides a touch left, a gold wash sweeps in, a gold side bar grows, the title turns gold,
   the line lengthens and the arrow fills. */
function GroupCards({ onOpen }) {
  const total = String(PRACTICE_PAGES.length).padStart(2, '0')
  return (
    <motion.ul variants={list} className="mx-auto flex w-full max-w-[760px] flex-col gap-[clamp(12px,1.6cqw,18px)]">
      {PRACTICE_PAGES.map((g, i) => (
        <motion.li key={g.slug} variants={item}>
          <a
            href={`#/practice/${g.slug}`}
            onClick={(e) => {
              e.preventDefault()
              onOpen(g.slug)
            }}
            aria-label={`Explore ${g.card}`}
            className={`card group relative flex cursor-pointer items-center gap-5 rounded-[20px] bg-[#050302] px-[clamp(22px,3.4cqw,40px)] py-[clamp(18px,2.4cqw,28px)] outline-none transition-[transform,border-color,box-shadow] duration-700 ${EASE_CLS} hover:-translate-x-1.5 hover:border-gold/40 hover:shadow-[0_30px_60px_-30px_rgba(212,180,106,0.3)] focus-visible:border-gold/70 motion-reduce:transition-none`}
          >
            {/* gold wash sweeping in from the left */}
            <span
              aria-hidden
              className={`pointer-events-none absolute inset-0 -z-10 -translate-x-full bg-linear-to-r from-gold/10 via-gold/4 to-transparent transition-transform duration-900 ${EASE_CLS} group-hover:translate-x-0 group-focus-visible:translate-x-0 motion-reduce:transition-none`}
            />
            {/* side bar */}
            <span
              aria-hidden
              className={`absolute inset-y-0 left-0 w-[3px] scale-y-0 bg-linear-to-b from-gold to-[#8c6a2c] transition-transform duration-700 ${EASE_CLS} group-hover:scale-y-100 group-focus-visible:scale-y-100 motion-reduce:transition-none`}
            />

            <div className="min-w-0 flex-1">
              <p className="text-[11px] tracking-[0.2em] text-gold">
                {pad(i)}
                <span className="text-white/40">/{total}</span>
              </p>
              <h2 className="mt-1 font-serif text-[clamp(28px,3.6cqw,40px)] leading-[1.1] font-normal tracking-[-0.01em] text-white transition-colors duration-500 group-hover:text-gold group-focus-visible:text-gold">
                {g.card}
              </h2>
              <span
                aria-hidden
                className={`mt-2.5 block h-px w-10 bg-linear-to-r from-gold to-[#8c6a2c] transition-[width] duration-700 ${EASE_CLS} group-hover:w-24 group-focus-visible:w-24`}
              />
            </div>

            <span
              className={`inline-flex size-[clamp(40px,4.6cqw,46px)] shrink-0 items-center justify-center rounded-full border border-white/40 text-white transition-[background-color,border-color,color,transform] duration-500 ${EASE_CLS} group-hover:translate-x-1 group-hover:border-gold group-hover:bg-gold group-hover:text-panel group-focus-visible:border-gold group-focus-visible:bg-gold group-focus-visible:text-panel`}
            >
              <ArrowIcon className="size-4 transition-transform duration-500 group-hover:rotate-45" />
            </span>
          </a>
        </motion.li>
      ))}
    </motion.ul>
  )
}

/** Practice landing: the title at the top, the three client groups below it. */
export function PracticeHome({ onOpen }) {
  const { title, subtitle } = ABOUT_FIRM
  return (
    <>
      <PageTitle>{[title, subtitle].filter(Boolean).join(' ')}</PageTitle>
      <div className="@container mt-4 flex flex-1 flex-col justify-center">
        <GroupCards onOpen={onOpen} />
      </div>
    </>
  )
}
