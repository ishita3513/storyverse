# Contests

Admins create timed competitions, creators submit their series, and readers vote. Winners receive coins.

## Pages

| Route | File | Description |
|---|---|---|
| `/contests` | [app/contests/page.tsx](../storyverse-frontend/app/contests/page.tsx) | List all contests (filter by UPCOMING / ACTIVE / ENDED) |
| `/contests/[id]` | `app/contests/[id]/page.tsx` | Contest detail — submissions grid, voting, winners |

## Contest Lifecycle

```
UPCOMING  -->  ACTIVE  -->  ENDED
               (voting open)  (winners declared)
```

- **UPCOMING**: contest is visible but submissions and voting are not yet open
- **ACTIVE**: creators can submit series; readers can vote (one vote per submission per user)
- **ENDED**: admin closes the contest; coins are awarded to top-ranked creators; winners displayed

## What Each Role Can Do

| Action | READER | CREATOR | ADMIN |
|---|---|---|---|
| View contests | Yes | Yes | Yes |
| Submit a series | No | Yes (own series only) | Yes |
| Vote on a submission | Yes | Yes | Yes |
| Create a contest | No | No | Yes |
| Close a contest | No | No | Yes |

## API Endpoints

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/api/v1/contests` | No | List contests (`?status=UPCOMING|ACTIVE|ENDED`) |
| GET | `/api/v1/contests/{id}` | No | Contest detail + submissions + winners |
| POST | `/api/v1/contests` | ADMIN | Create contest |
| POST | `/api/v1/contests/{id}/submissions` | CREATOR | Submit a series |
| POST | `/api/v1/contests/submissions/{id}/vote` | Auth | Toggle vote on a submission |
| POST | `/api/v1/contests/{id}/close` | ADMIN | Close contest + award coins |

## Data Model

```
contests
  |-- id, title, description, rules, badge_label
  |-- prize_pool_coins, status, start_time, end_time
  └-- contest_submissions[]
        |-- id, contest_id, creator_id, series_id, vote_count
        └-- contest_votes[]  (user_id, submission_id -- unique constraint)

contest_winners (created on close)
  |-- rank (1, 2, 3, ...)
  |-- submission_id
  └-- coins_awarded
```

## Closing a Contest

When an admin POSTs to `/api/v1/contests/{id}/close`:
1. Contest status changes to `ENDED`
2. Submissions are ranked by `vote_count` DESC
3. `ContestWinner` records are created with coins distributed from the prize pool
4. Winners appear in the contest detail page

## Key Files

| File | Purpose |
|---|---|
| [app/contests/page.tsx](../storyverse-frontend/app/contests/page.tsx) | Contest list UI |
| `app/contests/[id]/page.tsx` | Contest detail + voting UI |
| [lib/api.ts](../storyverse-frontend/lib/api.ts) | `api.contests.*` client methods |
| `contests/web/ContestController.java` | REST endpoints |
| `contests/service/ContestService.java` | Submit, vote, close logic |
| `db/migration/V3__contests_and_episode_pages.sql` | Schema migration |
