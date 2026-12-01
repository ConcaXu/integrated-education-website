<!--
  后台「咨询表单」管理页（/admin/enquiry）。

  功能边界（严格对齐接口文档第三部分）：
  - 查：分页列表 + 多条件筛选 + 详情；
  - 改：跟进（只能改 status / followUpBy / remark，原始报名数据不可改）；
  - 删：单条 / 批量物理删除，二次确认（文档建议优先置「无效」而非删除，页面也给了提示）；
  - 导出：POST + form-urlencoded 拉 xlsx 文件流。
  - **没有新增**：后端刻意不提供新增接口，后台不允许代客录入，新增只能由访客在前台 /enquiry 提交。

  权限：list / query / edit / remove / export 五个标识分别控制对应操作，
  无权限的按钮不渲染（而不是渲染后报 403）。
-->
<template>
  <div class="eq">
    <header class="eq-top">
      <div class="eq-top__inner">
        <router-link class="eq-brand" :to="ADMIN_HOME">
          <img :src="siteLogo" alt="APIMTC" />
          <span class="eq-brand__divider" aria-hidden="true"></span>
          <span class="eq-brand__label">{{ isEn ? "Enquiries" : "咨询表单" }}</span>
        </router-link>

        <div class="eq-top__actions">
          <button type="button" class="eq-lang" @click="toggleLang">
            {{ lang === "zh-CN" ? "EN" : "中" }}
          </button>

          <router-link class="eq-link" :to="ADMIN_HOME">
            {{ isEn ? "Console" : "控制台" }}
          </router-link>

          <router-link class="eq-link" to="/">
            {{ isEn ? "View site" : "返回网站" }}
          </router-link>

          <span class="eq-user">
            <span class="eq-user__avatar" aria-hidden="true">{{ initial }}</span>
            <span class="eq-user__name">{{ displayName }}</span>
          </span>

          <button type="button" class="eq-logout" @click="handleLogout">
            {{ isEn ? "Log out" : "退出登录" }}
          </button>
        </div>
      </div>
    </header>

    <div class="eq-main">
      <div class="eq-shell">
        <nav class="eq-crumb" :aria-label="isEn ? 'Breadcrumb' : '面包屑'">
          <router-link :to="ADMIN_HOME">{{ isEn ? "Admin console" : "管理后台" }}</router-link>
          <span aria-hidden="true">/</span>
          <span>{{ isEn ? "Enquiries" : "咨询表单" }}</span>
        </nav>

        <header class="eq-head">
          <div class="eq-head__text">
            <p class="eq-eyebrow">CONTENT · ENQUIRIES</p>
            <h1 class="eq-title">{{ isEn ? "Enquiries" : "咨询表单" }}</h1>
            <p class="eq-sub">
              <template v-if="canList">
                {{ isEn ? "Records matching the current filters:" : "当前筛选条件下的记录共" }}
                <strong>{{ total }}</strong>
                {{ isEn ? "" : "条" }}
              </template>
              <template v-else>
                {{ isEn ? "Your account has no access to this module." : "当前账号没有该模块的访问权限。" }}
              </template>
            </p>
          </div>

          <div class="eq-head__actions">
            <button
              v-if="canExport"
              type="button"
              class="eq-btn eq-btn--ghost"
              :disabled="exporting"
              @click="handleExport"
            >
              {{ exporting ? (isEn ? "Exporting…" : "导出中…") : isEn ? "Export XLSX" : "导出 XLSX" }}
            </button>
            <button
              v-if="canList"
              type="button"
              class="eq-btn eq-btn--ghost"
              :disabled="loading"
              @click="loadList"
            >
              {{ isEn ? "Refresh" : "刷新" }}
            </button>
          </div>
        </header>

        <p class="eq-note">
          <span class="eq-note__mark" aria-hidden="true">i</span>
          <span>
            {{
              isEn
                ? "New enquiries can only be submitted by visitors on the public enquiry form — the backend deliberately provides no create endpoint, so this console has no “add” action. To retire a record, set its status to “Invalid” instead of deleting it (deletion is permanent)."
                : "新增咨询只能由访客在前台「在线咨询」页提交——后端刻意不提供新增接口，因此此处没有「新增」按钮。作废记录建议把状态改为「无效」而非删除（删除是物理删除，不可恢复）。"
            }}
          </span>
        </p>

        <!-- 无权限 -->
        <section v-if="!canList" class="eq-empty eq-empty--panel">
          <h2>{{ isEn ? "Access denied" : "无访问权限" }}</h2>
          <p>
            {{
              isEn
                ? "Ask an administrator to grant your role the permission code below."
                : "请联系管理员为你的角色分配下方权限标识。"
            }}
          </p>
          <code>content:enquiry:list</code>
        </section>

        <template v-else>
          <!-- 筛选 -->
          <form class="eq-filters" @submit.prevent="search">
            <label class="eq-field eq-field--wide">
              <span class="eq-field__label">{{ isEn ? "Keyword" : "关键词" }}</span>
              <input
                v-model="filters.keyword"
                type="search"
                :placeholder="isEn ? 'Name, email or organisation' : '姓名 / 邮箱 / 机构'"
              />
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Status" : "处理状态" }}</span>
              <select v-model="filters.status">
                <option value="">{{ isEn ? "All" : "全部" }}</option>
                <option v-for="item in STATUS_OPTIONS" :key="item.value" :value="item.value">
                  {{ isEn ? item.en : item.zh }}
                </option>
              </select>
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Organisation type" : "机构类型" }}</span>
              <select v-model="filters.orgType">
                <option value="">{{ isEn ? "All" : "全部" }}</option>
                <option v-for="item in orgTypes" :key="item.code" :value="item.code">
                  {{ isEn ? item.labelEn : item.labelZh }}
                </option>
              </select>
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Interest" : "兴趣领域" }}</span>
              <select v-model="filters.interests">
                <option value="">{{ isEn ? "All" : "全部" }}</option>
                <option v-for="item in interests" :key="item.code" :value="item.code">
                  {{ isEn ? item.labelEn : item.labelZh }}
                </option>
              </select>
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Destination" : "首选目的地" }}</span>
              <select v-model="filters.destination">
                <option value="">{{ isEn ? "All" : "全部" }}</option>
                <option v-for="item in destinations" :key="item.code" :value="item.code">
                  {{ isEn ? item.labelEn : item.labelZh }}
                </option>
              </select>
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Source channel" : "获知渠道" }}</span>
              <select v-model="filters.sourceChannel">
                <option value="">{{ isEn ? "All" : "全部" }}</option>
                <option v-for="item in sourceChannels" :key="item.code" :value="item.code">
                  {{ isEn ? item.labelEn : item.labelZh }}
                </option>
              </select>
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Submitted from" : "提交时间起" }}</span>
              <input v-model="filters.beginTime" type="date" />
            </label>

            <label class="eq-field">
              <span class="eq-field__label">{{ isEn ? "Submitted to" : "提交时间止" }}</span>
              <input v-model="filters.endTime" type="date" />
            </label>

            <div class="eq-filters__actions">
              <button type="submit" class="eq-btn eq-btn--primary">
                {{ isEn ? "Search" : "查询" }}
              </button>
              <button type="button" class="eq-btn eq-btn--plain" @click="resetFilters">
                {{ isEn ? "Reset" : "重置" }}
              </button>
            </div>
          </form>

          <p v-if="optionsError" class="eq-alert eq-alert--soft" role="status">
            {{
              isEn
                ? "Option labels could not be loaded; codes are shown instead."
                : "码值字典加载失败，筛选项与标签将退回显示原始码值。"
            }}
          </p>

          <p v-if="listError" class="eq-alert" role="alert">
            {{ listError }}
            <button type="button" class="eq-alert__retry" @click="loadList">
              {{ isEn ? "Retry" : "重试" }}
            </button>
          </p>

          <!-- 批量操作条 -->
          <div v-if="canRemove && selectedIds.length" class="eq-bulk">
            <span>{{ isEn ? `${selectedIds.length} selected` : `已选择 ${selectedIds.length} 条` }}</span>
            <button
              type="button"
              class="eq-btn eq-btn--danger eq-btn--sm"
              @click="askDelete(records.filter((row) => selectedIds.includes(row.id)))"
            >
              {{ isEn ? "Delete selected" : "批量删除" }}
            </button>
          </div>

          <!-- 列表 -->
          <div class="eq-tablewrap">
            <table class="eq-table">
              <thead>
                <tr>
                  <th v-if="canRemove" class="eq-col-check">
                    <input
                      type="checkbox"
                      :checked="allSelected"
                      :aria-label="isEn ? 'Select all on this page' : '全选本页'"
                      @change="toggleAll"
                    />
                  </th>
                  <th>{{ isEn ? "Reference" : "咨询编号" }}</th>
                  <th>{{ isEn ? "Contact" : "联系人" }}</th>
                  <th>{{ isEn ? "Organisation" : "机构" }}</th>
                  <th>{{ isEn ? "Interests" : "兴趣领域" }}</th>
                  <th>{{ isEn ? "Trip" : "目的地 / 人数" }}</th>
                  <th>{{ isEn ? "Status" : "状态" }}</th>
                  <th class="eq-col-actions">{{ isEn ? "Actions" : "操作" }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-if="loading">
                  <td :colspan="canRemove ? 8 : 7" class="eq-cell-state">
                    {{ isEn ? "Loading…" : "加载中…" }}
                  </td>
                </tr>
                <tr v-else-if="!records.length">
                  <td :colspan="canRemove ? 8 : 7" class="eq-cell-state">
                    {{ isEn ? "No enquiries match these filters." : "没有符合条件的咨询记录。" }}
                  </td>
                </tr>
                <tr v-for="row in records" v-else :key="row.id">
                  <td v-if="canRemove" class="eq-col-check">
                    <input
                      v-model="selectedIds"
                      type="checkbox"
                      :value="row.id"
                      :aria-label="isEn ? `Select ${row.enquiryNo}` : `选择 ${row.enquiryNo}`"
                    />
                  </td>
                  <td>
                    <span class="eq-ref">{{ row.enquiryNo || `#${row.id}` }}</span>
                    <span class="eq-ref__time">{{ formatTime(row.createTime) }}</span>
                  </td>
                  <td>
                    <span class="eq-strong">{{ fullName(row) }}</span>
                    <span class="eq-dim">{{ row.email }}</span>
                    <span class="eq-dim">{{ row.mobile }}</span>
                  </td>
                  <td>
                    <span class="eq-strong">{{ row.organisation || "—" }}</span>
                    <span class="eq-dim">{{ optionLabel(orgTypes, row.orgType) }}</span>
                  </td>
                  <td>
                    <span class="eq-interests">{{ interestsLabel(row) }}</span>
                  </td>
                  <td>
                    <span class="eq-strong">{{ optionLabel(destinations, row.destination) }}</span>
                    <span class="eq-dim">{{ optionLabel(participants, row.participants) }}</span>
                  </td>
                  <td>
                    <span class="eq-status" :class="`eq-status--${row.status}`">
                      {{ statusLabel(row.status) }}
                    </span>
                  </td>
                  <td class="eq-col-actions">
                    <button
                      v-if="canQuery"
                      type="button"
                      class="eq-act"
                      @click="openDetail(row)"
                    >
                      {{ isEn ? "View" : "详情" }}
                    </button>
                    <button
                      v-if="canEdit"
                      type="button"
                      class="eq-act eq-act--brand"
                      @click="openEdit(row)"
                    >
                      {{ isEn ? "Follow up" : "跟进" }}
                    </button>
                    <button
                      v-if="canRemove"
                      type="button"
                      class="eq-act eq-act--danger"
                      @click="askDelete([row])"
                    >
                      {{ isEn ? "Delete" : "删除" }}
                    </button>
                    <span v-if="!canQuery && !canEdit && !canRemove" class="eq-dim">—</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 分页 -->
          <footer class="eq-pager">
            <label class="eq-pager__size">
              <span>{{ isEn ? "Rows" : "每页" }}</span>
              <select :value="pageSize" @change="changePageSize">
                <option :value="10">10</option>
                <option :value="20">20</option>
                <option :value="50">50</option>
              </select>
            </label>

            <span class="eq-pager__info">
              {{ isEn ? `Page ${pageNum} of ${pageCount}` : `第 ${pageNum} / ${pageCount} 页` }}
            </span>

            <div class="eq-pager__btns">
              <button
                type="button"
                class="eq-btn eq-btn--plain eq-btn--sm"
                :disabled="pageNum <= 1 || loading"
                @click="gotoPage(pageNum - 1)"
              >
                {{ isEn ? "Prev" : "上一页" }}
              </button>
              <button
                type="button"
                class="eq-btn eq-btn--plain eq-btn--sm"
                :disabled="pageNum >= pageCount || loading"
                @click="gotoPage(pageNum + 1)"
              >
                {{ isEn ? "Next" : "下一页" }}
              </button>
            </div>
          </footer>
        </template>
      </div>
    </div>

    <!-- 详情 -->
    <div v-if="detailRow" class="eq-modal" role="dialog" aria-modal="true" @click.self="closeDetail">
      <div class="eq-modal__panel eq-modal__panel--lg">
        <header class="eq-modal__head">
          <div>
            <p class="eq-modal__eyebrow">{{ isEn ? "Enquiry detail" : "咨询详情" }}</p>
            <h2 class="eq-modal__title">{{ detailRow.enquiryNo || `#${detailRow.id}` }}</h2>
          </div>
          <button type="button" class="eq-modal__close" :aria-label="isEn ? 'Close' : '关闭'" @click="closeDetail">
            ×
          </button>
        </header>

        <div class="eq-modal__body">
          <p v-if="detailLoading" class="eq-dim">{{ isEn ? "Refreshing status…" : "正在刷新状态…" }}</p>
          <p v-else-if="detailMissing" class="eq-alert" role="alert">
            {{
              isEn
                ? "This record no longer exists — it may have been deleted. The data below is a stale snapshot."
                : "该记录已不存在（可能已被删除），下方为列表中的历史快照。"
            }}
          </p>

          <dl class="eq-detail">
            <div v-for="field in detailFields" :key="field.label" class="eq-detail__row">
              <dt>{{ field.label }}</dt>
              <dd>{{ field.value }}</dd>
            </div>
          </dl>

          <section class="eq-detail__message">
            <h3>{{ isEn ? "Message" : "咨询内容" }}</h3>
            <p>{{ detailRow.message || "—" }}</p>
          </section>
        </div>

        <footer class="eq-modal__foot">
          <button type="button" class="eq-btn eq-btn--plain" @click="closeDetail">
            {{ isEn ? "Close" : "关闭" }}
          </button>
          <button
            v-if="canEdit"
            type="button"
            class="eq-btn eq-btn--primary"
            @click="editFromDetail"
          >
            {{ isEn ? "Follow up" : "跟进处理" }}
          </button>
        </footer>
      </div>
    </div>

    <!-- 跟进 -->
    <div v-if="editRow" class="eq-modal" role="dialog" aria-modal="true" @click.self="closeEdit">
      <div class="eq-modal__panel">
        <header class="eq-modal__head">
          <div>
            <p class="eq-modal__eyebrow">{{ isEn ? "Follow up" : "跟进处理" }}</p>
            <h2 class="eq-modal__title">{{ editRow.enquiryNo || `#${editRow.id}` }}</h2>
          </div>
          <button type="button" class="eq-modal__close" :aria-label="isEn ? 'Close' : '关闭'" @click="closeEdit">
            ×
          </button>
        </header>

        <div class="eq-modal__body">
          <p class="eq-modal__hint">
            {{
              isEn
                ? "Only status, owner and the internal note can be changed — submitted contact details are read-only."
                : "仅可修改处理状态、跟进人与内部备注；访客提交的联系方式等原始数据不可修改。"
            }}
          </p>

          <label class="eq-field eq-field--block">
            <span class="eq-field__label">{{ isEn ? "Status" : "处理状态" }}</span>
            <select v-model="editForm.status">
              <option v-for="item in STATUS_OPTIONS" :key="item.value" :value="item.value">
                {{ isEn ? item.en : item.zh }}
              </option>
            </select>
          </label>

          <label class="eq-field eq-field--block">
            <span class="eq-field__label">{{ isEn ? "Owner" : "跟进人" }}</span>
            <input
              v-model="editForm.followUpBy"
              type="text"
              :placeholder="isEn ? 'Defaults to your account' : '留空则自动取当前登录账号'"
            />
          </label>

          <label class="eq-field eq-field--block">
            <span class="eq-field__label">{{ isEn ? "Internal note" : "内部备注" }}</span>
            <textarea
              v-model="editForm.remark"
              rows="4"
              :placeholder="isEn ? 'Visible to staff only' : '仅内部可见'"
            ></textarea>
          </label>

          <p v-if="editError" class="eq-alert" role="alert">{{ editError }}</p>
        </div>

        <footer class="eq-modal__foot">
          <button type="button" class="eq-btn eq-btn--plain" :disabled="saving" @click="closeEdit">
            {{ isEn ? "Cancel" : "取消" }}
          </button>
          <button type="button" class="eq-btn eq-btn--primary" :disabled="saving" @click="submitEdit">
            {{ saving ? (isEn ? "Saving…" : "保存中…") : isEn ? "Save" : "保存" }}
          </button>
        </footer>
      </div>
    </div>

    <!-- 删除确认 -->
    <div v-if="deleteTarget.length" class="eq-modal" role="dialog" aria-modal="true" @click.self="closeDelete">
      <div class="eq-modal__panel eq-modal__panel--sm">
        <header class="eq-modal__head">
          <div>
            <p class="eq-modal__eyebrow">{{ isEn ? "Confirm" : "确认操作" }}</p>
            <h2 class="eq-modal__title">{{ isEn ? "Delete records?" : "确认删除？" }}</h2>
          </div>
          <button type="button" class="eq-modal__close" :aria-label="isEn ? 'Close' : '关闭'" @click="closeDelete">
            ×
          </button>
        </header>

        <div class="eq-modal__body">
          <p class="eq-modal__hint">
            {{
              isEn
                ? `${deleteTarget.length} record(s) will be permanently removed. This cannot be undone — setting the status to “Invalid” keeps the audit trail instead.`
                : `将永久删除 ${deleteTarget.length} 条记录，不可恢复。若只是作废，建议改为「无效」以保留留痕。`
            }}
          </p>

          <ul class="eq-delist">
            <li v-for="row in deleteTarget.slice(0, 6)" :key="row.id">
              {{ row.enquiryNo || `#${row.id}` }} · {{ fullName(row) }}
            </li>
            <li v-if="deleteTarget.length > 6" class="eq-dim">
              {{ isEn ? `and ${deleteTarget.length - 6} more…` : `以及另外 ${deleteTarget.length - 6} 条…` }}
            </li>
          </ul>

          <p v-if="deleteError" class="eq-alert" role="alert">{{ deleteError }}</p>
        </div>

        <footer class="eq-modal__foot">
          <button type="button" class="eq-btn eq-btn--plain" :disabled="deleting" @click="closeDelete">
            {{ isEn ? "Cancel" : "取消" }}
          </button>
          <button type="button" class="eq-btn eq-btn--danger" :disabled="deleting" @click="confirmDelete">
            {{ deleting ? (isEn ? "Deleting…" : "删除中…") : isEn ? "Delete" : "确认删除" }}
          </button>
        </footer>
      </div>
    </div>

    <!-- 轻提示 -->
    <p v-if="toastText" class="eq-toast" :class="toastType === 'err' ? 'is-err' : 'is-ok'" role="status">
      {{ toastText }}
    </p>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, reactive, ref } from "vue";
