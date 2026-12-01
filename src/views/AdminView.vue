<!--
  后台管理首页（/admin）。

  设计说明：
  - 独立布局（App.vue 依据 meta.layout === 'bare' 不渲染站点 header / footer）。
  - 数据全部来自真实接口：登录后由路由守卫调用 GET /getInfo，用户、角色、权限标识都在 useAuth 里。
  - 页面不再作为「占位」：已接好账号信息、角色权限展示与退出登录；
    业务模块里「咨询表单」已接入真实页面（/admin/enquiry），其余模块仍显示占位状态。
  - 退出登录只清本地 token（后端无 logout 接口），随后回到登录页。
-->
<template>
  <div class="admin">
    <header class="admin-top">
      <div class="admin-top__inner">
        <router-link class="admin-brand" to="/">
          <img :src="siteLogo" alt="APIMTC" />
          <span class="admin-brand__divider" aria-hidden="true"></span>
          <span class="admin-brand__label">{{ isEn ? "Admin console" : "管理后台" }}</span>
        </router-link>

        <div class="admin-top__actions">
          <button type="button" class="admin-lang" @click="toggleLang">
            {{ lang === "zh-CN" ? "EN" : "中" }}
          </button>

          <router-link class="admin-link" to="/">
            {{ isEn ? "View site" : "返回网站" }}
          </router-link>

          <span class="admin-user">
            <span class="admin-user__avatar" aria-hidden="true">{{ initial }}</span>
            <span class="admin-user__name">{{ displayName }}</span>
          </span>

          <button type="button" class="admin-logout" @click="handleLogout">
            {{ isEn ? "Log out" : "退出登录" }}
          </button>
        </div>
      </div>
    </header>

    <div class="admin-main">
      <div class="admin-shell">
        <section class="admin-welcome">
          <p class="admin-eyebrow">ADMIN CONSOLE</p>
          <h1 class="admin-title">
            {{ isEn ? "Welcome back, " : "欢迎回来，" }}{{ displayName || (isEn ? "Administrator" : "管理员") }}
          </h1>
          <p class="admin-sub">
            <template v-if="user">
              {{ isEn ? "Signed in as" : "当前登录账号" }} <strong>{{ user.userName }}</strong>
              <template v-if="user.deptName"> · {{ user.deptName }}</template>
            </template>
            <template v-else-if="loading">{{ isEn ? "Loading account…" : "正在加载账号信息…" }}</template>
            <template v-else>{{ isEn ? "Account unavailable" : "账号信息加载失败" }}</template>
          </p>

          <ul v-if="roleTags.length" class="admin-tags">
            <li v-for="role in roleTags" :key="role" class="admin-tag">{{ role }}</li>
          </ul>
        </section>

        <p v-if="loadError" class="admin-alert" role="alert">
          {{ loadError }}
          <button type="button" class="admin-alert__retry" @click="reload">{{ isEn ? "Retry" : "重试" }}</button>
        </p>

        <!-- 待处理咨询：前台提交即新增，这里给出实时待办数 -->
        <section v-if="canListEnquiry" class="admin-stats">
          <article class="admin-stat">
            <p class="admin-stat__label">{{ isEn ? "New enquiries" : "待处理咨询" }}</p>
            <p class="admin-stat__value">
              <template v-if="enquiryLoading">—</template>
              <template v-else>{{ enquiryPending }}</template>
            </p>
            <p class="admin-stat__hint">
              {{ isEn ? "Submitted via the public enquiry form" : "由访客在前台「在线咨询」页提交" }}
            </p>
          </article>

          <article class="admin-stat">
            <p class="admin-stat__label">{{ isEn ? "All enquiries" : "咨询总数" }}</p>
            <p class="admin-stat__value">
              <template v-if="enquiryLoading">—</template>
              <template v-else>{{ enquiryTotal }}</template>
            </p>
            <p class="admin-stat__hint">
              {{ isEn ? "Every record on file" : "库内全部咨询记录" }}
            </p>
          </article>

          <article class="admin-stat admin-stat--action">
            <p class="admin-stat__label">{{ isEn ? "Latest" : "最近一条" }}</p>
            <p class="admin-stat__value admin-stat__value--sm">
              {{ enquiryLatest?.enquiryNo || "—" }}
            </p>
            <router-link class="admin-stat__link" to="/admin/enquiry">
              {{ isEn ? "Open enquiries" : "进入咨询列表" }}
              <span aria-hidden="true">→</span>
            </router-link>
          </article>
        </section>

        <section class="admin-grid">
          <article class="admin-card">
            <h2 class="admin-card__title">{{ isEn ? "Account" : "账号信息" }}</h2>
            <dl class="admin-info">
              <div class="admin-info__row">
                <dt>{{ isEn ? "Account" : "登录账号" }}</dt>
                <dd>{{ user?.userName || "—" }}</dd>
              </div>
              <div class="admin-info__row">
                <dt>{{ isEn ? "Name" : "姓名" }}</dt>
                <dd>{{ user?.nickName || "—" }}</dd>
              </div>
              <div class="admin-info__row">
                <dt>{{ isEn ? "Department" : "所属部门" }}</dt>
                <dd>{{ user?.deptName || "—" }}</dd>
              </div>
              <div class="admin-info__row">
                <dt>{{ isEn ? "Last sign-in" : "最近登录" }}</dt>
                <dd>{{ lastLogin }}</dd>
              </div>
              <div class="admin-info__row">
                <dt>{{ isEn ? "IP" : "登录 IP" }}</dt>
                <dd>{{ user?.loginIp || "—" }}</dd>
              </div>
            </dl>
          </article>

          <article class="admin-card">
            <h2 class="admin-card__title">{{ isEn ? "Permissions" : "权限概览" }}</h2>
            <p class="admin-card__lead">
              <template v-if="isSuperAdmin">
                {{ isEn ? "Super administrator — full access to every module." : "超级管理员，拥有全部模块权限。" }}
              </template>
              <template v-else-if="isEn">
                Granted by your assigned roles — {{ permissionCount }} permission codes in total.
              </template>
              <template v-else>
                由所分配角色授予，共 {{ permissionCount }} 项权限标识。
              </template>
            </p>

            <ul class="admin-perms">
              <li v-for="item in moduleList" :key="item.perm" class="admin-perms__item">
                <span class="admin-perms__name">{{ item.label }}</span>
                <span
                  class="admin-perms__state"
                  :class="item.granted ? 'is-granted' : 'is-denied'"
                >
                  {{ item.granted ? (isEn ? "Granted" : "已授权") : isEn ? "No access" : "无权限" }}
                </span>
              </li>
            </ul>
          </article>
        </section>

        <section class="admin-card admin-card--wide">
          <h2 class="admin-card__title">{{ isEn ? "Modules" : "管理模块" }}</h2>
          <p class="admin-card__text">
            {{
              isEn
                ? "Sign-in, session handling and route protection are live. Content → Enquiries is now fully connected (list, filters, follow-up, delete, export). Remaining modules will be wired to these routes next."
                : "登录认证、会话保持与访问鉴权已接通。内容管理下的「咨询表单」已完成对接（列表、筛选、跟进、删除、导出）；其余模块将在后续迭代中接入对应路由。"
            }}
          </p>
          <ul class="admin-modules">
            <li
              v-for="item in moduleList"
              :key="item.perm"
              class="admin-module"
              :class="{ 'is-ready': item.to && item.granted }"
            >
              <span class="admin-module__title">{{ item.label }}</span>
              <code class="admin-module__perm">{{ item.perm }}</code>
              <router-link v-if="item.to && item.granted" class="admin-module__link" :to="item.to">
                {{ isEn ? "Open" : "进入" }}
                <span aria-hidden="true">→</span>
              </router-link>
              <span v-else class="admin-module__badge" :class="{ 'is-denied': !item.granted }">
                {{
                  item.granted
                    ? isEn
                      ? "Coming soon"
                      : "待接入"
                    : isEn
                      ? "No access"
                      : "无权限"
                }}
              </span>
            </li>
          </ul>
        </section>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useRouter } from "vue-router";
