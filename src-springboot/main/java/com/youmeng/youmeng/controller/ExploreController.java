package com.youmeng.youmeng.controller;

import com.youmeng.youmeng.domain.query.ExplorePageQuery;
import com.youmeng.youmeng.domain.result.PageResult;
import com.youmeng.youmeng.domain.result.Result;
import com.youmeng.youmeng.domain.vo.ExploreVO;
import com.youmeng.youmeng.service.ExploreService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Slf4j
@RestController
@Tag(name = "探索接口")
@RequiredArgsConstructor
@RequestMapping("/explores")
public class ExploreController {
    private final ExploreService exploreService;

    @GetMapping
    @Operation(tags = "获取探索")
    public Result<PageResult<ExploreVO>> page(ExplorePageQuery pageQuery){
        PageResult<ExploreVO> result = exploreService.page(pageQuery);

        return Result.success(result);
    }
}