import { useRouter } from "vue-router";
import siteLogo from "@/assets/images/logo.webp";
import { fetchEnquiryOptions, type EnquiryOption, type EnquiryOptions } from "@/apis/enquiry";
import {
  deleteEnquiry,
  exportEnquiries,
  fetchEnquiryDetail,
  fetchEnquiryList,
  updateEnquiry,
  type EnquiryDetail,
  type EnquiryListQuery,
  type EnquiryRecord,
} from "@/apis/enquiryAdmin";
import { useAuth } from "@/composables/useAuth";
import { useI18n } from "@/composables/useI18n";
import { ADMIN_HOME, ADMIN_LOGIN } from "@/router";

const router = useRouter();
const { lang, toggleLang } = useI18n();
const isEn = computed(() => lang.value === "en");

const { user, hasPermission, logout } = useAuth();

const canList = computed(() => hasPermission("content:enquiry:list"));
const canQuery = computed(() => hasPermission("content:enquiry:query"));
const canEdit = computed(() => hasPermission("content:enquiry:edit"));
const canRemove = computed(() => hasPermission("content:enquiry:remove"));
const canExport = computed(() => hasPermission("content:enquiry:export"));

const displayName = computed(() => user.value?.nickName || user.value?.userName || "");
const initial = computed(() => (displayName.value || "A").charAt(0).toUpperCase());

