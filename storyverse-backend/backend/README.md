# StoryVerse API — Spring Boot backend scaffold

Modular-monolith Spring Boot service for the StoryVerse platform. Modules: `auth`,
`catalog`, `reader`, `social`, `feed`, plus `creator` / `payments` / `ai` surfaces
(stubbed with representative response shapes). Postgres + Redis + Flyway, JWT auth.

> **Status:** This is a runnable scaffold. `auth`, `catalog`, `reader`, `social`, and
> `feed` are wired to Postgres. `payments`, `ai`, and `creator analytics` are stubs that
> return representative shapes (clearly marked) so the full API surface is present and
> documented. It was written against standard conventions but **not compiled in the
> environment it was generated in** (no Maven Central access there) — build it locally.

## Requirements
- JDK 21, Maven 3.9+ (or just Docker)

## Run everything with Docker
```bash
cd backend
docker compose up --build
```
Brings up Postgres, Redis, OpenSearch (Elasticsearch-compatible), MinIO (S3), and the API.
Flyway runs `V1__init.sql` + `V2__seed.sql` automatically on first boot.

- API:        http://localhost:8080
- Health:     http://localhost:8080/actuator/health
- MinIO UI:   http://localhost:9001  (storyverse / storyverse123)
- OpenSearch: http://localhost:9200

## Run the API locally (infra in Docker)
```bash
cd backend
docker compose up -d postgres redis opensearch minio
mvn spring-boot:run
```

## Seeded demo accounts
| email | password | role |
|---|---|---|
| mei@storyverse.app | password123 | CREATOR |
| reader@storyverse.app | password123 | READER |
| admin@storyverse.app | password123 | ADMIN |

## Try it
Use `api.http` (VS Code REST Client / IntelliJ) or curl:
```bash
# login
curl -s localhost:8080/api/v1/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"mei@storyverse.app","password":"password123"}'

# public feed
curl -s localhost:8080/api/v1/feed/home

# authed call
curl -s localhost:8080/api/v1/auth/me -H "Authorization: Bearer <accessToken>"
```

## Auth model
- Access JWT (15 min, HS256) + opaque refresh token stored in Redis (30 days, single-use rotation).
- `JwtAuthFilter` sets the authenticated `userId` as the principal and `ROLE_<role>` as authority.
- RBAC in `SecurityConfig`: `/admin/**` → ADMIN, `/creator/**` → CREATOR/STUDIO/ADMIN,
  GET `/series`, `/feed`, `/search` are public; everything else requires auth.

## Layout
```
src/main/java/com/storyverse
├─ StoryverseApplication.java
├─ common/       ApiResponse, AppExceptions (+ global handler)
├─ config/       SecurityConfig (JWT, CORS, RBAC)
├─ security/     JwtService, JwtAuthFilter, JwtProperties, CurrentUser
├─ auth/         User/Role, repo, AuthService, AuthController
├─ catalog/      Series/Episode, repos, CatalogService, CatalogController
├─ reader/       ReadingHistory, repo, ReaderController
├─ social/       follows/likes/bookmarks/comments
├─ feed/         FeedController (home rows, trending)
├─ creator/      analytics (stub)
├─ payments/     subscriptions/coins/tips/unlock/webhook (stub)
└─ ai/           describe/tags/thumbnail/translate/recommend (stub)
src/main/resources/db/migration/  V1__init.sql, V2__seed.sql
```

## Notes & next steps
- `spring.jpa.hibernate.ddl-auto=validate` — schema is owned by Flyway. If validate is too
  strict in your environment, set `SPRING_JPA_HIBERNATE_DDL_AUTO=none`.
- **Next sprint:** entitlement checks on premium/early-access episode delivery, real Stripe
  integration in `payments` (+ webhook signature verification), the `search-indexer`
  consuming engagement events into OpenSearch, and the recommendation ranking model.
- See `StoryVerse_Architecture.md` (in the parent deliverable) for the full schema, API,
  recommendation, and deployment design this implements.
