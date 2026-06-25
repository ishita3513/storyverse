# Storage (MinIO)

All images — series covers and episode pages — are stored in MinIO, an S3-compatible object storage that runs as a Docker container.

## Buckets

| Bucket | Contents | Public |
|---|---|---|
| `covers` | Series cover images | Yes |
| `pages` | Episode page images | Yes |

Both buckets have a public read policy set automatically on first upload. This means any URL returned from the API can be fetched directly from MinIO without authentication.

## URL Format

```
http://localhost:9000/{bucket}/{uuid}.{ext}

Examples:
http://localhost:9000/covers/3f8a1b2c-4d5e-6789-abcd-ef0123456789.png
http://localhost:9000/pages/a1b2c3d4-e5f6-7890-bcde-f01234567890.jpg
```

The UUID key is generated server-side on each upload; the original filename is not preserved.

## Architecture

```
Browser / Creator  --->  POST /api/v1/creator/series/{id}/cover
                              |
                         Spring Boot (API container)
                              |-- MinioService.uploadFile()
                              |     |-- Generates UUID key
                              |     |-- Streams bytes to MinIO via minio-java SDK
                              |     └-- Returns key (not full URL)
                              |-- MinioService.getPublicUrl()
                              |     └-- Returns MINIO_PUBLIC_URL + bucket + key
                              |-- Saves URL to DB
                              |
                         MinIO container (port 9000)
                              └-- Stores file in /data volume (miniodata)
```

## Docker Networking

Inside Docker, the API connects to MinIO via `http://minio:9000` (container name). The URL stored in the database uses `http://localhost:9000` (the host-facing port), so browsers can fetch images directly.

These two env vars in `docker-compose.yml` handle this split:

```yaml
MINIO_URL: http://minio:9000          # API -> MinIO (internal)
MINIO_PUBLIC_URL: http://localhost:9000  # URL embedded in image URLs (external)
```

## MinIO Console

The MinIO web console is available at **http://localhost:9001**.

Login: `storyverse` / `storyverse123`

Use it to browse uploaded files, verify bucket policies, or delete objects.

## Key Files

| File | Purpose |
|---|---|
| `common/storage/MinioService.java` | Upload, delete, URL generation |
| `common/storage/MinioProperties.java` | Config binding (`storyverse.minio.*`) |
| `src/main/resources/application.yml` | Default MinIO config values |
| [docker-compose.yml](../docker-compose.yml) | MinIO service + API env vars |

## MinioService API

```java
// Upload a file, returns the MinIO key (UUID-based filename)
String key = minio.uploadFile(bucket, multipartFile);

// Build the public URL for a key
String url = minio.getPublicUrl(bucket, key);
// -> "http://localhost:9000/covers/uuid.png"

// Delete a file by key
minio.deleteFile(bucket, key);
```

## Bulk Seed Script

`process_comics.py` at project root was used to bulk-upload the 10 demo series images from local folders. It uploads directly to MinIO from the host (bypassing the API). **For new content, use the Creator Studio UI instead.**
