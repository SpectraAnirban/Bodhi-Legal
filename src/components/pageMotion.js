import { EASE } from './Columns'

/** Section page entrance: children rise in one after another. */
export const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.45 } },
}
export const item = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
}

/** Inner pages (e.g. Practice > Individuals) swap in place inside the panel. */
export const subPage = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, staggerChildren: 0.07 } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.25, ease: EASE } },
}
