import { motion, type Variants } from 'motion/react'
import type { Section } from '../data/sections'
import { EASE } from './Columns'

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.45 } },
}
const item: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

export function SectionPage({ section, onClose }: { section: Section; onClose: () => void }) {
  return (
    <motion.main
      className="page"
      initial={{ opacity: 0, x: 80 }}
      animate={{ opacity: 1, x: 0, transition: { duration: 0.9, ease: EASE, delay: 0.25 } }}
      exit={{ opacity: 0, x: 60, transition: { duration: 0.4, ease: EASE } }}
      aria-labelledby="page-title"
    >
      <motion.div className="page-inner" variants={list} initial="hidden" animate="show">
        <motion.div className="page-bar" variants={item}>
          <span>
            Bodhi Legal <span className="sep">/</span> <span className="accent">{section.word}</span>
          </span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Back to home" title="Back to home (Esc)">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
              <path d="M4 4l10 10M14 4L4 14" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </motion.div>

        <motion.p className="eyebrow" variants={item}>
          {section.word}
        </motion.p>
        <motion.h1 id="page-title" variants={item}>
          {section.headline}
        </motion.h1>
        <motion.p className="lead" variants={item}>
          {section.intro}
        </motion.p>

        <motion.h2 className="section-h" variants={item}>
          {section.itemsTitle}
        </motion.h2>
        <motion.ul className="services" variants={list}>
          {section.items.map((s, i) => (
            <motion.li key={s.name} className="service" variants={item}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </motion.li>
          ))}
        </motion.ul>

        <motion.h2 className="section-h" variants={item}>
          {section.stepsTitle}
        </motion.h2>
        <motion.ol className="steps" variants={list}>
          {section.steps.map((s) => (
            <motion.li key={s.name} variants={item}>
              <h3>{s.name}</h3>
              <p>{s.text}</p>
            </motion.li>
          ))}
        </motion.ol>

        <motion.div className="cta" variants={item}>
          <div>
            <h2>Talk to our team</h2>
            <p>A first conversation is confidential and without obligation.</p>
          </div>
          <a className="btn" href="mailto:hello@bodhilegal.example">
            Book a consultation
          </a>
        </motion.div>

        <motion.footer className="page-foot" variants={item}>
          © {new Date().getFullYear()} Bodhi Legal. All rights reserved.
        </motion.footer>
      </motion.div>
    </motion.main>
  )
}
