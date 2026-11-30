<!--
  管理后台（占位版）。

  设计说明：
  - 入口来自导航栏头像下拉的「管理后台」，路由 /admin 带 requiresAuth，
    未登录时会被路由守卫拦回首页并自动唤起登录弹窗。
  - 目前后台业务接口尚未提供，此页先落地账号信息与框架级空状态，
    视觉沿用站点 token（Playfair 标题 / DM Sans 正文 / 橙色主色），
    后续接入咨询、项目、内容管理时直接在此页扩展即可。
-->
<template>
  <div class="admin-page">
    <section class="admin-hero">
      <div class="admin-shell">
        <p class="admin-hero__eyebrow">APIMTC · ADMIN</p>
        <h1 class="admin-hero__title">{{ isEn ? "Admin console" : "管理后台" }}</h1>
        <p class="admin-hero__sub">
          {{
            isEn
              ? "Signed in. Manage site content, enquiries and programmes here."
              : "已登录。网站内容、咨询与项目管理将在这里进行。"
          }}
        </p>
      </div>
    </section>

    <section class="admin-shell admin-body">
      <div class="admin-grid">
        <article class="admin-card">
          <h2 class="admin-card__title">{{ isEn ? "Account" : "账号信息" }}</h2>
          <dl class="admin-info">
            <div class="admin-info__row">
              <dt>{{ isEn ? "Account" : "登录账号" }}</dt>
              <dd>{{ user?.account ?? "—" }}</dd>
            </div>
            <div class="admin-info__row">
              <dt>{{ isEn ? "Name" : "显示名称" }}</dt>
              <dd>{{ user?.displayName ?? "—" }}</dd>
            </div>
            <div class="admin-info__row">
              <dt>{{ isEn ? "Role" : "权限角色" }}</dt>
              <dd>{{ isEn ? "Administrator" : "管理员" }}</dd>
            </div>
            <div class="admin-info__row">
              <dt>{{ isEn ? "Signed in at" : "登录时间" }}</dt>
              <dd>{{ loginTime }}</dd>
            </div>
          </dl>
        </article>

        <article class="admin-card admin-card--muted">
          <h2 class="admin-card__title">{{ isEn ? "Under construction" : "功能建设中" }}</h2>
          <p class="admin-card__text">
            {{
              isEn
                ? "The management modules (enquiries, programmes, content, accounts) are being prepared. They will appear here once the admin API is ready."
                : "咨询管理、项目管理、内容管理、账号管理等模块正在建设中，接口就绪后将在此页展开。"
            }}
          </p>
          <span class="admin-badge">{{ isEn ? "Coming soon" : "即将上线" }}</span>
        </article>
      </div>

      <div class="admin-actions">
        <router-link class="admin-btn admin-btn--ghost" to="/">
          {{ isEn ? "Back to site" : "返回网站" }}
        </router-link>
        <button type="button" class="admin-btn admin-btn--primary" @click="handleLogout">
          {{ isEn ? "Log out" : "退出登录" }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import { useI18n } from "@/composables/useI18n";

const router = useRouter();
const { lang } = useI18n();
const isEn = computed(() => lang.value === "en");

const { user, logout } = useAuth();

const loginTime = computed(() => {
  const at = user.value?.loginAt;
  if (!at) return "—";
  const d = new Date(at);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
});

const handleLogout = () => {
  logout();
  router.push("/");
};
</script>

<style scoped>
.admin-page {
  min-height: 100vh;
  background: #f4f1eb;
}

.admin-shell {
  width: min(100% - 48px, 1080px);
  margin: 0 auto;
}

.admin-hero {
  padding: 158px 0 62px;
  background: #171717;
  color: #fff;
}

.admin-hero__eyebrow {
  margin: 0 0 14px;
  font-family: "DM Sans", Arial, sans-serif;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3em;
  color: #ed6d32;
}

.admin-hero__title {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: clamp(34px, 4.4vw, 52px);
  font-weight: 600;
  line-height: 1.12;
}

.admin-hero__sub {
  max-width: 600px;
  margin: 16px 0 0;
  font-size: 14px;
  line-height: 1.75;
  color: rgba(255, 255, 255, 0.66);
}

.admin-body {
  padding: 62px 0 96px;
}

.admin-grid {
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  gap: 24px;
}

.admin-card {
  padding: 32px 30px;
  border: 1px solid #e6dfd3;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 18px 40px rgba(23, 23, 23, 0.05);
}

.admin-card--muted {
  background: #faf8f4;
  box-shadow: none;
}

.admin-card__title {
  margin: 0 0 22px;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 22px;
  font-weight: 600;
  color: #171717;
}

.admin-card__text {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.85;
  color: #6f6a63;
}

.admin-info {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
}

.admin-info__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 18px;
  padding: 13px 0;
  border-bottom: 1px solid #f0ebe2;
}

.admin-info__row:last-child {
  border-bottom: 0;
  padding-bottom: 0;
}

.admin-info dt {
  font-size: 12.5px;
  letter-spacing: 0.03em;
  color: #8d877e;
}

.admin-info dd {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #171717;
  word-break: break-all;
  text-align: right;
}

.admin-badge {
  display: inline-block;
  margin-top: 20px;
  padding: 7px 14px;
  border-radius: 999px;
  background: rgba(237, 109, 50, 0.1);
  color: #c84f1d;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.admin-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  margin-top: 30px;
}

.admin-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 148px;
  padding: 14px 26px;
  border-radius: 999px;
  font-family: "DM Sans", Arial, sans-serif;
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: 0.05em;
  line-height: 1;
  cursor: pointer;
  transition: background-color 0.22s ease, color 0.22s ease, border-color 0.22s ease,
    transform 0.22s ease;
}

.admin-btn--primary {
  border: 1px solid #ed6d32;
  background: #ed6d32;
  color: #fff;
  box-shadow: 0 14px 30px rgba(237, 109, 50, 0.26);
}

.admin-btn--primary:hover {
  background: #c84f1d;
  border-color: #c84f1d;
  transform: translateY(-1px);
}

.admin-btn--ghost {
  border: 1px solid #d9d2c7;
  background: transparent;
  color: #2b2723;
}

.admin-btn--ghost:hover {
  border-color: #171717;
  background: #171717;
  color: #fff;
}

.admin-btn:focus-visible {
  outline: 3px solid #ffbd9e;
  outline-offset: 3px;
}

@media (max-width: 860px) {
  .admin-hero {
    padding: 132px 0 48px;
  }

  .admin-body {
    padding: 44px 0 72px;
  }

  .admin-grid {
    grid-template-columns: 1fr;
    gap: 18px;
  }

  .admin-card {
    padding: 26px 22px;
  }

  .admin-btn {
    flex: 1;
    min-width: 0;
  }
}
</style>
