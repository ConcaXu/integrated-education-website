<template>
  <div class="contact-page">
    <!-- 页头 -->
    <section class="enq-page-banner" :style="{ backgroundImage: `url(${bannerImage})` }">
      <div class="enq-banner-overlay">
        <h1 class="enq-banner-title">{{ t('contact_banner_title') }}</h1>
        <p class="banner-sub">{{ t('contact_banner_subtitle') }}</p>
      </div>
    </section>

    <section class="contact-section">
      <div class="enq-container">
        <!-- 成功页 -->
        <div v-if="submitted" class="success-card">
          <div class="success-icon"><i class="fas fa-check"></i></div>
          <h2>{{ t('contact_success_title') }}</h2>
          <p class="success-desc">{{ t('contact_success_desc') }}</p>
          <div v-if="enquiryNo" class="success-no">
            <span>{{ t('contact_success_no') }}</span>
            <strong>{{ enquiryNo }}</strong>
          </div>
          <div class="success-actions">
            <button class="btn btn-primary" @click="startOver">{{ t('contact_success_again') }}</button>
            <router-link to="/" class="btn btn-ghost">{{ t('contact_success_home') }}</router-link>
          </div>
        </div>

        <!-- 表单 -->
        <form v-else class="enquiry-form" novalidate @submit.prevent="onSubmit">
          <p class="form-intro">{{ t('contact_intro') }}</p>

          <!-- A. 个人资料 -->
          <fieldset class="form-section">
            <legend><span class="sec-index">A</span>{{ t('contact_sec_a') }}</legend>
            <div class="grid-2">
              <div class="field" :class="{ invalid: errors.firstName }">
                <label for="firstName">{{ t('contact_first_name') }}<span class="req">*</span></label>
                <input id="firstName" v-model.trim="form.firstName" type="text" maxlength="50"
                  :placeholder="t('ph_first_name')" autocomplete="given-name"
                  :aria-invalid="!!errors.firstName" @blur="validateField('firstName')" />
                <p v-if="errors.firstName" class="field-error">{{ errors.firstName }}</p>
              </div>
              <div class="field" :class="{ invalid: errors.lastName }">
                <label for="lastName">{{ t('contact_last_name') }}<span class="req">*</span></label>
                <input id="lastName" v-model.trim="form.lastName" type="text" maxlength="50"
                  :placeholder="t('ph_last_name')" autocomplete="family-name"
                  :aria-invalid="!!errors.lastName" @blur="validateField('lastName')" />
                <p v-if="errors.lastName" class="field-error">{{ errors.lastName }}</p>
              </div>
              <div class="field" :class="{ invalid: errors.email }">
                <label for="email">{{ t('contact_email') }}<span class="req">*</span></label>
                <input id="email" v-model.trim="form.email" type="email" maxlength="128"
                  :placeholder="t('ph_email')" autocomplete="email"
                  :aria-invalid="!!errors.email" @blur="validateField('email')" />
                <p v-if="errors.email" class="field-error">{{ errors.email }}</p>
              </div>
              <div class="field" :class="{ invalid: errors.mobile }">
                <label for="mobile">{{ t('contact_mobile') }}<span class="req">*</span></label>
                <input id="mobile" v-model.trim="form.mobile" type="tel" maxlength="20"
                  :placeholder="t('ph_mobile')" autocomplete="tel"
                  :aria-invalid="!!errors.mobile" @blur="validateField('mobile')" />
                <p v-if="errors.mobile" class="field-error">{{ errors.mobile }}</p>
              </div>

              <!-- 国家 / 地区：可搜索下拉 -->
              <div class="field field--full" :class="{ invalid: errors.countryRegion }">
                <label for="countryInput">{{ t('contact_country') }}<span class="req">*</span></label>
                <div class="combo" @keydown.esc="countryOpen = false">
                  <input id="countryInput" ref="countryInputRef" v-model="countryQuery" type="text"
                    :placeholder="t('ph_country')" autocomplete="country-name" role="combobox"
                    :aria-expanded="countryOpen" aria-controls="countryPanel"
                    :aria-invalid="!!errors.countryRegion"
                    @focus="openCountry" @input="onCountryInput" @blur="closeCountryDelayed" />
                  <i v-if="form.countryRegion" class="fas fa-times combo-clear" @mousedown.prevent="clearCountry"></i>
                  <i class="fas fa-chevron-down combo-arrow"></i>
                  <ul v-show="countryOpen" id="countryPanel" class="combo-panel" role="listbox">
                    <li v-for="c in filteredCountries" :key="c.code" role="option"
                      :aria-selected="c.code === form.countryRegion" :class="{ active: c.code === form.countryRegion }"
                      @mousedown.prevent="selectCountry(c)">
                      {{ c.label }}
                    </li>
                    <li v-if="!filteredCountries.length" class="combo-empty">—</li>
                  </ul>
                </div>
                <p v-if="errors.countryRegion" class="field-error">{{ errors.countryRegion }}</p>
              </div>
            </div>
          </fieldset>

          <!-- B. 机构资料 -->
          <fieldset class="form-section">
            <legend><span class="sec-index">B</span>{{ t('contact_sec_b') }}</legend>
            <div class="grid-2">
              <div class="field" :class="{ invalid: errors.organisation }">
                <label for="organisation">{{ t('contact_organisation') }}<span class="req">*</span></label>
                <input id="organisation" v-model.trim="form.organisation" type="text" maxlength="255"
                  :placeholder="t('ph_organisation')" autocomplete="organization"
                  :aria-invalid="!!errors.organisation" @blur="validateField('organisation')" />
                <p v-if="errors.organisation" class="field-error">{{ errors.organisation }}</p>
              </div>
              <div class="field">
                <label for="designation">{{ t('contact_designation') }}</label>
                <input id="designation" v-model.trim="form.designation" type="text" maxlength="128"
                  :placeholder="t('ph_designation')" autocomplete="organization-title" />
              </div>
              <div class="field field--full" :class="{ invalid: errors.orgType }">
                <label for="orgType">{{ t('contact_org_type') }}<span class="req">*</span></label>
                <select id="orgType" v-model="form.orgType" :aria-invalid="!!errors.orgType"
                  @change="validateField('orgType')">
                  <option value="">{{ t('ph_org_type') }}</option>
                  <option v-for="o in options.orgTypes" :key="o.code" :value="o.code">{{ label(o) }}</option>
                </select>
                <p v-if="errors.orgType" class="field-error">{{ errors.orgType }}</p>
              </div>
            </div>
          </fieldset>

          <!-- C. 感兴趣的项目 -->
          <fieldset class="form-section">
            <legend><span class="sec-index">C</span>{{ t('contact_sec_c') }}</legend>
            <p class="section-hint">{{ t('contact_interest') }}<span class="req">*</span></p>
            <div class="interest-grid" :class="{ invalid: errors.interests }">
              <label v-for="o in options.interests" :key="o.code" class="interest-item"
                :class="{ checked: form.interests.includes(o.code), featured: o.code === 'STRATEGIC_PARTNERSHIP' }">
                <input type="checkbox" :value="o.code" :checked="form.interests.includes(o.code)"
                  @change="toggleInterest(o.code)" />
                <span class="interest-box"><i class="fas fa-check"></i></span>
                <span class="interest-text">{{ label(o) }}</span>
              </label>
            </div>
            <p v-if="errors.interests" class="field-error">{{ errors.interests }}</p>
          </fieldset>

          <!-- D. 项目需求 -->
          <fieldset class="form-section">
            <legend><span class="sec-index">D</span>{{ t('contact_sec_d') }}</legend>
            <div class="grid-2">
              <div class="field">
                <label for="specificProgramme">{{ t('contact_specific') }}</label>
                <input id="specificProgramme" v-model.trim="form.specificProgramme" type="text" maxlength="255"
                  :placeholder="t('ph_specific')" />
              </div>
              <div class="field">
                <label for="destination">{{ t('contact_destination') }}</label>
                <select id="destination" v-model="form.destination">
                  <option value="">{{ t('ph_destination') }}</option>
                  <option v-for="o in options.destinations" :key="o.code" :value="o.code">{{ label(o) }}</option>
                </select>
              </div>
              <div class="field">
                <label for="participants">{{ t('contact_participants') }}</label>
                <select id="participants" v-model="form.participants">
                  <option value="">{{ t('ph_participants') }}</option>
                  <option v-for="o in options.participants" :key="o.code" :value="o.code">{{ label(o) }}</option>
                </select>
              </div>
              <div class="field">
                <label for="preferredPeriod">{{ t('contact_period') }}</label>
                <input id="preferredPeriod" v-model.trim="form.preferredPeriod" type="text" maxlength="64"
                  :placeholder="t('ph_period')" />
              </div>
              <div class="field field--full">
                <label for="sourceChannel">{{ t('contact_source') }}</label>
                <select id="sourceChannel" v-model="form.sourceChannel">
                  <option value="">{{ t('ph_source') }}</option>
                  <option v-for="o in options.sourceChannels" :key="o.code" :value="o.code">{{ label(o) }}</option>
                </select>
              </div>
            </div>
          </fieldset>

          <!-- E. 咨询内容 -->
          <fieldset class="form-section">
            <legend><span class="sec-index">E</span>{{ t('contact_sec_e') }}</legend>
            <div class="field" :class="{ invalid: errors.message }">
              <label for="message">{{ t('contact_message') }}<span class="req">*</span></label>
              <textarea id="message" v-model.trim="form.message" rows="6" maxlength="3000"
                :placeholder="t('ph_message')" :aria-invalid="!!errors.message"
                @blur="validateField('message')"></textarea>
              <div class="field-foot">
                <p v-if="errors.message" class="field-error">{{ errors.message }}</p>
                <span class="counter">{{ form.message.length }} / 3000</span>
              </div>
            </div>
          </fieldset>

          <!-- F. 隐私同意 -->
          <fieldset class="form-section">
            <legend><span class="sec-index">F</span>{{ t('contact_sec_f') }}</legend>
            <label class="consent-item" :class="{ invalid: errors.consentPrivacy }">
              <input v-model="form.consentPrivacy" type="checkbox" @change="validateField('consentPrivacy')" />
              <span class="consent-box"><i class="fas fa-check"></i></span>
              <span class="consent-text">
                {{ t('contact_consent_privacy') }}<span class="req">*</span>
              </span>
            </label>
            <p v-if="errors.consentPrivacy" class="field-error">{{ errors.consentPrivacy }}</p>

            <label class="consent-item consent-item--optional">
              <input v-model="form.consentMarketing" type="checkbox" />
              <span class="consent-box"><i class="fas fa-check"></i></span>
              <span class="consent-text">{{ t('contact_consent_marketing') }}</span>
            </label>

            <p class="privacy-note">
              {{ t('contact_privacy_note') }}
              <a href="/privacy" target="_blank" rel="noopener">{{ t('contact_privacy_policy') }}</a>
            </p>

            <!-- 蜜罐：对用户不可见，脚本会填 -->
            <div class="hp-field" aria-hidden="true">
              <label>Website</label>
              <input v-model="form.website" type="text" tabindex="-1" autocomplete="off" />
            </div>
          </fieldset>

          <div v-if="submitError" class="submit-error">{{ submitError }}</div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="submitting">
              <i v-if="submitting" class="fas fa-circle-notch fa-spin"></i>
              {{ submitting ? t('contact_submitting') : t('contact_submit') }}
            </button>
            <button type="button" class="btn btn-ghost" :disabled="submitting" @click="resetForm">
              {{ t('contact_reset') }}
            </button>
          </div>
        </form>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { useI18n } from '@/composables/useI18n'
