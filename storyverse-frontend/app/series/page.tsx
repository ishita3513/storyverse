'use client'

import { useEffect, useState } from 'react'
import { api, Series } from '@/lib/api'
import SeriesCard from '@/components/SeriesCard'

const SORTS = [
  { key: 'trending', label: 'Trending' },
  { key: 'latest', label: 'Latest' },
  { key: 'top', label: 'Top Rated' },
]

export default function BrowsePage() {
  const [sort, setSort] = useState('trending')
  const [series, setSeries] = useState<Series[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.series
      .list(sort, 0, 40)
      .then(setSeries)
      .catch(() => setSeries([]))
      .finally(() => setLoading(false))
  }, [sort])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Browse</h1>
        <div className="flex gap-1 rounded-xl bg-gray-900 p-1">
          {SORTS.map((s) => (
            <button
              key={s.key}
              onClick={() => setSort(s.key)}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
                sort === s.key
                  ? 'bg-indigo-600 text-white'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 20 }).map((_, i) => (
            <div key={i} className="aspect-[2/3] animate-pulse rounded-xl bg-gray-900" />
          ))}
        </div>
      ) : series.length === 0 ? (
        <div className="flex min-h-64 items-center justify-center">
          <p className="text-gray-400">No series found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {series.map((s) => (
            <SeriesCard key={s.id} series={s} />
          ))}
        </div>
      )}
    </div>
  )
}
