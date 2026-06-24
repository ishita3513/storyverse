package com.storyverse.common.storage;

import io.minio.*;
import io.minio.http.Method;
import jakarta.annotation.PostConstruct;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.util.UUID;

@Service
@EnableConfigurationProperties(MinioProperties.class)
public class MinioService {

    private final MinioClient client;
    private final MinioProperties props;

    public MinioService(MinioProperties props) {
        this.props = props;
        this.client = MinioClient.builder()
                .endpoint(props.url())
                .credentials(props.accessKey(), props.secretKey())
                .build();
    }

    @PostConstruct
    void ensureBuckets() {
        ensureBucket(props.coversBucket());
        ensureBucket(props.pagesBucket());
    }

    private void ensureBucket(String bucket) {
        try {
            boolean exists = client.bucketExists(BucketExistsArgs.builder().bucket(bucket).build());
            if (!exists) {
                client.makeBucket(MakeBucketArgs.builder().bucket(bucket).build());
                // Make bucket publicly readable
                String policy = """
                        {"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"AWS":["*"]},"Action":["s3:GetObject"],"Resource":["arn:aws:s3:::%s/*"]}]}
                        """.formatted(bucket);
                client.setBucketPolicy(SetBucketPolicyArgs.builder().bucket(bucket).config(policy).build());
            }
        } catch (Exception e) {
            // Log but don't fail startup — MinIO may not be ready yet in dev
            System.err.println("MinIO bucket setup warning for '" + bucket + "': " + e.getMessage());
        }
    }

    public String uploadFile(String bucket, MultipartFile file) {
        String ext = "";
        String original = file.getOriginalFilename();
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf('.'));
        }
        String key = UUID.randomUUID() + ext;
        try {
            client.putObject(PutObjectArgs.builder()
                    .bucket(bucket)
                    .object(key)
                    .stream(file.getInputStream(), file.getSize(), -1)
                    .contentType(file.getContentType())
                    .build());
        } catch (Exception e) {
            throw new RuntimeException("Failed to upload file to MinIO: " + e.getMessage(), e);
        }
        return key;
    }

    public void deleteFile(String bucket, String key) {
        try {
            client.removeObject(RemoveObjectArgs.builder().bucket(bucket).object(key).build());
        } catch (Exception e) {
            throw new RuntimeException("Failed to delete file from MinIO: " + e.getMessage(), e);
        }
    }

    public String getPublicUrl(String bucket, String key) {
        return props.publicUrl() + "/" + bucket + "/" + key;
    }

    public String coversBucket() { return props.coversBucket(); }

    public String pagesBucket() { return props.pagesBucket(); }
}
