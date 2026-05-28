package com.youmeng.youmeng.service.impl;

import com.github.pagehelper.Page;
import com.github.pagehelper.PageHelper;
import com.youmeng.youmeng.context.UserContext;
import com.youmeng.youmeng.domain.query.FavoritePageQuery;
import com.youmeng.youmeng.domain.vo.FavoriteIdTypeVO;
import com.youmeng.youmeng.domain.vo.FavoriteVO;
import com.youmeng.youmeng.domain.vo.SightseeingVO;
import com.youmeng.youmeng.mapper.FavoriteMapper;
import com.youmeng.youmeng.mapper.SightseeingMapper;
import com.youmeng.youmeng.service.FavoriteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class FavoriteServiceImpl implements FavoriteService {
    private final FavoriteMapper favoriteMapper;
    private final SightseeingMapper sightseeingMapper;

    @Override
    public FavoriteVO page(FavoritePageQuery query) {
        // 1. 获取用户ID
        Long userId = UserContext.getUserId();
        query.setUserId(userId);

        // 2. 获取收藏类型
        // List<Integer> typeList = query.getType();

        // 3. 获取收藏 ID 列表
        @SuppressWarnings("resource")
        Page<FavoriteIdTypeVO> favoriteIdTypeVOs = PageHelper.startPage(query.getPageNum(), query.getPageSize()).doSelectPage(
                () -> favoriteMapper.getFavoriteIds(query)
        );

        List<Long> ids = favoriteIdTypeVOs
                .getResult()
                .stream()
                .map(FavoriteIdTypeVO::getFavoriteId)
                .toList();

        if(ids.isEmpty()){
            return null;
        }

        // 4. 获取景点列表
        List<SightseeingVO> sightseeings = SightseeingVO.fromSightSeeing(sightseeingMapper.getByIds(ids));
        return FavoriteVO.builder()
                    .userId(userId)
                    .sightseeings(sightseeings)
                    .build();
    }

    @Override
    public void add(Long sightseeingId) {
        favoriteMapper.add(sightseeingId, UserContext.getUserId());
    }

    @Override
    public void delete(Long id) {
        Long userId = UserContext.getUserId();
        favoriteMapper.delete(id, userId);
    }
}