import { createEnquiry, fetchEnquiryOptions, type EnquiryOption, type EnquiryOptions } from '@/apis/enquiry'
import { getCountries, type CountryOption } from '@/data/countries'
import bannerImage from '@/assets/images/enquiry-hero.webp'

const { t, lang } = useI18n()

const CONSENT_VERSION = 'v1.0'

const options = reactive<EnquiryOptions>({
  orgTypes: [],
  interests: [],
  destinations: [],
  participants: [],
  sourceChannels: []
})

const form = reactive({
  firstName: '',
  lastName: '',
  email: '',
  mobile: '',
  countryRegion: '',
  organisation: '',
  designation: '',
  orgType: '',
  interests: [] as string[],
  specificProgramme: '',
  destination: '',
  participants: '',
  preferredPeriod: '',
  sourceChannel: '',
  message: '',
  consentPrivacy: false,
  consentMarketing: false,
  website: ''
})

const errors = reactive<Record<string, string>>({})
const submitting = ref(false)
const submitted = ref(false)
const enquiryNo = ref('')
const submitError = ref('')

/* ---------------- 选项 ---------------- */

function label(o: EnquiryOption): string {
  return lang.value === 'en' ? o.labelEn : o.labelZh
}

onMounted(async () => {
  try {
    const data = await fetchEnquiryOptions()
    options.orgTypes = data.orgTypes || []
    options.interests = data.interests || []
    options.destinations = data.destinations || []
    options.participants = data.participants || []
    options.sourceChannels = data.sourceChannels || []
  } catch (e) {
    // 选项拿不到时表单仍可展示必填说明，提交会走后端校验兜底
    submitError.value = t('err_network')
  }
})

