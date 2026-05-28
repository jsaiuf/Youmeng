package com.youmeng.youmeng.domain.langchain;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 日期
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "日期")
public class DateVO {
    private String start;
    private String end;
}
