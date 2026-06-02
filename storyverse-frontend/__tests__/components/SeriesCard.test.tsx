import { render, screen } from '@testing-library/react'
import SeriesCard from '@/components/SeriesCard'
import { Series } from '@/lib/api'

const base: Series = {
  id: 1,
  creatorId: 10,
  title: 'Dark Saga',
  slug: 'dark-saga',
  synopsis: 'A gripping tale.',
  coverUrl: null,
  genre: 'Fantasy',
  status: 'ONGOING',
  ratingAvg: '4.5',
  viewCount: 12000,
  likeCount: 340,
  premium: false,
  episodeCount: 20,
}

describe('SeriesCard', () => {
  it('renders the series title', () => {
    render(<SeriesCard series={base} />)
    expect(screen.getByText('Dark Saga')).toBeInTheDocument()
  })

  it('links to /series/:id', () => {
    render(<SeriesCard series={base} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', '/series/1')
  })

  it('shows genre when present', () => {
    render(<SeriesCard series={base} />)
    expect(screen.getByText('Fantasy')).toBeInTheDocument()
  })

  it('hides genre when null', () => {
    render(<SeriesCard series={{ ...base, genre: null }} />)
    expect(screen.queryByText('Fantasy')).not.toBeInTheDocument()
  })

  it('shows PREMIUM badge for premium series', () => {
    render(<SeriesCard series={{ ...base, premium: true }} />)
    expect(screen.getByText('PREMIUM')).toBeInTheDocument()
  })

  it('hides PREMIUM badge for free series', () => {
    render(<SeriesCard series={base} />)
    expect(screen.queryByText('PREMIUM')).not.toBeInTheDocument()
  })

  it('renders cover image when coverUrl provided', () => {
    render(<SeriesCard series={{ ...base, coverUrl: 'https://example.com/cover.jpg' }} />)
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://example.com/cover.jpg')
    expect(img).toHaveAttribute('alt', 'Dark Saga')
  })

  it('shows initial letter placeholder when no coverUrl', () => {
    render(<SeriesCard series={base} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('D')).toBeInTheDocument()
  })

  it('shows view count', () => {
    render(<SeriesCard series={base} />)
    expect(screen.getByText(/12,000 views/)).toBeInTheDocument()
  })

  it('shows rating when ratingAvg > 0', () => {
    render(<SeriesCard series={base} />)
    expect(screen.getByText('4.5')).toBeInTheDocument()
  })

  it('hides rating when ratingAvg is 0', () => {
    render(<SeriesCard series={{ ...base, ratingAvg: '0' }} />)
    expect(screen.queryByText('0.0')).not.toBeInTheDocument()
  })
})
