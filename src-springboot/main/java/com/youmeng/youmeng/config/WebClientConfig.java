package com.youmeng.youmeng.config;

import io.netty.channel.ChannelOption;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.netty.http.client.HttpClient;

import java.time.Duration;

@Configuration
@RequiredArgsConstructor
public class WebClientConfig {
    @Value("${youmeng.webclient.base-url}")
    private String baseUrl;

    @Bean
    public WebClient webClient() {
        HttpClient httpClient = HttpClient.create()
                // 连接超时：建立连接的最大时间
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 500_000_000)
                // 读取超时：等待响应数据的最大时间
                .responseTimeout(Duration.ofMinutes(10));

        return WebClient.builder()
                .baseUrl(baseUrl)
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }


    @Bean
    public WebClient zmClient() {
        HttpClient httpClient = HttpClient.create()
                // 连接超时：建立连接的最大时间
                .option(ChannelOption.CONNECT_TIMEOUT_MILLIS, 500_000_000)
                // 读取超时：等待响应数据的最大时间
                .responseTimeout(Duration.ofMinutes(10));

        return WebClient.builder()
                .baseUrl("http://localhost:8827")
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .clientConnector(new ReactorClientHttpConnector(httpClient))
                .build();
    }
}