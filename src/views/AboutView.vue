<!-- 关于 APIMTC：内容严格按《About APIMTC(1).docx》重写，中英文分栏对应 -->
<template>
  <div class="about-page">
    <!-- 首屏 -->
    <section class="ab-hero">
      <div
        class="ab-hero__bg"
        :style="{ backgroundImage: `url(${aboutHero})` }"
        aria-hidden="true"
      ></div>
      <div class="ab-shell ab-hero__inner">
        <p class="ab-hero__eyebrow">
          {{ t('新加坡 · 成都 · 世界', 'SINGAPORE · CHENGDU · THE WORLD') }}
        </p>
        <h1>{{ t('关于 APIMTC', 'ABOUT APIMTC') }}</h1>
        <p class="ab-hero__tagline">
          {{
            t(
              '连接人才 · 教育 · 产业 · 机遇',
              'CONNECTING PEOPLE · EDUCATION · INDUSTRY · OPPORTUNITY',
            )
          }}
        </p>
        <div class="ab-hero__rule" aria-hidden="true"></div>
        <p class="ab-hero__lead">
          {{
            t(
              'APIMTC 是一家立足新加坡的国际化平台，连接教育、人才流动、MICE、商务与产业，促进新加坡、中国及全球市场之间的交流与合作。',
              'APIMTC is a Singapore-based international platform connecting education, mobility, MICE, business and industry across Singapore, China and the world.',
            )
          }}
        </p>
        <p class="ab-hero__lead ab-hero__lead--soft">
          {{
            t(
              '凭借在旅游、目的地管理及 MICE 领域积累的经验，APIMTC 不断拓展国际业务，发展成为提供定制化国际项目的平台，涵盖教育考察与研学、企业活动、商务代表团接待及产业标杆考察等。',
              'With roots in travel, destination management and MICE, APIMTC has evolved into a broader platform delivering customised international programmes — from education and study tours to corporate events, business delegations and industry benchmarking journeys.',
            )
          }}
        </p>
      </div>
    </section>

    <!-- 01 · 立足新加坡 / Singapore is our home -->
    <section class="ab-section ab-section--soft">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">01</span>
          <div>
            <h2>{{ t('立足新加坡，连接世界', 'SINGAPORE IS OUR HOME') }}</h2>
          </div>
        </header>
        <div class="ab-split">
          <figure class="ab-figure">
            <img
              :src="home01"
              :alt="t('新加坡城市与国际连接场景', 'Singapore skyline and international connections')"
              loading="lazy"
            />
          </figure>
          <div class="ab-split__copy">
            <p class="ab-kicker">{{ t('从新加坡出发', 'From Singapore') }}</p>
            <h3>
              {{ t('新加坡 — 我们的根基', 'FROM SINGAPORE, CONNECTING THE WORLD') }}
            </h3>
            <p>
              {{
                t(
                  '新加坡是 APIMTC 的总部所在地，也是项目设计、本地执行与国际协调的重要基地。',
                  'Singapore is APIMTC’s headquarters and the base for programme design, local delivery and international coordination.',
                )
              }}
            </p>
            <p>
              {{
                t(
                  '从新加坡出发，我们连接中国、亚洲及世界，推动教育、产业、商务及国际交流。',
                  'From Singapore, we connect China, Asia and the world, facilitating cross-border engagement in education, business, industry and international exchange.',
                )
              }}
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- 01b · 成都：我们的中国门户（中文版） -->
    <section v-if="isZh" class="ab-section ab-section--tight">
      <div class="ab-shell">
        <article class="ab-gateway">
          <p class="ab-gateway__loc">中国 · 成都</p>
          <h3>成都 — 我们的中国门户</h3>
          <p class="ab-gateway__brand">API EduVoyage（亚太国际智航）</p>
          <p class="ab-gateway__text">
            API EduVoyage 是 APIMTC 在中国的业务平台，连接中国、新加坡及国际市场，推动教育、人才流动、MICE
            与商务领域的跨境合作。
          </p>
        </article>
      </div>
    </section>

    <!-- 01c · 全球合作网络（中文版） -->
    <section v-if="isZh" class="ab-section ab-section--soft">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">02</span>
          <div>
            <h2>全球合作网络</h2>
          </div>
        </header>
        <p class="ab-lead">通过国际合作伙伴网络，我们与以下市场建立联系：</p>
        <ul class="ab-chips">
          <li v-for="m in markets" :key="m">{{ m }}</li>
        </ul>
        <p class="ab-body">
          我们通过合作伙伴连接不同国家和地区的学校、大学、教育机构、企业及其他组织，拓展国际项目与合作机会。
        </p>
      </div>
    </section>

    <!-- 02 · From MICE & travel to education & mobility（英文版） -->
    <section v-if="isEn" class="ab-section">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">02</span>
          <div>
            <h2>FROM MICE &amp; TRAVEL TO EDUCATION &amp; MOBILITY</h2>
          </div>
        </header>
        <div class="ab-story">
          <article class="ab-story__item">
            <h3>AN EVOLVING INTERNATIONAL PLATFORM</h3>
            <p>
              With experience in travel, destination management and MICE, APIMTC continues to
              expand its international activities, bringing together education, mobility,
              corporate programmes and business engagement.
            </p>
          </article>
          <article class="ab-story__item">
            <h3>TODAY, WE CONNECT:</h3>
            <ul class="ab-chips">
              <li v-for="item in connectItems" :key="item">{{ item }}</li>
            </ul>
            <p>
              Through customised programmes and international partnerships, we create
              opportunities for learning, professional engagement, industry exploration and
              cross-border collaboration.
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- 03 · 我们的业务 / Our business -->
    <section class="ab-section">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">03</span>
          <div>
            <h2>{{ t('我们的业务', 'OUR BUSINESS') }}</h2>
          </div>
        </header>
        <div class="ab-cards">
          <article
            v-for="item in business"
            :key="item.title"
            class="ab-card"
            :style="{ '--tone': item.tone }"
          >
            <p class="ab-card__n">{{ item.n }}</p>
            <h3>{{ item.title }}</h3>
            <p class="ab-card__text">{{ item.text }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- 04 · 经验，连接更多可能 / Experience that connects -->
    <section class="ab-stats">
      <div class="ab-shell">
        <header class="ab-head ab-head--light">
          <span class="ab-head__num">04</span>
          <div>
            <h2>{{ t('经验，连接更多可能', 'EXPERIENCE THAT CONNECTS') }}</h2>
          </div>
        </header>
        <div class="ab-stats__grid">
          <div class="ab-stats__hero">
            <p class="ab-stats__big" :class="{ 'ab-stats__big--cn': isZh }">
              {{ t('每年 3,000+ 名', '3,000+') }}
            </p>
            <p class="ab-stats__label">
              {{ t('教育考察与研学项目参与者*', 'Education and study-tour participants annually*') }}
            </p>
          </div>
          <div class="ab-stats__detail">
            <div class="ab-bar" aria-hidden="true">
              <span class="ab-bar__a" style="width: 50%"></span>
              <span class="ab-bar__b" style="width: 30%"></span>
              <span class="ab-bar__c" style="width: 20%"></span>
            </div>
            <ul class="ab-segs">
              <li v-for="seg in segments" :key="seg.pct">
                <span class="ab-seg__dot" :style="{ background: seg.tone }" aria-hidden="true"></span>
                <span class="ab-seg__pct">{{ seg.pct }}</span>
                <span class="ab-seg__label">{{ seg.label }}</span>
              </li>
            </ul>
            <p class="ab-stats__note">
              {{
                t(
                  '*年度数据会因项目数量及业务组合而有所变化。',
                  '*Annual figures are subject to project volume and programme mix.',
                )
              }}
            </p>
          </div>
        </div>
        <p class="ab-stats__closing">
          {{
            t(
              '我们的项目服务对象涵盖来自中国及其他国际市场的教育团体、企业及商务代表团。通过不同类型的国际项目，我们将教育、企业、产业及商务交流相互连接。',
              'Our experience spans education groups, corporations and business delegations from China and international markets.',
            )
          }}
        </p>
      </div>
    </section>

    <!-- 05 · 我们的品牌架构 / Our brand architecture -->
    <section class="ab-section">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">05</span>
          <div>
            <h2>{{ t('我们的品牌架构', 'OUR BRAND ARCHITECTURE') }}</h2>
          </div>
        </header>
        <div class="ab-brand">
          <template v-for="(brand, index) in brands" :key="brand.name">
            <article class="ab-brand__card">
              <img :src="brand.image" :alt="brand.alt" loading="lazy" />
              <div class="ab-brand__body">
                <h3 class="ab-brand__name">{{ brand.name }}</h3>
                <p v-if="brand.sub" class="ab-brand__sub">{{ brand.sub }}</p>
                <p v-if="brand.loc" class="ab-brand__loc">{{ brand.loc }}</p>
                <p class="ab-brand__desc">{{ brand.desc }}</p>
                <p class="ab-brand__tags">{{ brand.tags }}</p>
              </div>
            </article>
            <span
              v-if="index < brands.length - 1"
              class="ab-brand__arrow"
              aria-hidden="true"
              >↓</span
            >
          </template>
        </div>
      </div>
    </section>

    <!-- 06 · 双向国际连接 / Two-way international connections -->
    <section class="ab-section ab-section--soft">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">06</span>
          <div>
            <h2>{{ t('双向国际连接', 'TWO-WAY INTERNATIONAL CONNECTIONS') }}</h2>
          </div>
        </header>
        <div class="ab-two">
          <article class="ab-way">
            <h3>{{ t('新加坡 → 中国及世界', 'SINGAPORE → CHINA & THE WORLD') }}</h3>
            <p class="ab-way__tags">
              {{
                t(
                  '教育 · 商务 · 产业 · MICE · 国际交流',
                  'International learning · Student exchange · Skills immersion · Corporate visits · Industry engagement · Business collaboration · MICE',
                )
              }}
            </p>
            <p v-if="isZh" class="ab-way__desc">
              包括国际学习、学生交流、技能沉浸式学习、企业考察、产业交流及商务合作。
            </p>
          </article>
          <article class="ab-way ab-way--reverse">
            <h3>{{ t('中国及世界 → 新加坡', 'CHINA & THE WORLD → SINGAPORE') }}</h3>
            <p class="ab-way__tags">
              {{
                t(
                  '教育项目 · 企业活动 · 标杆考察 · 商务代表团 · MICE',
                  'Education programmes · Corporate events · Benchmarking journeys · Business delegations · Industry experiences · MICE',
                )
              }}
            </p>
            <p v-if="isZh" class="ab-way__desc">
              通过新加坡的教育、产业、企业及国际商务环境，为海外团体提供学习、交流、考察与合作的平台。
            </p>
          </article>
        </div>
        <p v-if="isEn" class="ab-body ab-body--center">
          We facilitate two-way engagement, connecting people and organisations through
          structured learning, professional exchange and meaningful international experiences.
        </p>
      </div>
    </section>

    <!-- 07 · 整合资源，落实执行 / Built to deliver -->
    <section class="ab-section">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">07</span>
          <div>
            <h2>{{ t('整合资源，落实执行', 'BUILT TO DELIVER') }}</h2>
          </div>
        </header>
        <p class="ab-lead">
          {{
            t(
              'APIMTC 结合新加坡的专业团队，以及广泛的本地合作网络，涵盖专业导游、交通服务、活动场地、活动制作团队及其他项目执行伙伴。',
              'APIMTC combines a dedicated Singapore team with an extensive local partner network spanning professional guides, transport providers, venues, event-production specialists and other programme delivery partners.',
            )
          }}
        </p>
        <div class="ab-tiles">
          <article v-for="(tile, i) in highlights" :key="tile" class="ab-tile">
            <span class="ab-tile__n">{{ String(i + 1).padStart(2, '0') }}</span>
            <strong>{{ tile }}</strong>
          </article>
        </div>
        <p class="ab-body">
          {{
            t(
              '凭借专业团队与合作伙伴网络，我们能够根据不同团体的需求，协调所需资源，提供定制化项目设计、现场执行及国际协调服务。',
              'Through our team and partners, we coordinate the resources needed to design and deliver customised programmes, from planning and preparation to on-site execution and international coordination.',
            )
          }}
        </p>
        <blockquote class="ab-quote">
          <p>{{ t('我们不只是安排一次访问。', 'We do not simply arrange a visit.') }}</p>
          <p>
            {{
              t(
                '我们设计并执行有意义的国际体验，连接人才、城市、教育、产业与机遇。',
                'We design and deliver experiences that connect people, places, education, industry and opportunity.',
              )
            }}
          </p>
        </blockquote>
      </div>
    </section>

    <!-- 08 · 我们的理念 / What we believe -->
    <section class="ab-section ab-section--soft">
      <div class="ab-shell">
        <header class="ab-head">
          <span class="ab-head__num">08</span>
          <div>
            <h2>{{ t('我们的理念', 'WHAT WE BELIEVE') }}</h2>
            <p v-if="isZh" class="ab-subtitle">连接人才 · 连接世界</p>
          </div>
        </header>
        <div class="ab-split ab-split--reverse">
          <figure class="ab-figure ab-figure--square">
            <img
              :src="home02"
              :alt="t('国际交流与学习场景', 'International exchange and learning')"
              loading="lazy"
            />
          </figure>
          <div class="ab-split__copy">
            <p v-if="isZh" class="ab-body ab-body--tight">
              我们相信，国际交流不应止于一次访问，而应创造持续学习、相互理解与合作发展的机会。
            </p>
            <h3 class="ab-statement">{{ t('学习，应该走得更远。', 'LEARNING SHOULD GO FURTHER.') }}</h3>
            <ul class="ab-lines">
              <li>{{ t('超越课堂。', 'Beyond the classroom.') }}</li>
              <li>{{ t('超越国界。', 'Beyond borders.') }}</li>
              <li>{{ t('超越期待。', 'Beyond expectations.') }}</li>
            </ul>
            <p v-if="isEn" class="ab-body ab-body--tight">
              We believe international engagement should create more than a single visit. It
              should encourage continued learning, mutual understanding and lasting
              collaboration.
            </p>
          </div>
        </div>

        <article class="ab-mission">
          <p class="ab-kicker">{{ t('我们的使命', 'Our Mission') }}</p>
          <h3>{{ t('连接，创造更多可能', 'CONNECTION CREATES OPPORTUNITY.') }}</h3>
          <p>
            {{
              t(
                '让人才、机构与产业相互连接，在学习、交流与合作中创造真正有价值的国际体验。',
                'We bring people, institutions and industries together to create meaningful international experiences and opportunities for learning, exchange and collaboration.',
              )
            }}
          </p>
        </article>
      </div>
    </section>

    <!-- 09 · 结尾 / Purpose & signature -->
    <section class="ab-close">
      <div class="ab-shell">
        <header class="ab-head ab-head--light">
          <span class="ab-head__num">09</span>
          <div>
            <h2>{{ t('我们的使命', 'OUR PURPOSE') }}</h2>
          </div>
        </header>
        <p class="ab-close__lead">
          {{
            t(
              '连接人才、教育、产业与机遇，促进跨境交流与合作。',
              'Connecting people, education, industry and opportunity through international engagement and cross-border collaboration.',
            )
          }}
        </p>
        <ul class="ab-close__lines">
          <li>{{ t('新加坡是我们的根基。', 'Singapore is our home.') }}</li>
          <li>{{ t('成都是我们的中国门户。', 'Chengdu is our China gateway.') }}</li>
          <li>{{ t('世界是我们的合作网络。', 'The world is our network.') }}</li>
        </ul>
        <div class="ab-sign">
          <div>
            <p class="ab-sign__mark">APIMTC</p>
            <p class="ab-sign__tag">
              {{ t('立足新加坡 · 连接全球', 'SINGAPORE-BASED · GLOBALLY CONNECTED') }}
            </p>
          </div>
          <router-link class="ab-cta" to="/enquiry">{{
            t('与我们合作', 'Partner with Us')
          }}</router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useI18n } from "@/composables/useI18n";
