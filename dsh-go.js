/**
 * DSH Go native adapter (Android/iOS/HarmonyOS client by ccch1mneyyy).
 *
 * The phone draws declarative JSON views; this module only builds those views,
 * their bound data, the composer strip text, and copy summaries. Network and
 * credential handling stay in index.js on the DSH Host. No App code runs on
 * the phone and no secrets ever enter view data.
 */

const WORDS = {
  zh: {
    voucherLabel: '代金券余额',
    voucherCaption: '{count} 张可用 · 面额 {face}',
    voucherNone: '暂无可用代金券',
    cashLabel: '充值余额',
    cashCaption: '账户现金余额',
    totalLabel: '合计可用',
    totalCaption: '充值 + 代金券 · 以阿里云结算为准',
    progressLabel: '代金券剩余比例',
    progressCaption: '剩余 {pct}% · 已用 {used}%',
    progressNone: '暂无可用代金券',
    detailsTitle: '代金券明细',
    expiry: '有效期至',
    faceValue: '面额',
    daysLeft: '剩余 {days} 天',
    noVouchers: '当前没有可用的代金券',
    noVouchersHint: '有可用代金券时会显示在这里',
    officialAvailable: '官方账户可用额度',
    credit: '信控额度',
    loading: '正在查询阿里云余额…',
    loadingCaption: '查询中…',
    unavailable: '暂不可用',
    refreshing: '正在刷新余额…',
    updated: '已更新 {time} · 只读',
    refresh: '刷新余额',
    refreshToast: '正在刷新余额',
    copy: '复制摘要',
    copiedToast: '余额摘要已复制',
    source: '数据来源：阿里云 BSS OpenAPI',
    disclaimer: '合计可用为估算：充值余额 + 可用代金券；实际抵扣以阿里云结算为准。',
    missingTitle: '尚未配置阿里云只读 AccessKey',
    missingDetail: '请在本机 DSH 凭据中设置 ALIYUN_BILLING_ACCESS_KEY_ID 和 ALIYUN_BILLING_ACCESS_KEY_SECRET，然后刷新余额。',
    permissionTitle: '阿里云拒绝了这次只读查询',
    permissionDetail: '请确认 AccessKey 有效，并为对应 RAM 用户授予 AliyunBSSReadOnlyAccess。',
    networkTitle: '暂时无法连接阿里云',
    networkDetail: '请检查网络后刷新余额。',
    genericTitle: '读取余额失败',
    genericDetail: '请稍后刷新重试。',
    internalTitle: '读取余额时出现内部错误',
    stalePrefix: '刷新失败，显示的是上次成功获取的数据。',
    copiedTitle: '阿里云余额摘要',
    copiedVoucher: '代金券余额：{value}（{count} 张可用，面额合计 {face}，剩余 {pct}%）',
    copiedCash: '充值余额：{value}',
    copiedTotal: '合计可用（估算）：{value}',
    copiedOfficial: '官方可用额度：{value}',
    copiedUpdated: '更新时间：{time}',
    copiedVoucherItem: '- {desc}：{remaining} / {face}，有效期至 {date}',
    copiedNone: '当前没有可用的代金券',
    copiedNoData: '暂无可用余额数据',
    stripReady: '代金券 {voucher}·充值 {cash}',
    stripLoading: '阿里云余额 查询中…',
    stripMissing: '阿里云余额 待配置',
    stripError: '阿里云余额 暂不可用',
    stripFallback: '阿里云可用 {total}',
  },
  en: {
    voucherLabel: 'Voucher balance',
    voucherCaption: '{count} available · face value {face}',
    voucherNone: 'No vouchers available',
    cashLabel: 'Topped-up balance',
    cashCaption: 'Account cash balance',
    totalLabel: 'Usable total',
    totalCaption: 'Cash + vouchers · subject to Alibaba Cloud settlement',
    progressLabel: 'Voucher balance remaining',
    progressCaption: '{pct}% remaining · {used}% used',
    progressNone: 'No vouchers available',
    detailsTitle: 'Voucher details',
    expiry: 'Valid until',
    faceValue: 'Face value',
    daysLeft: '{days} days left',
    noVouchers: 'No vouchers are currently available',
    noVouchersHint: 'Available vouchers will appear here',
    officialAvailable: 'Official available amount',
    credit: 'Credit limit',
    loading: 'Fetching your Alibaba Cloud balance…',
    loadingCaption: 'Checking…',
    unavailable: 'Unavailable',
    refreshing: 'Refreshing your balance…',
    updated: 'Updated {time} · Read only',
    refresh: 'Refresh balance',
    refreshToast: 'Refreshing your balance',
    copy: 'Copy summary',
    copiedToast: 'Balance summary copied',
    source: 'Source: Alibaba Cloud BSS OpenAPI',
    disclaimer: 'Usable total is an estimate: cash balance + remaining available vouchers. Alibaba Cloud settlement decides what can be offset.',
    missingTitle: 'No read-only Alibaba Cloud AccessKey is configured',
    missingDetail: 'Set ALIYUN_BILLING_ACCESS_KEY_ID and ALIYUN_BILLING_ACCESS_KEY_SECRET in this host’s DSH credentials, then refresh the balance.',
    permissionTitle: 'Alibaba Cloud rejected this read-only query',
    permissionDetail: 'Check that the AccessKey is active and its RAM user has AliyunBSSReadOnlyAccess.',
    networkTitle: 'Could not reach Alibaba Cloud',
    networkDetail: 'Check the network connection, then refresh the balance.',
    genericTitle: 'Could not retrieve the balance',
    genericDetail: 'Try refreshing again shortly.',
    internalTitle: 'The DSH Host encountered an internal error',
    stalePrefix: 'Refresh failed. Showing the last successfully retrieved balance.',
    copiedTitle: 'Alibaba Cloud balance summary',
    copiedVoucher: 'Voucher balance: {value} ({count} available · {face} face value · {pct}% remaining)',
    copiedCash: 'Topped-up balance: {value}',
    copiedTotal: 'Usable total (estimate): {value}',
    copiedOfficial: 'Official available amount: {value}',
    copiedUpdated: 'Updated: {time}',
    copiedVoucherItem: '- {desc}: {remaining} / {face}, valid until {date}',
    copiedNone: 'No vouchers are currently available',
    copiedNoData: 'No balance data available',
    stripReady: 'Voucher {voucher}·Cash {cash}',
    stripLoading: 'Alibaba Cloud balance: checking…',
    stripMissing: 'Alibaba Cloud balance: setup needed',
    stripError: 'Alibaba Cloud balance: unavailable',
    stripFallback: 'Aliyun usable {total}',
  },
}

