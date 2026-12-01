import type { Payload } from 'payload'
import React from 'react'

type Props = { payload: Payload }

const isSafeUrl = (v?: string | null) => {
  if (!v) return false
  try {
    const u = new URL(v)
    return u.protocol === 'https:' || u.protocol === 'http:'
  } catch {
    return false
  }
}

const card: React.CSSProperties = {
  border: '1px solid var(--theme-elevation-150)',
  borderRadius: 14,
  padding: '16px 18px',
  background: 'var(--theme-elevation-0)',
}

export async function StudioDashboard({ payload }: Props) {
  const [all, published, destinations, drafted, recentExp, recentDest, enquiries, placeholders, liveExperiences] =
    await Promise.all([
      payload.count({ collection: 'experiences', overrideAccess: true }),
      payload.count({ collection: 'experiences', where: { _status: { equals: 'published' } }, overrideAccess: true }),
      payload.count({ collection: 'destinations', overrideAccess: true }),
      payload.findVersions({
        collection: 'experiences',
        where: { and: [{ latest: { equals: true } }, { 'version._status': { equals: 'draft' } }] },
        limit: 50,
        overrideAccess: true,
        depth: 0,
      }),
      payload.find({ collection: 'experiences', sort: '-updatedAt', limit: 5, depth: 0, overrideAccess: true, draft: true }),
      payload.find({ collection: 'destinations', sort: '-updatedAt', limit: 3, depth: 0, overrideAccess: true, draft: true }),
      payload.count({ collection: 'enquiries', where: { status: { equals: 'new' } }, overrideAccess: true }),
      payload.count({ collection: 'media', where: { isPlaceholder: { equals: true } }, overrideAccess: true }),
      payload.find({ collection: 'experiences', limit: 200, depth: 0, overrideAccess: true, draft: true }),
    ])

  const missingLinks = liveExperiences.docs.flatMap((exp) =>
    (exp.packages ?? [])
      .filter((p) => p.status !== 'hidden' && !isSafeUrl(p.bookingUrl))
      .map((p) => ({ id: exp.id, title: exp.title, pkg: p.name })),
  )
  const draftCount = all.totalDocs - published.totalDocs
  const unpublishedChanges = drafted.docs.filter((v) => v.parent).length

  const stats = [
    { label: 'Total experiences', value: all.totalDocs, href: '/admin/collections/experiences' },
    { label: 'Published', value: published.totalDocs, href: '/admin/collections/experiences?where[_status][equals]=published' },
    { label: 'Drafts', value: draftCount, href: '/admin/collections/experiences?where[_status][equals]=draft' },
    { label: 'Destinations', value: destinations.totalDocs, href: '/admin/collections/destinations' },
    { label: 'Unpublished changes', value: unpublishedChanges, href: '/admin/collections/experiences', tone: unpublishedChanges ? '#b45309' : undefined },
    { label: 'Missing booking links', value: missingLinks.length, href: '#missing-links', tone: missingLinks.length ? '#b91c1c' : undefined },
    { label: 'New enquiries', value: enquiries.totalDocs, href: '/admin/collections/enquiries', tone: enquiries.totalDocs ? '#0f766e' : undefined },
    { label: 'Stand-in images to replace', value: placeholders.totalDocs, href: '/admin/collections/media?where[isPlaceholder][equals]=true', tone: placeholders.totalDocs ? '#b45309' : undefined },
  ]

  const actions = [
    { label: '+ Add experience', href: '/admin/collections/experiences/create', primary: true },
    { label: 'Manage experiences', href: '/admin/collections/experiences' },
    { label: 'Manage destinations', href: '/admin/collections/destinations' },
    { label: 'Manage homepage', href: '/admin/globals/home' },
    { label: 'Manage Our Story', href: '/admin/globals/our-story' },
    { label: 'Manage FAQs', href: '/admin/collections/faqs' },
    { label: 'Media library', href: '/admin/collections/media' },
    { label: 'Site settings', href: '/admin/globals/settings' },
  ]

  const recent = [
    ...recentExp.docs.map((d) => ({ title: d.title, href: `/admin/collections/experiences/${d.id}`, kind: 'Experience', at: d.updatedAt, status: d._status })),
    ...recentDest.docs.map((d) => ({ title: d.name, href: `/admin/collections/destinations/${d.id}`, kind: 'Destination', at: d.updatedAt, status: d._status })),
  ]
    .sort((a, b) => (a.at < b.at ? 1 : -1))
    .slice(0, 6)

  return (
    <section style={{ marginBottom: 40 }}>
      <div
        style={{
          ...card,
          background: 'linear-gradient(120deg, #7A1C2E 0%, #A8445A 100%)',
          color: '#FBF4E8',
          border: 'none',
          padding: '26px 28px',
          marginBottom: 20,
        }}
      >
        <div style={{ letterSpacing: '0.16em', fontSize: 12, fontWeight: 700, color: '#F2A93B' }}>EXPERIA CONTENT STUDIO</div>
        <h1 style={{ margin: '6px 0 6px', color: '#FBF4E8', fontSize: 30 }}>What are we bringing to life today?</h1>
        <p style={{ margin: 0, opacity: 0.85, maxWidth: 640 }}>
          Create → Edit → Save draft → Preview → Publish. Visitors only ever see published content.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 18 }}>
          {actions.map((a) => (
            <a
              key={a.href}
              href={a.href}
              style={{
                padding: '9px 14px',
                borderRadius: 999,
                fontWeight: 700,
                fontSize: 14,
                textDecoration: 'none',
                background: a.primary ? '#F2A93B' : 'rgba(255,248,237,0.14)',
                color: a.primary ? '#1E1714' : '#FBF4E8',
              }}
            >
              {a.label}
            </a>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12, marginBottom: 20 }}>
        {stats.map((s) => (
          <a key={s.label} href={s.href} style={{ ...card, textDecoration: 'none', color: 'inherit' }}>
            <div style={{ fontSize: 30, fontWeight: 800, color: s.tone ?? 'var(--theme-text)' }}>{s.value}</div>
            <div style={{ fontSize: 13, opacity: 0.75 }}>{s.label}</div>
          </a>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 12 }}>
        <div style={card}>
          <h3 style={{ marginTop: 0 }}>Recently edited</h3>
          {recent.length === 0 && <p>Nothing yet.</p>}
          <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {recent.map((r) => (
              <li key={r.href} style={{ padding: '8px 0', borderTop: '1px solid var(--theme-elevation-100)' }}>
                <a href={r.href} style={{ fontWeight: 600 }}>
                  {r.title}
                </a>
                <span style={{ opacity: 0.6, fontSize: 12 }}>
                  {' '}
                  · {r.kind} · {r.status === 'published' ? 'Published' : 'Draft'} · {new Date(r.at).toLocaleString('en-IN')}
                </span>
              </li>
            ))}
          </ul>
        </div>
        <div style={card} id="missing-links">
          <h3 style={{ marginTop: 0 }}>Missing booking links</h3>
          {missingLinks.length === 0 ? (
            <p>Every visible package has a booking link. 🎉</p>
          ) : (
            <>
              <p style={{ opacity: 0.75, marginTop: 0 }}>
                These packages show “Contact Experia” instead of a Book button until a link is added.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {missingLinks.map((m, i) => (
                  <li key={i} style={{ padding: '8px 0', borderTop: '1px solid var(--theme-elevation-100)' }}>
                    <a href={`/admin/collections/experiences/${m.id}`} style={{ fontWeight: 600 }}>
                      {m.title}
                    </a>
                    <span style={{ opacity: 0.7 }}> — {m.pkg}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </section>
  )
}
