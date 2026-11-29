import axios from 'axios'

const http = axios.create({
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' }
})

export interface EnquiryOption {
  code: string
  labelZh: string
  labelEn: string
  sort?: number
}

export interface EnquiryOptions {
  orgTypes: EnquiryOption[]
  interests: EnquiryOption[]
  destinations: EnquiryOption[]
  participants: EnquiryOption[]
  sourceChannels: EnquiryOption[]
}

export interface EnquiryPayload {
  firstName: string
  lastName: string
  email: string
  mobile: string
  countryRegion: string
  countryName?: string
  organisation: string
  designation?: string
  orgType: string
  interests: string[]
  specificProgramme?: string
  destination?: string
  participants?: string
  preferredPeriod?: string
  sourceChannel?: string
  message: string
  consentPrivacy: boolean
  consentMarketing: boolean
  consentVersion?: string
  /** 蜜罐字段，正常用户始终为空 */
  website?: string
}

export interface EnquiryResult {
  code: number
  msg: string
  enquiryNo?: string
}

/** 表单选项字典，一次拉取，中英文标签都在里面 */
export async function fetchEnquiryOptions(): Promise<EnquiryOptions> {
  const res = await http.get('/prod-api/content/enquiry/options')
  const body = res.data || {}
  if (body.code !== 200) {
    throw new Error(body.msg || 'options failed')
  }
  return body.data as EnquiryOptions
}

/** 提交咨询。后端业务错误也是 HTTP 200，用 code 判断 */
export async function createEnquiry(payload: EnquiryPayload): Promise<EnquiryResult> {
  const res = await http.post('/prod-api/content/enquiry', payload)
  const body = res.data || {}
  if (body.code !== 200) {
    throw new Error(body.msg || 'submit failed')
  }
  return body as EnquiryResult
}
