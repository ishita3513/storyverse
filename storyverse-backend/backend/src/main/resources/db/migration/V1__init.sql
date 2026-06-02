-- ============================================================
-- StoryVerse — V1 initial schema
-- ============================================================

CREATE TABLE users (
    id              BIGSERIAL PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    username        VARCHAR(50)  NOT NULL UNIQUE,
    password_hash   TEXT,
    display_name    VARCHAR(100),
    avatar_url      TEXT,
    role            VARCHAR(20)  NOT NULL DEFAULT 'READER',
    coin_balance    INT          NOT NULL DEFAULT 0,
    email_verified  BOOLEAN      NOT NULL DEFAULT FALSE,
    status          VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE creators (
    id              BIGSERIAL PRIMARY KEY,
    user_id         BIGINT NOT NULL UNIQUE REFERENCES users(id),
    bio             TEXT,
    banner_url      TEXT,
    is_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    payout_account_id TEXT,
    follower_count  INT NOT NULL DEFAULT 0,
    total_reads     BIGINT NOT NULL DEFAULT 0,
    commission_rate NUMERIC(4,2) NOT NULL DEFAULT 0.20,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categories (
    id   BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE tags (
    id   BIGSERIAL PRIMARY KEY,
    name VARCHAR(80) NOT NULL UNIQUE,
    slug VARCHAR(80) NOT NULL UNIQUE
);

CREATE TABLE series (
    id          BIGSERIAL PRIMARY KEY,
    creator_id  BIGINT NOT NULL,
    title       VARCHAR(200) NOT NULL,
    slug        VARCHAR(220) NOT NULL UNIQUE,
    synopsis    TEXT,
    cover_url   TEXT,
    category_id BIGINT,
    status      VARCHAR(20) NOT NULL DEFAULT 'ONGOING',
    rating_avg  NUMERIC(3,2) NOT NULL DEFAULT 0,
    view_count  BIGINT NOT NULL DEFAULT 0,
    like_count  INT NOT NULL DEFAULT 0,
    is_premium  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_series_status   ON series(status);
CREATE INDEX idx_series_creator  ON series(creator_id);
CREATE INDEX idx_series_views    ON series(view_count DESC);

CREATE TABLE series_tags (
    series_id BIGINT NOT NULL REFERENCES series(id) ON DELETE CASCADE,
    tag_id    BIGINT NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (series_id, tag_id)
);

CREATE TABLE episodes (
    id                 BIGSERIAL PRIMARY KEY,
    series_id          BIGINT NOT NULL,
    number             INT NOT NULL,
    title              VARCHAR(200) NOT NULL,
    status             VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    publish_at         TIMESTAMPTZ,
    is_premium         BOOLEAN NOT NULL DEFAULT FALSE,
    early_access_until TIMESTAMPTZ,
    coin_price         INT NOT NULL DEFAULT 0,
    view_count         BIGINT NOT NULL DEFAULT 0,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (series_id, number)
);
CREATE INDEX idx_episodes_series ON episodes(series_id);
CREATE INDEX idx_episodes_sched  ON episodes(publish_at) WHERE status = 'SCHEDULED';

CREATE TABLE episode_pages (
    id          BIGSERIAL PRIMARY KEY,
    episode_id  BIGINT NOT NULL REFERENCES episodes(id) ON DELETE CASCADE,
    page_index  INT NOT NULL,
    image_url   TEXT NOT NULL,
    width       INT,
    height      INT
);

-- engagement ----------------------------------------------------------------
CREATE TABLE likes (
    id          BIGSERIAL PRIMARY KEY,
    user_id     BIGINT NOT NULL,
    target_type VARCHAR(20) NOT NULL,
    target_id   BIGINT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, target_type, target_id)
);

CREATE TABLE bookmarks (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    series_id  BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, series_id)
);

CREATE TABLE comments (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    episode_id BIGINT NOT NULL,
    parent_id  BIGINT,
    body       TEXT NOT NULL,
    like_count INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_comments_episode ON comments(episode_id);

CREATE TABLE reading_history (
    id           BIGSERIAL PRIMARY KEY,
    user_id      BIGINT NOT NULL,
    episode_id   BIGINT NOT NULL,
    series_id    BIGINT NOT NULL,
    progress_pct INT NOT NULL DEFAULT 0,
    last_read_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, episode_id)
);
CREATE INDEX idx_history_user ON reading_history(user_id, last_read_at DESC);

CREATE TABLE follows (
    id          BIGSERIAL PRIMARY KEY,
    follower_id BIGINT NOT NULL,
    creator_id  BIGINT NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (follower_id, creator_id)
);

CREATE TABLE reading_streaks (
    user_id          BIGINT PRIMARY KEY REFERENCES users(id),
    current_streak   INT NOT NULL DEFAULT 0,
    longest_streak   INT NOT NULL DEFAULT 0,
    last_active_date DATE
);

-- monetization --------------------------------------------------------------
CREATE TABLE membership_tiers (
    id          BIGSERIAL PRIMARY KEY,
    creator_id  BIGINT NOT NULL,
    name        VARCHAR(80) NOT NULL,
    price_cents INT NOT NULL,
    perks       JSONB
);

CREATE TABLE subscriptions (
    id                 BIGSERIAL PRIMARY KEY,
    user_id            BIGINT NOT NULL,
    tier_id            BIGINT NOT NULL REFERENCES membership_tiers(id),
    creator_id         BIGINT NOT NULL,
    status             VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    current_period_end TIMESTAMPTZ,
    provider_sub_id    TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_subs_user ON subscriptions(user_id, status);

CREATE TABLE transactions (
    id                 BIGSERIAL PRIMARY KEY,
    user_id            BIGINT NOT NULL,
    type               VARCHAR(20) NOT NULL,
    amount_cents       INT,
    coin_amount        INT,
    creator_id         BIGINT,
    reference_id       BIGINT,
    platform_fee_cents INT,
    status             VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    provider           VARCHAR(40),
    provider_ref       TEXT,
    created_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_tx_user ON transactions(user_id, created_at DESC);

CREATE TABLE coin_ledger (
    id            BIGSERIAL PRIMARY KEY,
    user_id       BIGINT NOT NULL,
    delta         INT NOT NULL,
    reason        VARCHAR(40) NOT NULL,
    balance_after INT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE merch_products (
    id          BIGSERIAL PRIMARY KEY,
    creator_id  BIGINT NOT NULL,
    title       VARCHAR(200) NOT NULL,
    price_cents INT NOT NULL,
    image_url   TEXT,
    stock       INT NOT NULL DEFAULT 0
);

-- community & gamification --------------------------------------------------
CREATE TABLE fan_clubs (
    id            BIGSERIAL PRIMARY KEY,
    creator_id    BIGINT NOT NULL,
    name          VARCHAR(120) NOT NULL,
    tier_required BIGINT
);

CREATE TABLE posts (
    id         BIGSERIAL PRIMARY KEY,
    author_id  BIGINT NOT NULL,
    club_id    BIGINT,
    type       VARCHAR(20) NOT NULL DEFAULT 'POST',
    body       TEXT,
    poll       JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE achievements (
    id          BIGSERIAL PRIMARY KEY,
    code        VARCHAR(60) NOT NULL UNIQUE,
    name        VARCHAR(120) NOT NULL,
    description TEXT,
    icon        VARCHAR(60),
    criteria    JSONB
);

CREATE TABLE user_achievements (
    user_id        BIGINT NOT NULL,
    achievement_id BIGINT NOT NULL REFERENCES achievements(id),
    earned_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    PRIMARY KEY (user_id, achievement_id)
);

CREATE TABLE badges (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    code       VARCHAR(60) NOT NULL,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE referrals (
    id           BIGSERIAL PRIMARY KEY,
    referrer_id  BIGINT NOT NULL,
    referred_id  BIGINT NOT NULL UNIQUE,
    reward_coins INT NOT NULL DEFAULT 0,
    status       VARCHAR(20) NOT NULL DEFAULT 'PENDING'
);

-- platform ------------------------------------------------------------------
CREATE TABLE notifications (
    id         BIGSERIAL PRIMARY KEY,
    user_id    BIGINT NOT NULL,
    type       VARCHAR(40) NOT NULL,
    payload    JSONB,
    read       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_notif_user ON notifications(user_id, read, created_at DESC);

CREATE TABLE moderation_cases (
    id          BIGSERIAL PRIMARY KEY,
    target_type VARCHAR(30) NOT NULL,
    target_id   BIGINT,
    reason      VARCHAR(120),
    status      VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    assignee_id BIGINT,
    resolution  TEXT,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE dmca_notices (
    id        BIGSERIAL PRIMARY KEY,
    series_id BIGINT,
    claimant  VARCHAR(200),
    status    VARCHAR(20) NOT NULL DEFAULT 'FILED',
    filed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ads (
    id           BIGSERIAL PRIMARY KEY,
    advertiser   VARCHAR(200),
    creative_url TEXT,
    target       JSONB,
    status       VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    impressions  BIGINT NOT NULL DEFAULT 0,
    clicks       BIGINT NOT NULL DEFAULT 0
);