import siteLogo from "@/assets/images/logo.webp";
import { fetchEnquiryList, type EnquiryRecord } from "@/apis/enquiryAdmin";
import { useAuth } from "@/composables/useAuth";
import { useI18n } from "@/composables/useI18n";
import { ADMIN_LOGIN } from "@/router";

const router = useRouter();
const { lang, toggleLang } = useI18n();
const isEn = computed(() => lang.value === "en");

const { user, profileLoading, loadProfile, logout, hasPermission } = useAuth();

const loading = ref(false);
const loadError = ref("");

const displayName = computed(() => user.value?.nickName || user.value?.userName || "");
const initial = computed(() => (displayName.value || "A").charAt(0).toUpperCase());

const roleTags = computed(() => {
  const names = user.value?.roleNames ?? [];
  return names.length ? names : user.value?.roles ?? [];
});

const isSuperAdmin = computed(
  () => user.value?.isAdmin || (user.value?.permissions ?? []).includes("*:*:*"),
);

const permissionCount = computed(() => user.value?.permissions?.length ?? 0);

/** 后端返回 "2026-11-30 22:10:31"，取到分钟即可 */
const lastLogin = computed(() => {
  const raw = user.value?.loginDate;
  if (raw) return raw.slice(0, 16);
  const at = user.value?.loginAt;
  if (!at) return "—";
  const d = new Date(at);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
});