import aboutHero from "@/assets/images/关于 APIMTC.png";
import home01 from "@/assets/content-images/首页-01.jpeg";
import home02 from "@/assets/images/首页-内容图/首页-新加坡01.png";
import platformSingapore from "@/assets/images/首页-内容图/首页-新加坡.png";
import platformChengdu from "@/assets/images/首页-内容图/首页-成都.png";
import platformWorld from "@/assets/images/首页-内容图/首页-世界.png";

const { lang } = useI18n();
const isEn = computed(() => lang.value === "en");
const isZh = computed(() => lang.value !== "en");
const t = (zh: string, en: string) => (isEn.value ? en : zh);

const markets = ["澳大利亚", "新西兰", "美国", "英国", "马来西亚", "中东"];

const connectItems = ["Education", "Mobility", "MICE", "Business", "Industry"];

const business = computed(() => [
  {
    n: "01",
    tone: "#168fe5",
    title: t("教育与国际流动", "EDUCATION & MOBILITY"),
    text: t(
      "教育考察 · 学习之旅 · 学生项目 · 学术代表团 · 技能沉浸式学习 · 国际交流",
      "Study tours · Learning journeys · Student programmes · Academic delegations · Skills immersion · International exchange",
    ),
  },
  {
    n: "02",
    tone: "#0aa4ad",
    title: t("企业活动与 MICE", "CORPORATE & MICE"),
    text: t(
      "会议与大会 · 奖励旅游 · 企业活动 · 商务会议 · 专业学习 · 国际商务活动",
      "Conferences · Incentive programmes · Corporate events · Meetings · Professional learning · International business events",
    ),
  },
  {
    n: "03",
    tone: "#735de0",
    title: t("商务与产业", "BUSINESS & INDUSTRY"),
    text: t(
      "标杆考察 · 产业参访 · 商务代表团 · 商务交流 · 高管学习 · 中新合作",
      "Benchmarking journeys · Industry visits · Corporate delegations · Business exchange · Executive learning · China–Singapore engagement",
    ),
  },
]);

