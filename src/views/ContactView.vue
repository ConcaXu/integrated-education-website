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
.contact-page {
  background: #fbfbf8;
}

/* ---------- banner ---------- */
.enq-page-banner {
  position: relative;
  height: 380px;
  background-size: cover;
  background-position: center;
  padding-top: 70px;
}

.enq-banner-overlay {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: linear-gradient(180deg, rgba(26, 48, 32, 0.72), rgba(26, 48, 32, 0.55));
  color: #fff;
  text-align: center;
  padding: 0 20px;
}

.enq-banner-title {
  font-size: 3rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  margin: 0 0 14px;
  text-transform: uppercase;
  color: #fff;
  text-shadow: 0 2px 12px rgba(0, 0, 0, 0.28);
}

.banner-sub {
  font-size: 1.05rem;
  opacity: 0.94;
  margin: 0;
  max-width: 640px;
  line-height: 1.7;
  color: #fff;
}

/* ---------- 表单容器 ---------- */
.enq-container {
  max-width: var(--shell);
  margin: 0 auto;
  padding: 0 34px;
}

.contact-section {
  padding: 56px 0 80px;
}

.enquiry-form,
.success-card {
  max-width: 980px;
  margin: 0 auto;
  background: #fff;
  border: 1px solid #ececec;
  border-radius: 14px;
  padding: 40px 44px 36px;
  box-shadow: 0 10px 36px rgba(46, 80, 56, 0.06);
}

.form-intro {
  margin: 0 0 26px;
  padding: 14px 18px;
  background: rgba(142, 167, 137, 0.14);
  border-left: 3px solid var(--primary-color, #2e5038);
  border-radius: 6px;
  color: #4a5a4e;
  font-size: 0.94rem;
  line-height: 1.7;
}

/* ---------- 分区 ---------- */
.form-section {
  border: 0;
  padding: 0;
  margin: 0 0 30px;
}

.form-section legend {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 1.06rem;
  font-weight: 600;
  color: var(--primary-dark, #1a3020);
  margin-bottom: 18px;
  padding: 0;
}

.sec-index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: var(--primary-color, #2e5038);
  color: #fff;
  font-size: 0.82rem;
  font-weight: 700;
}

.section-hint {
  margin: -8px 0 14px;
  font-size: 0.9rem;
  color: #6b7a6f;
}

/* ---------- 栅格 ---------- */
.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 22px;
}

.field--full {
  grid-column: 1 / -1;
}

/* ---------- 字段 ---------- */
.field label {
  display: block;
  margin-bottom: 7px;
  font-size: 0.9rem;
  font-weight: 500;
  color: #3a463d;
}

.req {
  color: #c0392b;
  margin-left: 3px;
}

.field input[type='text'],
.field input[type='email'],
.field input[type='tel'],
.field select,
.field textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 13px;
  border: 1px solid #dcdfd9;
  border-radius: 8px;
  background: #fff;
  font-size: 0.94rem;
  color: #2c332e;
  font-family: inherit;
  transition: border-color 0.18s, box-shadow 0.18s;
}

.field textarea {
  resize: vertical;
  min-height: 130px;
  line-height: 1.7;
}

.field input:focus,
.field select:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--primary-color, #2e5038);
  box-shadow: 0 0 0 3px rgba(46, 80, 56, 0.12);
}

.field.invalid input,
.field.invalid select,
.field.invalid textarea {
  border-color: #d9534f;
}

.field-error {
  margin: 6px 0 0;
  font-size: 0.82rem;
  color: #c0392b;
}

.field-foot {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.counter {
  margin-top: 6px;
  font-size: 0.78rem;
  color: #9aa69d;
  white-space: nowrap;
}

/* ---------- 可搜索下拉 ---------- */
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
  color: #8c998f;
  font-size: 0.8rem;
}

.combo-arrow {
  right: 14px;
  pointer-events: none;
}

.combo-clear {
  right: 34px;
  cursor: pointer;
}

.combo-panel {
  position: absolute;
  z-index: 30;
  top: calc(100% + 6px);
  left: 0;
  right: 0;
  max-height: 260px;
  overflow-y: auto;
  margin: 0;
  padding: 6px 0;
  list-style: none;
  background: #fff;
  border: 1px solid #e3e7e1;
  border-radius: 8px;
  box-shadow: 0 12px 28px rgba(20, 30, 22, 0.12);
}

.combo-panel li {
  padding: 9px 14px;
  font-size: 0.92rem;
  color: #35403a;
  cursor: pointer;
}

