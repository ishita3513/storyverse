'use client'

import { useEffect, useRef, useState } from 'react'
import { api, SeriesWithEpisodes, EpisodeWithPages, PageView } from '@/lib/api'

// ── Series card in the sidebar list ─────────────────────────────────────────

function SeriesListItem({
  series,
  active,
  onClick,
}: {
  series: SeriesWithEpisodes
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full rounded-xl p-3 text-left transition ${
        active ? 'bg-indigo-900/60 ring-1 ring-indigo-600' : 'bg-gray-800 hover:bg-gray-700'
      }`}
    >
      <div className="flex items-center gap-3">
        {series.coverUrl ? (
          <img src={series.coverUrl} alt="" className="h-10 w-8 rounded object-cover shrink-0" />
        ) : (
          <div className="h-10 w-8 shrink-0 rounded bg-gray-700" />
        )}
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{series.title}</p>
          <p className="text-xs text-gray-500">
            {series.episodeCount} ep · {series.status}
          </p>
        </div>
      </div>
    </button>
  )
}

// ── New series form ──────────────────────────────────────────────────────────

function NewSeriesForm({ onCreated }: { onCreated: (s: SeriesWithEpisodes) => void }) {
  const [title, setTitle] = useState('')
  const [synopsis, setSynopsis] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    setError('')
    try {
      const s = await api.creator.createSeries({ title: title.trim(), synopsis: synopsis.trim() || undefined })
      onCreated(s)
      setTitle('')
      setSynopsis('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create series')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl border border-gray-700 bg-gray-900 p-4">
      <p className="text-sm font-semibold text-white">New series</p>
      <input
        type="text"
        required
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Title"
        className="w-full rounded-xl border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500"
      />
      <textarea
        value={synopsis}
        onChange={(e) => setSynopsis(e.target.value)}
        placeholder="Synopsis (optional)"
        rows={2}
        className="w-full resize-none rounded-xl border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500"
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
      <button
        type="submit"
        disabled={!title.trim() || loading}
        className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
      >
        {loading ? 'Creating…' : 'Create series'}
      </button>
    </form>
  )
}

// ── Cover upload ─────────────────────────────────────────────────────────────

function CoverUpload({
  series,
  onUpdated,
}: {
  series: SeriesWithEpisodes
  onUpdated: (s: SeriesWithEpisodes) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState<string>(series.coverUrl ?? '')
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onloadend = () => setPreview(reader.result as string)
    reader.readAsDataURL(file)
    upload(file)
  }

  async function upload(file: File) {
    setUploading(true)
    setError('')
    try {
      const updated = await api.creator.uploadCover(series.id, file)
      onUpdated(updated)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div>
      <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">Cover image</p>
      <div
        onClick={() => inputRef.current?.click()}
        className="relative h-32 w-24 cursor-pointer overflow-hidden rounded-xl border border-gray-700 bg-gray-800 transition hover:border-indigo-600"
      >
        {preview ? (
          <img src={preview} alt="cover" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-gray-600 text-2xl">+</div>
        )}
        {uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-950/70">
            <span className="text-xs text-white">…</span>
          </div>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      <input ref={inputRef} type="file" accept="image/*" title="Upload cover image" className="hidden" onChange={handleChange} />
    </div>
  )
}

// ── Add episode form ─────────────────────────────────────────────────────────

function AddEpisodeForm({
  seriesId,
  nextNumber,
  onAdded,
}: {
  seriesId: number
  nextNumber: number
  onAdded: (ep: EpisodeWithPages) => void
}) {
  const [title, setTitle] = useState('')
  const [number, setNumber] = useState(nextNumber)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const ep = await api.creator.addEpisode(seriesId, { title: title.trim(), number })
      onAdded(ep)
      setTitle('')
      setNumber((n) => n + 1)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add episode')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex items-end gap-2">
      <div className="w-16">
        <label htmlFor="ep-number" className="mb-1 block text-xs text-gray-500">#</label>
        <input
          id="ep-number"
          type="number"
          min={1}
          value={number}
          onChange={(e) => setNumber(Number(e.target.value))}
          className="w-full rounded-xl border border-gray-700 bg-gray-800 px-2 py-2 text-center text-sm text-white outline-none focus:border-indigo-500"
        />
      </div>
      <div className="flex-1">
        <label className="mb-1 block text-xs text-gray-500">Title</label>
        <input
          type="text"
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Episode title"
          className="w-full rounded-xl border border-gray-700 bg-gray-800 px-3 py-2 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500"
        />
      </div>
      <button
        type="submit"
        disabled={!title.trim() || loading}
        className="rounded-xl bg-indigo-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
      >
        {loading ? '…' : 'Add'}
      </button>
      {error && <p className="text-xs text-red-400">{error}</p>}
    </form>
  )
}

// ── Page upload for an episode ───────────────────────────────────────────────

function EpisodePageUpload({
  episode,
  onPagesAdded,
}: {
  episode: EpisodeWithPages
  onPagesAdded: (pages: PageView[]) => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previews, setPreviews] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? [])
    if (!files.length) return
    const readers = files.map(
      (f) =>
        new Promise<string>((resolve) => {
          const r = new FileReader()
          r.onloadend = () => resolve(r.result as string)
          r.readAsDataURL(f)
        })
    )
    Promise.all(readers).then(setPreviews)
    uploadFiles(files)
  }

  async function uploadFiles(files: File[]) {
    setUploading(true)
    setError('')
    try {
      const pages = await api.creator.uploadPages(episode.id, files)
      onPagesAdded(pages)
      setPreviews([])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const allPages = episode.pages

  return (
    <div className="mt-2">
      {/* Existing pages */}
      {allPages.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2">
          {allPages.map((p) => (
            <div key={p.id} className="relative">
              <img
                src={p.imageUrl}
                alt={`Page ${p.pageIndex}`}
                className="h-20 w-14 rounded-lg object-cover ring-1 ring-gray-700"
              />
              <span className="absolute bottom-1 left-1 rounded bg-gray-950/70 px-1 text-xs text-white">
                {p.pageIndex}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Preview new pages before upload completes */}
      {previews.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2 opacity-50">
          {previews.map((src, i) => (
            <img
              key={i}
              src={src}
              alt="preview"
              className="h-20 w-14 animate-pulse rounded-lg object-cover"
            />
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="rounded-xl border border-dashed border-gray-600 px-4 py-2 text-xs text-gray-400 transition hover:border-indigo-500 hover:text-indigo-400 disabled:opacity-50"
      >
        {uploading ? 'Uploading…' : '+ Add pages'}
      </button>
      {error && <p className="mt-1 text-xs text-red-400">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        title="Upload comic page images"
        className="hidden"
        onChange={handleChange}
      />
    </div>
  )
}

// ── Series detail panel ──────────────────────────────────────────────────────

function SeriesPanel({
  series,
  onUpdated,
}: {
  series: SeriesWithEpisodes
  onUpdated: (s: SeriesWithEpisodes) => void
}) {
  const [detail, setDetail] = useState<SeriesWithEpisodes | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(true)
  const [publishingStatus, setPublishingStatus] = useState('')

  useEffect(() => {
    setLoadingDetail(true)
    api.creator
      .seriesDetail(series.id)
      .then(setDetail)
      .catch(() => {})
      .finally(() => setLoadingDetail(false))
  }, [series.id])

  async function handlePublish(status: string) {
    setPublishingStatus(status)
    try {
      const updated = await api.creator.publishSeries(series.id, status)
      onUpdated(updated)
      setDetail((prev) => prev ? { ...prev, status: updated.status } : prev)
    } catch {}
    setPublishingStatus('')
  }

  function handleEpisodeAdded(ep: EpisodeWithPages) {
    setDetail((prev) =>
      prev ? { ...prev, episodes: [...prev.episodes, ep], episodeCount: prev.episodeCount + 1 } : prev
    )
    onUpdated({ ...series, episodeCount: series.episodeCount + 1 })
  }

  function handlePagesAdded(episodeId: number, pages: PageView[]) {
    setDetail((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        episodes: prev.episodes.map((ep) =>
          ep.id === episodeId ? { ...ep, pages: [...ep.pages, ...pages] } : ep
        ),
      }
    })
  }

  if (loadingDetail) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-900" />
        ))}
      </div>
    )
  }

  if (!detail) return null
  const nextEpNumber = detail.episodes.length + 1

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start gap-4">
        <CoverUpload
          series={detail}
          onUpdated={(updated) => {
            setDetail((prev) => prev ? { ...prev, coverUrl: updated.coverUrl } : prev)
            onUpdated(updated)
          }}
        />
        <div className="flex-1">
          <h2 className="text-xl font-bold text-white">{detail.title}</h2>
          {detail.synopsis && (
            <p className="mt-1 text-sm text-gray-400 line-clamp-3">{detail.synopsis}</p>
          )}
          <div className="mt-3 flex flex-wrap gap-2">
            {['DRAFT', 'ONGOING', 'COMPLETED'].map((s) => (
              <button
                type="button"
                key={s}
                onClick={() => handlePublish(s)}
                disabled={detail.status === s || !!publishingStatus}
                className={`rounded-xl px-3 py-1 text-xs font-medium transition ${
                  detail.status === s
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-800 text-gray-400 hover:bg-gray-700 disabled:opacity-50'
                }`}
              >
                {publishingStatus === s ? '…' : s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Episodes */}
      <div>
        <p className="mb-3 text-sm font-semibold text-white">Episodes ({detail.episodes.length})</p>
        <div className="space-y-3">
          {detail.episodes.map((ep) => (
            <div key={ep.id} className="rounded-xl border border-gray-800 bg-gray-900 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white">
                  #{ep.number} — {ep.title}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs ${
                    ep.status === 'PUBLISHED'
                      ? 'bg-green-900/50 text-green-400'
                      : 'bg-gray-800 text-gray-400'
                  }`}
                >
                  {ep.status}
                </span>
              </div>
              <EpisodePageUpload
                episode={ep}
                onPagesAdded={(pages) => handlePagesAdded(ep.id, pages)}
              />
            </div>
          ))}
        </div>

        <div className="mt-3">
          <AddEpisodeForm
            seriesId={detail.id}
            nextNumber={nextEpNumber}
            onAdded={handleEpisodeAdded}
          />
        </div>
      </div>
    </div>
  )
}

