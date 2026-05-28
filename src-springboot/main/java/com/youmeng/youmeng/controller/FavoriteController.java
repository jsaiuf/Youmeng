package com.youmeng.youmeng.controller;

import com.youmeng.youmeng.domain.query.FavoritePageQuery;
import com.youmeng.youmeng.domain.result.Result;
import com.youmeng.youmeng.domain.vo.FavoriteVO;
import com.youmeng.youmeng.service.FavoriteService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@Tag(name = "收藏接口")
@RequiredArgsConstructor
@RequestMapping("/favorites")
public class FavoriteController {
    private final FavoriteService favoriteService;

    @GetMapping("/page")
    public Result<FavoriteVO> page(FavoritePageQuery query) {
        log.info("分页查询收藏列表，参数：{}", query);
        FavoriteVO favoriteVO = favoriteService.page(query);
        return Result.success(favoriteVO);
    }

    @DeleteMapping("/delete/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        log.info("删除收藏，参数：{}", id);
        favoriteService.delete(id);
        return Result.success();
    }
}
