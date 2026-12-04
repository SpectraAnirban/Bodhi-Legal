import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'

/**
 * The glowing dot that stands in for the cursor: the "lamp" whose light
 * falls on the statue. Its halo opens up when it is over the statue.
 */
export function CursorLight({ over, onSection }: { over: boolean; onSection: boolean }) {
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 700, damping: 45, mass: 0.35 })
  const sy = useSpring(y, { stiffness: 700, damping: 45, mass: 0.35 })
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      x.set(e.clientX)
      y.set(e.clientY)
      // The reading panel keeps the normal cursor.
      setVisible(!(e.target instanceof Element && e.target.closest('.page')))
    }
    const leave = () => setVisible(false)
    window.addEventListener('pointermove', move)
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [x, y])

  const halo = over ? 140 : onSection ? 64 : 36
  const spring = { type: 'spring', stiffness: 260, damping: 26 } as const

  return (
    <motion.div className="cursor-light" style={{ x: sx, y: sy }} aria-hidden>
      <motion.span
        className="cursor-halo"
        style={{ x: '-50%', y: '-50%' }}
        animate={{ width: halo, height: halo, opacity: visible ? 1 : 0 }}
        transition={spring}
      />
      <motion.span
        className="cursor-dot"
        style={{ x: '-50%', y: '-50%' }}
        animate={{ scale: over ? 1.25 : 1, opacity: visible ? 1 : 0 }}
        transition={spring}
      />
    </motion.div>
  )
}
