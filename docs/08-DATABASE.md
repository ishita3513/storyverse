# Database & Migrations

PostgreSQL 16 managed with Flyway. All schema changes and seed data are in versioned SQL files that run automatically on API startup.

## Migration Files

| Version | File | What it does |
|---|---|---|
| V1 | [V1__init.sql](../storyverse-backend/backend/src/main/resources/db/migration/V1__init.sql) | Full schema — all tables |
| V2 | [V2__seed.sql](../storyverse-backend/backend/src/main/resources/db/migration/V2__seed.sql) | Demo users, 4 series, 65 episodes |
| V3 | [V3__contests_and_episode_pages.sql](../storyverse-backend/backend/src/main/resources/db/migration/V3__contests_and_episode_pages.sql) | Contests tables + adds `minio_key` and `created_at` to `episode_pages` |
| V4 | [V4__demo_comics.sql](../storyverse-backend/backend/src/main/resources/db/migration/V4__demo_comics.sql) | 3 new creators, 6 new series, episodes + 8 picsum pages per episode |

## Adding a Migration

1. Create `V5__description.sql` in `storyverse-backend/backend/src/main/resources/db/migration/`
2. Never edit an existing migration — Flyway checksums them and will refuse to start if they change
3. Restart the API container: `docker-compose up -d --no-deps api`

## Schema Overview

```
users               <- accounts (READER / CREATOR / ADMIN roles)
creators            <- creator profile linked 1:1 to users
categories          <- Action, Romance, Fantasy, Sci-Fi, Slice of Life
series              <- comic series (cover_url, status, rating, etc.)
episodes            <- chapters within a series
episode_pages       <- individual page images (image_url, minio_key)

follows             <- user -> creator subscriptions
bookmarks           <- user -> series saves
likes               <- polymorphic (target_type + target_id)
comments            <- threaded episode comments
reading_history     <- per-user progress tracking

contests            <- timed competitions
contest_submissions <- creator submits a series to a contest
contest_votes       <- reader votes on a submission (unique per user)
contest_winners     <- set when contest closes, with coin awards

membership_tiers    <- creator subscription plans
subscriptions       <- user -> tier subscriptions
transactions        <- payment records
coin_ledger         <- append-only coin delta log
merch_products      <- creator merchandise

fan_clubs           <- creator communities
posts               <- creator posts to fan clubs
achievements        <- platform gamification badges
user_achievements   <- which users earned which achievements
reading_streaks     <- consecutive daily reading tracking
notifications       <- in-app notification queue
moderation_cases    <- content moderation queue
dmca_notices        <- copyright claim tracking
```

## Connecting Directly

```bash
# Open a psql shell
docker exec -it storyverse-postgres-1 psql -U storyverse -d storyverse

# Run a one-off query from host
docker exec -i storyverse-postgres-1 psql -U storyverse -d storyverse -c "SELECT id, title, cover_url FROM series;"
```

## Resetting the Database

```bash
# Wipe all data and re-run all migrations from scratch
docker-compose down -v
docker-compose up -d
```

This deletes the `pgdata` and `miniodata` volumes. All seed data will be re-inserted but MinIO images will be gone — re-run `process_comics.py` if you need to restore them.

## Demo Account Credentials

All passwords are bcrypt of `password123`:
```
$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle
```

| Email | Role |
|---|---|
| mei@storyverse.app | CREATOR |
| reader@storyverse.app | READER |
| admin@storyverse.app | ADMIN |
| kaito@storyverse.app | CREATOR |
| priya@storyverse.app | CREATOR |
| marcus@storyverse.app | CREATOR |
