<!--
  详情页各模块底部的「返回顶部 / Back to Top Page」按钮。

  设计说明：
  - 全站详情页（新加坡探索系列、初中、高中、China Unlocked、学习系列、中国产业考察）
    此前各自在 <style scoped> 里复制了一份 .back-to-menu 样式，规格虽接近但存在
    padding / 字重 / 焦点色 / 圆角等细节差异，且中国产业考察项目页完全缺失该按钮。
    这里统一抽成组件，规格沿用原 .back-to-menu：橙色胶囊 + ↑ 箭头 + 中英双语。
  - 各页面的 <style scoped> 无法跨组件生效，因此按钮样式必须随组件一起走。
  - 默认滚动到页面顶部的主题菜单锚点（如 #theme-menu），可通过 target 覆盖。
-->
<template>
  <div class="back-to-top" :class="{ 'back-to-top--flush': flush }">
    <button
      type="button"
      class="back-to-menu"
      :aria-label="isEn ? 'Back to Top Page' : '返回顶部'"
      @click="handleClick"
    >
      <span class="back-to-menu__arrow" aria-hidden="true">↑</span>
      <span>{{ label ?? (isEn ? "Back to Top Page" : "返回顶部") }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "@/composables/useI18n";

const props = withDefaults(
  defineProps<{
    /** 滚动目标元素 id；显式传 null 表示直接回到页面最顶端 */
    target?: string | null;
    /** 自定义文案；不传则按当前语言使用「返回顶部 / Back to Top Page」 */
    label?: string;
    /** 去掉顶部留白（用于紧贴内容块的场景） */
    flush?: boolean;
  }>(),
  { target: "theme-menu", label: undefined, flush: false },
);

const { lang } = useI18n();
const isEn = computed(() => lang.value === "en");

const handleClick = () => {
  if (props.target) {
    const el = document.getElementById(props.target);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      window.history.replaceState(null, "", `#${props.target}`);
      return;
    }
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
  window.history.replaceState(null, "", window.location.pathname);
};
</script>

<style scoped>
.back-to-top {
  display: flex;
  justify-content: center;
  margin-top: 42px;
}

.back-to-top--flush {
  margin-top: 0;
}

.back-to-menu {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 15px 32px;
  border: 1px solid #ed6d32;
  border-radius: 999px;
  background: #ed6d32;
  color: #fff;
  font-family: "DM Sans", Arial, sans-serif;
  font-size: 14px;
  font-weight: 700;
  line-height: 1;
  letter-spacing: 0.06em;
  white-space: nowrap;
  cursor: pointer;
  box-shadow: 0 14px 32px rgba(237, 109, 50, 0.28);
  transition:
    background-color 0.22s ease,
    box-shadow 0.22s ease,
    transform 0.22s ease;
}

.back-to-menu:hover {
  background: #c84f1d;
  box-shadow: 0 18px 38px rgba(237, 109, 50, 0.36);
  transform: translateY(-2px);
}

.back-to-menu:active {
  transform: translateY(0);
}

.back-to-menu:focus-visible {
  outline: 3px solid #ffbd9e;
  outline-offset: 3px;
}

.back-to-menu__arrow {
  font-size: 15px;
  line-height: 1;
}

@media (max-width: 760px) {
  .back-to-top {
    margin-top: 30px;
  }
  .back-to-menu {
    width: 100%;
    padding: 15px 20px;
  }
}
</style>
