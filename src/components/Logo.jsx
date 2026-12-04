import { motion } from 'motion/react'

const SRC = `${import.meta.env.BASE_URL}images/logo.png`

/** Bodhi tree mark, top-left on every view. Returns home. */
export function Logo({ onHome }) {
  return (
    <motion.a
      href="#"
      className="fixed top-6 left-7 z-[5] flex items-center gap-3 focus-visible:outline-2 focus-visible:outline-offset-[6px] focus-visible:outline-gold max-md:top-3.5 max-md:left-4"
      aria-label="Bodhi Legal, home"
      onClick={(e) => {
        e.preventDefault()
        onHome()
      }}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <img
        className="h-14 w-auto drop-shadow-[0_0_14px_rgb(228_166_21/0.25)] max-md:h-[38px]"
        src={SRC}
        alt=""
        width={160}
        height={126}
      />
    </motion.a>
  )
}
