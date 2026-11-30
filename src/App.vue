<template>
  <div>
    <AppHeader />
    <main>
      <router-view></router-view>
    </main>
    <AppFooter />
    <!-- 登录弹窗全局挂载：任意位置调用 useAuth().openLogin() 都能唤起 -->
    <LoginModal />
  </div>
</template>

<script lang="ts" setup>
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import LoginModal from '@/components/LoginModal.vue'
import { usePageMotion } from '@/composables/usePageMotion'

// 全站动效：挂在根组件上跑一次，路由切换后自动重扫，各页面无需单独接入
usePageMotion()
</script>

<style lang="scss">
/* 非首页的内容需要 padding-top 避开 fixed header */
main > *:not(.hero-section-wrapper) {
  /* 由各页面自行处理 */
}
</style>
