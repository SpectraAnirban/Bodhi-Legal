import { motion } from 'motion/react'
import { CONTACT } from '../data/contact'
import { EASE } from './Columns'

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.45 } },
}
const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

const num = (i) => String(i + 1).padStart(2, '0')

// Shared text styles
const LABEL = 'text-xs font-medium tracking-[0.16em] uppercase'
const CARD_TITLE = 'gold-text mt-3 mb-2 font-serif text-[26px] leading-[1.15] font-medium'
const CARD_TEXT = 'text-[15px] leading-[1.6] text-muted'

/** The page for one section, sliding in beside the statue. */
export function SectionPage({ section, onClose }) {
  return (
    <motion.main
      className="bg-page fixed inset-y-0 right-0 left-[36vw] z-[4] cursor-auto overflow-y-auto border-l border-gold/25 max-md:top-[40vh] max-md:left-0 max-md:border-t max-md:border-l-0"
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE, delay: 0.25 } }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.4, ease: EASE } }}
      aria-labelledby="page-title"
    >
      <motion.div
        className="max-w-[900px] px-14 pt-6 pb-16 max-md:px-5 max-md:pt-4 max-md:pb-12"
        variants={list}
        initial="hidden"
        animate="show"
      >
        <motion.div className="mb-[72px] flex items-center justify-between text-sm text-muted max-md:mb-10" variants={item}>
          <span>
            Bodhi Legal <span className="mx-1.5 opacity-50">/</span> <span className="text-gold">{section.word}</span>
          </span>
          <button
            type="button"
            className="focus-ring grid size-10 cursor-pointer place-items-center rounded-full border border-line text-ink transition-colors duration-200 hover:border-gold/60 hover:text-gold motion-reduce:transition-none"
            onClick={onClose}
            aria-label="Back to home"
            title="Back to home (Esc)"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </motion.div>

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

        <motion.footer className="mt-16 text-[13px] text-ink/45" variants={item}>
          © {new Date().getFullYear()} Bodhi Legal. All rights reserved.
        </motion.footer>
      </motion.div>
    </motion.main>
  )
}
