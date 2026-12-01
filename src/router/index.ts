import { createRouter, createWebHistory } from "vue-router";
import type { ActivityType } from "@/apis/content";
import { onUnauthorized } from "@/apis/http";
import { useAuth } from "@/composables/useAuth";

/**
 * 后台路由约定：
 * - /admin/login 登录页，独立布局（不显示站点 header/footer）；
 * - /admin 后台首页，requiresAuth，未登录自动跳登录页并带上 redirect；
 * - 后台入口不在前台导航里暴露，管理员手动输入地址访问。
 */
export const ADMIN_HOME = "/admin";
export const ADMIN_LOGIN = "/admin/login";

/** 只接受站内后台路径作为登录后的跳转目标，避免开放重定向 */
export function resolveAdminRedirect(raw: unknown): string {
  if (typeof raw !== "string") return ADMIN_HOME;
  const isAdminPath =
    raw === ADMIN_HOME ||
    raw.startsWith(`${ADMIN_HOME}/`) ||
    raw.startsWith(`${ADMIN_HOME}?`);
  if (!isAdminPath || raw.startsWith(ADMIN_LOGIN)) return ADMIN_HOME;
  return raw;
}

const routes = [
  {
    path: "/",
    name: "Home",
    component: () => import("@/views/ContentPageView.vue"),
    meta: {
      activityType: "HomePage" as ActivityType,
      titleZh: "首页",
      titleEn: "Home",
    },
  },
  {
    path: "/about",
    component: () => import("@/views/AboutView.vue"),
    meta: {
      activityType: "ABOUT_APIMTC" as ActivityType,
      titleZh: "关于 APIMTC",
      titleEn: "About APIMTC",
    },
  },
  {
    path: "/mobility",
    component: () => import("@/views/ContentPageView.vue"),
    meta: {
      activityType: "Education" as ActivityType,
      titleZh: "教育流动",
      titleEn: "Education Mobility",
    },
  },
  {
    path: "/mice-business",
    component: () => import("@/views/ContentPageView.vue"),
    meta: {
      activityType: "MICE" as ActivityType,
      titleZh: "MICE 与商务",
      titleEn: "MICE & Business",
    },
  },
  {
    path: "/partnerships",
    component: () => import("@/views/ContentPageView.vue"),
    meta: {
      activityType: "International_Cooperation" as ActivityType,
      titleZh: "国际合作",
      titleEn: "International Cooperation",
    },
  },
  {
    path: "/china-gateway",
    component: () => import("@/views/ContentPageView.vue"),
    meta: {
      activityType: "Chine_Content" as ActivityType,
      titleZh: "中国门户",
      titleEn: "China Gateway",
    },
  },
  {
    path: "/contact",
    component: () => import("@/views/ContentPageView.vue"),
    meta: {
      activityType: "aboutUs" as ActivityType,
      titleZh: "联系我们",
      titleEn: "Contact Us",
    },
  },
  {
    path: "/enquiry",
    name: "Enquiry",
    component: () => import("@/views/ContactView.vue"),
    meta: {
      titleZh: "在线咨询",
      titleEn: "Enquiry",
    },
  },
  {
    path: "/singapore-explorers",
    name: "SingaporeExplorers",
    component: () => import("@/views/SingaporeExplorersView.vue"),
    meta: {
      titleZh: "新加坡未来探索系列",
      titleEn: "Singapore Future Explorers",
    },
  },
  {
    path: "/singapore-explorers-junior-high",
    name: "SingaporeExplorersJuniorHigh",
    component: () => import("@/views/SingaporeExplorersJuniorHighView.vue"),
    meta: {
      titleZh: "新加坡未来探索系列 初中课程",
      titleEn: "Singapore Future Explorers Junior High",
    },
  },
  {
    path: "/singapore-future-leaders-senior-high",
    name: "SingaporeFutureLeadersSeniorHigh",
    component: () => import("@/views/SingaporeFutureLeadersSeniorHighView.vue"),
    meta: {
      titleZh: "新加坡未来领袖系列 高中课程",
      titleEn: "Singapore Future Leaders Senior High",
    },
  },
  {
    path: "/china-industry-study-programmes",
    name: "ChinaIndustryStudyProgrammes",
    component: () => import("@/views/ChinaIndustryStudyProgrammesView.vue"),
    meta: {
      titleZh: "中国产业考察项目",
      titleEn: "China Industry Study Programmes",
    },
  },
  {
    path: "/china-unlocked",
    name: "ChinaUnlocked",
    component: () => import("@/views/ChinaUnlockedView.vue"),
    meta: {
      titleZh: "CHINA UNLOCKED 解锁中国 · 国际青少年探索系列",
      titleEn: "CHINA UNLOCKED International Youth Discovery Series",
    },
  },
  {
    path: "/singapore-future-learning-series",
    name: "SingaporeFutureLearningSeries",
    component: () => import("@/views/SingaporeFutureLearningSeriesView.vue"),
    meta: {
      titleZh: "新加坡未来学习系列",
      titleEn: "Singapore Future Learning Series",
    },
  },
  {
    path: ADMIN_LOGIN,
    name: "AdminLogin",
    component: () => import("@/views/AdminLoginView.vue"),
    meta: {
      titleZh: "后台登录",
      titleEn: "Admin Sign in",
      layout: "bare",
      guestOnly: true,
    },
  },
  {
    path: ADMIN_HOME,
    name: "Admin",
    component: () => import("@/views/AdminView.vue"),
    meta: {
      titleZh: "管理后台",
      titleEn: "Admin Console",
      requiresAuth: true,
      layout: "bare",
    },
  },
  {
    // 内容管理 → 咨询表单（权限在页面内按 content:enquiry:* 细分控制）
    path: `${ADMIN_HOME}/enquiry`,
    name: "AdminEnquiry",
    component: () => import("@/views/AdminEnquiryView.vue"),
    meta: {
      titleZh: "咨询表单",
      titleEn: "Enquiries",
      requiresAuth: true,
      layout: "bare",
    },
  },
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

const router = createRouter({
  routes,
  history: createWebHistory(),
  scrollBehavior(to) {
    if (to.hash) {
      return { el: to.hash, top: 80, behavior: "smooth" };
    }
    return { top: 0 };
  },
});

/**
 * 访问控制：
 * - 需要登录的页面（/admin）：先校验会话（无 token 或 token 失效都算未登录），
 *   未登录跳登录页并记录原目标地址；
 * - 登录页：已登录则直接进后台首页（或 redirect 指定的后台页面），避免重复登录。
 */

/** 守卫执行中标记：此时 401 回调不再自行跳转，交给守卫统一处理，避免重复导航 */
let guardPending = false;

router.beforeEach(async (to) => {
  const { ensureAuth } = useAuth();

  if (to.meta.requiresAuth) {
    guardPending = true;
    // ensureAuth 会用 /getInfo 验证 token 是否仍然有效，避免过期 token 直接放行
    const authed = await ensureAuth();
    guardPending = false;
    if (!authed) {
      return { path: ADMIN_LOGIN, query: { redirect: to.fullPath } };
    }
    return true;
  }

  if (to.meta.guestOnly) {
    guardPending = true;
    const authed = await ensureAuth();
    guardPending = false;
    if (authed) {
      return { path: resolveAdminRedirect(to.query.redirect) };
    }
  }

  return true;
});

/** token 失效（401）时清登录态并回到登录页，保留当前后台地址 */
onUnauthorized(() => {
  const { resetAuth } = useAuth();
  resetAuth();

  const current = router.currentRoute.value;
  if (guardPending || !current.meta.requiresAuth) return;
  if (current.path === ADMIN_LOGIN) return;

  router
    .replace({ path: ADMIN_LOGIN, query: { redirect: current.fullPath } })
    .catch(() => {
      /* 与守卫产生的跳转重复时忽略 */
    });
});

export default router;