/* ------------------------------ 码值字典 ------------------------------ */

const STATUS_OPTIONS = [
  { value: "0", zh: "待处理", en: "New" },
  { value: "1", zh: "跟进中", en: "In Progress" },
  { value: "2", zh: "已完成", en: "Closed" },
  { value: "3", zh: "无效", en: "Invalid" },
];

const options = ref<EnquiryOptions | null>(null);
const optionsError = ref(false);

const orgTypes = computed<EnquiryOption[]>(() => options.value?.orgTypes ?? []);
const interests = computed<EnquiryOption[]>(() => options.value?.interests ?? []);
const destinations = computed<EnquiryOption[]>(() => options.value?.destinations ?? []);
const participants = computed<EnquiryOption[]>(() => options.value?.participants ?? []);
const sourceChannels = computed<EnquiryOption[]>(() => options.value?.sourceChannels ?? []);

function optionLabel(list: EnquiryOption[] | undefined, code?: string | null): string {
  const value = String(code ?? "").trim();
  if (!value) return "—";
  const hit = (list ?? []).find((item) => item.code === value);
  if (!hit) return value;
  return isEn.value ? hit.labelEn : hit.labelZh;
}

function statusLabel(code?: string | null): string {
  const hit = STATUS_OPTIONS.find((item) => item.value === String(code ?? ""));
  if (!hit) return "—";
  return isEn.value ? hit.en : hit.zh;
}

