import request from '@/utils/request'

/**
 * 注册参数类型
 */
export interface UserRegisterDTO {
  username: string
  password: string
}

/**
 * 登录参数类型
 */
export interface UserLoginDTO {
  username: string
  password: string
}

/**
 * 用户注册
 */
export function register(data: UserRegisterDTO) {
  return request({
    url: '/users/register',
    method: 'post',
    data
  })
}

/**
 * 用户登录
 */
export function login(data: UserLoginDTO) {
  return request({
    url: '/users/login',
    method: 'post',
    data
  })
}

/**
 * 用户登出
 */
export function logout() {
  return request({
    url: '/users/logout',
    method: 'put',
  })
}