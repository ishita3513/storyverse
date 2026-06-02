import { api } from '@/lib/api'

const mockFetch = jest.fn()
global.fetch = mockFetch

function mockOk(data: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => ({ data }),
  })
}

function mockErr(message: string) {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status: 200,
    json: async () => ({ error: { message } }),
  })
}

beforeEach(() => {
  mockFetch.mockReset()
  localStorage.clear()
})

// ── auth ──────────────────────────────────────────────────────────────────────

describe('api.auth.login', () => {
  it('POSTs credentials and returns AuthResponse', async () => {
    const payload = { user: { id: 1 }, accessToken: 'tok', refreshToken: 'ref', expiresIn: 3600 }
    mockOk(payload)

    const res = await api.auth.login('a@b.com', 'pass123')

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/auth/login',
      expect.objectContaining({
        method: 'POST',
        body: JSON.stringify({ email: 'a@b.com', password: 'pass123' }),
      })
    )
    expect(res).toEqual(payload)
  })

  it('throws when server returns an error', async () => {
    mockErr('Invalid credentials')
    await expect(api.auth.login('a@b.com', 'wrong')).rejects.toThrow('Invalid credentials')
  })
})

describe('api.auth.signup', () => {
  it('POSTs email + username + password', async () => {
    mockOk({ user: { id: 2 }, accessToken: 'tok2', refreshToken: 'ref2', expiresIn: 3600 })

    await api.auth.signup('x@y.com', 'xuser', 'secret123')

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body).toEqual({ email: 'x@y.com', username: 'xuser', password: 'secret123' })
  })
})

describe('api.auth.me', () => {
  it('sends Authorization header when token is in localStorage', async () => {
    localStorage.setItem('sv_access', 'mytoken')
    mockOk({ id: 1, email: 'a@b.com', username: 'user', role: 'READER', coinBalance: 0 })

    await api.auth.me()

    const headers = mockFetch.mock.calls[0][1].headers
    expect(headers['Authorization']).toBe('Bearer mytoken')
  })

  it('omits Authorization header when no token', async () => {
    mockOk({ id: 1 })
    await api.auth.me()

    const headers = mockFetch.mock.calls[0][1].headers
    expect(headers['Authorization']).toBeUndefined()
  })
})

describe('api.auth.logout', () => {
  it('POSTs the refreshToken', async () => {
    mockOk(null)
    await api.auth.logout('ref-tok')

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body).toEqual({ refreshToken: 'ref-tok' })
  })
})

// ── feed ──────────────────────────────────────────────────────────────────────

describe('api.feed.home', () => {
  it('GETs /api/v1/feed/home', async () => {
    mockOk({ hero: null, rows: [] })
    const res = await api.feed.home()

    expect(mockFetch).toHaveBeenCalledWith('/api/v1/feed/home', expect.any(Object))
    expect(res).toEqual({ hero: null, rows: [] })
  })
})

// ── series ────────────────────────────────────────────────────────────────────

describe('api.series.list', () => {
  it('includes sort, page, size query params', async () => {
    mockOk([])
    await api.series.list('latest', 1, 10)

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/series?sort=latest&page=1&size=10',
      expect.any(Object)
    )
  })

  it('defaults to trending, page 0, size 20', async () => {
    mockOk([])
    await api.series.list()
    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/series?sort=trending&page=0&size=20',
      expect.any(Object)
    )
  })
})

describe('api.series.get', () => {
  it('GETs the correct series by id', async () => {
    mockOk({ id: 5, title: 'Test' })
    const res = await api.series.get(5)

    expect(mockFetch).toHaveBeenCalledWith('/api/v1/series/5', expect.any(Object))
    expect(res).toMatchObject({ id: 5, title: 'Test' })
  })
})

describe('api.series.episodes', () => {
  it('GETs episodes for a series', async () => {
    mockOk([{ id: 1, number: 1 }])
    await api.series.episodes(3)

    expect(mockFetch).toHaveBeenCalledWith('/api/v1/series/3/episodes', expect.any(Object))
  })
})

// ── social ────────────────────────────────────────────────────────────────────

describe('api.social.follow', () => {
  it('POSTs to /api/v1/follows/:creatorId', async () => {
    mockOk({ following: true, followerCount: 10 })
    const res = await api.social.follow(42)

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/follows/42',
      expect.objectContaining({ method: 'POST' })
    )
    expect(res).toEqual({ following: true, followerCount: 10 })
  })
})

describe('api.social.unfollow', () => {
  it('DELETEs /api/v1/follows/:creatorId', async () => {
    mockOk({ following: false })
    await api.social.unfollow(42)

    expect(mockFetch).toHaveBeenCalledWith(
      '/api/v1/follows/42',
      expect.objectContaining({ method: 'DELETE' })
    )
  })
})

describe('api.social.bookmark', () => {
  it('POSTs to /api/v1/bookmarks/:seriesId', async () => {
    mockOk({ bookmarked: true })
    const res = await api.social.bookmark(7)

    expect(mockFetch).toHaveBeenCalledWith('/api/v1/bookmarks/7', expect.objectContaining({ method: 'POST' }))
    expect(res).toEqual({ bookmarked: true })
  })
})

describe('api.social.like', () => {
  it('POSTs targetType and targetId', async () => {
    mockOk({ liked: true, count: 5 })
    await api.social.like('EPISODE', 99)

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body).toEqual({ targetType: 'EPISODE', targetId: 99 })
  })
})

describe('api.social.comments', () => {
  it('GETs comments for an episode', async () => {
    mockOk([{ id: 1, body: 'hi' }])
    const res = await api.social.comments(10)

    expect(mockFetch).toHaveBeenCalledWith('/api/v1/episodes/10/comments', expect.any(Object))
    expect(res).toEqual([{ id: 1, body: 'hi' }])
  })
})

describe('api.social.addComment', () => {
  it('POSTs body and parentId', async () => {
    mockOk({ id: 2, body: 'reply' })
    await api.social.addComment(10, 'reply', 1)

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body).toEqual({ body: 'reply', parentId: 1 })
  })

  it('sends null parentId when omitted', async () => {
    mockOk({ id: 3, body: 'top' })
    await api.social.addComment(10, 'top')

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body.parentId).toBeNull()
  })
})

// ── wallet ────────────────────────────────────────────────────────────────────

describe('api.wallet.get', () => {
  it('GETs /api/v1/wallet', async () => {
    mockOk({ userId: 1, coinBalance: 500 })
    const res = await api.wallet.get()

    expect(mockFetch).toHaveBeenCalledWith('/api/v1/wallet', expect.any(Object))
    expect(res.coinBalance).toBe(500)
  })
})

describe('api.wallet.buyCoins', () => {
  it('POSTs bundleId and returns checkoutUrl', async () => {
    mockOk({ checkoutUrl: 'https://pay.example/checkout', bundleId: 'coins_500' })
    const res = await api.wallet.buyCoins('coins_500')

    const body = JSON.parse(mockFetch.mock.calls[0][1].body)
    expect(body).toEqual({ bundleId: 'coins_500' })
    expect(res.checkoutUrl).toBe('https://pay.example/checkout')
  })
})
