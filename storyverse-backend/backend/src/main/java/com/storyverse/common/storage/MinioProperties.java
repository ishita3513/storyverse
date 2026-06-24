package com.storyverse.common.storage;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "storyverse.minio")
public record MinioProperties(
        String url,
        String publicUrl,
        String accessKey,
        String secretKey,
        String coversBucket,
        String pagesBucket
) {}
