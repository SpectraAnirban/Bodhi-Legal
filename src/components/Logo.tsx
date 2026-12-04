import { motion } from 'motion/react'

const SRC = `${import.meta.env.BASE_URL}images/logo.png`

/** Bodhi tree mark, top-left on every view. Returns home. */
export function Logo({ onHome }: { onHome: () => void }) {
  return (
    <motion.a
      href="#"
      className="logo"
      aria-label="Bodhi Legal, home"
      onClick={(e) => {
        e.preventDefault()
        onHome()
      }}
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <img className="logo-mark" src={SRC} alt="" width={160} height={126} />
    </motion.a>
  )
}