function interestsLabel(row: EnquiryRecord): string {
  const codes = String(row.interests ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (!codes.length) return "—";
  return codes.map((code) => optionLabel(interests.value, code)).join(isEn.value ? ", " : "、");
}

function fullName(row: EnquiryRecord): string {
  const name = `${row.lastName ?? ""} ${row.firstName ?? ""}`.trim();
  return name || "—";
}

/** 后端给 "2026-11-30 18:05:12"，展示到分钟 */
function formatTime(raw?: string | null): string {
  const text = String(raw ?? "").trim();
  if (!text) return "—";
  return text.length > 16 ? text.slice(0, 16) : text;
}

/* ------------------------------ 列表 ------------------------------ */

const filters = reactive({
  keyword: "",
  orgType: "",
  interests: "",
  destination: "",
  sourceChannel: "",
  status: "",
  beginTime: "",
  endTime: "",
});

const records = ref<EnquiryRecord[]>([]);
const total = ref(0);
const pageNum = ref(1);
const pageSize = ref(10);
const loading = ref(false);
const listError = ref("");
const selectedIds = ref<number[]>([]);

const pageCount = computed(() => Math.max(1, Math.ceil(total.value / pageSize.value)));
const allSelected = computed(
  () => records.value.length > 0 && selectedIds.value.length === records.value.length,
);

function currentQuery(): EnquiryListQuery {
  return { ...filters };
}

async function loadList() {
  if (!canList.value) return;
  loading.value = true;
  listError.value = "";
  try {
    const res = await fetchEnquiryList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      ...currentQuery(),
    });
    // 当前页被删空时回退一页，避免停在空白页
    if (!res.rows.length && res.total > 0 && pageNum.value > 1) {
      pageNum.value = Math.min(pageCount.value, pageNum.value - 1);
      loading.value = false;
      await loadList();
      return;
    }
    records.value = res.rows;
    total.value = res.total;
    selectedIds.value = [];
  } catch (error) {
    listError.value =
      (error as Error)?.message || (isEn.value ? "Failed to load enquiries" : "咨询列表加载失败，请重试");
    records.value = [];
    total.value = 0;
    selectedIds.value = [];
  } finally {
    loading.value = false;
  }
}

