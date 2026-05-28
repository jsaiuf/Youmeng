package com.youmeng.youmeng.service.impl;

import com.youmeng.youmeng.context.UserContext;
import com.youmeng.youmeng.mapper.FavoriteMapper;
import com.youmeng.youmeng.service.SightseeingService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;


@Service
@RequiredArgsConstructor
public class SightseeingServiceImpl implements SightseeingService {
    private final FavoriteMapper favoriteMapper;


    @Override
    public void add(Long id) {
        Long userId = UserContext.getUserId();

        if (favoriteMapper.getByUserIdAndFavoriteId(userId, id) == null) {
            // 添加收藏
            throw new RuntimeException("已收藏");
        }

        favoriteMapper.add(id, userId);
    }
}
