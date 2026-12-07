import { motion } from 'motion/react'
import { item, list } from '../pageMotion'
import { CORPORATIONS } from '../../data/practice'

/* One company: a cell with a faint divider on its right. Hover / focus: a grey gradient sweeps
   across the name. Copies (the loop's second half) are hidden from assistive tech. */
function Name({ name, copy }) {
  return (
    <li className="corp-cell" aria-hidden={copy || undefined}>
      <span
        tabIndex={copy ? -1 : 0}
        className="corp-name text-center font-serif text-[clamp(20px,2.4cqw,32px)] leading-[1.2] font-medium text-balance outline-none"
      >
        {name}
      </span>
    </li>
  )
}

// each half of a track repeats the row this many times, so it is always wider than the panel
// and the loop never shows a gap (the track is two identical halves; it slides by one half)
const REPEAT = 3

/* A row of names that scrolls forever; `reverse` runs it left to right. Pauses on hover / focus. */
function MarqueeRow({ names, reverse }) {
  const half = Array.from({ length: REPEAT }, () => names).flat()
  return (
    <motion.div variants={item} className="corp-row group/row relative overflow-hidden py-[18px]">
      <ul
        className={`flex w-max animate-marquee [animation-duration:55s] group-focus-within/row:[animation-play-state:paused] group-hover/row:[animation-play-state:paused] ${
          reverse ? '[animation-direction:reverse]' : ''
        }`}
      >
        {[...half, ...half].map((name, i) => (
          <Name key={i} name={name} copy={i >= names.length} />
        ))}
      </ul>
    </motion.div>
  )
}

/** Institutional clients: two endless rows of names, running in opposite directions. */
export function Corporations() {
  return (
    <motion.div variants={list} className="@container flex flex-1 flex-col justify-center gap-[clamp(4px,2cqw,24px)] py-4">
      {CORPORATIONS.map((row, r) => (
        <MarqueeRow key={r} names={row} reverse={r % 2 === 1} />
      ))}
    </motion.div>
  )
}
