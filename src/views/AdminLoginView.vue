<!--
  后台登录页（/admin/login）。

  设计说明：
  - 独立布局：不渲染站点 header / footer，整屏只有左侧品牌板 + 右侧表单。
  - 站点导航不再提供任何后台入口，管理员手动输入 /admin 或 /admin/login 进入。
  - 流程严格按接口文档：GET /captchaImage → POST /login 拿 token → GET /getInfo 拿用户与权限，
    登录成功后回到 redirect 指定的后台页面，没有 redirect 就进 /admin。
  - 验证码只能校验一次（失败即失效），所以每次失败都会自动刷新验证码。
-->
<template>
  <div class="auth">
    <aside class="auth__aside">
      <router-link class="auth__brand" to="/">
        <img :src="siteLogo" alt="APIMTC" />
      </router-link>

      <div class="auth__pitch">
        <p class="auth__eyebrow">APIMTC · ADMIN</p>
        <h1 class="auth__headline">
          {{ isEn ? "Website management console" : "网站管理后台" }}
        </h1>
        <p class="auth__desc">
          {{
            isEn
              ? "Sign in to manage enquiries, programmes and site content."
              : "登录后可管理咨询表单、活动项目与网站内容。"
          }}
        </p>
      </div>

      <p class="auth__foot">© {{ year }} APIMTC · Integrated Education &amp; Business Group</p>
    </aside>

    <div class="auth__main">
      <button type="button" class="auth__lang" @click="toggleLang">
        {{ lang === "zh-CN" ? "EN" : "中" }}
      </button>

      <div class="auth__card">
        <header class="auth__head">
          <p class="auth__kicker">{{ isEn ? "Administrator" : "管理员入口" }}</p>
          <h2 class="auth__title">{{ isEn ? "Sign in" : "登录后台" }}</h2>
          <p class="auth__sub">
            {{
              redirected
                ? isEn
                  ? "Please sign in to continue."
                  : "请先登录后再访问后台页面。"
                : isEn
                  ? "Use the account assigned by your system administrator."
                  : "请使用系统管理员分配的账号登录。"
            }}
          </p>
        </header>

        <form class="auth__form" novalidate @submit.prevent="handleSubmit">
          <label class="field">
            <span class="field__label">{{ isEn ? "Account" : "账号" }}</span>
            <input
              ref="usernameRef"
              v-model.trim="form.username"
              type="text"
              name="username"
              autocomplete="username"
              maxlength="20"
              :placeholder="isEn ? 'Your account' : '请输入账号'"
              :disabled="submitting"
              @input="error = ''"
            />
          </label>

          <label class="field">
            <span class="field__label">{{ isEn ? "Password" : "密码" }}</span>
            <span class="field__control">
              <input
                v-model="form.password"
                :type="passwordVisible ? 'text' : 'password'"
                name="password"
                autocomplete="current-password"
                maxlength="20"
                :placeholder="isEn ? 'Your password' : '请输入密码'"
                :disabled="submitting"
                @input="error = ''"
              />
              <button
                type="button"
                class="field__eye"
                :aria-label="
                  passwordVisible
                    ? isEn
                      ? 'Hide password'
                      : '隐藏密码'
                    : isEn
                      ? 'Show password'
                      : '显示密码'
                "
                @click="passwordVisible = !passwordVisible"
              >
                <svg v-if="!passwordVisible" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5Z" />
                  <circle cx="10" cy="10" r="2.4" />
                </svg>
                <svg v-else viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M2 10s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5Z" />
                  <circle cx="10" cy="10" r="2.4" />
                  <path d="M3.5 3.5l13 13" />
                </svg>
              </button>
            </span>
          </label>

          <div v-if="captchaEnabled" class="field">
            <span class="field__label">{{ isEn ? "Verification code" : "验证码" }}</span>
            <div class="field__captcha">
              <input
                v-model.trim="form.code"
                type="text"
                name="code"
                inputmode="numeric"
                autocomplete="off"
                maxlength="6"
                :placeholder="isEn ? 'Enter the answer' : '请输入计算结果'"
                :disabled="submitting"
                @input="error = ''"
              />
              <button
                type="button"
                class="captcha"
                :class="{ 'is-loading': captchaLoading }"
                :title="isEn ? 'Click to refresh' : '点击刷新验证码'"
                :aria-label="isEn ? 'Refresh verification code' : '刷新验证码'"
                @click="loadCaptcha"
              >
                <img v-if="captchaSrc" :src="captchaSrc" alt="" />
                <span v-else>{{ isEn ? "Load" : "加载" }}</span>
              </button>
            </div>
          </div>

          <p v-if="error" class="auth__error" role="alert">{{ error }}</p>

          <button class="auth__submit" type="submit" :disabled="submitting || captchaLoading">
            {{ submitting ? (isEn ? "Signing in…" : "登录中…") : isEn ? "Sign in" : "登录" }}
          </button>
        </form>

        <p class="auth__note">
          {{ isEn ? "Forgot your password? Contact the system administrator." : "忘记密码请联系系统管理员重置。" }}
        </p>

        <router-link class="auth__back" to="/">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M11.5 4.5 6 10l5.5 5.5" />
          </svg>
          {{ isEn ? "Back to website" : "返回网站首页" }}
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import siteLogo from "@/assets/images/logo.webp";
import { fetchCaptcha } from "@/apis/auth";
import { useAuth } from "@/composables/useAuth";
import { useI18n } from "@/composables/useI18n";
import { resolveAdminRedirect } from "@/router";