const segments = computed(() => [
  {
    pct: "50%",
    tone: "#ff8a4c",
    label: t("教育考察与研学项目", "Education & Study Tours"),
  },
  {
    pct: "30%",
    tone: "#37d8e3",
    label: t("企业活动与 MICE", "Corporate & MICE"),
  },
  {
    pct: "20%",
    tone: "#9d87f6",
    label: t("商务与产业项目", "Business & Industry"),
  },
]);

const brands = computed(() => [
  {
    name: "APIMTC",
    sub: t("亚太国际会展与旅游服务中心", "Asia Pacific International MICE & Travel Centre"),
    loc: t("新加坡 · 总部及国际化平台", "Singapore · Headquarters & International Platform"),
    desc: t(
      "APIMTC 是我们的母公司及国际化业务平台，以新加坡为基地，统筹和推动教育、MICE、旅游、商务与产业相关项目。",
      "Our parent company and international business platform, bringing together education, MICE, travel, business and industry-related programmes.",
    ),
    tags: t(
      "MICE · 旅游 · 教育 · 商务 · 产业",
      "MICE · Travel · Education · Business · Industry",
    ),
    image: platformSingapore,
    alt: t("新加坡", "Singapore"),
  },
  {
    name: "API EduVoyage",
    sub: t("亚太国际智航", "Asia Pacific International EduVoyage"),
    loc: t("中国 · 成都 · 中国门户", "Chengdu, China · Our China Gateway"),
    desc: t(
      "API EduVoyage 是 APIMTC 在中国的业务平台，连接中国、新加坡及国际市场，推动教育、人才流动、MICE 与商务领域的跨境合作。",
      "Our China-based platform connecting China with Singapore and international markets through education, mobility, MICE and business programmes.",
    ),
    tags: t(
      "教育 · 技能 · 学生流动 · 国际交流 · MICE · 商务合作",
      "Education · Skills · Student Mobility · International Exchange · MICE · Business Collaboration",
    ),
    image: platformChengdu,
    alt: t("中国 · 成都", "Chengdu, China"),
  },
  {
    name: t("全球合作网络", "GLOBAL PARTNER NETWORK"),
    sub: t("连接国际伙伴，拓展跨境合作", ""),
    loc: "",
    desc: t(
      "通过国际合作伙伴网络，连接不同国家和地区的学校、大学、教育机构、企业、行业组织及国际组织，共同推动教育交流、企业活动、产业考察及国际商务合作。",
      "Connecting schools, universities, educational institutions, companies, industry organisations and international organisations to expand opportunities for international programmes and cross-border collaboration.",
    ),
    tags: t(
      "学校 · 大学 · 教育机构 · 企业 · 行业组织 · 国际组织",
      "Schools · Universities · Institutions · Businesses · Industry Organisations · International Organisations",
    ),
    image: platformWorld,
    alt: t("全球合作网络", "Global partner network"),
  },
]);

