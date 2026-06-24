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

export interface PageView {
  id: number
  pageIndex: number
  imageUrl: string
}

export interface EpisodeWithPages {
  id: number
  seriesId: number
  number: number
  title: string
  status: string
  premium: boolean
  coinPrice: number
  createdAt: string
  pages: PageView[]
}

export interface SeriesWithEpisodes {
  id: number
  creatorId: number
  title: string
  synopsis: string | null
  coverUrl: string | null
  status: string
  episodeCount: number
  createdAt: string
  episodes: EpisodeWithPages[]
}

export interface ContestView {
  id: number
  title: string
  description: string | null
  rules: string | null
  badgeLabel: string | null
  prizePoolCoins: number
  status: string
  startTime: string
  endTime: string
  submissionCount: number
  createdBy: number
}

export interface SubmissionView {
  id: number
  contestId: number
  creatorId: number
  seriesId: number
  seriesTitle: string
  coverUrl: string | null
  voteCount: number
  votedByMe: boolean
  submittedAt: string
}

export interface WinnerView {
  rank: number
  submissionId: number
  seriesTitle: string
  coinsAwarded: number
}

export interface ContestDetail {
  contest: ContestView
  submissions: SubmissionView[]
  winners: WinnerView[]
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
    episodePages: (episodeId: number) =>
      request<PageView[]>(`/api/v1/episodes/${episodeId}/pages`),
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
    mySeries: () => request<SeriesWithEpisodes[]>('/api/v1/creator/my-series'),
    seriesDetail: (id: number) => request<SeriesWithEpisodes>(`/api/v1/creator/series/${id}`),
    createSeries: (data: { title: string; synopsis?: string; categoryId?: number }) =>
      request<SeriesWithEpisodes>('/api/v1/creator/series', {
        method: 'POST',
        body: JSON.stringify(data),
      }),
    updateSeries: (id: number, data: { title?: string; synopsis?: string }) =>
      request<SeriesWithEpisodes>(`/api/v1/creator/series/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(data),
      }),
    publishSeries: (id: number, status: string) =>
      request<SeriesWithEpisodes>(`/api/v1/creator/series/${id}/publish`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    addEpisode: (seriesId: number, data: { title: string; number: number; premium?: boolean; coinPrice?: number }) =>
      request<EpisodeWithPages>(`/api/v1/creator/series/${seriesId}/episodes`, {
        method: 'POST',
        body: JSON.stringify({ premium: false, coinPrice: 0, ...data }),
      }),
    uploadCover: async (seriesId: number, file: File): Promise<SeriesWithEpisodes> => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('sv_access') : null
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch(`/api/v1/creator/series/${seriesId}/cover`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      })
      const json = await res.json()
      if (json.error) throw new Error(json.error.message ?? 'Upload failed')
      return json.data as SeriesWithEpisodes
    },
    uploadPages: async (episodeId: number, files: File[]): Promise<PageView[]> => {
      const token = typeof window !== 'undefined' ? localStorage.getItem('sv_access') : null
      const fd = new FormData()
      files.forEach((f) => fd.append('files', f))
      const res = await fetch(`/api/v1/creator/episodes/${episodeId}/pages`, {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      })
      const json = await res.json()
      if (json.error) throw new Error(json.error.message ?? 'Upload failed')
      return json.data as PageView[]
    },
    deletePage: (pageId: number) =>
      request<{ deleted: boolean }>(`/api/v1/creator/episodes/pages/${pageId}`, { method: 'DELETE' }),
  },
  contests: {
    list: (status?: string) =>
      request<ContestView[]>(`/api/v1/contests${status ? `?status=${status}` : ''}`),
    get: (id: number) => request<ContestDetail>(`/api/v1/contests/${id}`),
    create: (data: {
      title: string; description?: string; rules?: string; badgeLabel?: string;
      prizePoolCoins: number; startTime: string; endTime: string;
    }) =>
      request<ContestView>('/api/v1/contests', { method: 'POST', body: JSON.stringify(data) }),
    submit: (contestId: number, seriesId: number) =>
      request<SubmissionView>(`/api/v1/contests/${contestId}/submissions`, {
        method: 'POST',
        body: JSON.stringify({ seriesId }),
      }),
    vote: (submissionId: number) =>
      request<{ voted: boolean; voteCount: number }>(`/api/v1/contests/submissions/${submissionId}/vote`, {
        method: 'POST',
      }),
    close: (contestId: number) =>
      request<ContestDetail>(`/api/v1/contests/${contestId}/close`, { method: 'POST' }),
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