/** Language words; only zh and en ship in the view builder. */
export function words(locale) {
  return typeof locale === 'string' && locale.toLowerCase().startsWith('en') ? WORDS.en : WORDS.zh
}

export function fill(template, values) {
  let text = template
  for (const [name, value] of Object.entries(values)) text = text.split(`{${name}}`).join(String(value))
  return text
}

export function formatMoney(value, currency = 'CNY') {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  const symbol = currency === 'USD' ? '$' : currency === 'JPY' || currency === 'CNY' ? '¥' : `${currency || ''} `
  return symbol + number.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

/** Short amount for the 24-character composer strip (no grouping, trim zeros). */
function compactMoney(value, currency = 'CNY') {
  const number = Number(value)
  if (!Number.isFinite(number)) return '—'
  const symbol = currency === 'USD' ? '$' : currency === 'JPY' || currency === 'CNY' ? '¥' : `${currency || ''} `
  return symbol + String(Number(number.toFixed(2)))
}

function formatDate(value, locale) {
  const date = new Date(value)
  if (!value || Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
}

function formatTime(value, locale) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-US' : 'zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).format(date)
}

function ratio(remaining, face) {
  const left = Number(remaining)
  const total = Number(face)
  if (!Number.isFinite(left) || !Number.isFinite(total) || total <= 0) return 0
  return Math.max(0, Math.min(100, (left / total) * 100))
}

function roundedPercent(value) {
  return Math.round(value * 10) / 10
}

function publicMessage(error, w) {
  switch (error?.code) {
    case 'missing-credentials':
      return { title: w.missingTitle, detail: w.missingDetail }
    case 'permission':
      return { title: w.permissionTitle, detail: w.permissionDetail }
    case 'network':
      return { title: w.networkTitle, detail: w.networkDetail }
    case 'internal':
      return { title: w.internalTitle, detail: error.message || w.genericDetail }
    default:
      return { title: w.genericTitle, detail: error?.message || w.genericDetail }
  }
}

const EMPTY = {
  voucherValue: '—',
  cashValue: '—',
  totalValue: '—',
  officialValue: '—',
  creditValue: '—',
}