const highlights = computed(() => [
  t("100+ 辆可在新加坡调配的车辆", "100+ vehicles available for mobilisation in Singapore"),
  t("广泛的专业导游合作网络", "Extensive professional guide network"),
  t("活动场地 · 活动制作 · 本地执行", "Venues · Event Production · Local Operations"),
]);
</script>

<style scoped>
/* ============ 基础 ============ */
.about-page {
  --navy: #073b66;
  --navy-deep: #04243d;
  --ink: #123b5d;
  --body: #41627f;
  --muted: #7089a2;
  --line: #e3edf6;
  --soft: #f6fbfe;
  --orange: #ff8a4c;
  --orange-deep: #ee6c33;
  --teal: #0aa4ad;
  --cyan: #37d8e3;
  color: var(--ink);
  background: #fff;
  overflow-x: hidden;
}
.ab-shell {
  width: 100%;
  max-width: 1180px;
  margin: 0 auto;
  padding: 0 32px;
  box-sizing: border-box;
}

/* ============ 首屏 ============ */
.ab-hero {
  position: relative;
  padding: 152px 0 96px;
  background: var(--navy-deep);
  color: #fff;
  isolation: isolate;
  overflow: hidden;
}
.ab-hero__bg {
  position: absolute;
  inset: 0;
  background-size: cover;
  background-position: center 42%;
  transform: scale(1.03);
  z-index: -2;
}
.ab-hero::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    linear-gradient(
      100deg,
      rgba(4, 30, 52, 0.96) 0%,
      rgba(5, 41, 70, 0.9) 40%,
      rgba(5, 44, 78, 0.5) 74%,
      rgba(5, 44, 78, 0.18) 100%
    ),
    linear-gradient(180deg, rgba(4, 28, 48, 0.15) 0%, rgba(4, 28, 48, 0.82) 100%),
    radial-gradient(720px 320px at 12% 12%, rgba(255, 138, 76, 0.2), transparent 70%);
}
.ab-hero__inner {
  position: relative;
}
.ab-hero__eyebrow {
  margin: 0 0 20px;
  color: var(--cyan);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.24em;
  text-transform: uppercase;
}
.ab-hero h1 {
  margin: 0 0 16px;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(38px, 6vw, 70px);
  line-height: 1.04;
  letter-spacing: -0.02em;
  font-weight: 600;
  color: #fff;
}
.ab-hero__tagline {
  margin: 0;
  max-width: 760px;
  color: #ffd2bd;
  font-size: clamp(12px, 1.35vw, 14px);
  font-weight: 700;
  letter-spacing: 0.2em;
  line-height: 1.7;
}
.ab-hero__rule {
  width: 64px;
  height: 3px;
  margin: 26px 0 26px;
  border-radius: 3px;
  background: linear-gradient(90deg, var(--orange), var(--cyan));
}
.ab-hero__lead {
  margin: 0 0 14px;
  max-width: 720px;
  color: rgba(255, 255, 255, 0.9);
  font-size: clamp(15px, 1.35vw, 17px);
  line-height: 1.85;
}
.ab-hero__lead--soft {
  color: rgba(255, 255, 255, 0.72);
  font-size: clamp(14px, 1.2vw, 15.5px);
}

