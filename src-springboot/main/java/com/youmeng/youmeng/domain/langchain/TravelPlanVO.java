package com.youmeng.youmeng.domain.langchain;

import com.fasterxml.jackson.annotation.JsonProperty;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 旅游计划
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "旅游计划")
public class TravelPlanVO {
    /**
     * 行程标题
     */
    private String title;

    /**
     * 行程总结
     */
    private String summary;

    /**
     * 描述
     */
    private String narrative;

    /**
     * 旅游上下文
     */
    @JsonProperty("travel_context")
    private TravelContextVO travelContext;

    /**
     * 推荐的酒店
     */
    @JsonProperty("hotel_recommendations")
    private List<HotelRecommendation> hotelRecommendations;

    /**
     * 每日计划
     */
    private List<DayPlanVO> days;
}