import Link from 'next/link'
import { Series } from '@/lib/api'

export default function SeriesCard({ series }: { series: Series }) {
  return (
    <Link href={`/series/${series.id}`} className="group block">
      <div className="relative overflow-hidden rounded-xl bg-gray-900 transition-transform duration-200 group-hover:-translate-y-1">
        <div className="aspect-[2/3] w-full bg-gray-800">
          {series.coverUrl ? (
            <img
              src={series.coverUrl}
              alt={series.title}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-gradient-to-br from-indigo-900 to-purple-900">
              <span className="text-4xl font-bold text-indigo-300 opacity-60">
                {series.title[0]}
              </span>
            </div>
          )}
        </div>

        {series.premium && (
          <div className="absolute left-2 top-2 rounded-md bg-yellow-500 px-2 py-0.5 text-xs font-bold text-black">
            PREMIUM
          </div>
        )}

        <div className="p-3">
          <h3 className="truncate text-sm font-semibold text-white">{series.title}</h3>
          <div className="mt-1 flex items-center justify-between">
            {series.genre && (
              <span className="text-xs text-indigo-400">{series.genre}</span>
            )}
            <div className="ml-auto flex items-center gap-2 text-xs text-gray-500">
              <span>{Number(series.viewCount).toLocaleString()} views</span>
            </div>
          </div>
          {series.ratingAvg && Number(series.ratingAvg) > 0 && (
            <div className="mt-1 flex items-center gap-1">
              <span className="text-yellow-400 text-xs">★</span>
              <span className="text-xs text-gray-400">{Number(series.ratingAvg).toFixed(1)}</span>
              <span className="text-xs text-gray-600 ml-1">{series.episodeCount} eps</span>
            </div>
          )}
        </div>
      </div>
    </Link>
  )
}
