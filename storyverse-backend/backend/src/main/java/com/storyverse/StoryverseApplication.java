package com.storyverse;

import com.storyverse.common.storage.MinioProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(MinioProperties.class)
public class StoryverseApplication {
    public static void main(String[] args) {
        SpringApplication.run(StoryverseApplication.class, args);
    }
}
