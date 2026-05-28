package com.youmeng.youmeng.controller;

import com.youmeng.youmeng.domain.request.ChatRequest;
import com.youmeng.youmeng.service.ChatService;
import lombok.RequiredArgsConstructor;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Flux;

@Slf4j
@RestController
@RequestMapping("/chats")
@RequiredArgsConstructor
public class ChatController {
    private final ChatService chatService;

    @PostMapping("/start")
    public String startNewChat() {
        log.info("用户开启新对话");
        return chatService.startNewChat();
    }

    @PostMapping(produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public Flux<String> chat(@RequestBody ChatRequest chatRequest) {
        log.info("用户聊天：{}", chatRequest);
        return chatService.chat(chatRequest);
    }

    @GetMapping("/flight")
    public String flight(String bookingToken) {
        return chatService.flight(bookingToken);
    }

    @GetMapping("/hotel")
    public String hotel(String bookingHash) {
        return chatService.hotel(bookingHash);
    }
}