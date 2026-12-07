import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { CONTACT } from '../data/contact'
import { PRACTICE_PAGE_BY_SLUG } from '../data/practice'
import { EASE } from './Columns'
import { Attorneys } from './Attorneys'
import { PageTitle } from './PageTitle'
import { item, list, subPage } from './pageMotion'
import { PracticeHome } from './practice/PracticeHome'
import { Corporations } from './practice/Corporations'
import { Individuals } from './practice/Individuals'
import { ReportedMatters } from './practice/ReportedMatters'

/** The body of each Practice inner page, by slug (titles come from src/data/practice.js). */
const PRACTICE_BODY = {
  'institutional-clients': Corporations,
  individuals: Individuals,
  'reported-matters': ReportedMatters,
}

const num = (i) => String(i + 1).padStart(2, '0')

// Shared text styles
const LABEL = 'text-xs font-medium tracking-[0.16em] uppercase'
const CARD_TITLE = 'gold-text mt-3 mb-2 font-serif text-[26px] leading-[1.15] font-medium'
const CARD_TEXT = 'text-[15px] leading-[1.6] text-muted'

/** Practice: its landing page, or one of its inner pages; they swap in place. */
function PracticePages({ sub, onNavigate }) {
  const page = sub && PRACTICE_PAGE_BY_SLUG[sub]
  const Body = page && PRACTICE_BODY[sub]
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={sub ?? 'home'} className="flex flex-1 flex-col" variants={subPage} initial="hidden" animate="show" exit="exit">
        {page ? (
          <>
            <PageTitle intro={page.intro}>{page.title}</PageTitle>
            <motion.div className="mt-4 flex flex-1 flex-col" variants={item}>
              <Body />
            </motion.div>
          </>
        ) : (
          <motion.div className="flex flex-1 flex-col" variants={item}>
            <PracticeHome onOpen={onNavigate} />
          </motion.div>
        )}
      </motion.div>
    </AnimatePresence>
  )
}

/**
 * The page for one section, sliding in beside the statue.
 * `sub`: the open inner page's slug (Practice only), or null; `onNavigate(slug | null)` switches it.
 */
