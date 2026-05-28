package com.youmeng.youmeng.service.impl;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.youmeng.youmeng.domain.request.ChatRequest;
import com.youmeng.youmeng.service.ChatService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Flux;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatServiceImpl implements ChatService {
    private final WebClient webClient;
    private final WebClient zmClient;

    @Override
    public String startNewChat() {
        String json = webClient.post()
                .uri("/threads")
                .bodyValue("{}")
                .retrieve()
                .bodyToMono(String.class)
                .block();  // 同步阻塞获取结果

        String threadId;

        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode node = mapper.readTree(json);
            threadId = node.get("thread_id").asText();
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }

        return threadId;
    }

    @Override
    public Flux<String> chat(ChatRequest chatRequest) {
        String id = chatRequest.getThreadId();

        String body = """
                {
                    "assistant_id": "fe096781-5601-53d2-b2f6-0d3403f7e9ca",
                    "input": {
                        "messages":[
                            {
                                "role":"user",
                                "content":"%s"
                            }
                        ]
                    }
                }""";

        String prompt = String.format(body, chatRequest.getInput());
        log.info("提示词：{}", prompt);

        return webClient.post()
                .uri("/threads/" + id + "/runs/stream")
                .bodyValue(prompt)
                .retrieve()
                .bodyToFlux(String.class);
    }

    @Override
    public String hotel(String bookingHash) {
        return zmClient.post()
                .uri("/book-hotel")
                .bodyValue(String.format("{\"booking_hash\" : \"%s\" }", bookingHash))
                .retrieve()
                .bodyToMono(String.class)
                .block();
    }

    @Override
    public String flight(String bookingToken) {
        return zmClient.post()
                .uri("/book-flight")
                .bodyValue(String.format("{\"booking_token\" : \"%s\" }", bookingToken))
                .retrieve()
                .bodyToMono(String.class)
                .block();
    }
}