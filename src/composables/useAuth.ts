import { computed, ref } from 'vue'

/**
 * 站点登录态（前台演示用）
 *
 * 说明：
 * - 目前后端没有开放登录接口，这里用「本地校验 + localStorage 持久化」的方式做出完整的
 *   登录 / 退出 / 路由守卫体验。后续接入真实接口时，只需把 login() 内部替换成
 *   axios 调用（保持返回值结构 { ok, message } 不变），界面层无需改动。
 * - 状态放在模块作用域，useAuth() 在任意组件里调用都共享同一份登录态。
 */

export interface AuthUser {
  account: string
  displayName: string
  role: 'admin'
  loginAt: number
}

const STORAGE_KEY = 'apimtc-admin-auth'

/** 演示账号（接入真实接口后可整体删除） */
const DEMO_ACCOUNTS = [
  { account: 'admin', password: 'apimtc2026', displayName: 'APIMTC Admin' },
]

function readStoredUser(): AuthUser | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as AuthUser
    if (!parsed || typeof parsed.account !== 'string') return null
    return parsed
  } catch {
    return null
  }
}

/** 当前登录用户 */
const user = ref<AuthUser | null>(readStoredUser())
/** 登录弹窗显隐（由 App.vue 全局渲染，任意位置都能唤起） */
const loginOpen = ref(false)
/** 登录成功后是否自动跳转管理后台 */
const pendingAdminRedirect = ref(false)

export interface LoginResult {
  ok: boolean
  message?: string
}

export function useAuth() {
  const isLoggedIn = computed(() => !!user.value)

  /**
   * 登录。演示阶段做本地校验，模拟一次请求延迟。
   * 接入真实接口时替换为：
   *   const { data } = await http.post('/prod-api/auth/login', { account, password })
   *   user.value = data.data
   */
  async function login(account: string, password: string): Promise<LoginResult> {
    await new Promise((resolve) => setTimeout(resolve, 600))

    const matched = DEMO_ACCOUNTS.find(
      (item) =>
        item.account.toLowerCase() === account.trim().toLowerCase() &&
        item.password === password,
    )

    if (!matched) {
      return { ok: false, message: '账号或密码不正确 / Incorrect account or password' }
    }

    user.value = {
      account: matched.account,
      displayName: matched.displayName,
      role: 'admin',
      loginAt: Date.now(),
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user.value))
    } catch {
      /* 隐私模式下写入失败不影响本次会话 */
    }

    return { ok: true }
  }

  function logout() {
    user.value = null
    try {
      window.localStorage.removeItem(STORAGE_KEY)
    } catch {
      /* ignore */
    }
  }

  /**
   * 打开登录弹窗
   * @param options.redirectToAdmin 登录成功后直接进入管理后台
   */
  function openLogin(options?: { redirectToAdmin?: boolean }) {
    pendingAdminRedirect.value = !!options?.redirectToAdmin
    loginOpen.value = true
  }

  function closeLogin() {
    loginOpen.value = false
    pendingAdminRedirect.value = false
  }

  return {
    user,
    isLoggedIn,
    loginOpen,
    pendingAdminRedirect,
    login,
    logout,
    openLogin,
    closeLogin,
  }
}
