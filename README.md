# Storyverse

A full-stack comic and webtoon platform where creators publish series and readers discover and read them.

## Demo

![Storyverse walkthrough](docs/demo/storyverse-demo.gif)

▶ [Watch the full-quality MP4 (1080p, 63 s)](docs/demo/storyverse-demo.mp4)

### Features

- **Home feed:** a hero spotlight plus Trending, New Episodes and Top Rated rows, built from live catalog data
- **Browse:** sort the whole catalog by trending, latest or top rated, with paging
- **Series pages:** episode list with read counts and release dates, bookmark and like, and premium episodes priced in coins
- **Reader:** page-by-page vertical reader that saves reading progress automatically, with comments on every episode
- **Auth:** JWT access tokens, refresh tokens stored in Redis and replaced on every refresh, and Reader / Creator / Admin roles enforced by Spring Security
- **Creator Studio:** create series, set Draft / Ongoing / Completed, and upload covers and episode pages to MinIO (S3-compatible)
- **Contests:** admin-run contests with coin prize pools, creator submissions, reader voting (a second click removes the vote) and winner selection when the contest closes

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router, standalone), Tailwind CSS v4 |
| Backend | Spring Boot 3, Java 21 |
| Database | PostgreSQL 16 + Flyway migrations |
| Cache | Redis 7 |
| Storage | MinIO (S3-compatible, local) |
| Search | OpenSearch 2.13 |

## Running Locally

**Prerequisites:** Docker Desktop running.

```bash
# From project root — starts all 6 services
docker-compose up -d
```

| Service | URL |
|---|---|
| App (reader + creator) | http://localhost:3000 |
| API | http://localhost:8080 |
| MinIO storage | http://localhost:9000 |
| MinIO console | http://localhost:9001 |
| OpenSearch | http://localhost:9200 |

### After first boot

The first `docker-compose up` may take ~2 minutes for the Spring Boot API to compile and Flyway to run all migrations. Wait until `storyverse-api-1` is healthy:

```bash
docker-compose ps   # STATUS should show "(healthy)" for api
```

## Demo Accounts

All accounts use the password **`password123`**.

| Email | Role | Notes |
|---|---|---|
| mei@storyverse.app | CREATOR | Neon Ronin, Bloomfall, Voidwalker Saga, Cafe of Lost Hours |
| kaito@storyverse.app | CREATOR | Shadow Protocol, The Last Oracle |
| priya@storyverse.app | CREATOR | Moonlit Garden, Crimson Tide |
| marcus@storyverse.app | CREATOR | Iron Horizon, Paper Cranes |
| reader@storyverse.app | READER | Regular reader account |
| admin@storyverse.app | ADMIN | Platform admin |

## Feature Docs

| Feature | Doc |
|---|---|
| Authentication | [docs/01-AUTH.md](docs/01-AUTH.md) |
| Catalog & Reader | [docs/02-CATALOG-READER.md](docs/02-CATALOG-READER.md) |
| Creator Studio | [docs/03-CREATOR-STUDIO.md](docs/03-CREATOR-STUDIO.md) |
| Contests | [docs/04-CONTESTS.md](docs/04-CONTESTS.md) |
| Social (follows, likes, comments) | [docs/05-SOCIAL.md](docs/05-SOCIAL.md) |
| Wallet & Coins | [docs/06-WALLET.md](docs/06-WALLET.md) |
| Storage (MinIO) | [docs/07-STORAGE.md](docs/07-STORAGE.md) |
| Database & Migrations | [docs/08-DATABASE.md](docs/08-DATABASE.md) |

## Project Structure

```
storyverse/
├── docker-compose.yml          ← run the full stack from here
├── storyverse-backend/
│   └── backend/
│       ├── src/main/java/com/storyverse/
│       │   ├── auth/           ← JWT login/signup
│       │   ├── catalog/        ← public series/episode API
│       │   ├── creator/        ← upload studio API
│       │   ├── contests/       ← contest system
│       │   ├── social/         ← follows, likes, comments
│       │   ├── payments/       ← wallet, coins, tips
│       │   ├── reader/         ← reading history/progress
│       │   ├── feed/           ← home feed
│       │   ├── common/storage/ ← MinIO service
│       │   └── security/       ← JWT filter
│       └── src/main/resources/
│           ├── application.yml
│           └── db/migration/   ← V1–V4 Flyway SQL
└── storyverse-frontend/
    ├── app/                    ← Next.js App Router pages
    ├── components/             ← shared UI components
    └── lib/api.ts              ← typed API client
```

## Stopping / Rebuilding

```bash
# Stop all containers
docker-compose down

# Rebuild after code changes (API or frontend)
docker-compose up -d --build

# Rebuild only the API (faster after Java changes)
docker-compose up -d --no-deps --build api

# Wipe everything including database volumes
docker-compose down -v
```
