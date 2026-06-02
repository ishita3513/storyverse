'use client'

import { useEffect, useState } from 'react'
import { api, FeedHome } from '@/lib/api'
import HeroSection from '@/components/HeroSection'
import SeriesCard from '@/components/SeriesCard'

export default function HomePage() {
  const [feed, setFeed] = useState<FeedHome | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.feed
      .home()
      .then(setFeed)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8">
        <div className="mb-8 h-96 animate-pulse rounded-2xl bg-gray-900" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-gray-900" />
          ))}
        </div>
      </div>
    )
  }

  if (!feed) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <p className="text-gray-400">Failed to load feed.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {feed.hero && (
        <div className="mb-10">
          <HeroSection series={feed.hero} />
        </div>
      )}

      {feed.rows.map((row) => (
        <section key={row.key} className="mb-10">
          <h2 className="mb-4 text-lg font-semibold text-white">{row.title}</h2>
          {row.items.length === 0 ? (
            <p className="text-sm text-gray-500">Nothing here yet.</p>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {row.items.map((s) => (
                <SeriesCard key={s.id} series={s} />
              ))}
            </div>
          )}
        </section>
      ))}
    </div>
  )
}
