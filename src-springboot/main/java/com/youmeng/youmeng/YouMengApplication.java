package com.youmeng.youmeng;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableAsync;

@EnableAsync
@SpringBootApplication
public class YouMengApplication {
    public static void main(String[] args) {
        SpringApplication.run(YouMengApplication.class, args);
    }
}