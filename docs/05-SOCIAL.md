# Social Features

Reader engagement: follows, bookmarks, likes, and comments. All require authentication.

## Features

### Follow a Creator
Readers can follow creators. The follow count is stored on the `creators` table and updated on each follow/unfollow. One user can follow a creator only once (unique constraint on `follows`).

### Bookmark a Series
Save a series to a personal reading list. One bookmark per user per series.

### Like
Generic like system that works on any entity type. Current supported `targetType` values: `SERIES`, `EPISODE`, `COMMENT`. The like count on the parent entity is updated in-place.

### Comments
Threaded comments on episodes. Top-level comments have `parent_id = null`; replies point to a parent comment. Like counts per comment are tracked.

## API Endpoints

All endpoints require `Authorization: Bearer <token>`.

| Method | Path | Description |
|---|---|---|
| POST | `/api/v1/follows/{creatorId}` | Follow a creator |
| DELETE | `/api/v1/follows/{creatorId}` | Unfollow |
| POST | `/api/v1/bookmarks/{seriesId}` | Bookmark a series |
| DELETE | `/api/v1/bookmarks/{seriesId}` | Remove bookmark |
| POST | `/api/v1/likes` | Like/unlike (`targetType`, `targetId` in body) |
| GET | `/api/v1/episodes/{id}/comments` | List comments for an episode |
| POST | `/api/v1/episodes/{id}/comments` | Post a comment (`body`, optional `parentId`) |

## Data Model

```
follows         (follower_id -> creator_id, unique)
bookmarks       (user_id -> series_id, unique)
likes           (user_id, target_type, target_id, unique)
comments        (user_id, episode_id, parent_id, body, like_count)
```

## Key Files

| File | Purpose |
|---|---|
| [components/CommentSection.tsx](../storyverse-frontend/components/CommentSection.tsx) | Comment UI component |
| [lib/api.ts](../storyverse-frontend/lib/api.ts) | `api.social.*` client methods |
| `social/web/SocialController.java` | All social REST endpoints |
| `social/domain/SocialEntities.java` | JPA entities (Follow, Bookmark, Like, Comment) |

## Reading History & Progress

Reading history is tracked separately from social engagement. When a reader scrolls through an episode, the frontend saves progress via:

```
POST /api/v1/reading/progress
{ episodeId, seriesId, progressPct }
```

This creates or updates a `reading_history` row. The data is used for "continue reading" features.

| File | Purpose |
|---|---|
| `reader/web/ReaderController.java` | Progress save endpoint |
| `reader/domain/ReadingHistory.java` | JPA entity |
