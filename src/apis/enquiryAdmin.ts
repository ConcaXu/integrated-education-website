import http, { ApiError, request } from '@/apis/http'

/**
 * 后台「咨询表单」接口（需登录 + 权限标识）。
 *
 * 与前台 `@/apis/enquiry` 的区别：本模块走 http.ts 的鉴权实例（注入 Bearer token、
 * 统一处理 401/403），只服务 /admin/enquiry 管理页；前台匿名提交仍用 enquiry.ts。
 *
 * 后端是若依风格，几个必须注意的约定（见接口文档第三部分）：
 * 1. 列表是 TableDataInfo：`total` / `rows` 在响应**根层**，不在 data 里；
 * 2. 详情接口字段很少（只有 id/enquiryNo/status/statusText/interests/interestsText），
 *    记录不存在时 `data` 为 null 而 `code` 仍是 200，必须自行判空；
 * 3. 没有新增接口——后台不允许代客录入，新增只能走前台匿名提交；
 * 4. 修改只认 id/status/followUpBy/followUpTime/remark 五个字段，其他字段会被静默忽略；
 * 5. 导出**必须 POST**（GET 会被 GET /{id} 抢先匹配，把 export 当 id 解析直接 400）。
 */

/** 列表行（含后端派生的 xxxText 展示字段） */
export interface EnquiryRecord {
  id: number
  enquiryNo: string
  firstName: string
  lastName: string
  email: string
  mobile: string
  countryRegion: string
  countryName?: string | null
  countryText?: string | null
  organisation: string
  designation?: string | null
  orgType: string
  orgTypeText?: string | null
  /** 库内逗号分隔，如 "STUDY_TOUR,AI_TECH" */
  interests: string
  interestsText?: string | null
  specificProgramme?: string | null
  destination?: string | null
  destinationText?: string | null
  participants?: string | null
  participantsText?: string | null
  preferredPeriod?: string | null
  sourceChannel?: string | null
  sourceChannelText?: string | null
  message: string
  consentPrivacy?: string | null
  consentMarketing?: string | null
  consentVersion?: string | null
  /** "0" 待处理 / "1" 跟进中 / "2" 已完成 / "3" 无效 */
  status: string
  statusText?: string | null
  followUpBy?: string | null
  followUpTime?: string | null
  clientIp?: string | null
  userAgent?: string | null
  createBy?: string | null
  createTime?: string | null
  /** 内部备注，字段名就是 remark */
  remark?: string | null
}

/** 详情接口返回体（字段刻意很少） */
export interface EnquiryDetail {
  id: number
  enquiryNo: string
  status: string
  statusText?: string | null
  interests: string
  interestsText?: string | null
}

export interface EnquiryListQuery {
  pageNum?: number
  pageSize?: number
  keyword?: string
  orgType?: string
  /** 只能传**单个**码值，后端走 find_in_set */
  interests?: string
  destination?: string
  sourceChannel?: string
  status?: string
  /** 提交时间起，yyyy-MM-dd */
  beginTime?: string
  /** 提交时间止，yyyy-MM-dd */
  endTime?: string
}

export interface EnquiryListResult {
  code: number
  msg: string
  total: number
  rows: EnquiryRecord[]
}

export interface EnquiryUpdatePayload {
  id: number
  status?: string
  followUpBy?: string
  remark?: string
}

export interface EnquiryActionResult {
  code: number
  msg: string
}

/**
 * 把查询条件拍平成后端要的键名。
 * 时间范围在若依里是 `params[beginTime]` / `params[endTime]` 两个带方括号的键，
 * 这里直接作为普通键名交给 axios 编码（浏览器会编码成 %5B%5D，Spring 解码后能正常绑定）。
 */
function toFlatParams(query: EnquiryListQuery, withPaging: boolean): Record<string, string> {
  const flat: Record<string, string> = {}

  if (withPaging) {
    flat.pageNum = String(query.pageNum ?? 1)
    flat.pageSize = String(query.pageSize ?? 10)
  }

  const assign = (key: string, value?: string) => {
    const text = typeof value === 'string' ? value.trim() : ''
    if (text) flat[key] = text
  }

  assign('keyword', query.keyword)
  assign('orgType', query.orgType)
  assign('interests', query.interests)
  assign('destination', query.destination)
  assign('sourceChannel', query.sourceChannel)
  assign('status', query.status)
  assign('params[beginTime]', query.beginTime)
  assign('params[endTime]', query.endTime)

  return flat
}

