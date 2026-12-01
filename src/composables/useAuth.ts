import { computed, ref } from 'vue'
import { clearToken, getToken, setToken } from '@/apis/http'
import {
  fetchUserInfo,
  loginApi,
  type SysUser,
  type UserInfoResponse,
} from '@/apis/auth'

/**
 * 后台登录态（真实接口版）。
 *
 * - token 存在 localStorage（key 见 apis/http.ts 的 TOKEN_KEY），刷新页面后用 token 重新拉 /getInfo；
 * - 用户信息、角色、权限标识只放内存，不落盘，避免权限被本地篡改后误显示；
 * - 状态在模块作用域，任意组件调用 useAuth() 共享同一份登录态。
 *
 * 注意：后台入口不再暴露在站点导航里，管理员通过直接访问 /admin 进入。
 */

export interface AuthUser {
  userId: number
  userName: string
  nickName: string
  avatar: string
  email: string
  phone: string
  deptName: string
  roles: string[]
  roleNames: string[]
  permissions: string[]
  isAdmin: boolean
  loginIp: string
  loginDate: string
  /** 本次会话拿到用户信息的时间戳（用于展示） */
  loginAt: number
}

export interface LoginResult {
  ok: boolean
  message?: string
  code?: number
}

const token = ref(getToken())
const user = ref<AuthUser | null>(null)
/** 正在拉取 /getInfo，登录页与守卫据此展示 loading */
const profileLoading = ref(false)

let profileTask: Promise<AuthUser | null> | null = null

/**
 * 后端初始化数据自带的服务商品牌词（默认管理员昵称、默认部门/角色名）。
 * 这些字符串会直接渲染到后台界面，本站一律不展示，改用账号名等自有信息兜底。
 */
const VENDOR_BRAND = /若依|ruoyi/i

function stripVendorBrand(value: unknown): string {
  const text = String(value ?? '').trim()
  if (!text || VENDOR_BRAND.test(text)) return ''
  return text
}

function mapUser(payload: UserInfoResponse): AuthUser {
  const info: SysUser = payload.user || ({} as SysUser)
  const roleList = Array.isArray(info.roles) ? info.roles : []
  const userName = String(info.userName ?? '')
  return {
    userId: Number(info.userId ?? 0),
    userName,
    // 昵称为空或是服务商默认昵称时留空，展示层回退到登录账号
    nickName: stripVendorBrand(info.nickName),
    avatar: String(info.avatar ?? ''),
    email: String(info.email ?? ''),
    phone: String(info.phonenumber ?? ''),
    deptName: stripVendorBrand(info.dept?.deptName),
    roles: Array.isArray(payload.roles) ? payload.roles : roleList.map((r) => r.roleKey),
    roleNames: roleList.map((r) => stripVendorBrand(r.roleName)).filter(Boolean),
    permissions: Array.isArray(payload.permissions) ? payload.permissions : [],
    isAdmin: Boolean(info.admin) || (payload.roles || []).includes('admin'),
    loginIp: String(info.loginIp ?? ''),
    loginDate: String(info.loginDate ?? ''),
    loginAt: Date.now(),
  }
}

/** 清空登录态（退出登录、token 失效时调用） */
function resetAuth() {
  clearToken()
  token.value = ''
  user.value = null
  profileTask = null
  profileLoading.value = false
}

/**
 * 拉取当前用户信息（带并发合并，短时间内多次调用只发一次请求）。
 * @param force 强制重新拉取（改权限、改资料后可用）
 */
async function loadProfile(force = false): Promise<AuthUser | null> {
  if (!token.value) return null
  if (user.value && !force) return user.value
  if (profileTask) return profileTask

  profileLoading.value = true
  profileTask = fetchUserInfo()
    .then((res) => {
      const mapped = mapUser(res)
      user.value = mapped
      return mapped
    })
    .catch((error: unknown) => {
      // 401 时 http 层已清 token，这里同步内存态
      if ((error as { code?: number })?.code === 401) resetAuth()
      throw error
    })
    .finally(() => {
      profileLoading.value = false
      profileTask = null
    })

  return profileTask
}

/** 守卫用：有 token 且能拿到用户信息才算已登录 */
async function ensureAuth(): Promise<boolean> {
  if (!token.value) return false
  if (user.value) return true
  try {
    await loadProfile()
    return !!user.value
  } catch {
    return false
  }
}

/**
 * 登录：先校验验证码由后端完成，成功后立刻用 token 拉一次用户信息。
 * 返回 { ok, message } 供页面展示，不抛异常。
 */
async function login(
  username: string,
  password: string,
  code = '',
  uuid = '',
): Promise<LoginResult> {
  try {
    const res = await loginApi({ username, password, code, uuid })
    const nextToken = res.token || ''
    if (!nextToken) {
      return { ok: false, message: res.msg || '登录失败，请稍后重试' }
    }

    setToken(nextToken)
    token.value = nextToken

    try {
      await loadProfile(true)
    } catch (error) {
      resetAuth()
      return {
        ok: false,
        message: (error as Error)?.message || '获取用户信息失败，请重新登录',
      }
    }

    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      message: (error as Error)?.message || '登录失败，请稍后重试',
      code: (error as { code?: number })?.code,
    }
  }
}

/** 退出登录：后端无接口，清本地 token 即可 */
function logout() {
  resetAuth()
}

export function useAuth() {
  const isLoggedIn = computed(() => !!token.value)

  /** 权限判断：超管 *:*:* 放行 */
  function hasPermission(permission: string): boolean {
    const list = user.value?.permissions ?? []
    return list.includes('*:*:*') || list.includes(permission)
  }

  function hasRole(roleKey: string): boolean {
    return (user.value?.roles ?? []).includes(roleKey)
  }

  return {
    token,
    user,
    isLoggedIn,
    profileLoading,
    login,
    logout,
    resetAuth,
    loadProfile,
    ensureAuth,
    hasPermission,
    hasRole,
  }
}
