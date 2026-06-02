import { render, screen, act, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AuthProvider, useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'

jest.mock('@/lib/api', () => ({
  api: {
    auth: {
      me: jest.fn(),
      login: jest.fn(),
      signup: jest.fn(),
      logout: jest.fn(),
    },
  },
}))

const mockApi = api as jest.Mocked<typeof api>

function Display() {
  const { user, loading } = useAuth()
  if (loading) return <p>loading</p>
  return <p>{user ? `user:${user.username}` : 'no-user'}</p>
}

function LoginButton() {
  const { login } = useAuth()
  return <button onClick={() => login('a@b.com', 'pass')}>login</button>
}

function LogoutButton() {
  const { logout } = useAuth()
  return <button onClick={logout}>logout</button>
}

beforeEach(() => {
  localStorage.clear()
  jest.clearAllMocks()
})

describe('AuthProvider', () => {
  it('shows no-user when localStorage has no token', async () => {
    render(
      <AuthProvider>
        <Display />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByText('no-user')).toBeInTheDocument())
    expect(mockApi.auth.me).not.toHaveBeenCalled()
  })

  it('fetches current user when access token exists', async () => {
    localStorage.setItem('sv_access', 'tok')
    mockApi.auth.me.mockResolvedValue({
      id: 1, email: 'a@b.com', username: 'alice',
      displayName: null, avatarUrl: null, role: 'READER', coinBalance: 0,
    })

    render(
      <AuthProvider>
        <Display />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByText('user:alice')).toBeInTheDocument())
  })

  it('clears token when /me fails', async () => {
    localStorage.setItem('sv_access', 'bad-tok')
    mockApi.auth.me.mockRejectedValue(new Error('Unauthorized'))

    render(
      <AuthProvider>
        <Display />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByText('no-user')).toBeInTheDocument())
    expect(localStorage.getItem('sv_access')).toBeNull()
  })
})

describe('login()', () => {
  it('stores tokens and sets user on success', async () => {
    mockApi.auth.login.mockResolvedValue({
      user: { id: 1, email: 'a@b.com', username: 'alice', displayName: null, avatarUrl: null, role: 'READER', coinBalance: 0 },
      accessToken: 'access-tok',
      refreshToken: 'refresh-tok',
      expiresIn: 3600,
    })

    render(
      <AuthProvider>
        <Display />
        <LoginButton />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByText('no-user')).toBeInTheDocument())
    await userEvent.click(screen.getByText('login'))
    await waitFor(() => expect(screen.getByText('user:alice')).toBeInTheDocument())
    expect(localStorage.getItem('sv_access')).toBe('access-tok')
    expect(localStorage.getItem('sv_refresh')).toBe('refresh-tok')
  })
})

describe('logout()', () => {
  it('clears tokens and sets user to null', async () => {
    localStorage.setItem('sv_access', 'tok')
    localStorage.setItem('sv_refresh', 'ref')
    mockApi.auth.me.mockResolvedValue({
      id: 1, email: 'a@b.com', username: 'alice',
      displayName: null, avatarUrl: null, role: 'READER', coinBalance: 0,
    })
    mockApi.auth.logout.mockResolvedValue(null)

    render(
      <AuthProvider>
        <Display />
        <LogoutButton />
      </AuthProvider>
    )

    await waitFor(() => expect(screen.getByText('user:alice')).toBeInTheDocument())
    await userEvent.click(screen.getByText('logout'))
    await waitFor(() => expect(screen.getByText('no-user')).toBeInTheDocument())
    expect(localStorage.getItem('sv_access')).toBeNull()
    expect(localStorage.getItem('sv_refresh')).toBeNull()
  })
})
