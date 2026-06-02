import Link from 'next/link'
import { Series } from '@/lib/api'

export default function HeroSection({ series }: { series: Series }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gray-900">
      <div className="absolute inset-0">
        {series.coverUrl ? (
          <img
            src={series.coverUrl}
            alt={series.title}
            className="h-full w-full object-cover opacity-40"
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-indigo-900 via-purple-900 to-gray-900" />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950 via-gray-950/70 to-transparent" />
      </div>

      <div className="relative z-10 flex min-h-72 items-end p-8 md:min-h-96 md:p-12">
        <div className="max-w-xl">
          {series.genre && (
            <span className="mb-3 inline-block rounded-full bg-indigo-600/30 px-3 py-1 text-xs font-medium text-indigo-300 ring-1 ring-indigo-500/30">
              {series.genre}
            </span>
          )}
          <h1 className="text-3xl font-bold text-white md:text-5xl">{series.title}</h1>
          {series.synopsis && (
            <p className="mt-3 line-clamp-2 text-sm text-gray-300 md:text-base">
              {series.synopsis}
            </p>
          )}
          <div className="mt-2 flex items-center gap-4 text-xs text-gray-400">
            {Number(series.ratingAvg) > 0 && (
              <span className="text-yellow-400">★ {Number(series.ratingAvg).toFixed(1)}</span>
            )}
            <span>{Number(series.viewCount).toLocaleString()} reads</span>
            <span>{series.episodeCount} episodes</span>
          </div>
          <div className="mt-6 flex gap-3">
            <Link
              href={`/series/${series.id}`}
              className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
            >
              Start Reading
            </Link>
            <Link
              href={`/series/${series.id}`}
              className="rounded-xl bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              Details
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
