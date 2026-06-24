-- Contests feature
CREATE TABLE contests (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    rules TEXT,
    badge_label VARCHAR(100),
    prize_pool_coins INT NOT NULL DEFAULT 0,
    status VARCHAR(20) NOT NULL DEFAULT 'UPCOMING',
    start_time TIMESTAMPTZ NOT NULL,
    end_time TIMESTAMPTZ NOT NULL,
    created_by BIGINT NOT NULL REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_contests_status ON contests(status);

CREATE TABLE contest_submissions (
    id BIGSERIAL PRIMARY KEY,
    contest_id BIGINT NOT NULL REFERENCES contests(id) ON DELETE CASCADE,
    creator_id BIGINT NOT NULL REFERENCES users(id),
    series_id BIGINT NOT NULL REFERENCES series(id),
    vote_count INT NOT NULL DEFAULT 0,
    submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (contest_id, series_id)
);
CREATE INDEX idx_contest_submissions_contest ON contest_submissions(contest_id);

CREATE TABLE contest_votes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id),
    submission_id BIGINT NOT NULL REFERENCES contest_submissions(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, submission_id)
);

CREATE TABLE contest_winners (
    id BIGSERIAL PRIMARY KEY,
    contest_id BIGINT NOT NULL REFERENCES contests(id),
    submission_id BIGINT NOT NULL REFERENCES contest_submissions(id),
    rank INT NOT NULL,
    coins_awarded INT NOT NULL DEFAULT 0,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Extend existing episode_pages table (created in V1) for creator uploads
ALTER TABLE episode_pages ADD COLUMN IF NOT EXISTS minio_key VARCHAR(500);
ALTER TABLE episode_pages ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT now();
