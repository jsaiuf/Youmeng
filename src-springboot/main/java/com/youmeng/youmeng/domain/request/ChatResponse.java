package com.youmeng.youmeng.domain.request;

import com.youmeng.youmeng.domain.langchain.TravelPlanVO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 聊天响应
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "聊天响应")
public class ChatResponse {
    private String message;
    private TravelPlanVO travelPlanVO;
}