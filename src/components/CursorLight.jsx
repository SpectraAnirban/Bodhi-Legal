import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

/**
 * The glowing dot that stands in for the cursor: the "lamp" whose light
 * falls on the statue. Its halo opens up when it is over the statue.
 */
export function CursorLight({ over, onSection }) {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 700, damping: 45, mass: 0.35 })
  const sy = useSpring(y, { stiffness: 700, damping: 45, mass: 0.35 })
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      // The reading panel keeps the normal cursor.
      setVisible(!(e.target instanceof Element && e.target.closest('main')))
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [x, y])

  const halo = over ? 72 : onSection ? 36 : 22
  const spring = { type: 'spring', stiffness: 260, damping: 26 }

  return (
    <motion.div className="pointer-events-none fixed top-0 left-0 z-10" style={{ x: sx, y: sy }} aria-hidden>
      <motion.span
        className="bg-cursor-halo absolute top-0 left-0 rounded-full"
        style={{ x: '-50%', y: '-50%' }}
        animate={{ width: halo, height: halo, opacity: visible ? 1 : 0 }}
        transition={spring}
      />
      {/* A small, soft gold point rather than a bright white one. */}
      <motion.span
        className="absolute top-0 left-0 size-1.5 rounded-full bg-[rgb(232_210_158/0.75)] shadow-[0_0_6px_1px_rgb(212_180_106/0.3)]"
        style={{ x: '-50%', y: '-50%' }}
        animate={{ scale: over ? 1.15 : 1, opacity: visible ? 1 : 0 }}
        transition={spring}
      />
    </motion.div>
  )
}
