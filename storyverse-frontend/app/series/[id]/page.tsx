'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { api, Series, Episode } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

export default function SeriesDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()

  const [series, setSeries] = useState<Series | null>(null)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [loading, setLoading] = useState(true)
  const [bookmarked, setBookmarked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const [liked, setLiked] = useState(false)

  useEffect(() => {
    const sid = Number(id)
    setLoading(true)
    Promise.all([api.series.get(sid), api.series.episodes(sid)])
      .then(([s, eps]) => {
        setSeries(s)
        setLikeCount(s.likeCount)
        setEpisodes(eps)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [id])

  async function toggleBookmark() {
    if (!user) return
    try {
      const res = await api.social.bookmark(Number(id))
      setBookmarked(res.bookmarked)
    } catch {}
  }

  async function toggleLike() {
    if (!user) return
    try {
      const res = await api.social.like('SERIES', Number(id))
      setLiked(res.liked)
      setLikeCount(Number(res.count))
    } catch {}
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6 h-64 animate-pulse rounded-2xl bg-gray-900" />
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-900" />
          ))}
        </div>
      </div>
    )
  }

  if (!series) {
    return (
      <div className="flex min-h-96 items-center justify-center">
        <p className="text-gray-400">Series not found.</p>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      {/* Header */}
      <div className="mb-8 flex gap-6">
        <div className="h-48 w-32 flex-shrink-0 overflow-hidden rounded-xl bg-gray-800">
          {series.coverUrl ? (
            <img src={series.coverUrl} alt={series.title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-900 to-purple-900">
              <span className="text-3xl font-bold text-indigo-300 opacity-60">{series.title[0]}</span>
            </div>
          )}
        </div>

        <div className="flex flex-col justify-between">
          <div>
            {series.genre && (
              <span className="mb-2 inline-block text-xs font-medium text-indigo-400">{series.genre}</span>
            )}
            <h1 className="text-2xl font-bold text-white md:text-3xl">{series.title}</h1>
            {series.synopsis && (
              <p className="mt-2 text-sm text-gray-400 line-clamp-3">{series.synopsis}</p>
            )}
            <div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
              <span>{Number(series.viewCount).toLocaleString()} reads</span>
              <span>{series.episodeCount} episodes</span>
              {Number(series.ratingAvg) > 0 && (
                <span className="text-yellow-400">★ {Number(series.ratingAvg).toFixed(1)}</span>
              )}
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  series.status === 'ONGOING'
                    ? 'bg-green-900/50 text-green-400'
                    : 'bg-gray-800 text-gray-400'
                }`}
              >
                {series.status}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {episodes.length > 0 && (
              <Link
                href={`/series/${series.id}/${episodes[0].id}`}
                className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
              >
                Start Reading
              </Link>
            )}
            <button
              onClick={toggleBookmark}
              className={`rounded-xl px-5 py-2 text-sm font-medium transition ${
                bookmarked
                  ? 'bg-yellow-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              {bookmarked ? '★ Saved' : '☆ Save'}
            </button>
            <button
              onClick={toggleLike}
              className={`flex items-center gap-1.5 rounded-xl px-5 py-2 text-sm font-medium transition ${
                liked ? 'bg-pink-700 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <span>♥</span>
              <span>{likeCount.toLocaleString()}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Episode list */}
      <h2 className="mb-4 text-lg font-semibold text-white">Episodes</h2>
      {episodes.length === 0 ? (
        <p className="text-sm text-gray-500">No episodes yet.</p>
      ) : (
        <div className="space-y-2">
          {episodes.map((ep) => (
            <Link
              key={ep.id}
              href={`/series/${series.id}/${ep.id}`}
              className="flex items-center justify-between rounded-xl bg-gray-900 px-5 py-4 transition hover:bg-gray-800"
            >
              <div className="flex items-center gap-4">
                <span className="w-8 text-sm font-bold text-indigo-400">#{ep.number}</span>
                <div>
                  <p className="text-sm font-medium text-white">{ep.title}</p>
                  <p className="text-xs text-gray-500">
                    {Number(ep.viewCount).toLocaleString()} reads
                    {ep.publishAt && ` · ${new Date(ep.publishAt).toLocaleDateString()}`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {ep.premium && (
                  <span className="rounded-md bg-yellow-500/20 px-2 py-0.5 text-xs font-medium text-yellow-400">
                    {ep.coinPrice > 0 ? `◈ ${ep.coinPrice}` : 'Premium'}
                  </span>
                )}
                <span className="text-gray-600">›</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
