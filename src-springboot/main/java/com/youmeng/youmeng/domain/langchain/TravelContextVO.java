package com.youmeng.youmeng.domain.langchain;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 * 交通
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "旅游上下文")
public class TravelContextVO {

    private String destination;
    private DateVO dates;
    private Integer travelers;
    private List<String> preferences;
    private List<String> constraints;
}
