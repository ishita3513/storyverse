'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { api, ContestView } from '@/lib/api'

const STATUS_TABS = ['ALL', 'UPCOMING', 'ACTIVE', 'COMPLETED'] as const
type StatusTab = (typeof STATUS_TABS)[number]

function ContestCard({ contest }: { contest: ContestView }) {
  const now = new Date()
  const start = new Date(contest.startTime)
  const end = new Date(contest.endTime)

  const statusColor: Record<string, string> = {
    UPCOMING: 'bg-yellow-900/50 text-yellow-400 border-yellow-800',
    ACTIVE: 'bg-green-900/50 text-green-400 border-green-800',
    COMPLETED: 'bg-gray-800 text-gray-400 border-gray-700',
  }

  const timeLabel =
    contest.status === 'UPCOMING'
      ? `Starts ${start.toLocaleDateString()}`
      : contest.status === 'ACTIVE'
        ? `Ends ${end.toLocaleDateString()}`
        : `Ended ${end.toLocaleDateString()}`

  return (
    <Link
      href={`/contests/${contest.id}`}
      className="block rounded-2xl border border-gray-800 bg-gray-900 p-5 transition hover:border-indigo-700 hover:bg-gray-800/80"
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="text-base font-semibold text-white leading-snug">{contest.title}</h2>
        <span
          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${statusColor[contest.status] ?? 'bg-gray-800 text-gray-400 border-gray-700'}`}
        >
          {contest.status}
        </span>
      </div>

      {contest.description && (
        <p className="mb-3 line-clamp-2 text-sm text-gray-400">{contest.description}</p>
      )}

      <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500">
        <span>◈ {contest.prizePoolCoins.toLocaleString()} coins prize pool</span>
        {contest.badgeLabel && <span>🏆 {contest.badgeLabel}</span>}
        <span>{contest.submissionCount} entries</span>
        <span>{timeLabel}</span>
      </div>
    </Link>
  )
}

export default function ContestsPage() {
  const [contests, setContests] = useState<ContestView[]>([])
  const [tab, setTab] = useState<StatusTab>('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    api.contests
      .list(tab === 'ALL' ? undefined : tab)
      .then(setContests)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [tab])

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">Contests</h1>
        <p className="mt-1 text-sm text-gray-400">
          Creators compete. Readers vote. Winners earn coins and badges.
        </p>
      </div>

      {/* Status tabs */}
      <div className="mb-6 flex gap-1 rounded-xl bg-gray-900 p-1 w-fit">
        {STATUS_TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
              tab === t ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
            }`}
          >
            {t === 'ALL' ? 'All' : t.charAt(0) + t.slice(1).toLowerCase()}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-900" />
          ))}
        </div>
      ) : contests.length === 0 ? (
        <div className="rounded-2xl border border-gray-800 bg-gray-900 p-10 text-center">
          <p className="text-gray-400">No contests found.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {contests.map((c) => (
            <ContestCard key={c.id} contest={c} />
          ))}
        </div>
      )}
    </div>
  )
}
