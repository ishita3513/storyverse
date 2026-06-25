# Catalog & Reader

The public-facing side of the platform: browsing series, listing episodes, and reading pages.

## Pages

| Route | Component | Description |
|---|---|---|
| `/` | [app/page.tsx](../storyverse-frontend/app/page.tsx) | Home feed — hero + curated rows |
| `/series` | [app/series/page.tsx](../storyverse-frontend/app/series/page.tsx) | Browse all series (trending / latest / top) |
| `/series/[id]` | `app/series/[id]/page.tsx` | Series detail — synopsis, episode list |
| `/series/[id]/[episodeId]` | `app/series/[id]/[episodeId]/page.tsx` | Episode reader — vertical scroll through pages |

## API Endpoints

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/feed/home` | Hero + trending/new rows |
| GET | `/api/v1/series` | Paginated series list (`?sort=trending|latest|top`) |
| GET | `/api/v1/series/{id}` | Single series metadata |
| GET | `/api/v1/series/{id}/episodes` | All episodes, ordered ascending by number |
| GET | `/api/v1/episodes/{id}/pages` | All pages for an episode, ordered by page_index |

## Data Model

```
series
  ├── id, creator_id, title, slug, synopsis
  ├── cover_url (MinIO or picsum placeholder)
  ├── status: DRAFT | ONGOING | COMPLETED | HIATUS
  ├── rating_avg, view_count, like_count, is_premium
  └── episodes[]
        ├── id, series_id, number, title, status
        ├── is_premium, coin_price
        └── pages[] (episode_pages)
              ├── id, episode_id, page_index, image_url
              └── minio_key (for deletion)
```

## Episode Ordering

Episodes are always returned in **ascending** order by `number` (`ORDER BY number ASC`). This ensures Episode 1 shows first in the list and in the reader.

Key file: [EpisodeRepository.java](../storyverse-backend/backend/src/main/java/com/storyverse/catalog/repo/EpisodeRepository.java)

```java
List<Episode> findBySeriesIdOrderByNumberAsc(Long seriesId);
```

## Cover Images

Cover images use a **5:14 aspect ratio** (~522×1498px) matching the portrait format of the actual uploaded art. Tailwind class used everywhere: `aspect-5/14`.

Components: [SeriesCard.tsx](../storyverse-frontend/components/SeriesCard.tsx), [HeroSection.tsx](../storyverse-frontend/components/HeroSection.tsx)

## Key Files

| File | Purpose |
|---|---|
| `catalog/web/CatalogController.java` | REST endpoints |
| `catalog/service/CatalogService.java` | Business logic |
| `catalog/repo/SeriesRepository.java` | Series DB queries |
| `catalog/repo/EpisodeRepository.java` | Episode DB queries |
| [lib/api.ts](../storyverse-frontend/lib/api.ts) | `api.series.*`, `api.feed.*` |

## 10 Demo Series

| ID | Title | Creator | Genre | Episodes |
|---|---|---|---|---|
| 1 | Neon Ronin | Mei Tanaka | Action | 41 |
| 2 | Bloomfall | Mei Tanaka | Romance | 24 |
| 3 | Voidwalker Saga | Mei Tanaka | Sci-Fi | 5 |
| 4 | Cafe of Lost Hours | Mei Tanaka | Slice of Life | 5 |
| 5 | Shadow Protocol | Kaito Ryu | Action | 5 |
| 6 | Moonlit Garden | Priya Sharma | Romance | 5 |
| 7 | Iron Horizon | Marcus Chen | Sci-Fi | 5 |
| 8 | The Last Oracle | Kaito Ryu | Fantasy | 5 |
| 9 | Crimson Tide | Priya Sharma | Action | 5 |
| 10 | Paper Cranes | Marcus Chen | Slice of Life | 5 |

Series 1, 2, 3, 4, 5, 7, 8, 10 have real comic images in MinIO. Series 6 and 9 use picsum placeholders.
