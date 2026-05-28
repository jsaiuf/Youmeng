package com.youmeng.youmeng.mapper;

import com.youmeng.youmeng.domain.query.FavoritePageQuery;
import com.youmeng.youmeng.domain.vo.FavoriteIdTypeVO;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface FavoriteMapper {
    List<FavoriteIdTypeVO> getFavoriteIds(FavoritePageQuery query);

    void add(Long sightseeingId, Long userId);

    void delete(@Param("id") Long id, @Param("userId") Long userId);

    Long getByUserIdAndFavoriteId(@Param("userId") Long userId, @Param("favoriteId") Long favoriteId);
}