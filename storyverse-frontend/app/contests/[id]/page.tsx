'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { api, ContestDetail, SubmissionView } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

function SubmissionCard({
  sub,
  onVote,
  canVote,
}: {
  sub: SubmissionView
  onVote: (id: number) => void
  canVote: boolean
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl bg-gray-900 p-4">
      {sub.coverUrl ? (
        <img
          src={sub.coverUrl}
          alt={sub.seriesTitle}
          className="h-16 w-12 shrink-0 rounded-lg object-cover"
        />
      ) : (
        <div className="h-16 w-12 shrink-0 rounded-lg bg-gray-800" />
      )}

      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-white">{sub.seriesTitle}</p>
        <p className="text-xs text-gray-500">
          Submitted {new Date(sub.submittedAt).toLocaleDateString()}
        </p>
      </div>

      <button
        onClick={() => canVote && onVote(sub.id)}
        disabled={!canVote}
        className={`flex shrink-0 items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium transition ${
          sub.votedByMe
            ? 'bg-pink-700 text-white hover:bg-pink-600'
            : canVote
              ? 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              : 'cursor-default bg-gray-800 text-gray-500'
        }`}
      >
        <span>♥</span>
        <span>{sub.voteCount.toLocaleString()}</span>
      </button>
    </div>
  )
}

export default function ContestDetailPage() {
  const { id } = useParams<{ id: string }>()
  const { user } = useAuth()
  const router = useRouter()
  const [detail, setDetail] = useState<ContestDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [submitSeriesId, setSubmitSeriesId] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [mySeries, setMySeries] = useState<{ id: number; title: string }[]>([])

  const contestId = Number(id)

  useEffect(() => {
    api.contests
      .get(contestId)
      .then(setDetail)
      .catch(() => router.push('/contests'))
      .finally(() => setLoading(false))
  }, [contestId, router])

  useEffect(() => {
    if (user?.role === 'CREATOR') {
      api.creator.mySeries().then((list) =>
        setMySeries(list.map((s) => ({ id: s.id, title: s.title })))
      ).catch(() => {})
    }
  }, [user])

  async function handleVote(submissionId: number) {
    if (!user) { router.push('/login'); return }
    try {
      const res = await api.contests.vote(submissionId)
      setDetail((prev) => {
        if (!prev) return prev
        return {
          ...prev,
          submissions: prev.submissions.map((s) =>
            s.id === submissionId
              ? { ...s, votedByMe: res.voted, voteCount: res.voteCount }
              : s
          ),
        }
      })
    } catch {}
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!submitSeriesId) return
    setSubmitting(true)
    setSubmitError('')
    try {
      const sub = await api.contests.submit(contestId, Number(submitSeriesId))
      setDetail((prev) =>
        prev ? { ...prev, submissions: [...prev.submissions, sub] } : prev
      )
      setSubmitSeriesId('')
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to submit')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-8 space-y-4">
        <div className="h-8 w-2/3 animate-pulse rounded-lg bg-gray-900" />
        <div className="h-4 w-1/2 animate-pulse rounded-lg bg-gray-900" />
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-gray-900" />
        ))}
      </div>
    )
  }

  if (!detail) return null

  const { contest, submissions, winners } = detail
  const isActive = contest.status === 'ACTIVE' || contest.status === 'UPCOMING'
  const isCompleted = contest.status === 'COMPLETED'

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 flex items-center gap-2">
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${
              contest.status === 'ACTIVE'
                ? 'border-green-800 bg-green-900/50 text-green-400'
                : contest.status === 'UPCOMING'
                  ? 'border-yellow-800 bg-yellow-900/50 text-yellow-400'
                  : 'border-gray-700 bg-gray-800 text-gray-400'
            }`}
          >
            {contest.status}
          </span>
          {contest.badgeLabel && (
            <span className="rounded-full border border-indigo-800 bg-indigo-900/50 px-2.5 py-0.5 text-xs font-medium text-indigo-400">
              🏆 {contest.badgeLabel}
            </span>
          )}
        </div>
        <h1 className="text-2xl font-bold text-white">{contest.title}</h1>
        {contest.description && (
          <p className="mt-2 text-sm text-gray-400">{contest.description}</p>
        )}
        <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
          <span>◈ {contest.prizePoolCoins.toLocaleString()} coins prize pool</span>
          <span>
            {new Date(contest.startTime).toLocaleDateString()} –{' '}
            {new Date(contest.endTime).toLocaleDateString()}
          </span>
          <span>{contest.submissionCount} entries</span>
        </div>
        {contest.rules && (
          <div className="mt-4 rounded-xl border border-gray-800 bg-gray-900 p-4">
            <p className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-500">Rules</p>
            <p className="text-sm text-gray-300 whitespace-pre-line">{contest.rules}</p>
          </div>
        )}
      </div>

      {/* Winners */}
      {isCompleted && winners.length > 0 && (
        <div className="mb-8">
          <h2 className="mb-3 text-lg font-semibold text-white">Winners</h2>
          <div className="space-y-2">
            {winners.map((w) => (
              <div
                key={w.rank}
                className="flex items-center gap-3 rounded-xl border border-gray-800 bg-gray-900 px-4 py-3"
              >
                <span className="text-xl">
                  {w.rank === 1 ? '🥇' : w.rank === 2 ? '🥈' : '🥉'}
                </span>
                <span className="flex-1 font-medium text-white">{w.seriesTitle}</span>
                <span className="text-sm text-yellow-400">◈ {w.coinsAwarded.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Creator submit form */}
      {user?.role === 'CREATOR' && isActive && mySeries.length > 0 && (
        <div className="mb-8 rounded-2xl border border-indigo-900 bg-indigo-950/40 p-5">
          <h2 className="mb-3 text-base font-semibold text-white">Submit your series</h2>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <select
              value={submitSeriesId}
              onChange={(e) => setSubmitSeriesId(e.target.value)}
              className="flex-1 rounded-xl border border-gray-700 bg-gray-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
            >
              <option value="">Choose a series…</option>
              {mySeries.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!submitSeriesId || submitting}
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? 'Submitting…' : 'Submit'}
            </button>
          </form>
          {submitError && (
            <p className="mt-2 text-xs text-red-400">{submitError}</p>
          )}
        </div>
      )}

      {/* Submissions leaderboard */}
      <div>
        <h2 className="mb-3 text-lg font-semibold text-white">
          Entries{' '}
          {submissions.length > 0 && (
            <span className="text-gray-400">({submissions.length})</span>
          )}
        </h2>
        {submissions.length === 0 ? (
          <p className="text-sm text-gray-500">No entries yet.</p>
        ) : (
          <div className="space-y-2">
            {submissions.map((sub) => (
              <SubmissionCard
                key={sub.id}
                sub={sub}
                onVote={handleVote}
                canVote={!!user && !isCompleted}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