/* ============ 区块框架 ============ */
.ab-section {
  padding: 88px 0;
  position: relative;
}
.ab-section--soft {
  background: linear-gradient(180deg, #f5fbff 0%, #ffffff 92%);
}
.ab-section--tight {
  padding: 0 0 8px;
}
.ab-head {
  display: flex;
  gap: 22px;
  align-items: flex-start;
  margin-bottom: 38px;
}
.ab-head__num {
  padding-top: 12px;
  color: var(--orange-deep);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.18em;
}
.ab-head h2 {
  margin: 0;
  color: var(--navy);
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(25px, 3vw, 38px);
  line-height: 1.22;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.ab-head--light h2 {
  color: #fff;
}
.ab-kicker {
  margin: 0 0 10px;
  color: var(--teal);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}
.ab-subtitle {
  margin: 12px 0 0;
  color: var(--teal);
  font-size: clamp(15px, 1.5vw, 18px);
  font-weight: 700;
  letter-spacing: 0.04em;
}
.ab-lead {
  margin: 0 0 22px;
  max-width: 860px;
  color: var(--body);
  font-size: clamp(15px, 1.3vw, 16.5px);
  line-height: 1.9;
}
.ab-body {
  margin: 0;
  max-width: 860px;
  color: var(--body);
  font-size: 15.5px;
  line-height: 1.9;
}
.ab-body--tight {
  margin-bottom: 18px;
}
.ab-body--center {
  margin: 34px auto 0;
  text-align: center;
  max-width: 820px;
}

/* ============ 图文分栏 ============ */
.ab-split {
  display: grid;
  grid-template-columns: 1.02fr 0.98fr;
  gap: 56px;
  align-items: center;
}
.ab-split--reverse .ab-figure {
  order: 2;
}
.ab-figure {
  position: relative;
  margin: 0;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 26px 60px rgba(7, 59, 102, 0.16);
}
.ab-figure img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
}
.ab-figure--square img {
  aspect-ratio: 1 / 1;
}
.ab-figure::after {
  content: "";
  position: absolute;
  inset: auto 0 0 0;
  height: 5px;
  background: linear-gradient(90deg, var(--orange), var(--teal));
}
.ab-split__copy h3 {
  font-family: 'Playfair Display', Georgia, serif;
  margin: 0 0 18px;
  color: var(--navy);
  font-size: clamp(21px, 2.3vw, 30px);
  line-height: 1.3;
  font-weight: 600;
  letter-spacing: -0.01em;
}
.ab-split__copy p {
  margin: 0 0 14px;
  color: var(--body);
  font-size: 15.5px;
  line-height: 1.9;
}
.ab-split__copy p:last-child {
  margin-bottom: 0;
}

/* ============ 成都门户卡 ============ */
.ab-gateway {
  position: relative;
  padding: 48px 54px 52px;
  border-radius: 24px;
  color: #fff;
  background: linear-gradient(120deg, #06304f 0%, #0a5580 58%, #0b6f77 100%);
  overflow: hidden;
}
.ab-gateway::after {
  content: "";
  position: absolute;
  right: -60px;
  top: -80px;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(55, 216, 227, 0.32), transparent 68%);
}
.ab-gateway__loc {
  margin: 0 0 14px;
  color: var(--cyan);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.2em;
}
.ab-gateway h3 {
  font-family: 'Playfair Display', Georgia, serif;
  margin: 0 0 10px;
  font-size: clamp(24px, 2.8vw, 34px);
  line-height: 1.25;
  font-weight: 600;
}
.ab-gateway__brand {
  margin: 0 0 20px;
  color: #ffd2bd;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.08em;
}
.ab-gateway__text {
  position: relative;
  margin: 0;
  max-width: 780px;
  color: rgba(255, 255, 255, 0.86);
  font-size: 15.5px;
  line-height: 1.9;
}

/* ============ 标签 ============ */
.ab-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 0 0 18px;
  padding: 0;
  list-style: none;
}
.ab-chips li {
  padding: 8px 16px;
  border: 1px solid #d9e9f7;
  border-radius: 999px;
  background: #eef7fd;
  color: #0a4d80;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.5;
}