/**
 * 后台模块清单。
 * `to` 有值且当前账号有权限时渲染成可点击入口；否则显示「待接入」或「无权限」。
 * 新增模块时在这里加一行即可，权限标识与路由一一对应。
 */
const MODULES = [
  { label: "咨询表单 / Enquiries", perm: "content:enquiry:list", to: "/admin/enquiry" },
  { label: "活动管理 / Activities", perm: "content:activity:add", to: "" },
  { label: "用户管理 / Users", perm: "system:user:list", to: "" },
  { label: "角色管理 / Roles", perm: "system:role:list", to: "" },
  { label: "系统配置 / Settings", perm: "system:config:list", to: "" },
];

const moduleList = computed(() =>
  MODULES.map((item) => ({ ...item, granted: hasPermission(item.perm) })),
);

/* -------------------- 待处理咨询统计（前台提交即新增） -------------------- */

const canListEnquiry = computed(() => hasPermission("content:enquiry:list"));

const enquiryLoading = ref(false);
const enquiryPending = ref(0);
const enquiryTotal = ref(0);
const enquiryLatest = ref<EnquiryRecord | null>(null);

/**
 * 拉一次咨询统计：总数取一次 pageSize=1 的 total；
 * 待处理数按 status=0 再取一次 total。两个请求并行，失败静默（不影响首页主体）。
 */
async function loadEnquiryStats() {
  if (!canListEnquiry.value) return;
  enquiryLoading.value = true;
  try {
    const [all, pending] = await Promise.all([
      fetchEnquiryList({ pageNum: 1, pageSize: 1 }),
      fetchEnquiryList({ pageNum: 1, pageSize: 1, status: "0" }),
    ]);
    enquiryTotal.value = all.total;
    enquiryPending.value = pending.total;
    enquiryLatest.value = all.rows[0] ?? null;
  } catch {
    /* 统计失败不打断首页 */
  } finally {
    enquiryLoading.value = false;
  }
}

async function reload() {
  if (loading.value) return;
  loading.value = true;
  loadError.value = "";
  try {
    await loadProfile(true);
  } catch (error) {
    const message = (error as Error)?.message;
    loadError.value = message || (isEn.value ? "Failed to load account" : "账号信息加载失败，请重试");
  } finally {
    loading.value = false;
  }
}

function handleLogout() {
  logout();
  router.replace(ADMIN_LOGIN);
}

onMounted(() => {
  // 守卫已经拉过一次；这里只在用户信息缺失（如刷新失败）时补拉
  if (!user.value && !profileLoading.value) void reload();
  void loadEnquiryStats();
});
</script>

<style scoped>
.admin {
  min-height: 100vh;
  background: #f4f1eb;
  font-family: "DM Sans", Arial, sans-serif;
  color: #171717;
}

/* 顶栏 */
.admin-top {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(23, 23, 23, 0.98);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.admin-top__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: min(100% - 48px, 1180px);
  height: 68px;
  margin: 0 auto;
}

.admin-brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  color: #fff;
}

.admin-brand img {
  display: block;
  width: 96px;
  height: auto;
  filter: brightness(0) invert(1);
}

.admin-brand__divider {
  width: 1px;
  height: 18px;
  background: rgba(255, 255, 255, 0.22);
}

.admin-brand__label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.72);
}

.admin-top__actions {
  display: flex;
  align-items: center;
  gap: 18px;
}

.admin-link {
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.62);
  transition: color 0.18s ease;
}

.admin-lang {
  width: 38px;
  height: 30px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.admin-lang:hover {
  border-color: #ed6d32;
  background: rgba(237, 109, 50, 0.16);
  color: #fff;
}

.admin-lang:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 2px;
}

.admin-link:hover {
  color: #fff;
}

.admin-user {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding-left: 18px;
  border-left: 1px solid rgba(255, 255, 255, 0.14);
}

.admin-user__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #ed6d32;
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.admin-user__name {
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.86);
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.admin-logout {
  padding: 9px 18px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  background: transparent;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.admin-logout:hover {
  background: #ed6d32;
  border-color: #ed6d32;
}

.admin-logout:focus-visible,
.admin-link:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 3px;
  border-radius: 6px;
}

/* 主体 */
.admin-main {
  padding: 54px 0 90px;
}

.admin-shell {
  width: min(100% - 48px, 1180px);
  margin: 0 auto;
}

.admin-eyebrow {
  margin: 0 0 12px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3em;
  color: #ed6d32;
}

.admin-title {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: clamp(28px, 3.4vw, 40px);
  font-weight: 600;
  line-height: 1.2;
}

.admin-sub {
  margin: 14px 0 0;
  font-size: 13.5px;
  line-height: 1.7;
  color: #6f6a63;
}

.admin-sub strong {
  color: #171717;
  font-weight: 700;
}

.admin-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 18px 0 0;
  padding: 0;
  list-style: none;
}

