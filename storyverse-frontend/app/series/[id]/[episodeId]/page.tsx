'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { api, Episode, Series } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import CommentSection from '@/components/CommentSection'

export default function ReaderPage() {
  const { id, episodeId } = useParams<{ id: string; episodeId: string }>()
  const { user } = useAuth()

  const [series, setSeries] = useState<Series | null>(null)
  const [episode, setEpisode] = useState<Episode | null>(null)
  const [allEpisodes, setAllEpisodes] = useState<Episode[]>([])
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)
  const readerRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  const sid = Number(id)
  const eid = Number(episodeId)

  useEffect(() => {
    Promise.all([api.series.get(sid), api.series.episodes(sid)]).then(([s, eps]) => {
      setSeries(s)
      setAllEpisodes(eps)
      const ep = eps.find((e) => e.id === eid) ?? null
      setEpisode(ep)
      if (ep) setLikeCount(0)
    })
  }, [sid, eid])

  useEffect(() => {
    function onScroll() {
      const el = readerRef.current
      if (!el) return
      const scrolled = window.scrollY + window.innerHeight
      const total = el.offsetTop + el.scrollHeight
      const pct = Math.min(100, Math.round((scrolled / total) * 100))
      if (progressBarRef.current) progressBarRef.current.style.width = `${pct}%`

      if (saveTimer.current) clearTimeout(saveTimer.current)
      saveTimer.current = setTimeout(() => {
        if (user && episode) {
          api.reader.saveProgress(eid, sid, pct).catch(() => {})
        }
      }, 1500)
    }
    window.addEventListener('scroll', onScroll)
    return () => window.removeEventListener('scroll', onScroll)
  }, [user, episode, eid, sid])

  async function toggleLike() {
    if (!user) return
    try {
      const res = await api.social.like('EPISODE', eid)
      setLiked(res.liked)
      setLikeCount(Number(res.count))
    } catch {}
  }

  const epIndex = allEpisodes.findIndex((e) => e.id === eid)
  const prevEp = epIndex > 0 ? allEpisodes[epIndex - 1] : null
  const nextEp = epIndex < allEpisodes.length - 1 ? allEpisodes[epIndex + 1] : null

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      {/* Progress bar */}
      <div className="fixed left-0 top-0 z-50 h-0.5 w-full bg-gray-800">
        <div
          ref={progressBarRef}
          className="h-full w-0 bg-indigo-500 transition-all duration-300"
        />
      </div>

      {/* Header */}
      <div className="mb-8">
        {series && (
          <Link href={`/series/${sid}`} className="text-xs text-indigo-400 hover:underline">
            ← {series.title}
          </Link>
        )}
        {episode && (
          <h1 className="mt-2 text-2xl font-bold text-white">
            #{episode.number} — {episode.title}
          </h1>
        )}
      </div>

      {/* Reader content */}
      <div ref={readerRef} className="mb-10">
        {episode?.premium && !user ? (
          <div className="flex flex-col items-center gap-4 rounded-2xl border border-yellow-700 bg-yellow-950/30 py-16 text-center">
            <span className="text-4xl">🔒</span>
            <p className="font-semibold text-white">Premium Episode</p>
            <p className="text-sm text-gray-400">Sign in and unlock with coins to read this episode.</p>
            <Link
              href="/login"
              className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Sign in to read
            </Link>
          </div>
        ) : (
          <div className="prose prose-invert max-w-none">
            <div className="rounded-2xl bg-gray-900 p-8 text-center text-gray-400">
              <p className="text-lg">
                [Episode content would be displayed here — panels, pages, or text depending on series format.]
              </p>
              <p className="mt-4 text-sm text-gray-600">
                Scroll down to track reading progress and leave a comment.
              </p>
            </div>
            <div className="mt-4 h-64 rounded-2xl bg-gray-800 opacity-40" />
            <div className="mt-4 h-96 rounded-2xl bg-gray-800 opacity-30" />
            <div className="mt-4 h-64 rounded-2xl bg-gray-800 opacity-20" />
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="mb-10 flex items-center justify-between border-t border-gray-800 pt-6">
        <div className="flex gap-2">
          {prevEp && (
            <Link
              href={`/series/${sid}/${prevEp.id}`}
              className="rounded-xl bg-gray-800 px-4 py-2 text-sm text-gray-300 transition hover:bg-gray-700"
            >
              ← Prev
            </Link>
          )}
          {nextEp && (
            <Link
              href={`/series/${sid}/${nextEp.id}`}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              Next →
            </Link>
          )}
        </div>

        <button
          onClick={toggleLike}
          className={`flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition ${
            liked ? 'bg-pink-700 text-white' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
          }`}
        >
          <span>♥</span>
          <span>{likeCount > 0 ? likeCount.toLocaleString() : 'Like'}</span>
        </button>
      </div>

      {/* Comments */}
      <CommentSection episodeId={eid} />
    </div>
  )
}