/* ---------------- 国家 / 地区 可搜索下拉 ---------------- */

const countries = computed<CountryOption[]>(() => getCountries(lang.value === 'en' ? 'en' : 'zh-CN'))
const countryQuery = ref('')
const countryOpen = ref(false)

const filteredCountries = computed<CountryOption[]>(() => {
  const q = countryQuery.value.trim().toLowerCase()
  if (!q) return countries.value
  // search 里同时包含中英文名与码值，中文界面输入 "Singapore" 也能命中
  return countries.value.filter((c) => c.search.includes(q))
})

const selectedCountry = computed(() => countries.value.find((c) => c.code === form.countryRegion))

function openCountry() {
  countryOpen.value = true
  countryQuery.value = ''
}

function onCountryInput() {
  countryOpen.value = true
  if (form.countryRegion) {
    form.countryRegion = ''
  }
}

function selectCountry(c: CountryOption) {
  form.countryRegion = c.code
  countryQuery.value = c.label
  countryOpen.value = false
  delete errors.countryRegion
}

function clearCountry() {
  form.countryRegion = ''
  countryQuery.value = ''
  countryOpen.value = true
}

function closeCountryDelayed() {
  window.setTimeout(() => {
    countryOpen.value = false
    // 失焦时把输入框还原成已选中的国家名，或清空无效输入
    countryQuery.value = selectedCountry.value ? selectedCountry.value.label : ''
    if (!form.countryRegion) {
      validateField('countryRegion')
    }
  }, 150)
}

