import { AnimatePresence, motion } from 'motion/react'
import { CONTACT } from '../data/contact'

const LINKS = [
  {
    label: 'LinkedIn',
    href: CONTACT.linkedin,
    external: true,
    icon: (
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4v11H3v-11zm6.5 0h3.8v1.5h.06c.53-1 1.83-1.8 3.44-1.8 3.68 0 4.2 2.3 4.2 5.3v6h-4v-5.3c0-1.3 0-2.9-1.8-2.9s-2 1.4-2 2.8v5.4h-4v-11z" fill="currentColor" stroke="none" />
    ),
  },
  {
    label: 'Email',
    href: `mailto:${CONTACT.email}`,
    icon: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="m4 7 8 6 8-6" />
      </>
    ),
  },
  {
    label: `Call ${CONTACT.phoneLabel}`,
    href: `tel:${CONTACT.phone}`,
    icon: (
      <path d="M5 4h3l1.6 4.2-2 1.3a11 11 0 0 0 6.9 6.9l1.3-2L20 16v3a2 2 0 0 1-2.2 2A17 17 0 0 1 3 6.2 2 2 0 0 1 5 4z" />
    ),
  },
]

/** Home page footer: the quote on the left, contact buttons on the right. */
export function HomeFooter({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        // The gold rule is its own layer, behind the statue, so it passes
        // behind her rather than across her.
        <motion.div
          key="rule"
          className="bg-gold-rule pointer-events-none fixed inset-x-8 bottom-(--footer-h) z-[1] h-px max-md:inset-x-4"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.8, delay: 0.5 } }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
        />
      )}
      {visible && (
        <motion.footer
          key="footer"
          // Only the buttons take the pointer, so the columns behind still hover.
          className="pointer-events-none fixed inset-x-0 bottom-0 z-[5] flex h-(--footer-h) items-center justify-between gap-6 bg-linear-to-t from-black/75 to-transparent px-8 max-md:flex-col max-md:justify-center max-md:gap-2.5 max-md:px-4 max-md:text-center"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.35 } }}
        >
          <blockquote className="flex items-baseline gap-3.5 font-serif max-md:flex-col max-md:items-center max-md:gap-0.5">
            <p className="gold-text text-[15px] italic max-md:text-sm">“The law is the public conscience.”</p>
            <cite className="font-sans text-[9px] font-medium tracking-[0.22em] text-white/45 uppercase not-italic max-md:text-[8px]">
              — Thomas Hobbes
            </cite>
          </blockquote>
          <nav className="flex gap-2.5 max-md:gap-3.5" aria-label="Contact">
            {LINKS.map((l) => (
              <a
                key={l.label}
                className="pointer-events-auto grid size-[38px] cursor-pointer place-items-center rounded-full border border-gold/35 bg-black/40 text-gold transition duration-250 hover:-translate-y-0.5 hover:border-gold hover:bg-gold hover:text-[#0b0905] focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-gold max-md:size-[38px]"
                href={l.href}
                aria-label={l.label}
                title={l.label}
                {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  {l.icon}
                </svg>
              </a>
            ))}
          </nav>
        </motion.footer>
      )}
    </AnimatePresence>
  )
}
