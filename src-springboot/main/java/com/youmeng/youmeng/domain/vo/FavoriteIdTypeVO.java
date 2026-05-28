package com.youmeng.youmeng.domain.vo;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * 收藏ID-类型类
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FavoriteIdTypeVO {
    private Long favoriteId;
    private Integer type;
}