const router = useRouter();
const route = useRoute();
const { lang, toggleLang } = useI18n();
const isEn = computed(() => lang.value === "en");
const { login } = useAuth();

const year = new Date().getFullYear();

const usernameRef = ref<HTMLInputElement | null>(null);
const form = reactive({ username: "", password: "", code: "" });
const passwordVisible = ref(false);
const submitting = ref(false);
const error = ref("");

const captchaEnabled = ref(true);
const captchaLoading = ref(false);
const captchaUuid = ref("");
const captchaSrc = ref("");

/** 是否由路由守卫重定向而来（用于文案提示） */
const redirected = computed(() => typeof route.query.redirect === "string");

async function loadCaptcha() {
  if (captchaLoading.value) return;
  captchaLoading.value = true;
  try {
    const res = await fetchCaptcha();
    captchaEnabled.value = res.captchaEnabled !== false;
    if (!captchaEnabled.value) {
      captchaUuid.value = "";
      captchaSrc.value = "";
      form.code = "";
      return;
    }
    captchaUuid.value = res.uuid || "";
    captchaSrc.value = res.img ? `data:image/jpeg;base64,${res.img}` : "";
    form.code = "";
  } catch (err) {
    error.value =
      (err as Error)?.message || (isEn.value ? "Failed to load code" : "验证码加载失败，请点击重试");
  } finally {
    captchaLoading.value = false;
  }
}

function validate(): string {
  if (!form.username) return isEn.value ? "Please enter your account" : "请输入账号";
  if (!form.password) return isEn.value ? "Please enter your password" : "请输入密码";
  if (captchaEnabled.value && !form.code) {
    return isEn.value ? "Please enter the verification code" : "请输入验证码";
  }
  return "";
}

async function handleSubmit() {
  if (submitting.value) return;

  const invalid = validate();
  if (invalid) {
    error.value = invalid;
    return;
  }

  submitting.value = true;
  error.value = "";

  const result = await login(
    form.username,
    form.password,
    captchaEnabled.value ? form.code : "",
    captchaEnabled.value ? captchaUuid.value : "",
  );

  submitting.value = false;

  if (!result.ok) {
    error.value = result.message || (isEn.value ? "Sign in failed" : "登录失败，请稍后重试");
    // 验证码校验一次即失效，失败后必须换一张
    if (captchaEnabled.value) await loadCaptcha();
    return;
  }

  form.password = "";
  form.code = "";
  await router.replace(resolveAdminRedirect(route.query.redirect));
}

onMounted(() => {
  void loadCaptcha();
  usernameRef.value?.focus();
});
</script>

<style scoped>
.auth {
  display: grid;
  grid-template-columns: 1.05fr 1fr;
  min-height: 100vh;
  background: var(--paper, #f4f1eb);
  font-family: "DM Sans", Arial, sans-serif;
  color: var(--ink, #171717);
}

/* 左侧品牌板 */
.auth__aside {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 40px;
  padding: 52px 56px;
  background:
    radial-gradient(120% 90% at 12% 8%, rgba(237, 109, 50, 0.22), transparent 58%),
    #171717;
  color: #fff;
  overflow: hidden;
}

.auth__aside::after {
  content: "";
  position: absolute;
  right: -120px;
  bottom: -160px;
  width: 420px;
  height: 420px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.12);
  pointer-events: none;
}

.auth__brand img {
  display: block;
  width: 132px;
  height: auto;
  filter: brightness(0) invert(1);
}

.auth__pitch {
  position: relative;
  max-width: 430px;
}

.auth__eyebrow {
  margin: 0 0 18px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3em;
  color: #ed6d32;
}

.auth__headline {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: clamp(30px, 3.2vw, 44px);
  font-weight: 600;
  line-height: 1.2;
}

.auth__desc {
  margin: 18px 0 0;
  max-width: 360px;
  font-size: 13.5px;
  line-height: 1.85;
  color: rgba(255, 255, 255, 0.64);
}

.auth__foot {
  position: relative;
  margin: 0;
  font-size: 11.5px;
  letter-spacing: 0.04em;
  color: rgba(255, 255, 255, 0.38);
}

/* 右侧表单 */
.auth__main {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 48px 32px;
}

.auth__lang {
  position: absolute;
  top: 26px;
  right: 30px;
  width: 38px;
  height: 32px;
  border: 1px solid #d9d2c7;
  border-radius: 999px;
  background: transparent;
  font-size: 12px;
  font-weight: 700;
  color: #4a453e;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.auth__lang:hover {
  border-color: #ed6d32;
  color: #ed6d32;
  background: rgba(237, 109, 50, 0.06);
}

.auth__lang:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 2px;
}

