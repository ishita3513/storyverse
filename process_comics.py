# -*- coding: utf-8 -*-
"""
Upload pre-separated comic images to MinIO and update the database.

Expected folder layout inside PHOTO_DIR:
  {Series Name}/
      {Series Name} front page.png   -> series cover_url
      {Series Name}-1.png            -> episode 1, page 1
      {Series Name}-2.png            -> episode 1, page 2
      ...

Database is updated via docker exec psql (avoids DLL issues on Windows).
"""

import io
import os
import re
import uuid
import subprocess
from PIL import Image
from minio import Minio

# ── config ───────────────────────────────────────────────────────────────────
PHOTO_DIR    = r"C:\Users\ishit\Projects VSCode\storyverse\seed photos"
MINIO_ENDPOINT = "localhost:9000"
MINIO_ACCESS   = "storyverse"
MINIO_SECRET   = "storyverse123"
MINIO_PUBLIC   = "http://localhost:9000"
COVERS_BUCKET  = "covers"
PAGES_BUCKET   = "pages"
PG_CONTAINER   = "storyverse-postgres-1"
PG_USER        = "storyverse"
PG_DB          = "storyverse"

# subfolder name -> series_id
SERIES_MAP = {
    "Ronin Protocol":     1,
    "Bloomfall":          2,
    "Voidwalker Saga":    3,
    "Cafe of Lost Hours": 4,
    "Shadow Protocol":    5,
    "Iron Horizon":       7,
    "The Last Oracle":    8,
    "Paper Cranes":       10,
}

# ── MinIO ─────────────────────────────────────────────────────────────────────
minio = Minio(MINIO_ENDPOINT, access_key=MINIO_ACCESS,
              secret_key=MINIO_SECRET, secure=False)

def ensure_public_bucket(bucket):
    if not minio.bucket_exists(bucket):
        minio.make_bucket(bucket)
    policy = (
        '{"Version":"2012-10-17","Statement":[{"Effect":"Allow",'
        '"Principal":{"AWS":["*"]},"Action":["s3:GetObject"],'
        f'"Resource":["arn:aws:s3:::{bucket}/*"]}}]}}'
    )
    minio.set_bucket_policy(bucket, policy)

def upload_file(bucket, filepath):
    """Upload a file to MinIO and return its public URL."""
    ext = os.path.splitext(filepath)[1].lower() or ".png"
    key = f"{uuid.uuid4()}{ext}"
    with open(filepath, "rb") as f:
        data = f.read()
    minio.put_object(bucket, key, io.BytesIO(data), length=len(data),
                     content_type="image/png")
    return f"{MINIO_PUBLIC}/{bucket}/{key}"

# ── database (via docker exec psql) ──────────────────────────────────────────
def psql(sql):
    result = subprocess.run(
        ["docker", "exec", "-i", PG_CONTAINER,
         "psql", "-U", PG_USER, "-d", PG_DB, "-c", sql],
        capture_output=True, text=True
    )
    if result.returncode != 0:
        raise RuntimeError(f"psql error: {result.stderr.strip()}")
    return result.stdout.strip()

def get_episode1_id(series_id):
    out = psql(f"SELECT id FROM episodes WHERE series_id={series_id} AND number=1;")
    for line in out.splitlines():
        line = line.strip()
        if line.isdigit():
            return int(line)
    return None

def update_series_cover(series_id, cover_url):
    psql(f"UPDATE series SET cover_url=$${cover_url}$$ WHERE id={series_id};")

def replace_episode_pages(ep_id, page_urls):
    # clear all existing pages for this episode then insert fresh ones
    psql(f"DELETE FROM episode_pages WHERE episode_id={ep_id};")
    for idx, url in enumerate(page_urls, start=1):
        psql(
            f"INSERT INTO episode_pages (episode_id, page_index, image_url) "
            f"VALUES ({ep_id}, {idx}, $${url}$$);"
        )

# ── main ──────────────────────────────────────────────────────────────────────
def main():
    print("Ensuring MinIO buckets ...")
    ensure_public_bucket(COVERS_BUCKET)
    ensure_public_bucket(PAGES_BUCKET)

    for folder_name, series_id in SERIES_MAP.items():
        folder = os.path.join(PHOTO_DIR, folder_name)
        if not os.path.isdir(folder):
            print(f"\nSKIP (folder not found): {folder_name}")
            continue

        print(f"\n>> {folder_name}  (series {series_id})")
        files = os.listdir(folder)

        # story pages: any file with -{number} before extension
        story_pages = sorted(
            [f for f in files if re.search(r"-(\d+)\.", f)],
            key=lambda f: int(re.search(r"-(\d+)\.", f).group(1))
        )
        # front page: explicit "front"+"page" name, or the one file that isn't a story page
        non_story = [f for f in files if f not in story_pages]
        front = next(
            (f for f in non_story if "front" in f.lower() and "page" in f.lower()),
            non_story[0] if non_story else None
        )

        if not front:
            print("  WARN: no front page found, skipping cover upload")
        else:
            print(f"  cover  <- {front}")
            cover_url = upload_file(COVERS_BUCKET, os.path.join(folder, front))
            update_series_cover(series_id, cover_url)
            print(f"  cover  -> {cover_url}")

        if not story_pages:
            print("  WARN: no story pages found")
            continue

        ep_id = get_episode1_id(series_id)
        if not ep_id:
            print(f"  WARN: no episode 1 found for series {series_id}")
            continue

        page_urls = []
        for page_file in story_pages:
            print(f"  page   <- {page_file}")
            url = upload_file(PAGES_BUCKET, os.path.join(folder, page_file))
            page_urls.append(url)
            print(f"  page   -> {url}")

        replace_episode_pages(ep_id, page_urls)
        print(f"  DB updated: {len(page_urls)} pages for episode 1")

    print("\nDone.")

if __name__ == "__main__":
    main()
