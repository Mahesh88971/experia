import Link from 'next/link'

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[70svh] flex-col items-start justify-center py-24">
      <p className="kicker text-coral">404</p>
      <h1 className="display-xl mt-5 text-maroon">This story isn’t written yet.</h1>
      <p className="mt-6 max-w-lg text-lg text-ink-soft">
        The page you’re after may have moved, or the experience may no longer be available.
      </p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/experiences" className="btn btn-maroon">
          Explore experiences
        </Link>
        <Link href="/" className="btn btn-ghost text-maroon">
          Back home
        </Link>
      </div>
    </section>
  )
}
