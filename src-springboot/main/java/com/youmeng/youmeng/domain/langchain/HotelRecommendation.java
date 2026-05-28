package com.youmeng.youmeng.domain.langchain;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 酒店推荐
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "酒店推荐")
public class HotelRecommendation {
    private String name;
}