function search() {
  pageNum.value = 1;
  void loadList();
}

function resetFilters() {
  filters.keyword = "";
  filters.orgType = "";
  filters.interests = "";
  filters.destination = "";
  filters.sourceChannel = "";
  filters.status = "";
  filters.beginTime = "";
  filters.endTime = "";
  search();
}

function gotoPage(next: number) {
  const target = Math.min(Math.max(1, next), pageCount.value);
  if (target === pageNum.value) return;
  pageNum.value = target;
  void loadList();
}

function changePageSize(event: Event) {
  const value = Number((event.target as HTMLSelectElement).value);
  pageSize.value = Number.isFinite(value) && value > 0 ? value : 10;
  pageNum.value = 1;
  void loadList();
}

function toggleAll(event: Event) {
  const checked = (event.target as HTMLInputElement).checked;
  selectedIds.value = checked ? records.value.map((row) => row.id) : [];
}

/* ------------------------------ 导出 ------------------------------ */

const exporting = ref(false);

async function handleExport() {
  if (!canExport.value || exporting.value) return;
  exporting.value = true;
  try {
    const filename = await exportEnquiries(currentQuery());
    showToast(isEn.value ? `Download started: ${filename}` : `已开始下载：${filename}`);
  } catch (error) {
    showToast(
      (error as Error)?.message || (isEn.value ? "Export failed" : "导出失败，请稍后重试"),
      "err",
    );
  } finally {
    exporting.value = false;
  }
}

/* ------------------------------ 详情 ------------------------------ */

const detailRow = ref<EnquiryRecord | null>(null);
const detailExtra = ref<EnquiryDetail | null>(null);
const detailLoading = ref(false);
const detailMissing = ref(false);

async function openDetail(row: EnquiryRecord) {
  detailRow.value = row;
  detailExtra.value = null;
  detailMissing.value = false;
  if (!canQuery.value) return;

  detailLoading.value = true;
  try {
    const detail = await fetchEnquiryDetail(row.id);
    detailExtra.value = detail;
    // 详情接口 data 为 null 时 code 仍是 200，需自行判空
    detailMissing.value = detail === null;
  } catch (error) {
    showToast(
      (error as Error)?.message || (isEn.value ? "Failed to load detail" : "详情加载失败"),
      "err",
    );
  } finally {
    detailLoading.value = false;
  }
}

function closeDetail() {
  detailRow.value = null;
  detailExtra.value = null;
  detailMissing.value = false;
}

/** 详情弹窗里点「跟进」：关掉详情再开跟进，避免两层弹窗叠着 */
function editFromDetail() {
  const row = detailRow.value;
  closeDetail();
  if (row) openEdit(row);
}

const detailFields = computed(() => {
  const row = detailRow.value;
  if (!row) return [];
  const L = (zh: string, en: string) => (isEn.value ? en : zh);
  // 状态优先用详情接口的最新值（列表可能已过期）
  const status = detailExtra.value?.status ?? row.status;

  return [
    { label: L("咨询编号", "Reference"), value: row.enquiryNo || `#${row.id}` },
    { label: L("提交时间", "Submitted"), value: formatTime(row.createTime) },
    { label: L("处理状态", "Status"), value: statusLabel(status) },
    { label: L("跟进人", "Owner"), value: row.followUpBy || "—" },
    { label: L("最近跟进", "Last follow-up"), value: formatTime(row.followUpTime) },
    { label: L("姓氏", "Last name"), value: row.lastName || "—" },
    { label: L("名字", "First name"), value: row.firstName || "—" },
    { label: L("电子邮箱", "Email"), value: row.email || "—" },
    { label: L("手机 / WhatsApp", "Mobile / WhatsApp"), value: row.mobile || "—" },
    {
      label: L("国家 / 地区", "Country / Region"),
      value: row.countryText || row.countryName || row.countryRegion || "—",
    },
    { label: L("机构名称", "Organisation"), value: row.organisation || "—" },
    { label: L("职位", "Designation"), value: row.designation || "—" },
    { label: L("机构类型", "Organisation type"), value: optionLabel(orgTypes.value, row.orgType) },
    { label: L("兴趣领域", "Interests"), value: interestsLabel(row) },
    { label: L("具体项目", "Programme"), value: row.specificProgramme || "—" },
    { label: L("首选目的地", "Destination"), value: optionLabel(destinations.value, row.destination) },
    { label: L("预计人数", "Participants"), value: optionLabel(participants.value, row.participants) },
    { label: L("期望时间", "Preferred period"), value: row.preferredPeriod || "—" },
    {
      label: L("获知渠道", "Source channel"),
      value: optionLabel(sourceChannels.value, row.sourceChannel),
    },
    { label: L("来源 IP", "Source IP"), value: row.clientIp || "—" },
    {
      label: L("隐私政策", "Privacy consent"),
      value: row.consentPrivacy === "1" ? L("已同意", "Granted") : L("未同意", "Not granted"),
    },
    {
      label: L("营销同意", "Marketing consent"),
      value: row.consentMarketing === "1" ? L("已同意", "Granted") : L("未同意", "Not granted"),
    },
    { label: L("内部备注", "Internal note"), value: row.remark || "—" },
  ];
});

/* ------------------------------ 跟进修改 ------------------------------ */