.auth__card {
  width: min(100%, 396px);
}

.auth__kicker {
  margin: 0 0 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.24em;
  color: #ed6d32;
}

.auth__title {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 32px;
  font-weight: 600;
  line-height: 1.2;
}

.auth__sub {
  margin: 12px 0 0;
  font-size: 13px;
  line-height: 1.75;
  color: #817c74;
}

.auth__form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  margin-top: 30px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field__label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #4a453e;
}

.field input {
  width: 100%;
  height: 46px;
  padding: 0 14px;
  border: 1px solid #d9d2c7;
  border-radius: 10px;
  background: #fdfcfa;
  font-size: 14px;
  color: #171717;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.field input::placeholder {
  color: #a8a29a;
}

.field input:focus {
  outline: none;
  border-color: #ed6d32;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(237, 109, 50, 0.14);
}

.field input:disabled {
  background: #f4f1eb;
  color: #817c74;
}

.field__control {
  position: relative;
  display: block;
}

.field__control input {
  padding-right: 46px;
}

.field__eye {
  position: absolute;
  top: 50%;
  right: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #9a948b;
  cursor: pointer;
  transform: translateY(-50%);
  transition: background-color 0.18s ease, color 0.18s ease;
}

.field__eye:hover {
  background: #f3f0ea;
  color: #171717;
}

.field__eye:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 1px;
}

.field__eye svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.field__captcha {
  display: grid;
  grid-template-columns: 1fr 132px;
  gap: 10px;
}

.captcha {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 46px;
  padding: 0;
  border: 1px solid #d9d2c7;
  border-radius: 10px;
  background: #fff;
  overflow: hidden;
  cursor: pointer;
  font-size: 12px;
  color: #817c74;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.captcha:hover {
  border-color: #ed6d32;
}

.captcha:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 2px;
}

.captcha img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.captcha.is-loading {
  opacity: 0.6;
  cursor: progress;
}

.auth__error {
  margin: -2px 0 0;
  padding: 10px 12px;
  border-radius: 9px;
  background: rgba(192, 57, 43, 0.08);
  font-size: 12.5px;
  line-height: 1.6;
  color: #b3382a;
}

.auth__submit {
  width: 100%;
  height: 48px;
  margin-top: 6px;
  border: 1px solid #ed6d32;
  border-radius: 999px;
  background: #ed6d32;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  cursor: pointer;
  box-shadow: 0 14px 30px rgba(237, 109, 50, 0.24);
  transition: background-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease;
}

.auth__submit:hover:not(:disabled) {
  background: #c84f1d;
  border-color: #c84f1d;
  transform: translateY(-1px);
}

.auth__submit:disabled {
  cursor: default;
  opacity: 0.7;
  box-shadow: none;
}

.auth__submit:focus-visible {
  outline: 3px solid #ffbd9e;
  outline-offset: 3px;
}

.auth__note {
  margin: 20px 0 0;
  font-size: 12px;
  line-height: 1.7;
  color: #9a948b;
}

.auth__back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 22px;
  padding-top: 20px;
  border-top: 1px solid #e6dfd3;
  width: 100%;
  font-size: 12.5px;
  font-weight: 600;
  color: #4a453e;
  transition: color 0.18s ease;
}

.auth__back:hover {
  color: #ed6d32;
}

.auth__back svg {
  width: 16px;
  height: 16px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
}

@media (max-width: 900px) {
  .auth {
    grid-template-columns: 1fr;
  }

  .auth__aside {
    gap: 22px;
    padding: 30px 26px 34px;
  }

  .auth__brand img {
    width: 104px;
  }

  .auth__headline {
    font-size: 26px;
  }

  .auth__desc,
  .auth__foot {
    display: none;
  }

  .auth__main {
    padding: 64px 24px 56px;
  }

  .auth__lang {
    top: 18px;
    right: 20px;
  }
}
</style>