.combo-panel li:hover,
.combo-panel li.active {
  background: rgba(46, 80, 56, 0.08);
  color: var(--primary-color, #2e5038);
}

.combo-empty {
  color: #9aa69d !important;
  text-align: center;
  cursor: default !important;
  background: none !important;
}

/* ---------- 兴趣多选 ---------- */
.interest-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.interest-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid #e3e7e1;
  border-radius: 9px;
  cursor: pointer;
  transition: all 0.16s;
  font-size: 0.92rem;
  color: #3a463d;
  background: #fff;
}

.interest-item:hover {
  border-color: rgba(46, 80, 56, 0.45);
}

.interest-item input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.interest-box {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  border: 1.5px solid #c9d1ca;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.16s;
}

.interest-box i {
  font-size: 0.65rem;
  color: #fff;
  opacity: 0;
}

.interest-item.checked {
  border-color: var(--primary-color, #2e5038);
  background: rgba(46, 80, 56, 0.06);
}

.interest-item.checked .interest-box {
  background: var(--primary-color, #2e5038);
  border-color: var(--primary-color, #2e5038);
}

.interest-item.checked .interest-box i {
  opacity: 1;
}

.interest-item.featured {
  border-width: 1.5px;
  border-color: rgba(46, 80, 56, 0.5);
  background: rgba(46, 80, 56, 0.03);
}

.interest-grid.invalid {
  padding: 8px;
  margin: -8px;
  border: 1px dashed #d9534f;
  border-radius: 10px;
}

/* ---------- 同意 ---------- */
.consent-item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 12px;
  cursor: pointer;
  font-size: 0.92rem;
  line-height: 1.7;
  color: #3a463d;
}

.consent-item input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.consent-box {
  flex: 0 0 18px;
  width: 18px;
  height: 18px;
  margin-top: 3px;
  border: 1.5px solid #c9d1ca;
  border-radius: 4px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: all 0.16s;
}

.consent-box i {
  font-size: 0.65rem;
  color: #fff;
  opacity: 0;
}

.consent-item input:checked+.consent-box {
  background: var(--primary-color, #2e5038);
  border-color: var(--primary-color, #2e5038);
}

.consent-item input:checked+.consent-box i {
  opacity: 1;
}

.consent-item.invalid .consent-box {
  border-color: #d9534f;
}

.consent-item--optional {
  color: #6b7a6f;
}

.privacy-note {
  margin: 6px 0 0;
  font-size: 0.82rem;
  color: #8a968c;
}

.privacy-note a {
  color: var(--primary-color, #2e5038);
  text-decoration: underline;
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
  margin: 0 0 16px;
  padding: 12px 16px;
  border-radius: 8px;
  background: #fdf0ef;
  border: 1px solid #f3c9c6;
  color: #b03a2e;
  font-size: 0.9rem;
}

.form-actions {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-top: 8px;
  border-top: 1px solid #f0f1ee;
  margin-top: 8px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 13px 34px;
  border-radius: 8px;
  font-size: 0.96rem;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.18s;
  text-decoration: none;
  font-family: inherit;
}

.btn-primary {
  background: var(--primary-color, #2e5038);
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: var(--primary-dark, #1a3020);
  transform: translateY(-1px);
  box-shadow: 0 8px 20px rgba(46, 80, 56, 0.22);
}

.btn-primary:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.btn-ghost {
  background: transparent;
  color: var(--primary-color, #2e5038);
  border-color: #d7ddd6;
}

.btn-ghost:hover {
  background: rgba(46, 80, 56, 0.06);
}

/* ---------- 成功页 ---------- */
.success-card {
  text-align: center;
  padding: 66px 44px;
}

.success-icon {
  width: 74px;
  height: 74px;
  margin: 0 auto 22px;
  border-radius: 50%;
  background: rgba(46, 80, 56, 0.1);
  color: var(--primary-color, #2e5038);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2rem;
}

.success-card h2 {
  margin: 0 0 12px;
  font-size: 1.7rem;
  color: var(--primary-dark, #1a3020);
}

.success-desc {
  margin: 0 0 22px;
  color: #5a6b5f;
  line-height: 1.8;
}

.success-no {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 10px 20px;
  margin-bottom: 28px;
  background: #f6f8f5;
  border: 1px dashed #ccd6cd;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #5a6b5f;
}

.success-no strong {
  font-family: Consolas, Monaco, monospace;
  color: var(--primary-dark, #1a3020);
  letter-spacing: 0.04em;
}

.success-actions {
  display: flex;
  gap: 14px;
  justify-content: center;
  flex-wrap: wrap;
}

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .enquiry-form,
  .success-card {
    padding: 28px 22px 26px;
    border-radius: 10px;
  }

  .grid-2,
  .interest-grid {
    grid-template-columns: 1fr;
  }

  .enq-banner-title {
    font-size: 2.1rem;
  }

  .enq-page-banner {
    height: 300px;
  }

  .contact-section {
    padding: 32px 0 56px;
  }
}
</style>