// 切换语言后，已选国家的显示名要跟着变
watch(lang, () => {
  if (selectedCountry.value) {
    countryQuery.value = selectedCountry.value.label
  }
})

/* ---------------- 校验 ---------------- */

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/
const MOBILE_RE = /^\+?[0-9\s\-()]{6,20}$/

function validateField(name: string): boolean {
  let msg = ''
  switch (name) {
    case 'firstName':
      if (!form.firstName) msg = t('err_required')
      break
    case 'lastName':
      if (!form.lastName) msg = t('err_required')
      break
    case 'email':
      if (!form.email) msg = t('err_required')
      else if (!EMAIL_RE.test(form.email)) msg = t('err_email')
      break
    case 'mobile':
      if (!form.mobile) msg = t('err_required')
      else if (!MOBILE_RE.test(form.mobile)) msg = t('err_mobile')
      break
    case 'countryRegion':
      if (!form.countryRegion) msg = t('err_country')
      break
    case 'organisation':
      if (!form.organisation) msg = t('err_required')
      break
    case 'orgType':
      if (!form.orgType) msg = t('err_required')
      break
    case 'interests':
      if (!form.interests.length) msg = t('err_interest')
      break
    case 'message':
      if (!form.message) msg = t('err_required')
      else if (form.message.length < 10) msg = t('err_message_short')
      break
    case 'consentPrivacy':
      if (!form.consentPrivacy) msg = t('err_consent')
      break
    default:
      break
  }
  if (msg) {
    errors[name] = msg
    return false
  }
  delete errors[name]
  return true
}

const FIELD_ORDER = ['firstName', 'lastName', 'email', 'mobile', 'countryRegion', 'organisation', 'orgType', 'interests', 'message', 'consentPrivacy']

function validateAll(): boolean {
  let firstInvalid = ''
  FIELD_ORDER.forEach((name) => {
    const ok = validateField(name)
    if (!ok && !firstInvalid) firstInvalid = name
  })
  if (firstInvalid) {
    const el = document.querySelector(`#${firstInvalid === 'countryRegion' ? 'countryInput' : firstInvalid}`)
    if (el && el.scrollIntoView) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      ;(el as HTMLElement).focus({ preventScroll: true })
    }
    return false
  }
  return true
}

/* ---------------- 交互 ---------------- */

function toggleInterest(code: string) {
  const idx = form.interests.indexOf(code)
  if (idx >= 0) {
    form.interests.splice(idx, 1)
  } else {
    form.interests.push(code)
  }
  validateField('interests')
}