/* ============ 英文故事两栏 ============ */
.ab-story {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 26px;
}
.ab-story__item {
  padding: 34px 32px 36px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 12px 34px rgba(7, 59, 102, 0.06);
}
.ab-story__item h3 {
  font-family: 'Playfair Display', Georgia, serif;
  margin: 0 0 16px;
  color: var(--navy);
  font-size: 17px;
  font-weight: 600;
  letter-spacing: 0.06em;
}
.ab-story__item p {
  margin: 0;
  color: var(--body);
  font-size: 15px;
  line-height: 1.9;
}

/* ============ 业务卡片 ============ */
.ab-cards {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 22px;
}
.ab-card {
  position: relative;
  padding: 34px 30px 36px;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 12px 30px rgba(7, 59, 102, 0.06);
  overflow: hidden;
  transition: transform 0.28s ease, box-shadow 0.28s ease;
}
.ab-card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 4px;
  background: var(--tone);
}
.ab-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 44px rgba(7, 59, 102, 0.13);
}
.ab-card__n {
  margin: 0 0 14px;
  color: var(--tone);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.18em;
}
.ab-card h3 {
  font-family: 'Playfair Display', Georgia, serif;
  margin: 0 0 12px;
  color: var(--navy);
  font-size: 19px;
  font-weight: 600;
  line-height: 1.4;
}
.ab-card__text {
  margin: 0;
  color: var(--body);
  font-size: 14.5px;
  line-height: 1.85;
}

