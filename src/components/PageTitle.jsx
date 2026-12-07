import { motion } from 'motion/react'
import { item } from './pageMotion'

/**
 * A section page's heading in the signature lettering of the home page's columns, left-aligned.
 * The script's swashes reach well outside its letters, so the heading carries generous padding
 * (the gold gradient is only painted inside its box) taken back with negative margins.
 */
export function PageTitle({ children, intro }) {
  return (
    <>
      <motion.h1
        id="page-title"
        className="gold-text -mt-[calc(0.3em+clamp(0px,2.4vh,24px))] -mb-[0.1em] -ml-[0.3em] self-start px-[0.3em] pt-[0.4em] pb-[0.35em] font-script text-[clamp(44px,min(4.6vw,9vh),84px)] leading-[1.15] font-normal max-md:-mt-[0.35em] max-md:text-[46px]"
        variants={item}
      >
        {children}
      </motion.h1>
      {intro && (
        <motion.p className="-mt-2 mb-2 max-w-[60ch] text-[17px] leading-[1.6] text-muted max-md:text-[15px]" variants={item}>
          {intro}
        </motion.p>
      )}
    </>
  )
}
