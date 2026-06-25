-- ============================================================
-- StoryVerse — V4 demo comics
-- 10 fully readable series across 4 creators, 5 episodes each,
-- 8 pages per episode using picsum.photos placeholder images.
-- New logins (password: password123):
--   kaito@storyverse.app  |  priya@storyverse.app  |  marcus@storyverse.app
-- ============================================================

-- ── 1. Additional creator accounts ──────────────────────────

INSERT INTO users (id, email, username, password_hash, display_name, role, coin_balance, email_verified)
VALUES
  (4, 'kaito@storyverse.app',  'kaitoryuu',
   '$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle',
   'Kaito Ryu',    'CREATOR', 150, true),
  (5, 'priya@storyverse.app',  'priyasharma',
   '$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle',
   'Priya Sharma', 'CREATOR', 320, true),
  (6, 'marcus@storyverse.app', 'marcuschen',
   '$2b$10$21/8hP.5kCDS4RmzinsSsejMhF.jqim4v8tuRxDzX454xxbO1trle',
   'Marcus Chen',  'CREATOR', 480, true);
SELECT setval('users_id_seq', (SELECT MAX(id) FROM users));

INSERT INTO creators (id, user_id, bio, is_verified, follower_count, total_reads)
VALUES
  (2, 4, 'Urban fantasy and spy thriller specialist. Every panel hides a clue.', true,  8420,  640000),
  (3, 5, 'Romance and drama drawn from real life — just with better lighting.',  true, 15300,  920000),
  (4, 6, 'Hard sci-fi meets visual storytelling. Engineer by day, artist by night.', true, 6100, 410000);
SELECT setval('creators_id_seq', (SELECT MAX(id) FROM creators));

-- ── 2. Cover images for the four existing series ─────────────

UPDATE series SET cover_url = 'https://picsum.photos/seed/neonronin/400/600'  WHERE id = 1;
UPDATE series SET cover_url = 'https://picsum.photos/seed/bloomfall/400/600'   WHERE id = 2;
UPDATE series SET cover_url = 'https://picsum.photos/seed/voidwalker/400/600'  WHERE id = 3;
UPDATE series SET cover_url = 'https://picsum.photos/seed/cafelost/400/600'    WHERE id = 4;

-- ── 3. Episodes for series 3 & 4 (none existed) ─────────────

INSERT INTO episodes (series_id, number, title, status, is_premium, coin_price, view_count, publish_at)
VALUES
  (3, 1, 'Into the Void',           'PUBLISHED', false, 0,  81000, now() - interval '40 days'),
  (3, 2, 'Two Stars, One Promise',  'PUBLISHED', false, 0,  74500, now() - interval '33 days'),
  (3, 3, 'The Rift Between',        'PUBLISHED', false, 0,  68200, now() - interval '26 days'),
  (3, 4, 'Echoes',                  'PUBLISHED', false, 0,  61800, now() - interval '19 days'),
  (3, 5, 'Light That Was',          'PUBLISHED', false, 0,  42400, now() - interval '5 days'),
  (4, 1, 'The First Cup',           'PUBLISHED', false, 0,  34200, now() - interval '44 days'),
  (4, 2, 'A Minute Returned',       'PUBLISHED', false, 0,  30800, now() - interval '37 days'),
  (4, 3, 'The Stranger''s Order',   'PUBLISHED', false, 0,  27500, now() - interval '30 days'),
  (4, 4, 'Closing Time',            'PUBLISHED', false, 0,  21200, now() - interval '16 days'),
  (4, 5, 'Last Call',               'PUBLISHED', false, 0,  10900, now() - interval '2 days');

-- ── 4. Six new series ────────────────────────────────────────

INSERT INTO series (id, creator_id, title, slug, synopsis, category_id, status,
                    rating_avg, view_count, like_count, is_premium, cover_url)
VALUES
  (5,  2, 'Shadow Protocol',  'shadow-protocol',
   'A disgraced intelligence agent uncovers a conspiracy that blurs the line between ally and enemy.',
   1, 'ONGOING', 4.5, 3200000, 31000, false,
   'https://picsum.photos/seed/shadowprotocol/400/600'),

  (6,  3, 'Moonlit Garden',   'moonlit-garden',
   'Two childhood rivals reunite in the same flower shop — and neither is ready for what blooms next.',
   2, 'ONGOING', 4.7, 4800000, 55000, false,
   'https://picsum.photos/seed/moonlitgarden/400/600'),

  (7,  4, 'Iron Horizon',     'iron-horizon',
   'On a generation ship 200 years from Earth, the AI caretaker develops a secret it will kill to protect.',
   4, 'ONGOING', 4.6, 2900000, 28000, true,
   'https://picsum.photos/seed/ironhorizon/400/600'),

  (8,  2, 'The Last Oracle',  'the-last-oracle',
   'The prophecy said one oracle remains. She''d rather pretend she isn''t it.',
   3, 'ONGOING', 4.8, 6100000, 72000, false,
   'https://picsum.photos/seed/lastoracle/400/600'),

  (9,  3, 'Crimson Tide',     'crimson-tide',
   'A pirate captain fights to reclaim her ship, her crew, and the ocean city that once called her hero.',
   1, 'ONGOING', 4.4, 2100000, 19000, false,
   'https://picsum.photos/seed/crimsontide/400/600'),

  (10, 4, 'Paper Cranes',     'paper-cranes',
   'A quiet letter-writer in a digital age finds that some words still need to be written by hand.',
   5, 'ONGOING', 4.9, 1400000, 48000, false,
   'https://picsum.photos/seed/papercranes/400/600');

