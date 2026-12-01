'use client'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import { Logo } from './Logo'
import { NAV } from './nav'

export function Header({ brand }: { brand: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [hidden, setHidden] = useState(false)
  const lastY = useRef(0)

  useEffect(() => {
    // Throttled to one update per animation frame, and state only changes when it actually flips.
    let ticking = false
    const update = () => {
      ticking = false
      const y = window.scrollY
      const delta = y - lastY.current
      setScrolled(y > 24)
      if (y < 320) setHidden(false)
      else if (delta > 6) setHidden(true) // reading down: tuck the header away
      else if (delta < -6) setHidden(false) // scrolling back up: bring it back
      lastY.current = y
    }
    const onScroll = () => {
      if (!ticking) {
        ticking = true
        requestAnimationFrame(update)
      }
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href))

  return (
    <header
      className={`glass-header sticky top-0 z-50 border-b will-change-transform transition-[transform,background-color,backdrop-filter,border-color,box-shadow] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        hidden && !open ? '-translate-y-full' : 'translate-y-0'
      } ${
        // Glass only while scrolled and closed: a backdrop-filter would trap the fixed mobile menu inside the header.
        open
          ? 'border-transparent bg-maroon-deep'
          : scrolled
            ? 'border-white/10 bg-maroon/70 shadow-[0_12px_40px_-24px_rgba(0,0,0,0.6)] backdrop-blur-[18px] backdrop-saturate-[1.7] supports-[not(backdrop-filter:blur(1px))]:bg-maroon'
            : 'border-transparent bg-maroon backdrop-blur-0'
      }`}
    >
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" aria-label={`${brand} — home`} className="relative z-10 rounded-xl">
          <Logo brand={brand} />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1 lg:gap-3">
            {NAV.map((item) => {
              const active = isActive(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative block px-3 py-2 text-[0.92rem] font-semibold transition-colors ${
                      active ? 'text-cream' : 'text-cream/70 hover:text-cream'
                    }`}
                  >
                    {item.label}
                    <span
                      aria-hidden
                      className={`absolute inset-x-3 -bottom-0.5 h-px origin-left bg-marigold transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <Link href="/experiences" className="btn btn-primary hidden !min-h-10 !px-5 !py-2 text-sm lg:inline-flex">
          Find an experience <Icon name="arrow" className="arrow h-4 w-4" />
        </Link>

        <button
          type="button"
          className="relative z-10 flex h-11 items-center gap-3 rounded-full px-2 text-sm font-semibold text-cream md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden>{open ? 'Close' : 'Menu'}</span>
          <span className="relative block h-3 w-6">
            <span className={`absolute left-0 h-px w-6 bg-current transition-all duration-500 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 h-px w-6 bg-current transition-all duration-500 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-0 flex flex-col bg-maroon-deep px-6 pb-10 pt-28 text-cream md:hidden"
          >
            <nav aria-label="Mobile">
              <ul>
                {NAV.map((item, i) => (
                  <li key={item.href} className="overflow-hidden border-b border-cream/10">
                    <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}>
                      <Link
                        href={item.href}
                        aria-current={isActive(item.href) ? 'page' : undefined}
                        className={`flex items-baseline justify-between py-4 font-display text-[2.6rem] font-semibold tracking-tight ${
                          isActive(item.href) ? 'text-marigold' : ''
                        }`}
                      >
                        {item.label}
                        <span className="font-serif text-lg italic text-cream/40">0{i + 1}</span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </nav>
            <motion.div className="mt-auto" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}>
              <Link href="/experiences" className="btn btn-primary w-full">
                Find an experience <Icon name="arrow" className="arrow h-4 w-4" />
              </Link>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