function payload() {
  return {
    firstName: form.firstName,
    lastName: form.lastName,
    email: form.email,
    mobile: form.mobile,
    countryRegion: form.countryRegion,
    countryName: selectedCountry.value ? selectedCountry.value.label : '',
    organisation: form.organisation,
    designation: form.designation,
    orgType: form.orgType,
    interests: form.interests,
    specificProgramme: form.specificProgramme,
    destination: form.destination,
    participants: form.participants,
    preferredPeriod: form.preferredPeriod,
    sourceChannel: form.sourceChannel,
    message: form.message,
    consentPrivacy: form.consentPrivacy,
    consentMarketing: form.consentMarketing,
    consentVersion: CONSENT_VERSION,
    website: form.website
  }
}

async function onSubmit() {
  if (submitting.value) return
  submitError.value = ''
  if (!validateAll()) return

  submitting.value = true
  try {
    const res = await createEnquiry(payload())
    enquiryNo.value = res.enquiryNo || ''
    submitted.value = true
    window.scrollTo({ top: 0, behavior: 'smooth' })
  } catch (e: any) {
    const message = e && e.message ? String(e.message) : ''
    submitError.value = message && message !== 'submit failed' ? message : t('err_submit')
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  form.firstName = ''
  form.lastName = ''
  form.email = ''
  form.mobile = ''
  form.countryRegion = ''
  form.organisation = ''
  form.designation = ''
  form.orgType = ''
  form.interests = []
  form.specificProgramme = ''
  form.destination = ''
  form.participants = ''
  form.preferredPeriod = ''
  form.sourceChannel = ''
  form.message = ''
  form.consentPrivacy = false
  form.consentMarketing = false
  countryQuery.value = ''
  Object.keys(errors).forEach((k) => delete errors[k])
  submitError.value = ''
}

function startOver() {
  submitted.value = false
  enquiryNo.value = ''
  resetForm()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
</script>

<style scoped>
/* ============================================================
   在线咨询页（/enquiry）视觉规范
   与全站统一的蓝色系（#073b66 / #0d63a5 / #1597e5 / #24c4c8）
   + 品牌橙色 CTA（#ff8a4c）保持一致；本文件只改外观，不改字段与逻辑。
   ============================================================ */

.contact-page {
  --enq-ink: #073b66;
  --enq-blue: #0d63a5;
  --enq-blue-bright: #1597e5;
  --enq-cyan: #24c4c8;
  --enq-orange: #f97b3a;
  --enq-line: #dbe8f3;
  --enq-muted: #5f7f99;
  --enq-bg: #f6f9fc;
  --enq-radius: 10px;
  background: var(--enq-bg);
  color: #123b5d;
}

/* ---------- 页头 banner ---------- */
.enq-page-banner {
  position: relative;
  min-height: 340px;
  background-size: cover;
  background-position: center;
  isolation: isolate;
  overflow: hidden;
}

.enq-banner-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: flex-start;
  padding: 118px max(32px, calc((100% - 1360px) / 2)) 54px;
  text-align: left;
  color: #fff;
  background:
    radial-gradient(circle at 88% 12%, rgba(36, 196, 200, 0.3), transparent 52%),
    linear-gradient(
      100deg,
      rgba(3, 41, 85, 0.95) 0%,
      rgba(5, 51, 99, 0.74) 46%,
      rgba(4, 35, 78, 0.24) 100%
    );
}

.enq-banner-title {
  position: relative;
  margin: 0;
  padding: 0;
  color: #fff;
  font-family: 'Playfair Display', Georgia, serif;
  font-size: clamp(30px, 3.4vw, 46px);
  font-weight: 600;
  line-height: 1.18;
  letter-spacing: -0.01em;
  text-shadow: 0 2px 18px rgba(2, 28, 56, 0.35);
}

/* 标题下的青色短线，呼应各内容页 h2 的下划线节奏 */
.enq-banner-title::after {
  content: "";
  display: block;
  width: 52px;
  height: 3px;
  margin-top: 18px;
  border-radius: 2px;
  background: var(--enq-cyan);
  box-shadow: 0 0 14px rgba(36, 196, 200, 0.55);
}

.banner-sub {
  max-width: 720px;
  margin: 16px 0 0;
  color: rgba(255, 255, 255, 0.88);
  font-size: clamp(14px, 1.1vw, 17px);
  line-height: 1.75;
}

/* ---------- 主体 ---------- */
.contact-section {
  position: relative;
  padding: 64px 0 88px;
  background: linear-gradient(180deg, #f6f9fc 0%, #eef5fb 100%);
}

.contact-section::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 320px;
  background: radial-gradient(circle at 50% -140px, rgba(21, 151, 229, 0.12), transparent 62%);
  pointer-events: none;
}

.enq-container {
  position: relative;
  width: min(1040px, calc(100% - 56px));
  margin: 0 auto;
}

.enquiry-form,
.success-card {
  position: relative;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--enq-line);
  border-radius: 16px;
  padding: 40px 44px 36px;
  box-shadow:
    0 18px 44px rgba(9, 58, 101, 0.07),
    0 2px 6px rgba(9, 58, 101, 0.04);
}

