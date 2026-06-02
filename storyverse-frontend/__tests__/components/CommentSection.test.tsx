import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CommentSection from '@/components/CommentSection'
import { useAuth } from '@/contexts/AuthContext'
import { api } from '@/lib/api'

jest.mock('@/contexts/AuthContext', () => ({ useAuth: jest.fn() }))
jest.mock('@/lib/api', () => ({
  api: {
    social: {
      comments: jest.fn(),
      addComment: jest.fn(),
    },
  },
}))

const mockUseAuth = useAuth as jest.Mock
const mockComments = api.social.comments as jest.Mock
const mockAddComment = api.social.addComment as jest.Mock

const sampleComments = [
  { id: 1, userId: 10, episodeId: 5, parentId: null, body: 'Great episode!', likeCount: 3, createdAt: '2026-01-01T00:00:00Z' },
  { id: 2, userId: 11, episodeId: 5, parentId: null, body: 'Loved it', likeCount: 0, createdAt: '2026-01-02T00:00:00Z' },
]

beforeEach(() => {
  jest.clearAllMocks()
})

describe('CommentSection — unauthenticated', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ user: null })
    mockComments.mockResolvedValue(sampleComments)
  })

  it('shows comments after loading', async () => {
    render(<CommentSection episodeId={5} />)
    await waitFor(() => expect(screen.getByText('Great episode!')).toBeInTheDocument())
    expect(screen.getByText('Loved it')).toBeInTheDocument()
  })

  it('shows sign-in prompt instead of form', async () => {
    render(<CommentSection episodeId={5} />)
    await waitFor(() => expect(screen.getByText(/Sign in to leave a comment/)).toBeInTheDocument())
    expect(screen.queryByPlaceholderText('Add a comment...')).not.toBeInTheDocument()
  })

  it('shows comment count in heading', async () => {
    render(<CommentSection episodeId={5} />)
    await waitFor(() => expect(screen.getByText(/\(2\)/)).toBeInTheDocument())
  })
})

describe('CommentSection — authenticated', () => {
  beforeEach(() => {
    mockUseAuth.mockReturnValue({ user: { id: 99, username: 'alice' } })
    mockComments.mockResolvedValue([])
  })

  it('shows the comment textarea', async () => {
    render(<CommentSection episodeId={5} />)
    await waitFor(() =>
      expect(screen.getByPlaceholderText('Add a comment...')).toBeInTheDocument()
    )
  })

  it('shows empty state when no comments', async () => {
    render(<CommentSection episodeId={5} />)
    await waitFor(() =>
      expect(screen.getByText(/No comments yet/)).toBeInTheDocument()
    )
  })

  it('submitting adds the comment to the list', async () => {
    const newComment = {
      id: 10, userId: 99, episodeId: 5, parentId: null,
      body: 'Awesome!', likeCount: 0, createdAt: '2026-06-01T00:00:00Z',
    }
    mockAddComment.mockResolvedValue(newComment)

    render(<CommentSection episodeId={5} />)
    await waitFor(() => screen.getByPlaceholderText('Add a comment...'))

    await userEvent.type(screen.getByPlaceholderText('Add a comment...'), 'Awesome!')
    await userEvent.click(screen.getByText('Post comment'))

    await waitFor(() => expect(screen.getByText('Awesome!')).toBeInTheDocument())
    expect(mockAddComment).toHaveBeenCalledWith(5, 'Awesome!', null)
  })

  it('clears the textarea after successful submission', async () => {
    mockAddComment.mockResolvedValue({
      id: 11, userId: 99, episodeId: 5, parentId: null,
      body: 'Test', likeCount: 0, createdAt: '2026-06-01T00:00:00Z',
    })

    render(<CommentSection episodeId={5} />)
    await waitFor(() => screen.getByPlaceholderText('Add a comment...'))

    const textarea = screen.getByPlaceholderText('Add a comment...')
    await userEvent.type(textarea, 'Test')
    await userEvent.click(screen.getByText('Post comment'))

    await waitFor(() => expect(textarea).toHaveValue(''))
  })

  it('Post comment button is disabled when textarea is empty', async () => {
    render(<CommentSection episodeId={5} />)
    await waitFor(() => screen.getByPlaceholderText('Add a comment...'))
    expect(screen.getByText('Post comment')).toBeDisabled()
  })
})
