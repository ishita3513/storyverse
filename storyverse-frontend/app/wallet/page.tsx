'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { api } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

const BUNDLES = [
  { id: 'coins_100', coins: 100, price: '$0.99', bonus: '' },
  { id: 'coins_500', coins: 500, price: '$3.99', bonus: '+ 50 bonus' },
  { id: 'coins_1200', coins: 1200, price: '$7.99', bonus: '+ 200 bonus' },
  { id: 'coins_3000', coins: 3000, price: '$17.99', bonus: '+ 600 bonus' },
]

export default function WalletPage() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const [balance, setBalance] = useState<number | null>(null)
  const [purchasing, setPurchasing] = useState<string | null>(null)

  useEffect(() => {
    if (authLoading) return
    if (!user) {
      router.push('/login')
      return
    }
    api.wallet.get().then((w) => setBalance(w.coinBalance)).catch(() => {})
  }, [user, authLoading, router])

  async function buyCoins(bundleId: string) {
    setPurchasing(bundleId)
    try {
      const res = await api.wallet.buyCoins(bundleId)
      window.location.assign(res.checkoutUrl)
    } catch {
      setPurchasing(null)
    }
  }

  if (authLoading) return null

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-white">Wallet</h1>

      {/* Balance card */}
      <div className="mb-8 rounded-2xl bg-gradient-to-br from-indigo-900 to-purple-900 p-6">
        <p className="text-sm text-indigo-300">Current balance</p>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-5xl font-bold text-white">
            {balance !== null ? balance.toLocaleString() : '—'}
          </span>
          <span className="text-xl text-yellow-400">◈</span>
          <span className="text-sm text-indigo-300">coins</span>
        </div>
        <p className="mt-3 text-xs text-indigo-400">
          Use coins to unlock premium episodes and tip creators.
        </p>
      </div>

      {/* Buy coins */}
      <h2 className="mb-4 text-lg font-semibold text-white">Buy coins</h2>
      <div className="grid grid-cols-2 gap-3">
        {BUNDLES.map((b) => (
          <button
            key={b.id}
            onClick={() => buyCoins(b.id)}
            disabled={purchasing === b.id}
            className="flex flex-col items-center rounded-2xl border border-gray-800 bg-gray-900 p-5 text-center transition hover:border-indigo-600 hover:bg-gray-800 disabled:opacity-60"
          >
            <span className="text-2xl font-bold text-yellow-400">◈ {b.coins.toLocaleString()}</span>
            {b.bonus && <span className="mt-0.5 text-xs text-green-400">{b.bonus}</span>}
            <span className="mt-3 text-sm font-semibold text-white">{b.price}</span>
            {purchasing === b.id && (
              <span className="mt-2 text-xs text-gray-400">Redirecting...</span>
            )}
          </button>
        ))}
      </div>

      <p className="mt-6 text-center text-xs text-gray-600">
        Coins are non-refundable. For support, contact help@storyverse.app
      </p>
    </div>
  )
}
