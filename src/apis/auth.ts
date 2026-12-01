import { request } from './http'

/**
 * 登录认证相关接口（接口文档第二部分）。
 *
 * 流程：GET /captchaImage → POST /login 拿 token → GET /getInfo 拿用户与权限 → GET /getRouters 拿动态菜单。
 * 注意：退出登录没有后端接口，前端清掉 token 即可（服务端 Redis 登录态 30 分钟后自然过期）。
 */

export interface CaptchaResponse {
  code: number
  msg: string
  captchaEnabled?: boolean
  uuid?: string
  img?: string
}

export interface LoginPayload {
  username: string
  password: string
  code?: string
  uuid?: string
}

export interface LoginResponse {
  code: number
  msg: string
  /** token 在根层级，不在 data 里 */
  token?: string
}

export interface SysUser {
  userId: number
  deptId?: number
  userName: string
  nickName: string
  email?: string
  phonenumber?: string
  sex?: string
  avatar?: string
  status?: string
  loginIp?: string
  loginDate?: string
  dept?: { deptId: number; deptName: string } | null
  roles?: Array<{ roleId: number; roleName: string; roleKey: string }>
  admin?: boolean
}

export interface UserInfoResponse {
  code: number
  msg: string
  user: SysUser
  roles: string[]
  permissions: string[]
  isDefaultModifyPwd?: boolean
  isPasswordExpired?: boolean
}

/** 图形验证码。captchaEnabled 为 false 时不返回 uuid / img，登录也不必传 */
export function fetchCaptcha() {
  return request<CaptchaResponse>({ url: '/captchaImage', method: 'get' })
}

/** 登录：成功后 token 在响应根层级 */
export function loginApi(payload: LoginPayload) {
  return request<LoginResponse>({ url: '/login', method: 'post', data: payload })
}

/** 当前登录用户信息、角色与权限标识 */
export function fetchUserInfo() {
  return request<UserInfoResponse>({ url: '/getInfo', method: 'get' })
}

/** 个人中心：查询 / 修改资料、改密 */
export interface ProfileResponse {
  code: number
  msg: string
  data: SysUser
  roleGroup?: string
  postGroup?: string
}

export function fetchProfile() {
  return request<ProfileResponse>({ url: '/system/user/profile', method: 'get' })
}

export function updateProfile(data: {
  nickName: string
  email: string
  phonenumber?: string
  sex?: string
}) {
  return request<{ code: number; msg: string }>({
    url: '/system/user/profile',
    method: 'put',
    data,
  })
}

export function updatePassword(data: { oldPassword: string; newPassword: string }) {
  return request<{ code: number; msg: string }>({
    url: '/system/user/profile/updatePwd',
    method: 'put',
    data,
  })
}
