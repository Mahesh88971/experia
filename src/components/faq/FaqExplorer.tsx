'use client'
import { AnimatePresence, motion } from 'motion/react'
import React, { useId, useMemo, useState } from 'react'
import { paragraphs } from '@/lib/format'
import { Icon } from '../site/Icon'

type Faq = { id: number; question: string; answer: string; category: number }
type Cat = { id: number; name: string }

export function FaqExplorer({ faqs, categories }: { faqs: Faq[]; categories: Cat[] }) {
  const [query, setQuery] = useState('')
  const [cat, setCat] = useState<number | 'all'>('all')
  const [open, setOpen] = useState<number | null>(null)
  const baseId = useId()

  const q = query.trim().toLowerCase()
  // Search always spans every topic; the topic selector applies when not searching.
  const visible = useMemo(
    () =>
      faqs.filter((f) => {
        if (q) return `${f.question} ${f.answer}`.toLowerCase().includes(q)
        return cat === 'all' || f.category === cat
      }),
    [faqs, q, cat],
  )
  const groups = categories
    .map((c) => ({ ...c, items: visible.filter((f) => f.category === c.id) }))
    .filter((g) => g.items.length)

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <aside className="lg:col-span-4">
        <div className="lg:sticky lg:top-28">
          <label className="relative block">
            <span className="sr-only">Search questions</span>
            <span aria-hidden className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-xl text-maroon"><Icon name="search" className="h-5 w-5" /></span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search: refunds, children, transport…"
              className="field !min-h-14 !rounded-full !pl-12 text-lg"
            />
          </label>
          <nav aria-label="FAQ topics" className="mt-6">
            <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-col lg:px-0">
              {[{ id: 'all' as const, name: 'All topics' }, ...categories].map((c) => {
                const active = !q && cat === c.id
                return (
                  <li key={c.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setCat(c.id)
                        setQuery('')
                      }}
                      aria-pressed={active}
                      className={`w-full whitespace-nowrap rounded-full px-5 py-3 text-left text-sm font-extrabold transition-colors lg:rounded-2xl ${
                        active ? 'bg-maroon text-cream' : 'bg-white text-ink hover:bg-blush'
                      }`}
                    >
                      {c.name}
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>
      </aside>

      <div className="lg:col-span-8" aria-live="polite">
        {q && (
          <p className="mb-6 text-sm font-bold text-ink-soft">
            {visible.length} {visible.length === 1 ? 'answer' : 'answers'} for “{query}”
          </p>
        )}
        {groups.length === 0 && (
          <div className="rounded-2xl border-2 border-dashed border-maroon/25 p-10 text-center">
            <p className="font-display text-3xl font-bold text-maroon">No answers for that one.</p>
            <p className="mt-2 text-ink-soft">Try another word — or just ask us. We’re happy to help.</p>
            <button type="button" onClick={() => setQuery('')} className="btn btn-maroon mt-6">
              Clear search
            </button>
          </div>
        )}
        <div className="space-y-12">
          {groups.map((g) => (
            <section key={g.id} aria-labelledby={`${baseId}-${g.id}`}>
              <h2 id={`${baseId}-${g.id}`} className="mb-4 font-display text-3xl font-bold text-maroon">
                {g.name}
              </h2>
              <ul className="space-y-3">
                {g.items.map((f) => {
                  const isOpen = open === f.id
                  const panel = `${baseId}-p-${f.id}`
                  return (
                    <li key={f.id} className={`overflow-hidden rounded-3xl bg-white ring-1 transition-shadow ${isOpen ? 'shadow-lg ring-maroon/30' : 'ring-ink/10'}`}>
                      <h3>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          aria-controls={panel}
                          onClick={() => setOpen(isOpen ? null : f.id)}
                          className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-lg font-bold"
                        >
                          {f.question}
                          <span
                            aria-hidden
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-lg transition-all duration-300 ${isOpen ? 'rotate-45 bg-maroon text-cream' : 'bg-blush text-maroon'}`}
                          >
                            +
                          </span>
                        </button>
                      </h3>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panel}
                            role="region"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                          >
                            <div className="space-y-3 px-6 pb-6 text-ink-soft">
                              {paragraphs(f.answer).map((p, i) => (
                                <p key={i} className="whitespace-pre-line">
                                  {p}
                                </p>
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
