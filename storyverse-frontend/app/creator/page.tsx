'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import UploadStudio from '@/components/creator/UploadStudio'

interface AnalyticsData {
  creatorId: number
  range: string
  revenueCents: number
  subscribers: number
  reads: number
  ratingAvg: number
  series: Array<{ d: string; revenue: number; reads: number }>
  revenueSources: Array<{ name: string; pct: number }>
}

interface RevenueData {
  balanceCents: number
  lifetimeCents: number
  commissionRate: number
  nextPayout: string
}

function StatCard({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-2xl bg-gray-900 p-5">
      <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">{label}</p>
      <p className="mt-2 text-3xl font-bold text-white">{value}</p>
      {sub && <p className="mt-1 text-xs text-gray-500">{sub}</p>}
    </div>
  )
}

function BarChart({ data }: { data: Array<{ d: string; reads: number }> }) {
  const max = Math.max(...data.map((d) => d.reads), 1)
  return (
    <div className="flex h-32 items-end gap-1">
      {data.map((d) => (
        <div key={d.d} className="flex flex-1 flex-col items-center gap-1">
          <div
            className="w-full rounded-sm bg-indigo-600 transition-all"
            style={{ height: `${(d.reads / max) * 100}%`, minHeight: 2 }}
          />
          <span className="text-xs text-gray-600">{d.d}</span>
        </div>
      ))}
    </div>
  )
}

export default function CreatorPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tab, setTab] = useState<'analytics' | 'upload'>('analytics')
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null)
  const [revenue, setRevenue] = useState<RevenueData | null>(null)
  const [range, setRange] = useState('30d')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/login')
      return
    }
    if (tab !== 'analytics') return
    setLoading(true)
    Promise.all([api.creator.analytics(range), api.creator.revenue()])
      .then(([a, r]) => {
        setAnalytics(a as unknown as AnalyticsData)
        setRevenue(r as unknown as RevenueData)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [user, authLoading, range, router, tab])

  if (authLoading || loading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-6 h-8 w-48 animate-pulse rounded-lg bg-gray-900" />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-900" />
          ))}
        </div>
      </div>
    )
  }

  if (!analytics || !revenue) return null

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white">Creator Studio</h1>
        {tab === 'analytics' && (
          <div className="flex gap-1 rounded-xl bg-gray-900 p-1">
            {['7d', '30d', '90d'].map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRange(r)}
                className={`rounded-lg px-3 py-1 text-sm font-medium transition ${
                  range === r ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tab switcher */}
      <div className="mb-6 flex gap-1 rounded-xl bg-gray-900 p-1 w-fit">
        <button
          type="button"
          onClick={() => setTab('analytics')}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
            tab === 'analytics' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          Analytics
        </button>
        <button
          type="button"
          onClick={() => setTab('upload')}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition ${
            tab === 'upload' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          Upload Studio
        </button>
      </div>

      {tab === 'upload' && <UploadStudio />}

      {tab === 'analytics' && analytics && revenue && <>
      {/* Stats */}
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        <StatCard
          label="Revenue"
          value={`$${(analytics.revenueCents / 100).toLocaleString()}`}
          sub={`${range} period`}
        />
        <StatCard
          label="Subscribers"
          value={analytics.subscribers.toLocaleString()}
        />
        <StatCard
          label="Reads"
          value={analytics.reads.toLocaleString()}
        />
        <StatCard
          label="Rating"
          value={`★ ${analytics.ratingAvg}`}
        />
      </div>

      {/* Charts row */}
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="col-span-2 rounded-2xl bg-gray-900 p-5">
          <p className="mb-4 text-sm font-medium text-gray-400">Reads this week</p>
          <BarChart data={analytics.series} />
        </div>

        <div className="rounded-2xl bg-gray-900 p-5">
          <p className="mb-4 text-sm font-medium text-gray-400">Revenue sources</p>
          <div className="space-y-3">
            {analytics.revenueSources.map((s) => (
              <div key={s.name}>
                <div className="mb-1 flex justify-between text-xs text-gray-400">
                  <span>{s.name}</span>
                  <span>{s.pct}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-gray-800">
                  <div
                    className="h-full rounded-full bg-indigo-500"
                    style={{ width: `${s.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Payout card */}
      <div className="rounded-2xl bg-gray-900 p-5">
        <p className="mb-4 text-sm font-medium text-gray-400">Earnings</p>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-gray-500">Available</p>
            <p className="mt-1 text-xl font-bold text-green-400">
              ${(revenue.balanceCents / 100).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Lifetime</p>
            <p className="mt-1 text-xl font-bold text-white">
              ${(revenue.lifetimeCents / 100).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Next payout</p>
            <p className="mt-1 text-xl font-bold text-white">{revenue.nextPayout}</p>
          </div>
        </div>
        <button type="button" className="mt-4 rounded-xl bg-green-700 px-5 py-2 text-sm font-medium text-white transition hover:bg-green-600">
          Request payout
        </button>
      </div>
      </>}
    </div>
  )
}
