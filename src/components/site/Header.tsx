'use client'
import { AnimatePresence, motion } from 'motion/react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useState } from 'react'
import { Logo } from './Logo'
import { NAV } from './nav'

export function Header({ brand }: { brand: string }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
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
      className={`sticky top-0 z-50 transition-[background-color,box-shadow,backdrop-filter] duration-500 ${
        // No backdrop-filter while the menu is open: it would trap the fixed overlay inside the header box.
        open ? 'bg-maroon' : scrolled ? 'bg-maroon/95 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.5)] backdrop-blur-md' : 'bg-maroon'
      }`}
    >
      <div className="container-x flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" aria-label={`${brand} — home`} className="relative z-10 rounded-xl">
          <Logo brand={brand} />
        </Link>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1 lg:gap-2">
            {NAV.map((item) => {
              const active = isActive(item.href)
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`relative rounded-full px-4 py-2 text-[0.95rem] font-bold transition-colors ${
                      active ? 'text-ink' : 'text-cream/85 hover:text-cream'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="nav-pill"
                        className="absolute inset-0 -z-0 rounded-full bg-marigold"
                        transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                      />
                    )}
                    <span className="relative">{item.label}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        </nav>

        <Link href="/experiences" className="btn btn-primary hidden !min-h-10 !py-2 text-sm lg:inline-flex">
          Find an experience
        </Link>

        <button
          type="button"
          className="relative z-10 flex h-11 w-11 items-center justify-center rounded-full bg-cream/10 text-cream md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="relative block h-3.5 w-5">
            <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`} />
            <span className={`absolute left-0 top-1.5 h-0.5 w-5 rounded bg-current transition-opacity ${open ? 'opacity-0' : ''}`} />
            <span className={`absolute left-0 h-0.5 w-5 rounded bg-current transition-all duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`} />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ clipPath: 'circle(0% at 92% 2rem)' }}
            animate={{ clipPath: 'circle(150% at 92% 2rem)' }}
            exit={{ clipPath: 'circle(0% at 92% 2rem)' }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 top-0 z-0 flex flex-col bg-maroon px-6 pb-10 pt-28 text-cream md:hidden"
          >
            <div className="weave absolute left-0 right-0 top-[4.5rem] h-1.5 opacity-80" aria-hidden />
            <nav aria-label="Mobile">
              <ul className="space-y-1">
                {NAV.map((item, i) => (
                  <motion.li
                    key={item.href}
                    initial={{ opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.12 + i * 0.05 }}
                  >
                    <Link
                      href={item.href}
                      aria-current={isActive(item.href) ? 'page' : undefined}
                      className={`flex items-baseline gap-4 py-2 font-display text-5xl font-bold tracking-tight ${
                        isActive(item.href) ? 'text-marigold' : ''
                      }`}
                    >
                      <span className="font-sans text-xs font-bold text-cream/50">0{i + 1}</span>
                      {item.label}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
            <div className="mt-auto">
              <Link href="/experiences" className="btn btn-primary w-full">
                Find an experience
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
