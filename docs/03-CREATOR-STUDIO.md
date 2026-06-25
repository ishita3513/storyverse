# Creator Studio

An in-app upload tool for creators. No scripts, no manual MinIO uploads — everything goes through the UI.

## How to Access

1. Log in as any `CREATOR` account (e.g. `kaito@storyverse.app` / `password123`)
2. Click **Studio** in the top navbar (only visible to CREATOR/ADMIN roles)
3. Switch to the **Upload Studio** tab

## What You Can Do

### Create a New Series
Click **+ New series** in the sidebar, fill in a title and optional synopsis, then click **Create series**. The series starts in `DRAFT` status.

### Upload a Cover Image
Click the cover thumbnail in the series detail panel. Pick any image file — it uploads instantly to MinIO and the cover updates on screen. The recommended ratio is **5:14** (portrait, ~522×1498px) to match the card display.

### Add Episodes
Fill in the episode number and title, then click **Add**. Episodes start in `DRAFT` status.

### Upload Pages to an Episode
Click **+ Add pages** under any episode. Select one or multiple image files — they all upload in parallel. Thumbnails appear immediately on upload. Pages are appended to whatever already exists; you can upload in batches.

### Publish a Series
Use the **DRAFT / ONGOING / COMPLETED** buttons in the series header to change its visibility status. Only `ONGOING` and `COMPLETED` series appear in the public catalog.

## Upload Flow (Technical)

```
Creator picks files in browser
  |
  v
POST /api/v1/creator/series/{id}/cover      <- cover upload
POST /api/v1/creator/episodes/{id}/pages    <- page upload (multipart, multiple files)
  |
  v
Spring Boot: CreatorUploadService
  |-- MinioService.uploadFile()  -> stores in MinIO (covers or pages bucket)
  |-- Returns public URL: http://localhost:9000/{bucket}/{uuid}.ext
  |
  v
URL saved to DB (series.cover_url or episode_pages.image_url)
  |
  v
Immediately visible in reader
```

## API Endpoints

All require `Authorization: Bearer <token>` and the caller must own the resource.

| Method | Path | Description |
|---|---|---|
| GET | `/api/v1/creator/my-series` | List all series owned by current user |
| GET | `/api/v1/creator/series/{id}` | Series detail with all episodes + pages |
| POST | `/api/v1/creator/series` | Create new series |
| PATCH | `/api/v1/creator/series/{id}` | Update title / synopsis |
| POST | `/api/v1/creator/series/{id}/cover` | Upload cover image (multipart) |
| PATCH | `/api/v1/creator/series/{id}/publish` | Change status (DRAFT/ONGOING/COMPLETED) |
| POST | `/api/v1/creator/series/{id}/episodes` | Add episode |
| POST | `/api/v1/creator/episodes/{id}/pages` | Upload pages (multipart, multiple files) |
| DELETE | `/api/v1/creator/episodes/pages/{pageId}` | Delete a single page |

## Analytics Tab

The **Analytics** tab shows stubbed data (revenue, subscribers, reads, rating, charts). It's a UI placeholder for future real analytics integration.

## Key Files

| File | Purpose |
|---|---|
| [components/creator/UploadStudio.tsx](../storyverse-frontend/components/creator/UploadStudio.tsx) | Full upload UI component |
| [app/creator/page.tsx](../storyverse-frontend/app/creator/page.tsx) | Creator page (Analytics + Studio tabs) |
| [lib/api.ts](../storyverse-frontend/lib/api.ts) | `api.creator.*` client methods |
| `creator/web/CreatorController.java` | REST endpoints |
| `creator/service/CreatorUploadService.java` | MinIO upload + DB persistence |
| `common/storage/MinioService.java` | MinIO client wrapper |

## Important: Docker MinIO Config

The root `docker-compose.yml` must pass these env vars to the `api` service or uploads will fail:

```yaml
MINIO_URL: http://minio:9000        # internal Docker network
MINIO_PUBLIC_URL: http://localhost:9000  # URL embedded in image URLs
MINIO_ACCESS_KEY: storyverse
MINIO_SECRET_KEY: storyverse123
```

These are already configured. See [07-STORAGE.md](07-STORAGE.md) for more on the MinIO setup.

## process_comics.py (Legacy Script)

The file `process_comics.py` at project root was a one-time bulk upload script used to seed the demo comics. It reads from `seed photos/{Series Name}/` folders and uploads directly to MinIO from the host machine. **You don't need to run it for new content** — use the Creator Studio UI instead.