const editRow = ref<EnquiryRecord | null>(null);
const editForm = reactive({ status: "0", followUpBy: "", remark: "" });
const saving = ref(false);
const editError = ref("");

function openEdit(row: EnquiryRecord) {
  editRow.value = row;
  editForm.status = row.status || "0";
  editForm.followUpBy = row.followUpBy || user.value?.userName || "";
  editForm.remark = row.remark || "";
  editError.value = "";
}

function closeEdit() {
  if (saving.value) return;
  editRow.value = null;
  editError.value = "";
}

async function submitEdit() {
  const row = editRow.value;
  if (!row || saving.value) return;

  saving.value = true;
  editError.value = "";
  try {
    await updateEnquiry({
      id: row.id,
      status: editForm.status,
      followUpBy: editForm.followUpBy.trim(),
      remark: editForm.remark,
    });
    editRow.value = null;
    showToast(isEn.value ? "Follow-up saved" : "跟进信息已保存");
    // 状态/跟进时间由后端回写，重新拉一次列表保证展示与库一致
    await loadList();
  } catch (error) {
    editError.value =
      (error as Error)?.message || (isEn.value ? "Save failed" : "保存失败，请稍后重试");
  } finally {
    saving.value = false;
  }
}

/* ------------------------------ 删除 ------------------------------ */

const deleteTarget = ref<EnquiryRecord[]>([]);
const deleting = ref(false);
const deleteError = ref("");

function askDelete(rows: EnquiryRecord[]) {
  if (!canRemove.value || !rows.length) return;
  deleteTarget.value = [...rows];
  deleteError.value = "";
}

function closeDelete() {
  if (deleting.value) return;
  deleteTarget.value = [];
  deleteError.value = "";
}

async function confirmDelete() {
  const rows = deleteTarget.value;
  if (!rows.length || deleting.value) return;

  deleting.value = true;
  deleteError.value = "";
  try {
    await deleteEnquiry(rows.map((row) => row.id));
    deleteTarget.value = [];
    showToast(
      isEn.value ? `${rows.length} record(s) deleted` : `已删除 ${rows.length} 条记录`,
    );
    // 删空当前页时回退一页
    if (records.value.length <= rows.length && pageNum.value > 1) pageNum.value -= 1;
    await loadList();
  } catch (error) {
    deleteError.value =
      (error as Error)?.message || (isEn.value ? "Delete failed" : "删除失败，请稍后重试");
  } finally {
    deleting.value = false;
  }
}

/* ------------------------------ 轻提示 / 杂项 ------------------------------ */

const toastText = ref("");
const toastType = ref<"ok" | "err">("ok");
let toastTimer = 0;

function showToast(text: string, type: "ok" | "err" = "ok") {
  toastText.value = text;
  toastType.value = type;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toastText.value = "";
  }, 3200);
}

function handleLogout() {
  logout();
  router.replace(ADMIN_LOGIN);
}

/** Esc 关闭最上层弹窗 */
function handleKeydown(event: KeyboardEvent) {
  if (event.key !== "Escape") return;
  if (deleteTarget.value.length) closeDelete();
  else if (editRow.value) closeEdit();
  else if (detailRow.value) closeDetail();
}

onMounted(async () => {
  window.addEventListener("keydown", handleKeydown);
  try {
    options.value = await fetchEnquiryOptions();
  } catch {
    optionsError.value = true;
  }
  if (canList.value) await loadList();
});

onBeforeUnmount(() => {
  window.removeEventListener("keydown", handleKeydown);
  window.clearTimeout(toastTimer);
});
</script>

<style scoped>
.eq {
  --ink: #171717;
  --paper: #f4f1eb;
  --line: #e6dfd3;
  --brand: #ed6d32;
  --brand-dark: #c84f1d;
  --muted: #6f6a63;
  --muted-2: #9a948b;

  min-height: 100vh;
  background: var(--paper);
  font-family: "DM Sans", Arial, sans-serif;
  color: var(--ink);
}

/* 顶栏（与后台首页一致） */
.eq-top {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(23, 23, 23, 0.98);
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.eq-top__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  width: min(100% - 48px, 1240px);
  height: 68px;
  margin: 0 auto;
}

.eq-brand {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  color: #fff;
}

.eq-brand img {
  display: block;
  width: 96px;
  height: auto;
  filter: brightness(0) invert(1);
}

.eq-brand__divider {
  width: 1px;
  height: 18px;
  background: rgba(255, 255, 255, 0.22);
}

.eq-brand__label {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: rgba(255, 255, 255, 0.72);
}

.eq-top__actions {
  display: flex;
  align-items: center;
  gap: 18px;
}

.eq-link {
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.62);
  transition: color 0.18s ease;
}

.eq-link:hover {
  color: #fff;
}

.eq-lang {
  width: 38px;
  height: 30px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  background: transparent;
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.eq-lang:hover {
  border-color: var(--brand);
  background: rgba(237, 109, 50, 0.16);
  color: #fff;
}

.eq-user {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  padding-left: 18px;
  border-left: 1px solid rgba(255, 255, 255, 0.14);
}

.eq-user__avatar {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
  font-size: 13px;
  font-weight: 700;
}

.eq-user__name {
  max-width: 140px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12.5px;
  font-weight: 600;
  color: rgba(255, 255, 255, 0.86);
}

.eq-logout {
  padding: 9px 18px;
  border: 1px solid rgba(255, 255, 255, 0.24);
  border-radius: 999px;
  background: transparent;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.eq-logout:hover {
  background: var(--brand);
  border-color: var(--brand);
}

.eq-lang:focus-visible,
.eq-link:focus-visible,
.eq-logout:focus-visible,
.eq-brand:focus-visible {
  outline: 2px solid #ffbd9e;
  outline-offset: 3px;
  border-radius: 6px;
}

/* 主体 */
.eq-main {
  padding: 34px 0 90px;
}

.eq-shell {
  width: min(100% - 48px, 1240px);
  margin: 0 auto;
}

.eq-crumb {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--muted-2);
}

.eq-crumb a {
  color: var(--muted);
  font-weight: 600;
}

.eq-crumb a:hover {
  color: var(--brand-dark);
}

.eq-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.eq-eyebrow {
  margin: 0 0 10px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.3em;
  color: var(--brand);
}

.eq-title {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: clamp(26px, 3vw, 36px);
  font-weight: 600;
  line-height: 1.2;
}

.eq-sub {
  margin: 10px 0 0;
  font-size: 13px;
  color: var(--muted);
}

.eq-sub strong {
  color: var(--ink);
  font-weight: 700;
}

.eq-head__actions {
  display: flex;
  gap: 10px;
}

/* 按钮 */
.eq-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 10px 18px;
  border-radius: 999px;
  border: 1px solid transparent;
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease,
    opacity 0.18s ease;
}