.admin-tag {
  padding: 6px 13px;
  border: 1px solid #e2dbcf;
  border-radius: 999px;
  background: #fff;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.02em;
  color: #4a453e;
}

.admin-alert {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 24px 0 0;
  padding: 13px 16px;
  border-radius: 12px;
  background: rgba(192, 57, 43, 0.08);
  font-size: 12.5px;
  color: #b3382a;
}

.admin-alert__retry {
  border: 1px solid currentColor;
  border-radius: 999px;
  background: transparent;
  padding: 5px 12px;
  font-size: 11.5px;
  font-weight: 700;
  color: inherit;
  cursor: pointer;
}

.admin-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 22px;
  margin-top: 32px;
}

/* 待处理咨询统计 */
.admin-stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  margin-top: 32px;
}

.admin-stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 20px 22px;
  border: 1px solid #e6dfd3;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 14px 32px rgba(23, 23, 23, 0.04);
}

.admin-stat--action {
  justify-content: space-between;
}

.admin-stat__label {
  margin: 0;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #9a948b;
}

.admin-stat__value {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 34px;
  font-weight: 600;
  line-height: 1.15;
  color: #171717;
}

.admin-stat__value--sm {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 15px;
  word-break: break-all;
}

.admin-stat__hint {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.6;
  color: #8d877e;
}

.admin-stat__link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 8px;
  font-size: 12px;
  font-weight: 700;
  color: #c84f1d;
}

.admin-stat__link:hover {
  color: #ed6d32;
}

.admin-stat__link:focus-visible {
  outline: 2px solid #ed6d32;
  outline-offset: 2px;
  border-radius: 4px;
}

.admin-card {
  padding: 30px 28px;
  border: 1px solid #e6dfd3;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 18px 40px rgba(23, 23, 23, 0.04);
}

.admin-card--wide {
  margin-top: 22px;
}

.admin-card__title {
  margin: 0 0 20px;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 21px;
  font-weight: 600;
}

.admin-card__lead {
  margin: 0 0 16px;
  font-size: 13px;
  line-height: 1.8;
  color: #6f6a63;
}

.admin-card__text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.85;
  color: #6f6a63;
}

.admin-info {
  margin: 0;
}

.admin-info__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 18px;
  padding: 12px 0;
  border-bottom: 1px solid #f0ebe2;
}

.admin-info__row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.admin-info dt {
  font-size: 12.5px;
  color: #8d877e;
  white-space: nowrap;
}

.admin-info dd {
  margin: 0;
  font-size: 13.5px;
  font-weight: 600;
  text-align: right;
  word-break: break-all;
}

.admin-perms {
  margin: 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
}

.admin-perms__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 0;
  border-bottom: 1px solid #f0ebe2;
}

.admin-perms__item:last-child {
  border-bottom: 0;
}

.admin-perms__name {
  font-size: 12.5px;
  color: #4a453e;
}

.admin-perms__state {
  flex: none;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.admin-perms__state.is-granted {
  background: rgba(46, 125, 90, 0.1);
  color: #2e7d5a;
}

.admin-perms__state.is-denied {
  background: #f2eee7;
  color: #9a948b;
}

.admin-modules {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 12px;
  margin: 20px 0 0;
  padding: 0;
  list-style: none;
}

.admin-module {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 16px 18px;
  border: 1px dashed #ddd5c7;
  border-radius: 12px;
  background: #fbf9f5;
}

/* 已接入的模块：实线卡片 + 白底，与占位模块区分 */
.admin-module.is-ready {
  border-style: solid;
  border-color: #e6dfd3;
  background: #fff;
}

.admin-module__title {
  font-size: 13px;
  font-weight: 600;
}

.admin-module__perm {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11px;
  color: #9a948b;
}

.admin-module__link {
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 999px;
  background: #ed6d32;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #fff;
  transition: background-color 0.18s ease;
}

.admin-module__link:hover {
  background: #c84f1d;
}

.admin-module__link:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 2px;
}

.admin-module__badge {
  align-self: flex-start;
  padding: 4px 10px;
  border-radius: 999px;
  background: rgba(237, 109, 50, 0.1);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: #c84f1d;
}

.admin-module__badge.is-denied {
  background: #f2eee7;
  color: #9a948b;
}

@media (max-width: 900px) {
  .admin-top__inner {
    height: auto;
    padding: 14px 0;
    flex-wrap: wrap;
    gap: 12px;
  }

  .admin-brand__label,
  .admin-link,
  .admin-user__name {
    display: none;
  }

  .admin-user {
    padding-left: 0;
    border-left: 0;
  }

  .admin-main {
    padding: 34px 0 64px;
  }

  .admin-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .admin-stats {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .admin-card {
    padding: 24px 20px;
  }
}
</style>
