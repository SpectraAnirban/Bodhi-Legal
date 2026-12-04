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
          className="home-rule"
          aria-hidden
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.8, delay: 0.5 } }}
          exit={{ opacity: 0, transition: { duration: 0.35 } }}
        />
      )}
      {visible && (
        <motion.footer
          key="footer"
          className="home-footer"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: 0.5, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, y: 16, transition: { duration: 0.35 } }}
        >
          <blockquote className="home-quote">
            <p>“The law is the public conscience.”</p>
            <cite>Thomas Hobbes</cite>
          </blockquote>
          <nav className="home-contact" aria-label="Contact">
            {LINKS.map((l) => (
              <a
                key={l.label}
                className="contact-btn"
                href={l.href}
                aria-label={l.label}
                title={l.label}
                {...(l.external ? { target: '_blank', rel: 'noreferrer' } : {})}
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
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
