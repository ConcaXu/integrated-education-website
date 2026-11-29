/**
 * 国家 / 地区选项
 *
 * 只维护 ISO 3166-1 alpha-2 码表，显示名交给浏览器的 Intl.DisplayNames 生成，
 * 这样中英文名都准确、不用手工维护 249 条翻译。浏览器不支持时退化为显示码值。
 *
 * 香港 / 澳门 / 台湾按中国特别行政区与地区标注，不作为独立国家。
 */

const CODES = (
  'AD,AE,AF,AG,AI,AL,AM,AO,AQ,AR,AS,AT,AU,AW,AX,AZ,' +
  'BA,BB,BD,BE,BF,BG,BH,BI,BJ,BL,BM,BN,BO,BQ,BR,BS,BT,BW,BY,BZ,' +
  'CA,CC,CD,CF,CG,CH,CI,CK,CL,CM,CN,CO,CR,CU,CV,CW,CX,CY,CZ,' +
  'DE,DJ,DK,DM,DO,DZ,' +
  'EC,EE,EG,EH,ER,ES,ET,' +
  'FI,FJ,FK,FM,FO,FR,' +
  'GA,GB,GD,GE,GF,GG,GH,GI,GL,GM,GN,GP,GQ,GR,GS,GT,GU,GW,GY,' +
  'HK,HN,HR,HT,HU,' +
  'ID,IE,IL,IM,IN,IO,IQ,IR,IS,IT,' +
  'JE,JM,JO,JP,' +
  'KE,KG,KH,KI,KM,KN,KP,KR,KW,KY,KZ,' +
  'LA,LB,LC,LI,LK,LR,LS,LT,LU,LV,LY,' +
  'MA,MC,MD,ME,MF,MG,MH,MK,ML,MM,MN,MO,MP,MQ,MR,MS,MT,MU,MV,MW,MX,MY,MZ,' +
  'NA,NC,NE,NF,NG,NI,NL,NO,NP,NR,NU,NZ,' +
  'OM,' +
  'PA,PE,PF,PG,PH,PK,PL,PM,PN,PR,PS,PT,PW,PY,' +
  'QA,' +
  'RE,RO,RS,RU,RW,' +
  'SA,SB,SC,SD,SE,SG,SH,SI,SJ,SK,SL,SM,SN,SO,SR,SS,ST,SV,SX,SY,SZ,' +
  'TC,TD,TF,TG,TH,TJ,TK,TL,TM,TN,TO,TR,TT,TV,TW,TZ,' +
  'UA,UG,UM,US,UY,UZ,' +
  'VA,VC,VE,VG,VI,VN,VU,' +
  'WF,WS,' +
  'YE,YT,' +
  'ZA,ZM,ZW'
).split(',')

/** 需要人工指定的名称（政策口径与常用简称） */
const NAME_OVERRIDE: Record<string, { zh: string; en: string }> = {
  CN: { zh: '中国', en: 'China' },
  SG: { zh: '新加坡', en: 'Singapore' },
  HK: { zh: '中国香港', en: 'Hong Kong SAR, China' },
  MO: { zh: '中国澳门', en: 'Macao SAR, China' },
  TW: { zh: '中国台湾', en: 'Taiwan, China' }
}

export interface CountryOption {
  code: string
  label: string
  /** 中英双语 + 码值，用于搜索时同时命中中英文输入 */
  search: string
}

const cache: Record<string, CountryOption[]> = {}

function build(lang: 'zh-CN' | 'en'): CountryOption[] {
  const locale = lang === 'en' ? 'en' : 'zh-CN'
  let display: any = null
  let displayZh: any = null
  let displayEn: any = null
  try {
    // 部分老浏览器没有 DisplayNames，直接退化
    display = new (Intl as any).DisplayNames([locale], { type: 'region' })
    displayZh = new (Intl as any).DisplayNames(['zh-CN'], { type: 'region' })
    displayEn = new (Intl as any).DisplayNames(['en'], { type: 'region' })
  } catch (e) {
    display = null
  }

  const nameOf = (dn: any, code: string): string => {
    if (!dn) return code
    try {
      return dn.of(code) || code
    } catch (e) {
      return code
    }
  }

  return CODES.map((code) => {
    const override = NAME_OVERRIDE[code]
    const zh = override ? override.zh : nameOf(displayZh, code)
    const en = override ? override.en : nameOf(displayEn, code)
    const label = override ? (lang === 'en' ? override.en : override.zh) : nameOf(display, code)
    return { code, label, search: `${zh} ${en} ${code}`.toLowerCase() }
  }).sort((a, b) => a.label.localeCompare(b.label, locale))
}

export function getCountries(lang: 'zh-CN' | 'en'): CountryOption[] {
  if (!cache[lang]) {
    cache[lang] = build(lang)
  }
  return cache[lang]
}
