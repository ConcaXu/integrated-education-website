<!--
  导航栏右侧的账号头像 + 下拉菜单。

  设计说明：
  - 头像为深色圆形（未登录显示首字母 A），右侧带下拉箭头，与设计稿一致。
  - 下拉菜单固定三项：登录 / 管理后台 / 退出登录，不额外增加其他入口。
  - 登录态由 useAuth 提供：已登录时「登录」置灰，未登录时「退出登录」置灰；
    「管理后台」始终可点，未登录会先唤起登录弹窗，登录成功后直接进入后台。
  - 未使用 element-plus（项目未全局注册），下拉与动画均为原生实现。
-->
<template>
  <div ref="rootRef" class="account" :class="{ 'account--open': open }">
    <button
      ref="triggerRef"
      type="button"
      class="account__trigger"
      aria-haspopup="menu"
      :aria-expanded="open"
      :aria-label="isEn ? 'Account menu' : '账号菜单'"
      @click="toggle"
      @keydown.down.prevent="openMenu(true)"
    >
      <span class="account__avatar" aria-hidden="true">{{ initial }}</span>
      <svg class="account__chevron" viewBox="0 0 12 8" aria-hidden="true">
        <path d="M1.2 1.6 6 6.4l4.8-4.8" />
      </svg>
    </button>

    <Transition name="account-pop">
      <div v-if="open" class="account__menu" role="menu" aria-label="Account">
        <button
          type="button"
          role="menuitem"
          class="account__item"
          :class="{ 'is-muted': isLoggedIn }"
          :aria-disabled="isLoggedIn"
          @click="handleLogin"
        >
          <svg class="account__icon" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12.5 3.5H15a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 15 16.5h-2.5" />
            <path d="M8.5 13.5 12 10 8.5 6.5" />
            <path d="M12 10H3.5" />
          </svg>
          <span>{{ isEn ? "Log in" : "登录" }}</span>
        </button>

        <button
          type="button"
          role="menuitem"
          class="account__item"
          @click="handleAdmin"
        >
          <svg class="account__icon" viewBox="0 0 20 20" aria-hidden="true">
            <rect x="3" y="3.5" width="14" height="13" rx="2" />
            <path d="M3 8h14" />
            <path d="M7.5 11.5h5" />
          </svg>
          <span>{{ isEn ? "Admin console" : "管理后台" }}</span>
        </button>

        <button
          type="button"
          role="menuitem"
          class="account__item"
          :class="{ 'is-muted': !isLoggedIn }"
          :aria-disabled="!isLoggedIn"
          @click="handleLogout"
        >
          <svg class="account__icon" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7.5 3.5H5A1.5 1.5 0 0 0 3.5 5v10A1.5 1.5 0 0 0 5 16.5h2.5" />
            <path d="M11.5 13.5 15 10l-3.5-3.5" />
            <path d="M15 10H7" />
          </svg>
          <span>{{ isEn ? "Log out" : "退出登录" }}</span>
        </button>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import { useI18n } from "@/composables/useI18n";

const router = useRouter();
const route = useRoute();
const { lang } = useI18n();
const isEn = computed(() => lang.value === "en");

const { user, isLoggedIn, logout, openLogin } = useAuth();

const rootRef = ref<HTMLElement | null>(null);
const triggerRef = ref<HTMLButtonElement | null>(null);
const open = ref(false);

/** 未登录时显示 A（与设计稿一致），登录后显示账号首字母 */
const initial = computed(() => {
  const source = user.value?.displayName || user.value?.account || "A";
  return source.charAt(0).toUpperCase();
});

const toggle = () => {
  open.value = !open.value;
};

const openMenu = async (focusFirst = false) => {
  open.value = true;
  if (!focusFirst) return;
  await nextTick();
  rootRef.value?.querySelector<HTMLElement>(".account__item")?.focus();
};

const closeMenu = () => {
  open.value = false;
};

const handleLogin = () => {
  closeMenu();
  if (isLoggedIn.value) return;
  openLogin();
};

const handleAdmin = () => {
  closeMenu();
  if (!isLoggedIn.value) {
    openLogin({ redirectToAdmin: true });
    return;
  }
  if (route.path !== "/admin") router.push("/admin");
};

const handleLogout = () => {
  closeMenu();
  if (!isLoggedIn.value) return;
  logout();
  if (route.path === "/admin") router.push("/");
};

const onDocumentPointerDown = (event: PointerEvent) => {
  if (!open.value) return;
  if (rootRef.value?.contains(event.target as Node)) return;
  closeMenu();
};

const onDocumentKeydown = (event: KeyboardEvent) => {
  if (!open.value) return;
  if (event.key === "Escape") {
    closeMenu();
    triggerRef.value?.focus();
  }
};

onMounted(() => {
  document.addEventListener("pointerdown", onDocumentPointerDown);
  document.addEventListener("keydown", onDocumentKeydown);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", onDocumentPointerDown);
  document.removeEventListener("keydown", onDocumentKeydown);
});

watch(() => route.fullPath, closeMenu);
</script>

<style scoped>
.account {
  position: relative;
  display: flex;
  align-items: center;
}

.account__trigger {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 2px;
  border: 0;
  background: none;
  cursor: pointer;
  color: #6f6a63;
}

.account__trigger:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 3px;
  border-radius: 999px;
}

.account__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #1b1b1b;
  color: #fff;
  font-family: "DM Sans", Arial, sans-serif;
  font-size: 17px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.02em;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.account__trigger:hover .account__avatar {
  background: #333;
  box-shadow: 0 6px 16px rgba(23, 23, 23, 0.22);
}

.account__chevron {
  width: 11px;
  height: 8px;
  fill: none;
  stroke: #8a847c;
  stroke-width: 1.6;
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: transform 0.22s ease, stroke 0.2s ease;
  transform-origin: center;
}

.account__trigger:hover .account__chevron {
  stroke: #171717;
}

.account--open .account__chevron {
  transform: rotate(180deg);
}

.account__menu {
  position: absolute;
  top: calc(100% + 12px);
  right: 0;
  z-index: 60;
  min-width: 186px;
  padding: 7px;
  border: 1px solid #eae4d9;
  border-radius: 14px;
  background: #fff;
  box-shadow: 0 22px 48px rgba(23, 23, 23, 0.16), 0 2px 6px rgba(23, 23, 23, 0.05);
}

.account__item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 11px 12px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: #2b2723;
  font-family: "DM Sans", Arial, sans-serif;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.02em;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 0.18s ease, color 0.18s ease;
}

.account__item:hover {
  background: #f6f2ea;
  color: #171717;
}

.account__item:focus-visible {
  outline: none;
  background: #f6f2ea;
  box-shadow: inset 0 0 0 2px #ffbd9e;
}

.account__item.is-muted {
  color: #b8b1a7;
  cursor: default;
}

.account__item.is-muted:hover {
  background: transparent;
  color: #b8b1a7;
}

.account__icon {
  width: 16px;
  height: 16px;
  flex: none;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.account-pop-enter-active,
.account-pop-leave-active {
  transition: opacity 0.18s ease, transform 0.18s ease;
}

.account-pop-enter-from,
.account-pop-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 900px) {
  .account__avatar {
    width: 36px;
    height: 36px;
    font-size: 15px;
  }

  .account__menu {
    min-width: 168px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .account-pop-enter-active,
  .account-pop-leave-active {
    transition-duration: 0.01ms;
  }
}
</style>
