<!--
  登录弹窗（全局，由 App.vue 渲染）。

  设计说明：
  - 由 useAuth().loginOpen 控制显隐，页面任何位置调用 openLogin() 即可唤起，
    不受 header 层叠上下文限制。
  - 站点没有 element-plus 的全局注册，弹窗用原生模板 + scoped 样式实现，
    视觉沿用站点 token：DM Sans 正文、橙色主按钮（#ed6d32）、暖灰描边。
  - 演示阶段账号密码在 useAuth 内做本地校验，弹窗底部给出提示，接入真实接口后删除。
-->
<template>
  <Teleport to="body">
    <Transition name="login-pop">
      <div
        v-if="loginOpen"
        class="login-overlay"
        role="presentation"
        @click.self="handleOverlayClick"
      >
        <div
          ref="panelRef"
          class="login-panel"
          role="dialog"
          aria-modal="true"
          aria-labelledby="login-title"
        >
          <button
            type="button"
            class="login-close"
            :aria-label="isEn ? 'Close' : '关闭'"
            @click="closeLogin"
          >
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>

          <p class="login-eyebrow">APIMTC</p>
          <h2 id="login-title" class="login-title">{{ isEn ? "Sign in" : "登录" }}</h2>
          <p class="login-sub">
            {{
              isEn
                ? "Sign in to open the admin console."
                : "登录后可使用网站管理后台。"
            }}
          </p>

          <form class="login-form" novalidate @submit.prevent="handleSubmit">
            <label class="login-field">
              <span class="login-field__label">{{ isEn ? "Account" : "账号" }}</span>
              <input
                ref="accountRef"
                v-model.trim="account"
                type="text"
                autocomplete="username"
                :placeholder="isEn ? 'Your account' : '请输入账号'"
                :aria-invalid="!!error"
                @input="error = ''"
              />
            </label>

            <label class="login-field">
              <span class="login-field__label">{{ isEn ? "Password" : "密码" }}</span>
              <span class="login-field__control">
                <input
                  v-model="password"
                  :type="passwordVisible ? 'text' : 'password'"
                  autocomplete="current-password"
                  :placeholder="isEn ? 'Your password' : '请输入密码'"
                  :aria-invalid="!!error"
                  @input="error = ''"
                />
                <button
                  type="button"
                  class="login-eye"
                  :aria-label="passwordVisible ? (isEn ? 'Hide password' : '隐藏密码') : (isEn ? 'Show password' : '显示密码')"
                  @click="passwordVisible = !passwordVisible"
                >
                  <!-- 未显示密码时给「睁眼」图标（点击可查看），已显示时给带斜线的「闭眼」图标 -->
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

            <p v-if="error" class="login-error" role="alert">{{ error }}</p>

            <button class="login-submit" type="submit" :disabled="submitting">
              {{ submitting ? (isEn ? "Signing in…" : "登录中…") : isEn ? "Sign in" : "登录" }}
            </button>
          </form>

          <p class="login-hint">
            {{ isEn ? "Demo account: admin / apimtc2026" : "演示账号：admin / apimtc2026" }}
          </p>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from "vue";
import { useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import { useI18n } from "@/composables/useI18n";

const router = useRouter();
const { lang } = useI18n();
const isEn = computed(() => lang.value === "en");

const { loginOpen, pendingAdminRedirect, login, closeLogin } = useAuth();

const panelRef = ref<HTMLElement | null>(null);
const accountRef = ref<HTMLInputElement | null>(null);
const account = ref("");
const password = ref("");
const passwordVisible = ref(false);
const submitting = ref(false);
const error = ref("");

const resetForm = () => {
  account.value = "";
  password.value = "";
  passwordVisible.value = false;
  error.value = "";
  submitting.value = false;
};

const handleOverlayClick = () => {
  if (submitting.value) return;
  closeLogin();
};

const handleSubmit = async () => {
  if (submitting.value) return;

  if (!account.value || !password.value) {
    error.value = isEn.value
      ? "Please enter your account and password"
      : "请填写账号和密码";
    return;
  }

  submitting.value = true;
  error.value = "";

  const result = await login(account.value, password.value);
  submitting.value = false;

  if (!result.ok) {
    error.value = result.message ?? (isEn.value ? "Sign in failed" : "登录失败");
    return;
  }

  const goAdmin = pendingAdminRedirect.value;
  resetForm();
  closeLogin();

  // 登录态是响应式的，留在当前页时无需跳转，头像与菜单会自动更新
  if (goAdmin) {
    router.push("/admin");
  }
};

const onKeydown = (event: KeyboardEvent) => {
  if (event.key === "Escape") {
    if (submitting.value) return;
    closeLogin();
    return;
  }
  if (event.key !== "Tab" || !panelRef.value) return;

  const focusable = panelRef.value.querySelectorAll<HTMLElement>(
    'button:not([disabled]), input:not([disabled]), a[href]',
  );
  if (!focusable.length) return;

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (event.shiftKey && (active === first || !panelRef.value.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
};

watch(loginOpen, async (open) => {
  if (open) {
    resetForm();
    document.addEventListener("keydown", onKeydown);
    document.body.style.overflow = "hidden";
    await nextTick();
    accountRef.value?.focus();
  } else {
    document.removeEventListener("keydown", onKeydown);
    document.body.style.overflow = "";
  }
});

onBeforeUnmount(() => {
  document.removeEventListener("keydown", onKeydown);
  document.body.style.overflow = "";
});
</script>

<style scoped>
.login-overlay {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(17, 17, 17, 0.52);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.login-panel {
  position: relative;
  width: min(100%, 420px);
  padding: 38px 34px 30px;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 30px 80px rgba(15, 15, 15, 0.28);
  font-family: "DM Sans", Arial, sans-serif;
  color: #171717;
}

.login-close {
  position: absolute;
  top: 14px;
  right: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #9a948b;
  cursor: pointer;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.login-close:hover {
  background: #f3f0ea;
  color: #171717;
}

.login-close:focus-visible {
  outline: 3px solid #ffbd9e;
  outline-offset: 2px;
}

.login-close svg {
  width: 14px;
  height: 14px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.8;
  stroke-linecap: round;
}

.login-eyebrow {
  margin: 0 0 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.26em;
  color: #ed6d32;
}

.login-title {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 30px;
  font-weight: 600;
  line-height: 1.2;
  letter-spacing: 0.01em;
}

.login-sub {
  margin: 10px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: #817c74;
}

.login-form {
  margin-top: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.login-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.login-field__label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: #4a453e;
}

.login-field input {
  width: 100%;
  height: 44px;
  padding: 0 14px;
  border: 1px solid #d9d2c7;
  border-radius: 10px;
  background: #fdfcfa;
  font-size: 14px;
  color: #171717;
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.login-field input::placeholder {
  color: #a8a29a;
}

.login-field input:focus {
  outline: none;
  border-color: #ed6d32;
  background: #fff;
  box-shadow: 0 0 0 3px rgba(237, 109, 50, 0.14);
}

.login-field__control {
  position: relative;
  display: block;
}

.login-field__control input {
  padding-right: 44px;
}

.login-eye {
  position: absolute;
  top: 50%;
  right: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #9a948b;
  cursor: pointer;
  transform: translateY(-50%);
}

.login-eye:hover {
  color: #171717;
  background: #f3f0ea;
}

.login-eye:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 1px;
}

.login-eye svg {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.login-error {
  margin: -4px 0 0;
  font-size: 12.5px;
  line-height: 1.6;
  color: #c0392b;
}

.login-submit {
  width: 100%;
  height: 46px;
  margin-top: 4px;
  border: 1px solid #ed6d32;
  border-radius: 999px;
  background: #ed6d32;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.05em;
  cursor: pointer;
  box-shadow: 0 14px 30px rgba(237, 109, 50, 0.26);
  transition: background-color 0.22s ease, box-shadow 0.22s ease, transform 0.22s ease;
}

.login-submit:hover:not(:disabled) {
  background: #c84f1d;
  box-shadow: 0 18px 34px rgba(237, 109, 50, 0.34);
  transform: translateY(-1px);
}

.login-submit:disabled {
  cursor: default;
  opacity: 0.72;
  box-shadow: none;
}

.login-submit:focus-visible {
  outline: 3px solid #ffbd9e;
  outline-offset: 3px;
}

.login-hint {
  margin: 18px 0 0;
  padding-top: 16px;
  border-top: 1px solid #eee8dd;
  font-size: 11.5px;
  letter-spacing: 0.02em;
  color: #a8a29a;
  text-align: center;
}

.login-pop-enter-active,
.login-pop-leave-active {
  transition: opacity 0.24s ease;
}

.login-pop-enter-active .login-panel,
.login-pop-leave-active .login-panel {
  transition: transform 0.28s cubic-bezier(0.22, 0.68, 0.32, 1), opacity 0.24s ease;
}

.login-pop-enter-from,
.login-pop-leave-to {
  opacity: 0;
}

.login-pop-enter-from .login-panel,
.login-pop-leave-to .login-panel {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}

@media (max-width: 480px) {
  .login-panel {
    padding: 32px 22px 24px;
    border-radius: 16px;
  }

  .login-title {
    font-size: 26px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .login-pop-enter-active,
  .login-pop-leave-active,
  .login-pop-enter-active .login-panel,
  .login-pop-leave-active .login-panel {
    transition-duration: 0.01ms;
  }
}
</style>