/* 卡片顶部品牌渐变条 */
.enquiry-form::before,
.success-card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 4px;
  background: linear-gradient(90deg, #0d63a5, #1597e5 55%, #24c4c8);
}

.form-intro {
  margin: 6px 0 32px;
  padding: 16px 20px;
  background: linear-gradient(90deg, rgba(21, 151, 229, 0.09), rgba(36, 196, 200, 0.05));
  border-left: 3px solid var(--enq-blue-bright);
  border-radius: 0 10px 10px 0;
  color: #3d6383;
  font-size: 14.5px;
  line-height: 1.8;
}

/* ---------- 分区 ---------- */
.form-section {
  border: 0;
  padding: 0;
  margin: 0 0 34px;
}

.form-section + .form-section {
  padding-top: 30px;
  border-top: 1px dashed #e3edf6;
}

.form-section legend {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  margin-bottom: 20px;
  padding: 0;
  color: var(--enq-ink);
  font-size: 15.5px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

/* legend 右侧渐隐细线，把标题与内容区视觉上串起来 */
.form-section legend::after {
  content: "";
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, #e2eef8, rgba(226, 238, 248, 0));
}

.sec-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 9px;
  background: linear-gradient(145deg, #2ea9f0, #0d63a5);
  color: #fff;
  font-size: 13px;
  font-weight: 800;
  box-shadow: 0 6px 14px rgba(13, 99, 165, 0.22);
}

.section-hint {
  margin: -10px 0 16px;
  color: #56768f;
  font-size: 13.5px;
}

/* ---------- 栅格 ---------- */
.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 24px;
}

.field--full {
  grid-column: 1 / -1;
}

/* ---------- 字段 ---------- */
.field label {
  display: block;
  margin-bottom: 8px;
  color: #2b5677;
  font-size: 13.5px;
  font-weight: 600;
}

.req {
  margin-left: 4px;
  color: #e2603f;
  font-weight: 700;
}

.field input[type='text'],
.field input[type='email'],
.field input[type='tel'],
.field select,
.field textarea {
  width: 100%;
  box-sizing: border-box;
  border: 1px solid #d8e6f2;
  border-radius: var(--enq-radius);
  background: #fff;
  color: #123b5d;
  font-family: inherit;
  font-size: 14.5px;
  transition:
    border-color 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease;
}

.field input[type='text'],
.field input[type='email'],
.field input[type='tel'],
.field select {
  height: 46px;
  padding: 0 14px;
}

.field textarea {
  min-height: 148px;
  padding: 13px 14px;
  line-height: 1.75;
  resize: vertical;
}

.field input::placeholder,
.field textarea::placeholder {
  color: #56768f;
}

/* 自定义下拉箭头，与站内其他下拉观感统一 */
.field select {
  appearance: none;
  -webkit-appearance: none;
  padding-right: 42px;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 24 24' fill='none' stroke='%235b7f9c' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>");
  background-repeat: no-repeat;
  background-position: right 14px center;
  background-size: 13px;
}

.field input[type='text']:hover,
.field input[type='email']:hover,
.field input[type='tel']:hover,
.field select:hover,
.field textarea:hover {
  border-color: #b3d2e9;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--enq-blue-bright);
  box-shadow: 0 0 0 4px rgba(21, 151, 229, 0.13);
}

.field.invalid input,
.field.invalid select,
.field.invalid textarea {
  border-color: #dc5a52;
  background: #fffafa;
}

.field.invalid input:focus,
.field.invalid select:focus,
.field.invalid textarea:focus {
  box-shadow: 0 0 0 4px rgba(220, 90, 82, 0.12);
}

.field-error {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  color: #c0392b;
  font-size: 12.5px;
  line-height: 1.5;
}

