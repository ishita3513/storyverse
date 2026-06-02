import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Navbar from '@/components/Navbar'
import { useAuth } from '@/contexts/AuthContext'
import { usePathname, useRouter } from 'next/navigation'

jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }))
jest.mock('next/navigation', () => ({
  usePathname: jest.fn(() => '/'),
  useRouter: jest.fn(() => ({ push: jest.fn() })),
}))

const mockUseAuth = useAuth as jest.Mock
const mockPush = jest.fn()

beforeEach(() => {
  jest.clearAllMocks()
  ;(useRouter as jest.Mock).mockReturnValue({ push: mockPush })
  ;(usePathname as jest.Mock).mockReturnValue('/')
})

describe('Navbar — unauthenticated', () => {
  beforeEach(() => mockUseAuth.mockReturnValue({ user: null, logout: jest.fn() }))

  it('shows Sign in link', () => {
    render(<Navbar />)
    expect(screen.getByText('Sign in')).toBeInTheDocument()
  })

  it('shows Get started link', () => {
    render(<Navbar />)
    expect(screen.getByText('Get started')).toBeInTheDocument()
  })

  it('does not show Sign out button', () => {
    render(<Navbar />)
    expect(screen.queryByText('Sign out')).not.toBeInTheDocument()
  })

  it('shows Storyverse logo linking to /', () => {
    render(<Navbar />)
    const logo = screen.getByText('Storyverse')
    expect(logo.closest('a')).toHaveAttribute('href', '/')
  })
})

describe('Navbar — authenticated (READER)', () => {
  const mockLogout = jest.fn()

  beforeEach(() =>
    mockUseAuth.mockReturnValue({
      user: { id: 1, username: 'alice', role: 'READER', coinBalance: 250 },
      logout: mockLogout,
    })
  )

  it('shows the username', () => {
    render(<Navbar />)
    expect(screen.getByText('alice')).toBeInTheDocument()
  })

  it('shows coin balance', () => {
    render(<Navbar />)
    expect(screen.getByText('250')).toBeInTheDocument()
  })

  it('shows Sign out button', () => {
    render(<Navbar />)
    expect(screen.getByText('Sign out')).toBeInTheDocument()
  })

  it('does not show Get started for logged-in user', () => {
    render(<Navbar />)
    expect(screen.queryByText('Get started')).not.toBeInTheDocument()
  })

  it('calls logout and redirects to /login on sign out', async () => {
    render(<Navbar />)
    await userEvent.click(screen.getByText('Sign out'))
    expect(mockLogout).toHaveBeenCalled()
    expect(mockPush).toHaveBeenCalledWith('/login')
  })

  it('does not show Studio link for READER role', () => {
    render(<Navbar />)
    expect(screen.queryByText('Studio')).not.toBeInTheDocument()
  })
})

describe('Navbar — authenticated (CREATOR)', () => {
  beforeEach(() =>
    mockUseAuth.mockReturnValue({
      user: { id: 2, username: 'bob', role: 'CREATOR', coinBalance: 0 },
      logout: jest.fn(),
    })
  )

  it('shows Studio link for CREATOR role', () => {
    render(<Navbar />)
    expect(screen.getByText('Studio')).toBeInTheDocument()
  })
})
