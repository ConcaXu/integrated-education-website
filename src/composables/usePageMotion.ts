import { nextTick, onBeforeUnmount, onMounted, watch } from "vue";
import { useRoute } from "vue-router";

/**
 * 全站动效引擎（对标 stanford.edu 的电影感节奏）。
 *
 * 挂在 App.vue 上跑一次，路由变化后重新扫描 —— 新增页面不用再改任何代码，
 * 只要结构里出现 h1~h3、卡片、`*-shell` 壳层容器或照片，就会自动获得动效。
 *
 * 两类运动：
 * 1) 进场（一次性）：元素进入视口时播放，播完立刻摘掉状态类，把 transform 交还给元素自身
 *    （各页卡片的悬停上浮、图片放大都靠 transform，若一直挂着动画就会被压住）。
 * 2) 随滚动持续变化（rAF 驱动，写 CSS 自定义属性）：
 *    - 首屏 --mo-hero-y：照片层缓慢下移，形成视差。
 *    - 照片 --mo-s：按滚动进度缓慢收缩（1.06 → 1），全程都在动，而不是播完就定格。
 *    - 深色板块 --mo-tint-y：背景层相对内容反向漂移。
 *
 * 约定：
 * - 只写类与 CSS 变量，不改任何文案、结构与尺寸；纯 CSS 兜底时排版完全一致。
 * - 持续运动用 scale / translate 独立属性，悬停仍用 transform，两者相乘不互相覆盖。
 * - `prefers-reduced-motion: reduce` 时完全不接管（不加类、不挂监听、不起 rAF）。
 */

const OBSERVER_OPTIONS: IntersectionObserverInit = {
  threshold: 0.1,
  rootMargin: "0px 0px -6% 0px",
};

/** 顶部导航与页脚不参与动效 */
const SKIP = "header, footer, nav";

/** 内容壳层：全站统一以 `*-shell` 命名，联系我们页是 `.enq-container` */
const SHELL_SELECTOR = '[class*="-shell"], .enq-container';

/** 首屏候选：各页命名不同，但都以 hero / banner 结尾 */
const HERO_SELECTOR = '[class*="hero"], [class*="banner"]';

/** 交错层数上限：再多也只是拖慢，视觉收益递减 */
const STAGGER_CAP = 5;

/** 单页进场单元上限，防止极端长页产生上千个观察器 */
const UNIT_LIMIT = 220;

/** 需要清理的行内自定义属性，集中一处，防止路由往返后状态残留 */
const INLINE_VARS = [
  "--mo-i",
  "--mo-hero-y",
  "--mo-hero-img",
  "--mo-hero-pos",
  "--mo-hero-size",
  "--mo-tint-y",
  "--mo-s",
  "--mo-y",
];

const clamp01 = (value: number) => (value < 0 ? 0 : value > 1 ? 1 : value);

const reducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 卡片类元素：整体进场，不再往下拆 */
const isCardish = (el: HTMLElement) =>
  el.tagName === "ARTICLE" ||
  el.tagName === "LI" ||
  /card|tile|item|panel|chip|badge|tag/i.test(el.className.toString());

/** 参与动效的子元素：跳过隐藏的（offsetParent 为 null）与显式排除的 */
const visibleChildren = (el: HTMLElement): HTMLElement[] =>
  Array.from(el.children).filter(
    (child): child is HTMLElement =>
      child instanceof HTMLElement &&
      child.offsetParent !== null &&
      !child.classList.contains("mo-skip"),
  );

type MediaTarget = { el: HTMLElement; from: number; to: number };

