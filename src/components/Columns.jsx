import { AnimatePresence, motion } from 'motion/react'
import { SECTIONS } from '../data/sections'

export const EASE = [0.76, 0, 0.24, 1]
const MOVE = { duration: 1, ease: EASE }

/**
 * The three section columns. They are drawn twice with the same layout: the
 * 'glass' layer sits beneath the statue, the interactive 'labels' layer above it.
 *
 * Props:
 * - layer: 'glass' | 'labels'
 * - active: the open section id, or null
 * - hovered: the hovered section id, or null
 * - mobile: phone layout (rows instead of columns)
 * - canHover: false on touch screens, which have no hover, so the words stay visible
 * - onHover(id | null), onOpen(id), onClose(): labels layer only
 */
export function Columns({ layer, active, hovered, mobile, canHover, onHover, onOpen, onClose }) {
  const open = active !== null
  const frame = mobile
    ? { width: '100vw', top: open ? '0vh' : '57vh', height: open ? '40vh' : '43vh' }
    : { width: open ? '36vw' : '100vw', top: '0vh', height: '100vh' }
  const isGlass = layer === 'glass'

  return (
    <motion.nav
      className={`fixed left-0 top-0 flex h-screen w-screen max-md:flex-col ${
        isGlass ? 'pointer-events-none z-[1] overflow-hidden' : 'z-[3]'
      } ${open ? '' : 'max-md:pb-(--footer-h)' /* phone rows stop above the footer */}`}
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
            className={`relative min-w-0 flex-1 basis-0 overflow-hidden ${
              !isGlass && !open ? (canHover ? 'cursor-none' : 'cursor-pointer') : ''
            }`}
            initial={{ opacity: 0 }}
            animate={{ flexGrow: hidden ? 0 : 1, opacity: hidden ? 0 : 1 }}
            transition={{ ...MOVE, opacity: { duration: 0.6, delay: hidden ? 0 : 0.15 + i * 0.08 } }}
            onMouseEnter={isGlass || open ? undefined : () => onHover?.(s.id)}
            onMouseLeave={isGlass ? undefined : () => onHover?.(null)}
            onClick={isGlass || open ? undefined : () => onOpen?.(s.id)}
          >
            {isGlass ? (
              // Light pooling at the foot of the hovered or open column
              <div
                className={`bg-col-glow absolute inset-0 transition-opacity duration-600 motion-reduce:transition-none ${
                  isHovered || isActive ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ) : (
              <>
                {/* Veil behind the hovered word, over the statue */}
                <div
                  className={`bg-veil pointer-events-none absolute inset-x-0 bottom-0 h-[58%] transition-opacity duration-500 ${
                    isHovered && !isActive ? 'opacity-100' : 'opacity-0'
                  }`}
                />
                {!open && (
                  // Keyboard target covering the whole column
                  <button
                    type="button"
                    className={`absolute inset-0 w-full focus-visible:outline-2 focus-visible:outline-offset-[-8px] focus-visible:outline-gold/80 ${
                      canHover ? 'cursor-none' : 'cursor-pointer'
                    }`}
                    aria-label={`Open ${s.word}`}
                    onFocus={() => onHover?.(s.id)}
                    onBlur={() => onHover?.(null)}
                    onClick={(e) => {
                      e.stopPropagation()
                      onOpen?.(s.id)
                    }}
                  />
                )}
                <div
                  className={`pointer-events-none absolute inset-x-0 flex flex-col items-center gap-3 ${
                    isActive
                      ? // Inner pages: on a fade to black at the foot of the sidebar
                        'bg-sidebar-fade bottom-0 pt-[22vh] pb-[4vh] max-md:top-0 max-md:items-start max-md:justify-end max-md:px-5 max-md:pt-0 max-md:pb-5'
                      : // Home: just above the footer; centred in its row on phones
                        'bottom-[calc(2vh+var(--footer-h))] max-md:top-0 max-md:bottom-0 max-md:justify-center'
                  }`}
                >
                  <AnimatePresence>
                    {showWord && (
                      <motion.p
                        key="word"
                        // Signature-style script in brushed gold. Generous padding
                        // stops the gradient clip from cutting off the long swashes.
                        className="gold-text relative whitespace-nowrap px-[0.45em] pt-[0.1em] pb-[0.3em] font-script text-[clamp(72px,7vw,116px)] leading-[1.15] max-md:text-[46px]"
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
                      className="focus-ring pointer-events-auto cursor-pointer py-1 text-sm font-medium text-gold transition-opacity duration-200 hover:opacity-80"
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
