import React from 'react'
import { paragraphs } from '@/lib/format'

/** Renders CMS textarea content: blank lines → paragraphs, "## " → headings. */
export function Prose({ text, className = '' }: { text?: string | null; className?: string }) {
  const blocks = paragraphs(text)
  if (!blocks.length) return null
  return (
    <div className={`space-y-4 ${className}`}>
      {blocks.map((b, i) =>
        b.startsWith('## ') ? (
          <h2 key={i} className="pt-4 font-display text-2xl font-bold">
            {b.slice(3)}
          </h2>
        ) : (
          <p key={i} className="whitespace-pre-line">
            {b}
          </p>
        ),
      )}
    </div>
  )
}
