'use client'
import { MotionConfig } from 'motion/react'
import React from 'react'

/** Honour the visitor's reduced-motion preference across every animation. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