SELECT setval('series_id_seq', (SELECT MAX(id) FROM series));

-- ── 5. Episodes for new series 5-10 ─────────────────────────

INSERT INTO episodes (series_id, number, title, status, is_premium, coin_price, view_count, publish_at)
VALUES
  -- Shadow Protocol (5)
  (5, 1, 'Going Dark',               'PUBLISHED', false,  0, 42000, now() - interval '24 days'),
  (5, 2, 'Dead Drop',                'PUBLISHED', false,  0, 38500, now() - interval '17 days'),
  (5, 3, 'Burn Notice',              'PUBLISHED', false,  0, 35200, now() - interval '10 days'),
  (5, 4, 'False Flag',               'PUBLISHED', false,  0, 31800, now() - interval '3 days'),
  (5, 5, 'Zero Day',                 'PUBLISHED', false,  0, 18400, now() - interval '1 day'),
  -- Moonlit Garden (6)
  (6, 1, 'First Delivery',           'PUBLISHED', false,  0, 68000, now() - interval '30 days'),
  (6, 2, 'Thorns',                   'PUBLISHED', false,  0, 61200, now() - interval '23 days'),
  (6, 3, 'Pressed Flowers',          'PUBLISHED', false,  0, 55800, now() - interval '16 days'),
  (6, 4, 'Language of Flowers',      'PUBLISHED', false,  0, 49400, now() - interval '9 days'),
  (6, 5, 'In Full Bloom',            'PUBLISHED', false,  0, 28700, now() - interval '2 days'),
  -- Iron Horizon (7)
  (7, 1, 'Year 203',                 'PUBLISHED', false,  0, 34000, now() - interval '28 days'),
  (7, 2, 'The Quiet Ones',           'PUBLISHED', false,  0, 30100, now() - interval '21 days'),
  (7, 3, 'Maintenance Cycle',        'PUBLISHED', false,  0, 27500, now() - interval '14 days'),
  (7, 4, 'Ghost in the Grid',        'PUBLISHED', true,  40, 24200, now() - interval '7 days'),
  (7, 5, 'Hard Reboot',              'PUBLISHED', true,  40, 10800, now() - interval '1 day'),
  -- The Last Oracle (8)
  (8, 1, 'The Mark',                 'PUBLISHED', false,  0, 82000, now() - interval '35 days'),
  (8, 2, 'Denial',                   'PUBLISHED', false,  0, 76500, now() - interval '28 days'),
  (8, 3, 'Second Sight',             'PUBLISHED', false,  0, 71200, now() - interval '21 days'),
  (8, 4, 'The Gathering',            'PUBLISHED', false,  0, 65800, now() - interval '14 days'),
  (8, 5, 'What Was Written',         'PUBLISHED', false,  0, 38400, now() - interval '3 days'),
  -- Crimson Tide (9)
  (9, 1, 'Port of Thieves',          'PUBLISHED', false,  0, 25600, now() - interval '20 days'),
  (9, 2, 'Mutiny',                   'PUBLISHED', false,  0, 23100, now() - interval '13 days'),
  (9, 3, 'Dead Reckoning',           'PUBLISHED', false,  0, 20800, now() - interval '6 days'),
  (9, 4, 'Storm Season',             'PUBLISHED', false,  0, 15200, now() - interval '2 days'),
  (9, 5, 'The Admiral''s Daughter',  'PUBLISHED', false,  0,  8900, now() - interval '12 hours'),
  -- Paper Cranes (10)
  (10, 1, 'The Last Post Office',    'PUBLISHED', false,  0, 18200, now() - interval '22 days'),
  (10, 2, 'Dear Stranger',           'PUBLISHED', false,  0, 16800, now() - interval '15 days'),
  (10, 3, 'Return to Sender',        'PUBLISHED', false,  0, 14500, now() - interval '8 days'),
  (10, 4, 'Read Receipt',            'PUBLISHED', false,  0, 11200, now() - interval '1 day'),
  (10, 5, 'Between the Lines',       'PUBLISHED', false,  0,  5600, now() - interval '6 hours');

-- ── 6. Episode pages (8 per episode) ─────────────────────────
-- URL pattern: picsum.photos/seed/sv{seriesId}e{epNum}p{page}/800/1200
-- Same seed string → same image every time (consistent across restarts).

-- Series 1 & 2: first 5 episodes only (they have 41 and 24 total, rest are fine without pages for now)
INSERT INTO episode_pages (episode_id, page_index, image_url)
SELECT e.id, p.n,
       'https://picsum.photos/seed/sv' || e.series_id || 'e' || e.number || 'p' || p.n || '/800/1200'
FROM   episodes e
CROSS  JOIN (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) AS p(n)
WHERE  e.series_id IN (1, 2) AND e.number <= 5;

-- Series 3-10: all episodes
INSERT INTO episode_pages (episode_id, page_index, image_url)
SELECT e.id, p.n,
       'https://picsum.photos/seed/sv' || e.series_id || 'e' || e.number || 'p' || p.n || '/800/1200'
FROM   episodes e
CROSS  JOIN (VALUES (1),(2),(3),(4),(5),(6),(7),(8)) AS p(n)
WHERE  e.series_id IN (3, 4, 5, 6, 7, 8, 9, 10);