.eq-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.eq-btn--primary {
  background: var(--brand);
  border-color: var(--brand);
  color: #fff;
}

.eq-btn--primary:not(:disabled):hover {
  background: var(--brand-dark);
  border-color: var(--brand-dark);
}

.eq-btn--ghost {
  background: #fff;
  border-color: var(--line);
  color: #3d3931;
}

.eq-btn--ghost:not(:disabled):hover {
  border-color: var(--brand);
  color: var(--brand-dark);
}

.eq-btn--plain {
  background: transparent;
  border-color: var(--line);
  color: #4a453e;
}

.eq-btn--plain:not(:disabled):hover {
  border-color: #cfc6b6;
  background: #fff;
}

.eq-btn--danger {
  background: #b3382a;
  border-color: #b3382a;
  color: #fff;
}

.eq-btn--danger:not(:disabled):hover {
  background: #94291d;
  border-color: #94291d;
}

.eq-btn--sm {
  padding: 7px 14px;
  font-size: 12px;
}

.eq-btn:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 2px;
}

/* 说明条 */
.eq-note {
  display: flex;
  gap: 10px;
  margin: 22px 0 0;
  padding: 12px 16px;
  border: 1px solid #e8ddc9;
  border-radius: 12px;
  background: #fdf8ef;
  font-size: 12px;
  line-height: 1.7;
  color: #7a6a52;
}

.eq-note__mark {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 17px;
  height: 17px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--brand);
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  font-style: normal;
}

/* 筛选 */
.eq-filters {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(168px, 1fr));
  gap: 14px 16px;
  margin-top: 22px;
  padding: 20px 22px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 14px 34px rgba(23, 23, 23, 0.04);
}

.eq-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.eq-field--wide {
  grid-column: span 2;
}

.eq-field--block {
  margin-top: 16px;
}

.eq-field__label {
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--muted-2);
}

.eq-field input,
.eq-field select,
.eq-field textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e2dbcf;
  border-radius: 9px;
  background: #fdfcf9;
  font-family: inherit;
  font-size: 13px;
  color: var(--ink);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.eq-field textarea {
  resize: vertical;
  line-height: 1.6;
}

.eq-field input:focus,
.eq-field select:focus,
.eq-field textarea:focus {
  outline: none;
  border-color: var(--brand);
  box-shadow: 0 0 0 3px rgba(237, 109, 50, 0.14);
}

.eq-filters__actions {
  display: flex;
  align-items: flex-end;
  gap: 10px;
}

/* 提示 */
.eq-alert {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 18px 0 0;
  padding: 12px 16px;
  border-radius: 12px;
  background: rgba(179, 56, 42, 0.08);
  font-size: 12.5px;
  line-height: 1.6;
  color: #b3382a;
}

.eq-alert--soft {
  background: rgba(200, 160, 60, 0.1);
  color: #8a6d1f;
}

.eq-alert__retry {
  border: 1px solid currentColor;
  border-radius: 999px;
  background: transparent;
  padding: 5px 12px;
  font-family: inherit;
  font-size: 11.5px;
  font-weight: 700;
  color: inherit;
  cursor: pointer;
}

/* 批量条 */
.eq-bulk {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 16px;
  padding: 10px 16px;
  border: 1px solid #f0d7c7;
  border-radius: 12px;
  background: #fdf3ec;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--brand-dark);
}

/* 表格 */
.eq-tablewrap {
  margin-top: 18px;
  border: 1px solid var(--line);
  border-radius: 16px;
  background: #fff;
  overflow-x: auto;
  box-shadow: 0 18px 40px rgba(23, 23, 23, 0.045);
}

.eq-table {
  width: 100%;
  min-width: 960px;
  border-collapse: collapse;
}

.eq-table th {
  padding: 13px 14px;
  border-bottom: 1px solid var(--line);
  background: #fbf9f5;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--muted-2);
  text-align: left;
  white-space: nowrap;
}

.eq-table td {
  padding: 14px;
  border-bottom: 1px solid #f2ede5;
  font-size: 12.5px;
  vertical-align: top;
}

.eq-table tbody tr:last-child td {
  border-bottom: 0;
}

.eq-table tbody tr:hover td {
  background: #fdfbf7;
}

.eq-col-check {
  width: 42px;
  padding-right: 0;
}

.eq-col-check input {
  width: 15px;
  height: 15px;
  accent-color: var(--brand);
  cursor: pointer;
}

.eq-col-actions {
  white-space: nowrap;
  text-align: right;
}

.eq-cell-state {
  padding: 46px 14px;
  text-align: center;
  font-size: 13px;
  color: var(--muted-2);
}

.eq-strong,
.eq-dim,
.eq-ref,
.eq-ref__time,
.eq-interests {
  display: block;
}

.eq-strong {
  font-weight: 600;
  color: var(--ink);
}

.eq-dim {
  margin-top: 3px;
  font-size: 11.5px;
  color: var(--muted-2);
  word-break: break-all;
}

.eq-ref {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  font-weight: 600;
  color: #3d3931;
  white-space: nowrap;
}

.eq-ref__time {
  margin-top: 4px;
  font-size: 11px;
  color: var(--muted-2);
  white-space: nowrap;
}

.eq-interests {
  max-width: 230px;
  font-size: 12px;
  line-height: 1.55;
  color: #4a453e;
}

.eq-status {
  display: inline-block;
  padding: 4px 11px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
}

