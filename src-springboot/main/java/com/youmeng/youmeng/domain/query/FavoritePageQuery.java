package com.youmeng.youmeng.domain.query;

import io.swagger.v3.oas.annotations.media.Schema;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

/**
 *  收藏查询
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "收藏实体")
public class FavoritePageQuery {
    private Integer pageNum;
    private Integer pageSize;
    private Long userId;
    private List<Integer> type;
}