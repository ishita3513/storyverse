import { render, screen } from '@testing-library/react'
import HeroSection from '@/components/HeroSection'
import { Series } from '@/lib/api'

const series: Series = {
  id: 3,
  creatorId: 5,
  title: 'Neon City Chronicles',
  slug: 'neon-city',
  synopsis: 'Cyberpunk thriller set in 2089.',
  coverUrl: null,
  genre: 'Sci-Fi',
  status: 'ONGOING',
  ratingAvg: '4.8',
  viewCount: 850000,
  likeCount: 12000,
  premium: false,
  episodeCount: 55,
}

describe('HeroSection', () => {
  it('renders the series title', () => {
    render(<HeroSection series={series} />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Neon City Chronicles')
  })

  it('renders the synopsis', () => {
    render(<HeroSection series={series} />)
    expect(screen.getByText('Cyberpunk thriller set in 2089.')).toBeInTheDocument()
  })

  it('renders genre badge', () => {
    render(<HeroSection series={series} />)
    expect(screen.getByText('Sci-Fi')).toBeInTheDocument()
  })

  it('hides genre badge when genre is null', () => {
    render(<HeroSection series={{ ...series, genre: null }} />)
    expect(screen.queryByText('Sci-Fi')).not.toBeInTheDocument()
  })

  it('shows rating when ratingAvg > 0', () => {
    render(<HeroSection series={series} />)
    expect(screen.getByText(/★ 4\.8/)).toBeInTheDocument()
  })

  it('shows episode count', () => {
    render(<HeroSection series={series} />)
    expect(screen.getByText(/55 episodes/)).toBeInTheDocument()
  })

  it('shows view count', () => {
    render(<HeroSection series={series} />)
    expect(screen.getByText(/850,000 reads/)).toBeInTheDocument()
  })

  it('links "Start Reading" to the series page', () => {
    render(<HeroSection series={series} />)
    const links = screen.getAllByRole('link')
    const startLink = links.find((l) => l.textContent === 'Start Reading')
    expect(startLink).toHaveAttribute('href', '/series/3')
  })

  it('renders cover image when coverUrl provided', () => {
    render(<HeroSection series={{ ...series, coverUrl: 'https://img.example.com/bg.jpg' }} />)
    const img = screen.getByRole('img')
    expect(img).toHaveAttribute('src', 'https://img.example.com/bg.jpg')
  })
})