/* ============ 数据区 ============ */
.ab-stats {
  padding: 86px 0 78px;
  color: #fff;
  background:
    radial-gradient(620px 300px at 88% 8%, rgba(255, 138, 76, 0.18), transparent 70%),
    linear-gradient(120deg, #052a46 0%, #073b66 52%, #0a4b63 100%);
}
.ab-stats__grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 46px;
  align-items: center;
}
.ab-stats__big {
  margin: 0 0 12px;
  font-size: clamp(44px, 6.4vw, 78px);
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.02em;
  color: #fff;
}
/* 中文数字带「每年 / 名」量词，收一档字号并禁止折行 */
.ab-stats__big--cn {
  font-size: clamp(30px, 4.4vw, 54px);
  letter-spacing: -0.01em;
  white-space: nowrap;
}
.ab-stats__label {
  margin: 0;
  max-width: 360px;
  color: rgba(255, 255, 255, 0.74);
  font-size: 15px;
  line-height: 1.8;
}
.ab-bar {
  display: flex;
  height: 10px;
  border-radius: 999px;
  overflow: hidden;
  margin-bottom: 22px;
}
.ab-bar span {
  display: block;
  height: 100%;
}
.ab-bar__a {
  background: #ff8a4c;
}
.ab-bar__b {
  background: #37d8e3;
}
.ab-bar__c {
  background: #9d87f6;
}
.ab-segs {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin: 0 0 18px;
  padding: 0;
  list-style: none;
}
.ab-seg__dot {
  display: block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-bottom: 10px;
}
.ab-seg__pct {
  display: block;
  font-size: 24px;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.ab-seg__label {
  display: block;
  margin-top: 4px;
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
  line-height: 1.6;
}
.ab-stats__note {
  margin: 0;
  color: rgba(255, 255, 255, 0.52);
  font-size: 12.5px;
  line-height: 1.7;
}
.ab-stats__closing {
  margin: 42px 0 0;
  padding-top: 26px;
  border-top: 1px solid rgba(255, 255, 255, 0.16);
  max-width: 900px;
  color: rgba(255, 255, 255, 0.82);
  font-size: 15px;
  line-height: 1.9;
}

/* ============ 品牌架构 ============ */
.ab-brand {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr;
  align-items: stretch;
  gap: 14px;
}
.ab-brand__card {
  display: flex;
  flex-direction: column;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: #fff;
  overflow: hidden;
  box-shadow: 0 14px 34px rgba(7, 59, 102, 0.08);
}
.ab-brand__card img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 10;
  object-fit: cover;
}
.ab-brand__body {
  padding: 22px 24px 26px;
}
.ab-brand__name {
  margin: 0 0 8px;
  color: var(--navy);
  font-size: 19px;
  font-weight: 800;
  line-height: 1.35;
}
.ab-brand__sub {
  margin: 0 0 6px;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}
.ab-brand__loc {
  margin: 0 0 14px;
  color: var(--teal);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.06em;
  line-height: 1.6;
}
.ab-brand__desc {
  margin: 0 0 16px;
  color: var(--body);
  font-size: 14px;
  line-height: 1.8;
}
.ab-brand__tags {
  margin: auto 0 0;
  padding-top: 14px;
  border-top: 1px dashed #dbe7f2;
  color: #7290aa;
  font-size: 12.5px;
  line-height: 1.7;
}
.ab-brand__arrow {
  align-self: center;
  color: #b9cfe2;
  font-size: 20px;
  transform: rotate(-90deg);
}