/**
 * Translate the Host's small billing snapshot (or an error) into values bound
 * by the native view. Everything is plain JSON and localizable; credentials
 * are not part of the state passed here.
 */
export function nativeData(state, locale, now = Date.now()) {
  const w = words(locale)
  const data = state?.data
  if (!data) {
    const error = state?.error ? publicMessage(state.error, w) : undefined
    const missing = state?.error?.code === 'missing-credentials'
    return {
      ...EMPTY,
      voucherPercent: 0,
      voucherCaption: error ? w.unavailable : w.loadingCaption,
      progressCaption: error ? w.unavailable : w.loadingCaption,
      noticeTone: error ? (missing ? 'warn' : 'bad') : 'info',
      noticeText: error ? `${error.title}。${error.detail}` : w.loading,
      voucherRows: [
        error
          ? { title: w.unavailable, subtitle: error.title, icon: 'warning' }
          : { title: w.loading, icon: 'refresh' },
      ],
    }
  }

  const summary = data.summary || {}
  const official = data.official || {}
  const currency = data.currency || 'CNY'
  const vouchers = Array.isArray(data.vouchers) ? data.vouchers : []
  const count = summary.voucherCount ?? vouchers.length
  const pctValue = roundedPercent(ratio(summary.voucherBalance, summary.voucherFaceValue))
  const usedValue = roundedPercent(100 - ratio(summary.voucherBalance, summary.voucherFaceValue))
  let noticeText
  let noticeTone
  if (state.error) {
    noticeTone = 'warn'
    noticeText = `${w.stalePrefix}${publicMessage(state.error, w).title}`
  } else if (state.status === 'refreshing') {
    noticeTone = 'info'
    noticeText = w.refreshing
  } else {
    noticeTone = 'good'
    noticeText = fill(w.updated, { time: formatTime(data.fetchedAt, locale) })
  }

  const voucherRows = vouchers.length > 0
    ? vouchers.map(voucher => {
        const expiry = Date.parse(voucher.expiryTime)
        const days = Number.isFinite(expiry) ? Math.max(0, Math.ceil((expiry - now) / 86400000)) : null
        const subtitle = [
          `${w.faceValue} ${formatMoney(voucher.faceValue, currency)}`,
          voucher.expiryTime ? `${w.expiry} ${formatDate(voucher.expiryTime, locale)}` : '',
          days === null ? '' : fill(w.daysLeft, { days }),
        ].filter(Boolean).join(' · ')
        return {
          title: voucher.description || w.voucherLabel,
          subtitle,
          trailing: formatMoney(voucher.remaining, currency),
          icon: 'wallet',
        }
      })
    : [{ title: w.noVouchers, subtitle: w.noVouchersHint, icon: 'wallet' }]

  return {
    voucherValue: formatMoney(summary.voucherBalance, currency),
    cashValue: formatMoney(summary.cashBalance, currency),
    totalValue: formatMoney(summary.totalUsable, currency),
    officialValue: formatMoney(official.availableAmount, currency),
    creditValue: formatMoney(official.creditAmount, currency),
    voucherPercent: pctValue,
    voucherCaption: count > 0 ? fill(w.voucherCaption, { count, face: formatMoney(summary.voucherFaceValue, currency) }) : w.voucherNone,
    progressCaption: count > 0 ? fill(w.progressCaption, { pct: pctValue.toFixed(1), used: usedValue.toFixed(1) }) : w.progressNone,
    noticeTone,
    noticeText,
    voucherRows,
  }
}

const bind = path => ({ $: path })

