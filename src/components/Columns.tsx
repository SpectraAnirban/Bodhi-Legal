import { AnimatePresence, motion } from 'motion/react'
import { SECTIONS, type SectionId } from '../data/sections'

export const EASE = [0.76, 0, 0.24, 1] as const
const MOVE = { duration: 1, ease: EASE }

interface Props {
  /**
   * The columns are drawn twice with the same layout: the glass panels sit
   * beneath the 3D statue, the interactive labels sit above it.
   */
  layer: 'glass' | 'labels'
  active: SectionId | null
  hovered: SectionId | null
  mobile: boolean
  /** Touch screens have no hover, so the words stay visible there. */
  canHover: boolean
  onHover?: (id: SectionId | null) => void
  onOpen?: (id: SectionId) => void
  onClose?: () => void
}

export function Columns({ layer, active, hovered, mobile, canHover, onHover, onOpen, onClose }: Props) {
  const open = active !== null
  const frame = mobile
    ? { width: '100vw', top: open ? '0vh' : '46vh', height: open ? '40vh' : '54vh' }
    : { width: open ? '36vw' : '100vw', top: '0vh', height: '100vh' }
  const isGlass = layer === 'glass'

  return (
    <motion.nav
      className={`columns columns--${layer}`}
      aria-label={isGlass ? undefined : 'Sections'}
      aria-hidden={isGlass || undefined}
      initial={false}
      animate={frame}
      transition={MOVE}
    >
      {SECTIONS.map((s, i) => {
        const isActive = active === s.id
        const hidden = open && !isActive
        const isHovered = hovered === s.id
        const showWord = isActive || isHovered || !canHover

        return (
          <motion.div
            key={s.id}
            className={`col${isHovered ? ' is-hovered' : ''}${isActive ? ' is-active' : ''}`}
            initial={{ opacity: 0 }}
            animate={{ flexGrow: hidden ? 0 : 1, opacity: hidden ? 0 : 1 }}
            transition={{ ...MOVE, opacity: { duration: 0.6, delay: hidden ? 0 : 0.15 + i * 0.08 } }}
            onMouseEnter={isGlass || open ? undefined : () => onHover?.(s.id)}
            onMouseLeave={isGlass ? undefined : () => onHover?.(null)}
            onClick={isGlass || open ? undefined : () => onOpen?.(s.id)}
          >
            {isGlass ? null : (
              <>
                {!open && (
                  <button
                    type="button"
                    className="col-hit"
                    aria-label={`Open ${s.word}`}
                    onFocus={() => onHover?.(s.id)}
                    onBlur={() => onHover?.(null)}
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpen?.(s.id)
                    }}
                  />
                )}
                <div className="col-label">
                  <AnimatePresence>
                    {showWord && (
                      <motion.p
                        key="word"
                        className="col-word"
                        aria-hidden
                        initial={{ opacity: 0, y: 36, scale: 0.92, filter: 'blur(10px)' }}
                        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                        exit={{ opacity: 0, y: 18, filter: 'blur(6px)' }}
                        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                      >
                        {s.word}
                      </motion.p>
                    )}
                  </AnimatePresence>
                  {isActive && (
                    <button
                      type="button"
                      className="col-back"
                      onClick={(e) => {
                        e.stopPropagation()
                        onClose?.()
                      }}
                    >
                      ← Back
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        )
      })}
    </motion.nav>
  )
}
