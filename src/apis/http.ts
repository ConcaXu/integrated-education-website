import axios, { AxiosError, type AxiosRequestConfig } from 'axios'

/**
 * 后台接口统一出口（APIMTC 管理后台）。
 *
 * 后端约定（见接口文档 1.2 / 1.5）：
 * - 所有接口走 /prod-api 前缀，由 nginx 反代到后端 8080（vite dev 已配 proxy）；
 * - 认证头 Authorization: Bearer <token>；
 * - 业务异常同样返回 HTTP 200，必须读 body.code 判断（401 未登录 / 403 无权限 / 500 业务错误）。
 */

/** 后台登录 token 的存储键（本站自有命名） */
export const TOKEN_KEY = 'apimtc-admin-token'

export function getToken(): string {
  try {
    return window.localStorage.getItem(TOKEN_KEY) || ''
  } catch {
    return ''
  }
}

export function setToken(token: string) {
  try {
    window.localStorage.setItem(TOKEN_KEY, token)
  } catch {
    /* 隐私模式写入失败时仅保留内存态 */
  }
}

export function clearToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* ignore */
  }
}

/** 统一的接口错误：携带后端业务 code，便于调用方区分 401 / 403 / 500 */
export class ApiError extends Error {
  code: number

  constructor(message: string, code: number) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

const http = axios.create({
  baseURL: '/prod-api',
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
})

http.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = token.startsWith('Bearer ') ? token : `Bearer ${token}`
  }
  return config
})

/** 401 统一回调（由 router 注册，避免 http 层直接依赖路由实例） */
let unauthorizedHandler: (() => void) | null = null

export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
}

function handleUnauthorized() {
  clearToken()
  unauthorizedHandler?.()
}

http.interceptors.response.use(
  (response) => {
    const body = response.data as { code?: number; msg?: string } | undefined
    // 文件流等非 JSON 响应没有 code 字段，原样返回
    if (body && typeof body.code === 'number' && body.code !== 200) {
      if (body.code === 401) handleUnauthorized()
      return Promise.reject(new ApiError(body.msg || '请求失败，请稍后重试', body.code))
    }
    return response
  },
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      handleUnauthorized()
      return Promise.reject(new ApiError('登录状态已失效，请重新登录', 401))
    }
    const message = error.code === 'ECONNABORTED'
      ? '请求超时，请检查网络后重试'
      : '网络异常，请检查网络后重试'
    return Promise.reject(new ApiError(message, error.response?.status ?? 0))
  },
)

/** 发请求并直接拿到响应体 */
export async function request<T>(config: AxiosRequestConfig): Promise<T> {
  const response = await http.request<T>(config)
  return response.data
}

export default http
