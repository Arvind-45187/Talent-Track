package com.talenttrack.api.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Configuration
@ConfigurationProperties(prefix = "gemini")
@Getter
@Setter
public class GeminiProperties {

    private Api api = new Api();

    @Getter
    @Setter
    public static class Api {
        private String key;
        private String url;
    }
}
