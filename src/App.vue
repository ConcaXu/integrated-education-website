<template>
  <div>
    <AppHeader v-if="!isBareLayout" />
    <main>
      <router-view></router-view>
    </main>
    <AppFooter v-if="!isBareLayout" />
  </div>
</template>

<script lang="ts" setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import AppHeader from '@/components/AppHeader.vue'
import AppFooter from '@/components/AppFooter.vue'
import { usePageMotion } from '@/composables/usePageMotion'

const route = useRoute()

/** 后台登录 / 后台首页使用独立布局，不渲染站点 header、footer */
const isBareLayout = computed(() => route.meta.layout === 'bare')

// 全站动效：挂在根组件上跑一次，路由切换后自动重扫，各页面无需单独接入
usePageMotion()
</script>

<style lang="scss">
/* 非首页的内容需要 padding-top 避开 fixed header */
main > *:not(.hero-section-wrapper) {
  /* 由各页面自行处理 */
}
</style>