/** 分页查询（total / rows 在响应根层） */
export async function fetchEnquiryList(query: EnquiryListQuery): Promise<EnquiryListResult> {
  const body = await request<EnquiryListResult>({
    url: '/content/enquiry/list',
    method: 'get',
    params: toFlatParams(query, true),
  })
  return {
    code: body?.code ?? 200,
    msg: body?.msg ?? '',
    total: Number(body?.total ?? 0),
    rows: Array.isArray(body?.rows) ? body.rows : [],
  }
}

/** 查询详情；记录不存在时返回 null（后端 code 仍是 200） */
export async function fetchEnquiryDetail(id: number): Promise<EnquiryDetail | null> {
  const body = await request<{ code: number; msg: string; data: EnquiryDetail | null }>({
    url: `/content/enquiry/${id}`,
    method: 'get',
  })
  return body?.data ?? null
}

/** 跟进修改：只提交 id / status / followUpBy / remark */
export async function updateEnquiry(payload: EnquiryUpdatePayload): Promise<EnquiryActionResult> {
  const body: Record<string, unknown> = { id: payload.id }
  if (payload.status !== undefined && payload.status !== '') body.status = payload.status
  if (payload.followUpBy !== undefined && payload.followUpBy !== '') {
    body.followUpBy = payload.followUpBy
  }
  if (payload.remark !== undefined) body.remark = payload.remark

  const res = await request<EnquiryActionResult>({
    url: '/content/enquiry',
    method: 'put',
    data: body,
  })
  return { code: res?.code ?? 200, msg: res?.msg ?? '' }
}

/** 删除（物理删除，不可恢复）：支持批量，路径上用逗号分隔 */
export async function deleteEnquiry(ids: number[] | string): Promise<EnquiryActionResult> {
  const path = Array.isArray(ids) ? ids.join(',') : ids
  const res = await request<EnquiryActionResult>({
    url: `/content/enquiry/${path}`,
    method: 'delete',
  })
  return { code: res?.code ?? 200, msg: res?.msg ?? '' }
}

/** 从 Content-Disposition 里取文件名，取不到就按时间戳兜底 */
function resolveFilename(disposition: unknown): string {
  const fallback = `咨询记录_${Date.now()}.xlsx`
  if (typeof disposition !== 'string' || !disposition) return fallback

  const utf8 = /filename\*=(?:UTF-8'')?([^;]+)/i.exec(disposition)
  const plain = /filename="?([^";]+)"?/i.exec(disposition)
  const raw = (utf8?.[1] || plain?.[1] || '').trim().replace(/^"|"$/g, '')
  if (!raw) return fallback

  try {
    return decodeURIComponent(raw)
  } catch {
    return raw || fallback
  }
}

/** 触发浏览器下载 */
function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  // 立刻 revoke 会让部分浏览器下载失败，延后释放
  window.setTimeout(() => URL.revokeObjectURL(url), 2000)
}

/**
 * 导出（POST + form-urlencoded，不分页，导出全部命中记录）。
 * 服务端出错时会返回 JSON 而不是文件流，这里解析出 msg 抛 ApiError，避免下载到一个坏文件。
 */
export async function exportEnquiries(query: EnquiryListQuery): Promise<string> {
  const form = new URLSearchParams(toFlatParams(query, false)).toString()

  const response = await http.request<Blob>({
    url: '/content/enquiry/export',
    method: 'post',
    data: form,
    responseType: 'blob',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
  })

  const blob = response.data
  const type = blob?.type || ''

  if (type.includes('application/json') || type.includes('text/')) {
    let message = '导出失败，请稍后重试'
    try {
      const body = JSON.parse(await blob.text()) as { code?: number; msg?: string }
      message = body.msg || message
      if (body.code === 401) throw new ApiError(message, 401)
    } catch (error) {
      if (error instanceof ApiError) throw error
    }
    throw new ApiError(message, 0)
  }

  const filename = resolveFilename(response.headers?.['content-disposition'])
  saveBlob(blob, filename)
  return filename
}
