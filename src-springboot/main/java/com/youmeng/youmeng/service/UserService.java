package com.youmeng.youmeng.service;

import com.youmeng.youmeng.domain.dto.LoginDTO;
import com.youmeng.youmeng.domain.dto.UserRegisterDTO;
import com.youmeng.youmeng.domain.vo.LoginVO;
import com.youmeng.youmeng.domain.vo.UserVO;

public interface UserService {

    /**
     * @param registerDTO 注册 DTO
     * @return 用户视图
     * 用户注册
     */
    UserVO register(UserRegisterDTO registerDTO);

    /**
     * @param loginDTO 登录 DTO
     * @return 用户 id
     * 用户登录
     */
    LoginVO login(LoginDTO loginDTO);

    /**
     * 用户登出
     */
    void logout();
}