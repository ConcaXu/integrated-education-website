import { createRouter, createWebHistory } from "vue-router";
import type { ActivityType } from "@/apis/content";
import { useAuth } from "@/composables/useAuth";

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
    path: "/admin",
    name: "Admin",
    component: () => import("@/views/AdminView.vue"),
    meta: {
      titleZh: "管理后台",
      titleEn: "Admin Console",
      requiresAuth: true,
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
 * 管理后台需要登录：未登录时拦回首页，并自动唤起登录弹窗，
 * 登录成功后（pendingAdminRedirect）会直接进入 /admin。
 */
router.beforeEach((to) => {
  if (!to.meta.requiresAuth) return true
  const { isLoggedIn, openLogin } = useAuth()
  if (isLoggedIn.value) return true
  openLogin({ redirectToAdmin: true })
  return { path: '/' }
})

export default router;
