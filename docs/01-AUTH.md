# Authentication

JWT-based auth with access + refresh token pair. All tokens are stateless on the backend; Redis is used only for refresh token blacklisting on logout.

## Endpoints

| Method | Path | Auth required | Description |
|---|---|---|---|
| POST | `/api/v1/auth/signup` | No | Create account |
| POST | `/api/v1/auth/login` | No | Get access + refresh token |
| GET | `/api/v1/auth/me` | Yes | Current user profile |
| POST | `/api/v1/auth/logout` | Yes | Invalidate refresh token |

## Token Flow

```
Client                      API
  |-- POST /login ---------->|
  |<- accessToken (15 min) --|
  |   refreshToken (30 days) |
  |                          |
  |-- GET /me (Bearer) ----->|
  |   JWT validated locally  |
  |<- user profile ----------|
```

Access tokens expire in **15 minutes**. Refresh tokens expire in **30 days** and are stored in Redis — calling `/logout` removes them from Redis, making them immediately invalid.

## Roles

| Role | Access |
|---|---|
| `READER` | Browse and read series, social actions, wallet |
| `CREATOR` | Everything READER can do + Creator Studio (upload, manage series) |
| `ADMIN` | All endpoints |

The Navbar shows the "Studio" link only for `CREATOR` and `ADMIN` roles.

## Frontend Storage

Tokens are stored in `localStorage` under these keys:
- `sv_access` — JWT access token (sent as `Authorization: Bearer …` header)
- `sv_refresh` — refresh token (sent to `/logout`)

See [contexts/AuthContext.tsx](../storyverse-frontend/contexts/AuthContext.tsx) for the React context that wraps this.

## Key Files

| File | Purpose |
|---|---|
| [Navbar.tsx](../storyverse-frontend/components/Navbar.tsx) | Shows Studio link for CREATOR/ADMIN only |
| [contexts/AuthContext.tsx](../storyverse-frontend/contexts/AuthContext.tsx) | React auth context + token storage |
| [lib/api.ts](../storyverse-frontend/lib/api.ts) | `api.auth.*` client methods |
| `auth/web/AuthController.java` | REST endpoints |
| `auth/service/AuthService.java` | Login/signup logic, bcrypt |
| `security/JwtService.java` | Token generation + validation |
| `security/JwtAuthFilter.java` | Spring Security filter |
| `config/SecurityConfig.java` | Public vs protected routes |

## Security Config (public routes)

```
GET  /api/v1/series/**
GET  /api/v1/feed/**
GET  /api/v1/episodes/**
GET  /api/v1/contests/**
POST /api/v1/auth/**
```

Everything else requires a valid Bearer token.

## Demo Credentials

All demo accounts use password `password123`. See the [root README](../README.md#demo-accounts) for the full list.
