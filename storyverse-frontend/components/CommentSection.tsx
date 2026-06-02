'use client'

import { useEffect, useState } from 'react'
import { api, Comment } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'

export default function CommentSection({ episodeId }: { episodeId: number }) {
  const { user } = useAuth()
  const [comments, setComments] = useState<Comment[]>([])
  const [body, setBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    api.social
      .comments(episodeId)
      .then(setComments)
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [episodeId])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim() || submitting) return
    setSubmitting(true)
    try {
      const comment = await api.social.addComment(episodeId, body.trim())
      setComments((prev) => [comment, ...prev])
      setBody('')
    } catch {
      // silently fail
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mt-10">
      <h2 className="mb-4 text-lg font-semibold text-white">
        Comments {comments.length > 0 && <span className="text-gray-400">({comments.length})</span>}
      </h2>

      {user ? (
        <form onSubmit={submit} className="mb-6">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Add a comment..."
            rows={3}
            className="w-full rounded-xl border border-gray-700 bg-gray-900 p-3 text-sm text-white placeholder-gray-500 outline-none focus:border-indigo-500 resize-none"
          />
          <div className="mt-2 flex justify-end">
            <button
              type="submit"
              disabled={!body.trim() || submitting}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post comment'}
            </button>
          </div>
        </form>
      ) : (
        <p className="mb-6 text-sm text-gray-500">Sign in to leave a comment.</p>
      )}

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl bg-gray-800" />
          ))}
        </div>
      ) : comments.length === 0 ? (
        <p className="text-sm text-gray-500">No comments yet. Be the first!</p>
      ) : (
        <div className="space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="rounded-xl bg-gray-900 p-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-indigo-400">User #{c.userId}</span>
                <span className="text-xs text-gray-600">
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p className="mt-1.5 text-sm text-gray-300">{c.body}</p>
              {c.likeCount > 0 && (
                <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                  <span>♥</span>
                  <span>{c.likeCount}</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
