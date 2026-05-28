package com.youmeng.youmeng.context;

/**
 * 用户上下文，设置、提供用户ID
 */
public class UserContext {
    public static ThreadLocal<Long> threadLocal = new ThreadLocal<>();

    public static void setUserId(Long id) {
        threadLocal.set(id);
    }

    public static Long getUserId() {
        return threadLocal.get();
    }

    public static void removeUserId() {
        threadLocal.remove();
    }
}