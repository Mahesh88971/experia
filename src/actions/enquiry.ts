'use server'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

export type EnquiryState = {
  status: 'idle' | 'success' | 'error'
  message?: string
  errors?: Partial<Record<string, string>>
  values?: Record<string, string>
}

// Simple per-instance limiter: 5 enquiries per IP per 10 minutes.
const WINDOW_MS = 10 * 60 * 1000
const LIMIT = 5
const hits = new Map<string, number[]>()

function rateLimited(ip: string) {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > LIMIT
}

const clean = (v: FormDataEntryValue | null, max = 200) =>
  String(v ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, max)

export async function submitEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  const values = {
    name: clean(form.get('name'), 120),
    email: clean(form.get('email'), 160),
    phone: clean(form.get('phone'), 30),
    organisation: clean(form.get('organisation'), 160),
    destination: clean(form.get('destination'), 80),
    preferredDate: clean(form.get('preferredDate'), 40),
    groupSize: clean(form.get('groupSize'), 6),
    groupType: clean(form.get('groupType'), 80),
    interests: form.getAll('interests').map((v) => clean(v, 60)).filter(Boolean).join(', ').slice(0, 400),
    requirements: clean(form.get('requirements'), 3000),
  }

  // Honeypot: real people never see or fill this field.
  if (clean(form.get('website'))) return { status: 'success', message: 'Thank you!' }

  const errors: EnquiryState['errors'] = {}
  if (values.name.length < 2) errors.name = 'Please tell us your name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(values.email)) errors.email = 'Please enter a valid email address.'
  if (!/^[+\d][\d\s-]{7,}$/.test(values.phone)) errors.phone = 'Please enter a phone number we can reach you on.'
  const size = Number(values.groupSize)
  if (values.groupSize && (!Number.isInteger(size) || size < 1 || size > 2000)) errors.groupSize = 'Enter a group size between 1 and 2000.'
  if (Object.keys(errors).length) {
    return { status: 'error', message: 'A few details need another look.', errors, values }
  }

  const h = await headers()
  const ip = (h.get('x-forwarded-for')?.split(',')[0] || h.get('x-real-ip') || 'unknown').trim()
  if (rateLimited(ip)) {
    return { status: 'error', message: 'You’ve sent several enquiries in a short time. Please try again in a few minutes, or call us.', values }
  }

  try {
    const payload = await getPayloadClient()
    await payload.create({
      collection: 'enquiries',
      overrideAccess: true,
      data: {
        ...values,
        groupSize: values.groupSize ? size : undefined,
        status: 'new',
      },
    })
    return {
      status: 'success',
      message:
        'Thank you — your enquiry has reached the Experia team. We’ll get in touch to shape the experience with you. This is a request, not a confirmed booking.',
    }
  } catch (err) {
    console.error('Enquiry submission failed', err)
    return { status: 'error', message: 'Something went wrong on our side. Please try again, or call us directly.', values }
  }
}
