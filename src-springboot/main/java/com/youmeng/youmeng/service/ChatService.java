package com.youmeng.youmeng.service;

import com.youmeng.youmeng.domain.request.ChatRequest;
import reactor.core.publisher.Flux;

public interface ChatService {
    String startNewChat();
    Flux<String> chat(ChatRequest chatRequest);

    String hotel(String bookingHash);

    String flight(String bookingToken);
}