export function SectionPage({ section, sub = null, onNavigate, onClose }) {
  // People and Practice show their own pages, spread to the panel's full width and height
  const fill = section.id === 'people' || section.id === 'practice' || section.empty
  const subPage = sub && PRACTICE_PAGE_BY_SLUG[sub]

  // a new inner page starts at the top of the panel
  const mainRef = useRef(null)
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0 })
  }, [sub])

  return (
    <motion.main
      ref={mainRef}
      className="bg-page fixed inset-y-0 right-0 left-[36vw] z-[4] cursor-auto overflow-y-auto border-l border-gold/25 max-md:top-[40vh] max-md:left-0 max-md:border-t max-md:border-l-0"
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE, delay: 0.25 } }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.4, ease: EASE } }}
      aria-labelledby="page-title"
    >
      <motion.div
        className={`px-14 pt-[clamp(12px,2.5vh,24px)] pb-[clamp(16px,4vh,64px)] max-md:px-5 max-md:pt-4 max-md:pb-12 ${
          fill ? 'mx-auto flex min-h-full w-full max-w-[1500px] flex-col' : 'max-w-[900px]'
        }`}
        variants={list}
        initial="hidden"
        animate="show"
      >
        {/* Breadcrumb, led by Back (one level up: inner page -> its section -> home; Esc does the same) */}
        <motion.nav
          aria-label="Breadcrumb"
          className="mb-[clamp(12px,6vh,72px)] flex min-h-10 min-w-0 items-center text-sm text-muted max-md:mb-10"
          variants={item}
        >
          <button
            type="button"
            onClick={() => (subPage ? onNavigate(null) : onClose())}
            className="focus-ring group inline-flex shrink-0 cursor-pointer items-center gap-1.5 font-medium text-gold transition-opacity duration-200 hover:opacity-80 motion-reduce:transition-none"
            title={subPage ? `Back to ${section.word} (Esc)` : 'Back to home (Esc)'}
          >
            <span aria-hidden className="transition-transform duration-200 group-hover:-translate-x-0.5 motion-reduce:transition-none">
              ←
            </span>
            Back
          </button>
          <span className="truncate">
            <span className="mx-2 opacity-50">/</span>
            {subPage ? (
              <>
                <a
                  href={`#/${section.id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    onNavigate(null)
                  }}
                  className="focus-ring cursor-pointer underline-offset-4 transition-colors duration-200 hover:text-gold hover:underline"
                  title={`Back to ${section.word} (Esc)`}
                >
                  {section.word}
                </a>
                <span className="mx-2 opacity-50">/</span>
                <span className="text-gold" aria-current="page">
                  {subPage.card}
                </span>
              </>
            ) : (
              <span className="text-gold" aria-current="page">
                {section.word}
              </span>
            )}
          </span>
        </motion.nav>

        {section.headline && (
          <>
            <motion.p className={`${LABEL} text-gold`} variants={item}>
              {section.word}
            </motion.p>
            <motion.h1
              id="page-title"
              className="gold-text mt-4 mb-6 max-w-[15ch] font-serif text-[clamp(44px,5.4vw,84px)] leading-none font-medium"
              variants={item}
            >
              {section.headline}
            </motion.h1>
            <motion.p className="max-w-[60ch] text-lg leading-[1.6] text-muted" variants={item}>
              {section.intro}
            </motion.p>
          </>
        )}

        {/* People: the attorneys are the whole page, so their label is the page title */}
        {section.id === 'people' && (
          <>
            <PageTitle>Our Attorneys</PageTitle>
            <motion.div className="flex flex-1 flex-col justify-center" variants={item}>
              <Attorneys />
            </motion.div>
          </>
        )}

        {section.id === 'practice' && <PracticePages sub={sub} onNavigate={onNavigate} />}

        {section.empty && (
          <motion.div className="flex flex-1 flex-col items-center justify-center text-center" variants={item}>
            <h1 id="page-title" className="sr-only">
              {section.word}
            </h1>
            <p className="font-serif text-[clamp(26px,2.4vw,34px)] font-medium text-ink/80">No data</p>
            <p className="mt-2 text-[15px] text-muted">Nothing has been published here yet.</p>
          </motion.div>
        )}

        {section.items && (
          <>
          <motion.h2 className={`${LABEL} mt-20 mb-6 text-muted max-md:mt-14`} variants={item}>
            {section.itemsTitle}
          </motion.h2>
          <motion.ul className="grid grid-cols-2 gap-px border border-line bg-line max-md:grid-cols-1" variants={list}>
            {section.items.map((s, i) => (
              <motion.li
                key={s.name}
                className="bg-panel px-6 pt-7 pb-8 transition-colors duration-300 hover:bg-panel-hover motion-reduce:transition-none"
                variants={item}
              >
                <span className="text-xs text-gold">{num(i)}</span>
                <h3 className={CARD_TITLE}>{s.name}</h3>
                <p className={CARD_TEXT}>{s.text}</p>
              </motion.li>
            ))}
          </motion.ul>
          </>
        )}

        {section.steps && (
          <>
          <motion.h2 className={`${LABEL} mt-20 mb-6 text-muted max-md:mt-14`} variants={item}>
            {section.stepsTitle}
          </motion.h2>
          <motion.ol className="grid grid-cols-3 gap-8 max-md:grid-cols-1" variants={list}>
            {section.steps.map((s, i) => (
              <motion.li key={s.name} className="border-t border-gold/50 pt-5" variants={item}>
                <span className="text-xs text-gold">{num(i)}</span>
                <h3 className={CARD_TITLE}>{s.name}</h3>
                <p className={CARD_TEXT}>{s.text}</p>
              </motion.li>
            ))}
          </motion.ol>
          </>
        )}

        {section.contact !== false && (
          <motion.div
            className="mt-24 flex flex-wrap items-center justify-between gap-6 border border-gold/35 bg-gold/5 p-8 max-md:mt-16 max-md:p-6"
            variants={item}
          >
            <div>
              <h2 className="gold-text mb-2 font-serif text-[32px] font-medium">Talk to our team</h2>
              <p className="text-muted">A first conversation is confidential and without obligation.</p>
            </div>
            <a
              className="bg-gold-metal focus-ring inline-block cursor-pointer rounded-[2px] px-[22px] py-3.5 text-[15px] font-semibold text-panel transition-[filter] duration-200 hover:brightness-110 motion-reduce:transition-none"
              href={`mailto:${CONTACT.email}`}
            >
              Book a consultation
            </a>
          </motion.div>
        )}

        <motion.footer className={`mt-[clamp(16px,4vh,64px)] text-[13px] text-ink/45 ${fill ? 'text-center' : ''}`} variants={item}>
          © {new Date().getFullYear()} Bodhi Legal. All rights reserved.
        </motion.footer>
      </motion.div>
    </motion.main>
  )
}
