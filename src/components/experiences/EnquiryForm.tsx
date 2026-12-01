'use client'
import { AnimatePresence, motion } from 'motion/react'
import React, { useActionState, useEffect, useRef } from 'react'
import { submitEnquiry, type EnquiryState } from '@/actions/enquiry'
import { Icon } from '../site/Icon'

const INTERESTS = ['Arts & crafts', 'Performing arts', 'Heritage', 'Food & traditions', 'City discovery', 'Meeting artisans']
const GROUP_TYPES = ['Family & friends', 'Corporate team', 'School / college', 'International visitors / delegation', 'Special-interest group', 'Other']

export function EnquiryForm({ destinations }: { destinations: string[] }) {
  const [state, action, pending] = useActionState<EnquiryState, FormData>(submitEnquiry, { status: 'idle' })
  const statusRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (state.status !== 'idle') statusRef.current?.focus()
  }, [state])

  if (state.status === 'success') {
    return (
      <motion.div
        ref={statusRef}
        tabIndex={-1}
        role="status"
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="rounded-2xl bg-turquoise p-10 text-ink outline-none"
      >
        <p className="font-display text-4xl font-bold">Enquiry received</p>
        <p className="mt-4 max-w-lg text-lg">{state.message}</p>
      </motion.div>
    )
  }

  const v = state.values ?? {}
  const err = state.errors ?? {}

  return (
    <form action={action} noValidate className="relative grid gap-5 rounded-2xl bg-white p-6 shadow-[0_30px_80px_-40px_rgba(133,43,70,0.45)] sm:grid-cols-2 md:p-10">
      <AnimatePresence>
        {state.status === 'error' && (
          <motion.div
            ref={statusRef}
            tabIndex={-1}
            role="alert"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl bg-coral/15 px-5 py-4 font-semibold text-maroon outline-none sm:col-span-2"
          >
            {state.message}
          </motion.div>
        )}
      </AnimatePresence>

      <Field label="Your name" name="name" required defaultValue={v.name} error={err.name} autoComplete="name" />
      <Field label="Organisation (if any)" name="organisation" defaultValue={v.organisation} autoComplete="organization" />
      <Field label="Email" name="email" type="email" required defaultValue={v.email} error={err.email} autoComplete="email" />
      <Field label="Phone" name="phone" type="tel" required defaultValue={v.phone} error={err.phone} autoComplete="tel" />

      <label className="block">
        <span className="mb-1.5 block text-sm font-bold">Destination</span>
        <select name="destination" defaultValue={v.destination ?? ''} className="field">
          <option value="">Not sure yet</option>
          {destinations.map((d) => (
            <option key={d}>{d}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-bold">Who’s coming?</span>
        <select name="groupType" defaultValue={v.groupType ?? ''} className="field">
          <option value="">Choose one</option>
          {GROUP_TYPES.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </select>
      </label>
      <Field label="Preferred date" name="preferredDate" type="date" defaultValue={v.preferredDate} />
      <Field label="Group size" name="groupSize" type="number" min={1} max={2000} inputMode="numeric" defaultValue={v.groupSize} error={err.groupSize} />

      <fieldset className="sm:col-span-2">
        <legend className="mb-2 text-sm font-bold">Areas of interest</legend>
        <div className="flex flex-wrap gap-2">
          {INTERESTS.map((i) => (
            <label key={i} className="cursor-pointer">
              <input type="checkbox" name="interests" value={i} defaultChecked={v.interests?.includes(i)} className="peer sr-only" />
              <span className="chip border-[1.5px] border-maroon/25 px-4 py-2 text-sm text-maroon transition peer-checked:border-maroon peer-checked:bg-maroon peer-checked:text-cream peer-focus-visible:ring-4 peer-focus-visible:ring-turquoise/40">
                {i}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block sm:col-span-2">
        <span className="mb-1.5 block text-sm font-bold">Anything else we should know?</span>
        <textarea
          name="requirements"
          rows={4}
          defaultValue={v.requirements}
          placeholder="Occasion, languages, accessibility needs, timings…"
          className="field resize-y"
        />
      </label>

      {/* Honeypot */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="flex flex-col gap-4 sm:col-span-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-ink-soft">We’ll reply to plan it with you. Sending an enquiry doesn’t confirm a booking.</p>
        <button type="submit" disabled={pending} className="btn btn-maroon shrink-0">
          {pending ? 'Sending…' : 'Send enquiry'} <Icon name="arrow" className="arrow h-4 w-4" />
        </button>
      </div>
    </form>
  )
}

function Field({
  label,
  error,
  required,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string; name: string }) {
  const id = `f-${props.name}`
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-1.5 block text-sm font-bold">
        {label} {required && <span className="text-coral" aria-hidden>*</span>}
      </span>
      <input
        id={id}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-err` : undefined}
        className="field"
        {...props}
      />
      {error && (
        <span id={`${id}-err`} className="mt-1.5 block text-sm font-semibold text-coral">
          {error}
        </span>
      )}
    </label>
  )
}
