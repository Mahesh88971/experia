'use client'
import { motion, type HTMLMotionProps } from 'motion/react'
import React from 'react'

type Props = HTMLMotionProps<'div'> & { delay?: number; y?: number }

/** Scroll-triggered fade/slide. Disabled automatically for reduced-motion users. */
export function Reveal({ children, delay = 0, y = 28, ...rest }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