// ── Root component ───────────────────────────────────────────────────────────

export default function UploadStudio() {
  const [seriesList, setSeriesList] = useState<SeriesWithEpisodes[]>([])
  const [selected, setSelected] = useState<SeriesWithEpisodes | null>(null)
  const [loading, setLoading] = useState(true)
  const [showNewForm, setShowNewForm] = useState(false)

  useEffect(() => {
    api.creator
      .mySeries()
      .then((list) => {
        setSeriesList(list)
        if (list.length > 0) setSelected(list[0])
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  function handleCreated(s: SeriesWithEpisodes) {
    setSeriesList((prev) => [s, ...prev])
    setSelected(s)
    setShowNewForm(false)
  }

  function handleUpdated(updated: SeriesWithEpisodes) {
    setSeriesList((prev) => prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)))
    if (selected?.id === updated.id) setSelected((prev) => prev ? { ...prev, ...updated } : prev)
  }

  if (loading) {
    return (
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <div className="space-y-2">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-900" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-14 animate-pulse rounded-xl bg-gray-900" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-[220px_1fr]">
      {/* Sidebar */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => setShowNewForm((v) => !v)}
          className="w-full rounded-xl border border-dashed border-gray-700 py-2 text-sm font-medium text-gray-400 transition hover:border-indigo-500 hover:text-indigo-400"
        >
          + New series
        </button>
        {showNewForm && <NewSeriesForm onCreated={handleCreated} />}
        {seriesList.map((s) => (
          <SeriesListItem
            key={s.id}
            series={s}
            active={selected?.id === s.id}
            onClick={() => { setSelected(s); setShowNewForm(false) }}
          />
        ))}
        {seriesList.length === 0 && !showNewForm && (
          <p className="text-center text-sm text-gray-600 py-4">No series yet.</p>
        )}
      </div>

      {/* Main panel */}
      <div>
        {selected ? (
          <SeriesPanel key={selected.id} series={selected} onUpdated={handleUpdated} />
        ) : (
          <div className="flex h-48 items-center justify-center text-sm text-gray-600">
            Select or create a series to get started.
          </div>
        )}
      </div>
    </div>
  )
}