/** Declarative v2 view; v1-capable nodes keep it usable on older App builds. */
export function balanceView(_scope, caps) {
  const w = words(caps?.locale)
  return {
    v: 2,
    accent: 'app',
    type: 'stack',
    style: { gap: 'M' },
    children: [
      {
        type: 'row',
        style: { columns: [1, 1], gap: 'S' },
        children: [
          {
            type: 'stack',
            style: { card: 'tinted', padding: 'M', gap: 'S' },
            children: [{
              type: 'metric',
              label: w.voucherLabel,
              value: bind('data.voucherValue'),
              tone: 'good',
              caption: bind('data.voucherCaption'),
              style: { size: 'title', weight: 'bold' },
            }],
          },
          {
            type: 'stack',
            style: { card: 'surface', padding: 'M', gap: 'S' },
            children: [{
              type: 'metric',
              label: w.cashLabel,
              value: bind('data.cashValue'),
              caption: w.cashCaption,
              style: { size: 'title', weight: 'bold' },
            }],
          },
        ],
      },
      {
        type: 'progress',
        label: w.progressLabel,
        value: bind('data.voucherPercent'),
        max: 100,
        caption: bind('data.progressCaption'),
        tone: 'good',
      },
      {
        type: 'stack',
        style: { card: 'outlined', padding: 'M', gap: 'S' },
        children: [{
          type: 'metric',
          label: w.totalLabel,
          value: bind('data.totalValue'),
          tone: 'info',
          caption: w.totalCaption,
          style: { size: 'title', weight: 'bold' },
        }],
      },
      { type: 'callout', tone: bind('data.noticeTone'), text: bind('data.noticeText') },
      { type: 'text', text: w.detailsTitle, style: { size: 'subtitle', weight: 'semibold' } },
      { type: 'list', items: bind('data.voucherRows') },
      {
        type: 'keyValue',
        items: [
          { label: w.officialAvailable, value: bind('data.officialValue') },
          { label: w.credit, value: bind('data.creditValue') },
        ],
      },
      {
        type: 'actions',
        items: [
          { label: w.refresh, icon: 'refresh', action: 'refresh' },
          { label: w.copy, icon: 'copy', action: 'copy' },
        ],
      },
      { type: 'text', text: w.source, tone: 'muted', style: { size: 'caption' } },
      { type: 'text', text: w.disclaimer, tone: 'muted', style: { size: 'caption' } },
    ],
  }
}

/** Text line for the native composer strip; must fit its 24-character budget. */
export function stripData(state, locale) {
  const w = words(locale)
  if (!state?.data) {
    const missing = state?.error?.code === 'missing-credentials'
    return {
      text: state?.error ? (missing ? w.stripMissing : w.stripError) : w.stripLoading,
      icon: 'wallet',
      tone: state?.error ? (missing ? 'warn' : 'bad') : 'info',
    }
  }
  if (state.error) return { text: w.stripError, icon: 'wallet', tone: 'bad' }
  const data = state.data
  const currency = data.currency || 'CNY'
  const full = fill(w.stripReady, {
    voucher: compactMoney(data.summary?.voucherBalance, currency),
    cash: compactMoney(data.summary?.cashBalance, currency),
  })
  return {
    // The bridge truncates strip text at 24 code points. For unusually large
    // English amounts, fall back to the single most useful combined figure.
    text: Array.from(full).length <= 24 ? full : fill(w.stripFallback, { total: compactMoney(data.summary?.totalUsable, currency) }),
    icon: 'wallet',
    tone: state.status === 'refreshing' ? 'info' : 'good',
  }
}

/** Plain-text summary for the copy action (well within the 8000-character cap). */
export function summaryText(state, locale) {
  const w = words(locale)
  const data = state?.data
  if (!data) return w.copiedNoData
  const summary = data.summary || {}
  const official = data.official || {}
  const currency = data.currency || 'CNY'
  const pct = roundedPercent(ratio(summary.voucherBalance, summary.voucherFaceValue)).toFixed(1)
  const lines = [
    w.copiedTitle,
    fill(w.copiedVoucher, { value: formatMoney(summary.voucherBalance, currency), count: summary.voucherCount ?? 0, face: formatMoney(summary.voucherFaceValue, currency), pct }),
    fill(w.copiedCash, { value: formatMoney(summary.cashBalance, currency) }),
    fill(w.copiedTotal, { value: formatMoney(summary.totalUsable, currency) }),
    fill(w.copiedOfficial, { value: formatMoney(official.availableAmount, currency) }),
  ]
  const vouchers = Array.isArray(data.vouchers) ? data.vouchers : []
  if (vouchers.length === 0) lines.push(w.copiedNone)
  for (const voucher of vouchers) {
    lines.push(fill(w.copiedVoucherItem, {
      desc: voucher.description || w.voucherLabel,
      remaining: formatMoney(voucher.remaining, currency),
      face: formatMoney(voucher.faceValue, currency),
      date: formatDate(voucher.expiryTime, locale),
    }))
  }
  lines.push(fill(w.copiedUpdated, { time: formatTime(data.fetchedAt, locale) }))
  if (state.error) lines.push(w.stalePrefix)
  lines.push(w.source)
  return lines.join('\n')
}