.field-error::before {
  content: "!";
  flex: 0 0 14px;
  display: grid;
  place-items: center;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #dc5a52;
  color: #fff;
  font-size: 9px;
  font-weight: 800;
}

.field-foot {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.counter {
  margin-top: 8px;
  color: #56768f;
  font-size: 12px;
  white-space: nowrap;
}

/* ---------- 国家 / 地区可搜索下拉 ---------- */
.combo {
  position: relative;
}

.combo input {
  padding-right: 62px !important;
}

.combo-arrow,
.combo-clear {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  color: #6d879d;
  font-size: 0.78rem;
}

.combo-arrow {
  right: 15px;
  pointer-events: none;
}

.combo-clear {
  right: 35px;
  cursor: pointer;
  transition: color 0.16s ease;
}

.combo-clear:hover {
  color: #e2603f;
}

.combo-panel {
  position: absolute;
  z-index: 30;
  top: calc(100% + 8px);
  left: 0;
  right: 0;
  max-height: 268px;
  overflow-y: auto;
  margin: 0;
  padding: 6px;
  list-style: none;
  background: #fff;
  border: 1px solid var(--enq-line);
  border-radius: 12px;
  box-shadow: 0 18px 38px rgba(9, 58, 101, 0.14);
}

.combo-panel li {
  padding: 10px 12px;
  border-radius: 7px;
  color: #2b5677;
  font-size: 14px;
  cursor: pointer;
}

.combo-panel li:hover,
.combo-panel li.active {
  background: rgba(21, 151, 229, 0.09);
  color: var(--enq-blue);
}

.combo-empty {
  color: #56768f !important;
  text-align: center;
  cursor: default !important;
  background: none !important;
}

/* ---------- 兴趣多选 ---------- */
.interest-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.interest-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--enq-line);
  border-radius: 11px;
  background: #fbfdff;
  color: #2b5677;
  font-size: 14px;
  cursor: pointer;
  transition:
    border-color 0.18s ease,
    background 0.18s ease,
    transform 0.18s ease,
    box-shadow 0.18s ease;
}

.interest-item:hover {
  border-color: #a9cfe8;
  background: #f5fbff;
  transform: translateY(-1px);
  box-shadow: 0 6px 14px rgba(9, 58, 101, 0.06);
}

.interest-item input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.interest-box {
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  border: 1.5px solid #c3d7e6;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition:
    background 0.16s ease,
    border-color 0.16s ease;
}

.interest-box i {
  color: #fff;
  font-size: 0.62rem;
  opacity: 0;
  transition: opacity 0.16s ease;
}

.interest-item.checked {
  border-color: var(--enq-blue-bright);
  background: linear-gradient(135deg, rgba(21, 151, 229, 0.1), rgba(36, 196, 200, 0.06));
  color: #0b4a7a;
  box-shadow: inset 0 0 0 1px rgba(21, 151, 229, 0.32);
}

.interest-item.checked .interest-box {
  background: var(--enq-blue-bright);
  border-color: var(--enq-blue-bright);
}

.interest-item.checked .interest-box i {
  opacity: 1;
}

.interest-text {
  line-height: 1.45;
}

/* 战略合作项：左侧橙色细条做轻量强调，不加文字标签 */
.interest-item.featured {
  box-shadow: inset 3px 0 0 var(--enq-orange);
}

.interest-item.featured.checked {
  box-shadow:
    inset 3px 0 0 var(--enq-orange),
    inset 0 0 0 1px rgba(21, 151, 229, 0.32);
}

.interest-item:focus-within,
.consent-item:focus-within {
  outline: 3px solid rgba(21, 151, 229, 0.35);
  outline-offset: 2px;
}

.interest-grid.invalid {
  padding: 10px;
  margin: -10px;
  border: 1px dashed #e7a49e;
  border-radius: 12px;
  background: rgba(220, 90, 82, 0.03);
}

/* ---------- 同意 ---------- */
.consent-item {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  margin-bottom: 14px;
  color: #2b5677;
  font-size: 14px;
  line-height: 1.7;
  cursor: pointer;
}

.consent-item input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.consent-box {
  flex: 0 0 20px;
  width: 20px;
  height: 20px;
  margin-top: 2px;
  border: 1.5px solid #c3d7e6;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  transition:
    background 0.16s ease,
    border-color 0.16s ease;
}