export function usePageMotion() {
  const route = useRoute();

  let observer: IntersectionObserver | null = null;
  let frame = 0;
  let ticking = false;
  let active = false;
  let scheduled = 0;

  let hero: HTMLElement | null = null;
  let tints: HTMLElement[] = [];
  let medias: MediaTarget[] = [];

  /** 清掉上一轮留下的类与行内变量 */
  const clear = () => {
    active = false;
    observer?.disconnect();
    observer = null;

    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    ticking = false;

    window.removeEventListener("scroll", requestUpdate);
    window.removeEventListener("resize", requestUpdate);

    document
      .querySelectorAll<HTMLElement>(".mo-rv, .mo-in, .mo-media, .mo-hero-layer, .mo-hero-bg")
      .forEach((el) => {
        el.classList.remove(
          "mo-rv",
          "mo-in",
          "mo-mask",
          "mo-card",
          "mo-media",
          "mo-hero-layer",
          "mo-hero-bg",
        );
        INLINE_VARS.forEach((name) => el.style.removeProperty(name));
      });

    hero = null;
    tints = [];
    medias = [];
  };

  /** 找出首屏容器，并给它挑一个可以位移的照片层 */
  const setupHero = (root: HTMLElement) => {
    const candidates = Array.from(
      root.querySelectorAll<HTMLElement>(HERO_SELECTOR),
    ).filter(
      (el) =>
        !el.closest(SKIP) &&
        // 只要最外层那个：父级不再是 hero / banner
        !el.parentElement?.closest(HERO_SELECTOR),
    );

    hero =
      candidates.find((el) => {
        const rect = el.getBoundingClientRect();
        return rect.top < 320 && rect.height > 180;
      }) ?? null;

    if (!hero) return;

    const host = hero;
    const style = getComputedStyle(host);

    // a) 覆盖式图片（初中 / 高中 / 新加坡探索者等页的 __image）
    const layerImg = Array.from(host.querySelectorAll("img")).find((img) => {
      const cs = getComputedStyle(img);
      return (
        (cs.position === "absolute" || cs.position === "fixed") &&
        img.getBoundingClientRect().height > host.offsetHeight * 0.6
      );
    });

    if (layerImg) {
      layerImg.classList.add("mo-hero-layer");
      return;
    }

    // b) 首图写在 hero 自身 background 上（内容页 / 关于 / 产业考察 / 联系我们）
    // 注意：getComputedStyle 返回的是「活」对象，加类之后再读会被读成 none，
    // 必须先把值取出来再改类，否则首图会整块消失。
    const bgImage = style.backgroundImage;
    const bgPosition = style.backgroundPosition;
    const bgSize = style.backgroundSize;

    if (bgImage.includes("url(")) {
      host.classList.add("mo-hero-bg");
      host.style.setProperty("--mo-hero-img", bgImage);
      host.style.setProperty("--mo-hero-pos", bgPosition);
      host.style.setProperty("--mo-hero-size", bgSize);
      return;
    }

    // c) 覆盖式子层带背景图（如关于页的 __bg）
    const layerChild = Array.from(host.children).find((child) => {
      const cs = getComputedStyle(child);
      return (
        cs.position === "absolute" &&
        cs.backgroundImage.includes("url(") &&
        child.getBoundingClientRect().height > host.offsetHeight * 0.5
      );
    }) as HTMLElement | undefined;

    if (layerChild) layerChild.classList.add("mo-hero-layer");
  };

  /**
   * 把一个容器拆成若干「视觉单元」。
   * 网格 / 含标题的布局层继续下钻（逐行、逐格落位）；卡片与叶子元素直接作为单元。
   * 关键：永不把容器自身当成单元，否则整段内容会「一整块」淡入，失去层次。
   */
  const collectIn = (container: HTMLElement, depth: number, out: HTMLElement[]) => {
    if (out.length >= UNIT_LIMIT) return;

    const kids = visibleChildren(container);
    if (!kids.length) return;

    const style = getComputedStyle(container);
    const isGrid = style.display.includes("grid") && kids.length > 1;
    const hasHeading = container.querySelector("h1, h2, h3") !== null;
    const descend = depth < 3 && !isCardish(container) && (isGrid || hasHeading);

    if (!descend) {
      kids.forEach((kid) => out.push(kid));
      return;
    }

    kids.forEach((kid) => {
      if (out.length >= UNIT_LIMIT) return;
      if (isCardish(kid) || /^H[1-3]$/.test(kid.tagName) || !visibleChildren(kid).length) {
        out.push(kid);
        return;
      }
      collectIn(kid, depth + 1, out);
    });
  };

  /** 收集进场单元，按「组」分组以便组内交错 */
  const collectGroups = (root: HTMLElement): HTMLElement[][] => {
    const groups: HTMLElement[][] = [];
    const seen = new Set<HTMLElement>();

    const push = (units: HTMLElement[]) => {
      const list = units.filter((el) => {
        if (!el.isConnected) return false;
        if (seen.has(el)) return false;
        if (el.closest(SKIP)) return false;
        if (el.classList.contains("mo-hero-bg") || el.classList.contains("mo-hero-layer")) return false;
        if (el.getBoundingClientRect().height < 8) return false;
        seen.add(el);
        return true;
      });
      if (list.length) groups.push(list);
    };

    // 1) 首屏：与正文同一套拆法，标题才会走遮罩上推，而不是整块淡入
    if (hero) {
      const units: HTMLElement[] = [];
      collectIn(hero, 0, units);
      push(units);
    }

    // 2) 各板块壳层
    root.querySelectorAll<HTMLElement>(SHELL_SELECTOR).forEach((shell) => {
      if (shell.closest(SKIP)) return;
      if (hero?.contains(shell)) return;
      const units: HTMLElement[] = [];
      collectIn(shell, 0, units);
      push(units);
    });

    return groups;
  };

  /** 给单元挂上初始隐藏态与动画变体 */
  const describe = (el: HTMLElement, index: number) => {
    el.style.setProperty("--mo-i", String(Math.min(index, STAGGER_CAP)));
    el.classList.add("mo-rv");

    if (/^H[1-3]$/.test(el.tagName)) el.classList.add("mo-mask");
    else if (isCardish(el)) el.classList.add("mo-card");
  };

  const play = (el: HTMLElement) => {
    const cleanup = () => {
      el.classList.remove("mo-rv", "mo-in", "mo-mask", "mo-card");
      el.style.removeProperty("--mo-i");
    };

    el.classList.add("mo-in");

    const onEnd = (event: AnimationEvent) => {
      if (event.target !== el) return;
      el.removeEventListener("animationend", onEnd);
      cleanup();
    };
    el.addEventListener("animationend", onEnd);

    // 兜底：元素在动画途中被隐藏时 animationend 不会派发
    window.setTimeout(cleanup, 2600);
  };

  /** 照片：只在「父级会裁切」时才做滚动收缩，否则缩放会溢出到版面外 */
  const setupMedia = (root: HTMLElement) => {
    medias = [];

    root.querySelectorAll<HTMLElement>("img").forEach((img) => {
      if (img.closest(SKIP)) return;
      if (hero?.contains(img)) return;
      if (img.classList.contains("mo-hero-layer")) return;

      const parent = img.parentElement;
      if (!parent) return;

      const overflow = getComputedStyle(parent).overflow;
      if (!/hidden|clip/.test(overflow)) return;
      if (img.getBoundingClientRect().height < 120) return;

      img.classList.add("mo-media");
      medias.push({ el: img, from: 1.06, to: 1 });
    });
  };

  /** 每帧按滚动位置刷新持续型动效，只算视口附近的元素 */
  const updateFrame = () => {
    ticking = false;
    if (!active) return;

    const viewport = window.innerHeight || 1;

    if (hero) {
      const rect = hero.getBoundingClientRect();
      if (rect.bottom > -160) {
        const progress = clamp01(-rect.top / (rect.height || 1));
        const amplitude = Math.min(52, Math.max(16, rect.height * 0.08));
        hero.style.setProperty("--mo-hero-y", `${(progress * amplitude).toFixed(1)}px`);
      }
    }

    tints.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewport + 200) return;
      const progress = clamp01((viewport - rect.top) / (viewport + rect.height));
      el.style.setProperty("--mo-tint-y", `${((progress - 0.5) * -34).toFixed(1)}px`);
    });

    medias.forEach(({ el, from, to }) => {
      const rect = el.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > viewport + 200) return;
      const progress = clamp01((viewport - rect.top) / (viewport + rect.height));
      el.style.setProperty("--mo-s", (to + (from - to) * (1 - progress)).toFixed(3));
    });
  };

  function requestUpdate() {
    if (!active || ticking) return;
    ticking = true;
    frame = requestAnimationFrame(updateFrame);
  }

  const run = async () => {
    clear();
    if (reducedMotion()) return;
    // 后台登录 / 后台首页是独立布局，不参与全站进场动效（避免遮挡表单与首屏内容）
    if (route.meta.layout === "bare") return;

    await nextTick();

    const root = document.querySelector<HTMLElement>("main") ?? document.body;
    if (!root) return;

    active = true;

    setupHero(root);

    const groups = collectGroups(root);
    const units: HTMLElement[] = [];
    groups.forEach((group) => group.forEach((el, index) => {
      describe(el, index);
      units.push(el);
    }));

    if (units.length) {
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          observer?.unobserve(entry.target);
          play(entry.target as HTMLElement);
        });
      }, OBSERVER_OPTIONS);

      // 先让隐藏态落地，再挂观察器，进场动画才会从 0 开始
      void root.offsetHeight;
      units.forEach((el) => observer?.observe(el));
    }

    tints = Array.from(root.querySelectorAll<HTMLElement>(".portal-section--tint"));
    setupMedia(root);

    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate, { passive: true });
    requestUpdate();
  };

  const schedule = () => {
    window.clearTimeout(scheduled);
    // 等异步路由组件挂载完成、首帧落地后再扫，避免扫到上一页的 DOM
    scheduled = window.setTimeout(() => {
      requestAnimationFrame(() => requestAnimationFrame(() => void run()));
    }, 40);
  };

  onMounted(schedule);

  watch(() => route.fullPath, schedule);

  onBeforeUnmount(() => {
    window.clearTimeout(scheduled);
    clear();
  });
}