/* ============ 双向连接 ============ */
.ab-two {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}
.ab-way {
  position: relative;
  padding: 34px 32px 36px;
  border: 1px solid #dcebf8;
  border-radius: 18px;
  background: linear-gradient(160deg, #f7fcff, #eef7fd);
}
.ab-way::after {
  content: "→";
  position: absolute;
  right: 26px;
  top: 26px;
  color: #b6d2e8;
  font-size: 18px;
}
.ab-way--reverse::after {
  content: "←";
}
.ab-way h3 {
  font-family: 'Playfair Display', Georgia, serif;
  margin: 0 0 14px;
  padding-right: 30px;
  color: var(--navy);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.5;
  letter-spacing: 0.02em;
}
.ab-way__tags {
  margin: 0 0 12px;
  color: #2c5c82;
  font-size: 14px;
  line-height: 1.85;
}
.ab-way__desc {
  margin: 0;
  color: var(--muted);
  font-size: 13.5px;
  line-height: 1.8;
}

/* ============ 执行能力 ============ */
.ab-tiles {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
  margin: 28px 0 26px;
}
.ab-tile {
  padding: 24px 26px 26px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fbfdff;
}
.ab-tile__n {
  display: block;
  margin-bottom: 10px;
  color: var(--orange-deep);
  font-size: 12px;
  font-weight: 800;
  letter-spacing: 0.16em;
}
.ab-tile strong {
  color: var(--ink);
  font-size: 15px;
  line-height: 1.7;
  font-weight: 700;
}
.ab-quote {
  margin: 36px 0 0;
  padding: 32px 36px;
  border-left: 4px solid var(--orange);
  border-radius: 0 16px 16px 0;
  background: linear-gradient(100deg, #fff6f1, #fffaf7);
}
.ab-quote p {
  margin: 0;
  color: var(--body);
  font-size: 15px;
  line-height: 1.9;
}
.ab-quote p:first-child {
  margin-bottom: 8px;
  color: var(--navy);
  font-size: clamp(19px, 2.2vw, 26px);
  font-weight: 800;
  line-height: 1.45;
}

/* ============ 理念 ============ */
.ab-statement {
  margin: 0 0 18px;
  color: var(--navy);
  font-size: clamp(24px, 3vw, 38px);
  line-height: 1.25;
  font-weight: 800;
  letter-spacing: -0.01em;
}
.ab-lines {
  margin: 0 0 22px;
  padding: 0;
  list-style: none;
}
.ab-lines li {
  position: relative;
  padding-left: 22px;
  color: var(--body);
  font-size: 16px;
  line-height: 2;
}
.ab-lines li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.95em;
  width: 10px;
  height: 2px;
  border-radius: 2px;
  background: var(--orange);
}
.ab-mission {
  margin-top: 54px;
  padding: 34px 38px 38px;
  border: 1px solid var(--line);
  border-radius: 20px;
  background: #fff;
  box-shadow: 0 14px 34px rgba(7, 59, 102, 0.06);
}
.ab-mission h3 {
  font-family: 'Playfair Display', Georgia, serif;
  margin: 0 0 12px;
  color: var(--navy);
  font-size: clamp(20px, 2.2vw, 26px);
  font-weight: 600;
  line-height: 1.4;
}
.ab-mission p:last-child {
  margin: 0;
  max-width: 820px;
  color: var(--body);
  font-size: 15px;
  line-height: 1.9;
}

/* ============ 结尾 ============ */
.ab-close {
  padding: 92px 0 84px;
  color: #fff;
  background:
    radial-gradient(640px 320px at 82% 0%, rgba(55, 216, 227, 0.18), transparent 68%),
    linear-gradient(150deg, #04243d 0%, #073b66 58%, #0a4a63 100%);
}
.ab-close__lead {
  margin: 0 0 30px;
  max-width: 880px;
  color: rgba(255, 255, 255, 0.86);
  font-size: clamp(15px, 1.5vw, 18px);
  line-height: 1.9;
}
.ab-close__lines {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: 10px;
}
.ab-close__lines li {
  position: relative;
  padding-left: 26px;
  color: #fff;
  font-size: clamp(20px, 2.4vw, 28px);
  font-weight: 700;
  line-height: 1.6;
}
.ab-close__lines li::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0.78em;
  width: 14px;
  height: 2px;
  border-radius: 2px;
  background: var(--orange);
}
.ab-sign {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
  flex-wrap: wrap;
  margin-top: 52px;
  padding-top: 32px;
  border-top: 1px solid rgba(255, 255, 255, 0.18);
}
.ab-sign__mark {
  margin: 0 0 8px;
  color: #fff;
  font-size: clamp(30px, 4vw, 46px);
  font-weight: 800;
  letter-spacing: 0.02em;
  line-height: 1.1;
}
.ab-sign__tag {
  margin: 0;
  color: rgba(255, 255, 255, 0.7);
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.16em;
}
.ab-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 44px;
  padding: 12px 26px;
  border-radius: 8px;
  background: var(--orange);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  box-shadow: 0 12px 23px rgba(255, 129, 71, 0.26);
  transition: transform 0.22s ease, background 0.22s ease, box-shadow 0.22s ease;
}
.ab-cta:hover {
  background: var(--orange-deep);
  transform: translateY(-2px);
  box-shadow: 0 15px 26px rgba(255, 129, 71, 0.34);
}
.ab-cta:active {
  transform: translateY(0);
}
.ab-cta:focus-visible {
  outline: 3px solid #ffbd9e;
  outline-offset: 3px;
  border-radius: 8px;
}

/* ============ 响应式 ============ */
@media (max-width: 1080px) {
  .ab-brand {
    grid-template-columns: 1fr;
  }
  .ab-brand__arrow {
    transform: rotate(0deg);
    justify-self: center;
  }
  .ab-brand__card {
    max-width: 720px;
    width: 100%;
    margin: 0 auto;
  }
}

@media (max-width: 960px) {
  .ab-hero {
    padding: 132px 0 76px;
  }
  .ab-section {
    padding: 68px 0;
  }
  .ab-split,
  .ab-stats__grid,
  .ab-story,
  .ab-two {
    grid-template-columns: 1fr;
    gap: 32px;
  }
  .ab-split--reverse .ab-figure {
    order: 0;
  }
  .ab-cards,
  .ab-tiles {
    grid-template-columns: 1fr;
  }
  .ab-segs {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .ab-gateway {
    padding: 38px 30px 42px;
  }
  .ab-brand__card img {
    aspect-ratio: 16 / 9;
  }
}

@media (max-width: 720px) {
  .ab-shell {
    padding: 0 20px;
  }
  .ab-hero {
    padding: 118px 0 62px;
  }
  .ab-hero__eyebrow {
    letter-spacing: 0.16em;
  }
  .ab-hero__tagline {
    letter-spacing: 0.1em;
  }
  .ab-head {
    gap: 14px;
    margin-bottom: 28px;
  }
  .ab-head__num {
    padding-top: 8px;
  }
  .ab-section {
    padding: 54px 0;
  }
  .ab-segs {
    grid-template-columns: 1fr;
    gap: 14px;
  }
  .ab-seg__dot {
    display: inline-block;
    margin-right: 8px;
    vertical-align: middle;
  }
  .ab-seg__pct {
    display: inline-block;
    margin-right: 8px;
    font-size: 20px;
    vertical-align: middle;
  }
  .ab-seg__label {
    display: inline;
  }
  .ab-stats {
    padding: 60px 0 56px;
  }
  .ab-close {
    padding: 64px 0 60px;
  }
  .ab-sign {
    align-items: flex-start;
    margin-top: 36px;
  }
  .ab-cta {
    width: 100%;
  }
  .ab-quote {
    padding: 24px 22px;
  }
  .ab-mission {
    padding: 26px 22px 28px;
  }
}
</style>
