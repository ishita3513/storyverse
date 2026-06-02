-- ============================================================
-- StoryVerse — V2 seed data (demo)
-- Demo login: mei@storyverse.app / password123  (and reader@storyverse.app)
-- ============================================================

INSERT INTO users (id, email, username, password_hash, display_name, role, coin_balance, email_verified)
VALUES
 (1, 'mei@storyverse.app', 'meitanaka',
    '$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle',
    'Mei Tanaka', 'CREATOR', 250, true),
 (2, 'reader@storyverse.app', 'reader_one',
    '$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle',
    'Reader One', 'READER', 1250, true),
 (3, 'admin@storyverse.app', 'admin',
    '$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle',
    'Platform Admin', 'ADMIN', 0, true);
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

INSERT INTO creators (id, user_id, bio, is_verified, follower_count, total_reads)
VALUES (1, 1, 'Telling neon-soaked stories since 2023.', true, 12840, 1400000);
SELECT setval('creators_id_seq', (SELECT MAX(id) FROM creators));

INSERT INTO categories (id, name, slug) VALUES
 (1,'Action','action'),(2,'Romance','romance'),(3,'Fantasy','fantasy'),
 (4,'Sci-Fi','sci-fi'),(5,'Slice of Life','slice-of-life');
SELECT setval('categories_id_seq', (SELECT MAX(id) FROM categories));

INSERT INTO series (id, creator_id, title, slug, synopsis, category_id, status, rating_avg, view_count, like_count, is_premium)
VALUES
 (1,1,'Neon Ronin','neon-ronin','The city never slept. Neither did its debts.',1,'ONGOING',4.8,9000000,88000,true),
 (2,1,'Bloomfall','bloomfall','A florist who can hear what flowers remember.',2,'ONGOING',4.6,5400000,61000,false),
 (3,1,'Voidwalker Saga','voidwalker-saga','Between two stars, one promise remains.',4,'ONGOING',4.7,7200000,74000,false),
 (4,1,'Cafe of Lost Hours','cafe-of-lost-hours','Every cup buys back a memory.',5,'COMPLETED',4.5,3100000,40000,false);
SELECT setval('series_id_seq', (SELECT MAX(id) FROM series));

INSERT INTO episodes (series_id, number, title, status, is_premium, coin_price, view_count, publish_at)
SELECT 1, g, 'Episode ' || g || ': The Turning', 'PUBLISHED',
       (g > 38), CASE WHEN g > 38 THEN 30 ELSE 0 END, (1000 * (41 - g)), now() - (41 - g) * interval '7 day'
FROM generate_series(1, 41) g;

INSERT INTO episodes (series_id, number, title, status, is_premium, coin_price, view_count, publish_at)
SELECT 2, g, 'Episode ' || g, 'PUBLISHED', false, 0, (800 * (24 - g)), now() - (24 - g) * interval '7 day'
FROM generate_series(1, 24) g;

INSERT INTO membership_tiers (id, creator_id, name, price_cents, perks) VALUES
 (1, 1, 'Supporter', 499, '{"early_access_hours":48,"ad_free":true}'),
 (2, 1, 'Super Fan', 1299, '{"all_premium":true,"merch_discount":0.15,"credits":true}');
SELECT setval('membership_tiers_id_seq', (SELECT MAX(id) FROM membership_tiers));

INSERT INTO achievements (code, name, description, icon) VALUES
 ('STREAK_7','7-Day Streak','Read on 7 consecutive days','flame'),
 ('FIRST_100K','First 100k','Series reached 100,000 reads','trophy'),
 ('TOP_1PCT','Top 1% Creator','Ranked in the top 1% this month','crown');

INSERT INTO moderation_cases (target_type, target_id, reason, status) VALUES
 ('EPISODE', 42, 'Flagged: copyright', 'OPEN'),
 ('USER', 99, 'Verification pending', 'OPEN'),
 ('COMMENT', 447, 'Reported: spam', 'OPEN');
