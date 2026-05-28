package com.youmeng.youmeng.mapper;

import com.youmeng.youmeng.domain.po.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {
    /**
     * 根据 username 查询用户
     */
    User getByUsernameAndPassword(@Param("username") String username, @Param("password") String password);

    /**
     * 插入数据
     */
    void insert(User user);
}