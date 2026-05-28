package com.youmeng.youmeng.service;

import com.youmeng.youmeng.domain.query.FavoritePageQuery;
import com.youmeng.youmeng.domain.vo.FavoriteVO;

public interface FavoriteService {
    FavoriteVO page(FavoritePageQuery query);
    void add(Long sightseeingId);
    void delete(Long id);
}