.consent-box i {
  color: #fff;
  font-size: 0.62rem;
  opacity: 0;
  transition: opacity 0.16s ease;
}

.consent-item input:checked + .consent-box {
  background: var(--enq-blue-bright);
  border-color: var(--enq-blue-bright);
}

.consent-item input:checked + .consent-box i {
  opacity: 1;
}

.consent-item.invalid .consent-box {
  border-color: #dc5a52;
}

.consent-item--optional {
  color: #56768f;
}

.privacy-note {
  margin: 8px 0 0;
  color: #56768f;
  font-size: 12.5px;
  line-height: 1.7;
}

.privacy-note a {
  color: var(--enq-blue);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.privacy-note a:hover {
  color: var(--enq-blue-bright);
}

.hp-field {
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  overflow: hidden;
}

/* ---------- 操作区 ---------- */
.submit-error {
  margin: 0 0 18px;
  padding: 14px 16px;
  border: 1px solid #f2cfcb;
  border-radius: 10px;
  background: #fdf3f2;
  color: #b8453c;
  font-size: 14px;
}

.form-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 30px;
  padding-top: 26px;
  border-top: 1px dashed #e3edf6;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  height: 50px;
  padding: 0 36px;
  border: 1px solid transparent;
  border-radius: var(--enq-radius);
  font-family: inherit;
  font-size: 15px;
  font-weight: 700;
  letter-spacing: 0.01em;
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.18s ease,
    box-shadow 0.18s ease,
    background 0.18s ease,
    border-color 0.18s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #1476c2, var(--enq-blue));
  color: #fff;
  box-shadow: 0 10px 24px rgba(13, 99, 165, 0.28);
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 16px 32px rgba(13, 99, 165, 0.34);
}

.btn-primary:active:not(:disabled) {
  transform: translateY(0);
}

.btn-primary:disabled {
  opacity: 0.62;
  cursor: not-allowed;
  box-shadow: none;
}

.btn-ghost {
  background: #fff;
  border-color: #cfe1ee;
  color: var(--enq-blue);
}

.btn-ghost:hover:not(:disabled) {
  background: #eef7fe;
  border-color: #a9cfe8;
}

.btn:focus-visible {
  outline: 3px solid rgba(21, 151, 229, 0.45);
  outline-offset: 2px;
}

/* ---------- 成功页 ---------- */
.success-card {
  text-align: center;
  padding: 66px 44px 60px;
}

.success-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 80px;
  height: 80px;
  margin: 0 auto 24px;
  border-radius: 50%;
  background: linear-gradient(145deg, #2ea9f0, #0d63a5);
  color: #fff;
  font-size: 1.9rem;
  box-shadow: 0 14px 30px rgba(13, 99, 165, 0.24);
}

.success-card h2 {
  margin: 0 0 12px;
  color: var(--enq-ink);
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.01em;
}

.success-desc {
  max-width: 560px;
  margin: 0 auto 24px;
  color: var(--enq-muted);
  font-size: 15px;
  line-height: 1.8;
}

.success-no {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
  padding: 12px 22px;
  border: 1px dashed #c2dcf0;
  border-radius: 10px;
  background: #f5fafe;
  color: var(--enq-muted);
  font-size: 14px;
}

.success-no strong {
  color: var(--enq-ink);
  font-family: "DM Sans", Arial, sans-serif;
  letter-spacing: 0.06em;
}

.success-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
}

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .enq-page-banner {
    min-height: 260px;
  }

  .enq-banner-overlay {
    padding: 92px 20px 34px;
  }

  .enq-banner-title {
    font-size: 26px;
  }

  .enq-banner-title::after {
    width: 40px;
    margin-top: 14px;
  }

  .contact-section {
    padding: 32px 0 56px;
  }

  .enq-container {
    width: calc(100% - 32px);
  }

  .enquiry-form,
  .success-card {
    padding: 26px 20px 24px;
    border-radius: 14px;
  }

  .grid-2,
  .interest-grid {
    grid-template-columns: 1fr;
  }

  .form-section {
    margin-bottom: 28px;
  }

  .form-section + .form-section {
    padding-top: 24px;
  }

  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .btn {
    width: 100%;
  }

  .success-card {
    padding: 46px 22px 42px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .interest-item,
  .btn,
  .consent-box,
  .interest-box {
    transition: none;
  }

  .interest-item:hover,
  .btn-primary:hover:not(:disabled) {
    transform: none;
  }
}
</style>
