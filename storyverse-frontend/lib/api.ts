export interface User {
  id: number
  email: string
  username: string
  displayName: string | null
  avatarUrl: string | null
  role: string
  coinBalance: number
}

export interface AuthResponse {
  user: User
  accessToken: string
  refreshToken: string
  expiresIn: number
}

export interface Series {
  id: number
  creatorId: number
  title: string
  slug: string
  synopsis: string | null
  coverUrl: string | null
  genre: string | null
  status: string
  ratingAvg: string
  viewCount: number
  likeCount: number
  premium: boolean
  episodeCount: number
}

export interface Episode {
  id: number
  seriesId: number
  number: number
  title: string
  status: string
  publishAt: string | null
  premium: boolean
  earlyAccessUntil: string | null
  coinPrice: number
  viewCount: number
}

export interface Comment {
  id: number
  userId: number
  episodeId: number
  parentId: number | null
  body: string
  likeCount: number
  createdAt: string
}

export interface FeedRow {
  key: string
  title: string
  items: Series[]
}

export interface FeedHome {
  hero: Series | null
  rows: FeedRow[]
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('sv_access') : null
  const res = await fetch(path, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...((init.headers as Record<string, string>) ?? {}),
    },
  })
  const json = await res.json()
  if (json.error) throw new Error(json.error.message ?? 'Request failed')
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  return json.data as T
}

export const api = {
  auth: {
    signup: (email: string, username: string, password: string) =>
      request<AuthResponse>('/api/v1/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, username, password }),
      }),
    login: (email: string, password: string) =>
      request<AuthResponse>('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      }),
    me: () => request<User>('/api/v1/auth/me'),
    logout: (refreshToken: string) =>
      request<null>('/api/v1/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refreshToken }),
      }),
  },
  feed: {
    home: () => request<FeedHome>('/api/v1/feed/home'),
  },
  series: {
    list: (sort = 'trending', page = 0, size = 20) =>
      request<Series[]>(`/api/v1/series?sort=${sort}&page=${page}&size=${size}`),
    get: (id: number) => request<Series>(`/api/v1/series/${id}`),
    episodes: (id: number) => request<Episode[]>(`/api/v1/series/${id}/episodes`),
  },
  social: {
    follow: (creatorId: number) =>
      request<{ following: boolean; followerCount: number }>(`/api/v1/follows/${creatorId}`, {
        method: 'POST',
      }),
    unfollow: (creatorId: number) =>
      request<{ following: boolean }>(`/api/v1/follows/${creatorId}`, { method: 'DELETE' }),
    bookmark: (seriesId: number) =>
      request<{ bookmarked: boolean }>(`/api/v1/bookmarks/${seriesId}`, { method: 'POST' }),
    like: (targetType: string, targetId: number) =>
      request<{ liked: boolean; count: number }>('/api/v1/likes', {
        method: 'POST',
        body: JSON.stringify({ targetType, targetId }),
      }),
    comments: (episodeId: number) => request<Comment[]>(`/api/v1/episodes/${episodeId}/comments`),
    addComment: (episodeId: number, body: string, parentId?: number) =>
      request<Comment>(`/api/v1/episodes/${episodeId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ body, parentId: parentId ?? null }),
      }),
  },
  reader: {
    saveProgress: (episodeId: number, seriesId: number, progressPct: number) =>
      request('/api/v1/reading/progress', {
        method: 'POST',
        body: JSON.stringify({ episodeId, seriesId, progressPct }),
      }),
  },
  creator: {
    analytics: (range = '30d') =>
      request<Record<string, unknown>>(`/api/v1/creator/analytics?range=${range}`),
    revenue: () => request<Record<string, unknown>>('/api/v1/creator/revenue'),
    subscribers: () => request<Record<string, unknown>>('/api/v1/creator/subscribers'),
  },
  wallet: {
    get: () => request<{ userId: number; coinBalance: number }>('/api/v1/wallet'),
    buyCoins: (bundleId: string) =>
      request<{ checkoutUrl: string; bundleId: string }>('/api/v1/coins/purchase', {
        method: 'POST',
        body: JSON.stringify({ bundleId }),
      }),
    tip: (creatorId: number, coinAmount: number) =>
      request<{ status: string }>('/api/v1/tips', {
        method: 'POST',
        body: JSON.stringify({ creatorId, coinAmount }),
      }),
  },
}