.eq-status--0 {
  background: rgba(237, 109, 50, 0.12);
  color: var(--brand-dark);
}

.eq-status--1 {
  background: rgba(41, 98, 168, 0.12);
  color: #2962a8;
}

.eq-status--2 {
  background: rgba(46, 125, 90, 0.12);
  color: #2e7d5a;
}

.eq-status--3 {
  background: #f0ece4;
  color: #8d877e;
}

.eq-act {
  padding: 5px 9px;
  margin-left: 4px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.eq-act:hover {
  background: #f2ede5;
  color: var(--ink);
}

.eq-act--brand:hover {
  background: rgba(237, 109, 50, 0.12);
  color: var(--brand-dark);
}

.eq-act--danger:hover {
  background: rgba(179, 56, 42, 0.1);
  color: #b3382a;
}

.eq-act:focus-visible {
  outline: 2px solid var(--brand);
  outline-offset: 1px;
}

/* 分页 */
.eq-pager {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-top: 16px;
  flex-wrap: wrap;
}

.eq-pager__size {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--muted);
}

.eq-pager__size select {
  padding: 6px 9px;
  border: 1px solid #e2dbcf;
  border-radius: 8px;
  background: #fff;
  font-family: inherit;
  font-size: 12px;
  cursor: pointer;
}

.eq-pager__info {
  font-size: 12.5px;
  font-weight: 600;
  color: #4a453e;
}

.eq-pager__btns {
  display: flex;
  gap: 8px;
}

/* 空状态 */
.eq-empty--panel {
  margin-top: 26px;
  padding: 46px 30px;
  border: 1px dashed #ddd5c7;
  border-radius: 16px;
  background: #fff;
  text-align: center;
}

.eq-empty--panel h2 {
  margin: 0 0 10px;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 20px;
  font-weight: 600;
}

.eq-empty--panel p {
  margin: 0 0 14px;
  font-size: 13px;
  color: var(--muted);
}

.eq-empty--panel code {
  display: inline-block;
  padding: 6px 12px;
  border-radius: 8px;
  background: #f2ede5;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  color: #4a453e;
}

/* 弹窗 */
.eq-modal {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(23, 23, 23, 0.5);
  backdrop-filter: blur(2px);
}

.eq-modal__panel {
  display: flex;
  flex-direction: column;
  width: min(100%, 520px);
  max-height: min(86vh, 760px);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 30px 70px rgba(23, 23, 23, 0.24);
  overflow: hidden;
}

.eq-modal__panel--lg {
  width: min(100%, 780px);
}

.eq-modal__panel--sm {
  width: min(100%, 460px);
}

.eq-modal__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 24px 16px;
  border-bottom: 1px solid #f2ede5;
}

.eq-modal__eyebrow {
  margin: 0 0 6px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--brand);
}

.eq-modal__title {
  margin: 0;
  font-family: "Playfair Display", Georgia, serif;
  font-size: 19px;
  font-weight: 600;
  word-break: break-all;
}

.eq-modal__close {
  flex: none;
  width: 30px;
  height: 30px;
  border: 0;
  border-radius: 50%;
  background: #f2ede5;
  font-size: 18px;
  line-height: 1;
  color: #6f6a63;
  cursor: pointer;
  transition: background-color 0.16s ease, color 0.16s ease;
}

.eq-modal__close:hover {
  background: #e6dfd3;
  color: var(--ink);
}

.eq-modal__body {
  padding: 20px 24px;
  overflow-y: auto;
}

.eq-modal__hint {
  margin: 0;
  font-size: 12.5px;
  line-height: 1.75;
  color: var(--muted);
}

.eq-modal__foot {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 24px;
  border-top: 1px solid #f2ede5;
  background: #fdfcf9;
}

/* 详情 */
.eq-detail {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 0 24px;
  margin: 4px 0 0;
}

.eq-detail__row {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 0;
  border-bottom: 1px solid #f4efe7;
}

.eq-detail dt {
  flex: none;
  font-size: 12px;
  color: var(--muted-2);
}

.eq-detail dd {
  margin: 0;
  font-size: 12.5px;
  font-weight: 600;
  text-align: right;
  word-break: break-word;
}

.eq-detail__message {
  margin-top: 20px;
  padding: 16px 18px;
  border-radius: 12px;
  background: #fbf9f5;
}

.eq-detail__message h3 {
  margin: 0 0 8px;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted-2);
}

.eq-detail__message p {
  margin: 0;
  font-size: 13px;
  line-height: 1.8;
  color: #3d3931;
  white-space: pre-wrap;
  word-break: break-word;
}

/* 删除清单 */
.eq-delist {
  margin: 16px 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.eq-delist li {
  padding: 8px 12px;
  border-radius: 8px;
  background: #fbf9f5;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 11.5px;
  color: #3d3931;
}

/* 轻提示 */
.eq-toast {
  position: fixed;
  left: 50%;
  bottom: 32px;
  z-index: 80;
  transform: translateX(-50%);
  margin: 0;
  padding: 12px 22px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  color: #fff;
  box-shadow: 0 16px 40px rgba(23, 23, 23, 0.24);
}

.eq-toast.is-ok {
  background: #2e7d5a;
}

.eq-toast.is-err {
  background: #b3382a;
}

@media (max-width: 900px) {
  .eq-top__inner {
    height: auto;
    padding: 14px 0;
    flex-wrap: wrap;
    gap: 12px;
  }

  .eq-brand__label,
  .eq-link,
  .eq-user__name {
    display: none;
  }

  .eq-user {
    padding-left: 0;
    border-left: 0;
  }

  .eq-main {
    padding: 24px 0 64px;
  }

  .eq-filters {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .eq-field--wide {
    grid-column: span 1;
  }

  .eq-filters__actions {
    flex-wrap: wrap;
  }

  .eq-modal {
    padding: 14px;
  }

  .eq-modal__body,
  .eq-modal__head,
  .eq-modal__foot {
    padding-left: 18px;
    padding-right: 18px;
  }

  .eq-pager {
    justify-content: center;
  }
}
</style>
