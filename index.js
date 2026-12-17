/**
 * Read-only Alibaba Cloud billing summary.
 *
 * The browser UI calls one DSH-authenticated GET route. The Host resolves a
 * dedicated RAM user's AccessKey from DSH credentials, signs the official BSS
 * OpenAPI requests, and returns only the normalized balance facts. Secrets
 * never leave the Host and are never included in responses or logs.
 */
import { createHmac, randomUUID } from 'node:crypto'
import { registerDshGo } from './dsh-go-runtime.js'

const ENDPOINT = 'https://business.aliyuncs.com/'
const ROUTE = '/aliyun-billing/summary'
const KEY_ID_REF = 'ALIYUN_BILLING_ACCESS_KEY_ID'
const KEY_SECRET_REF = 'ALIYUN_BILLING_ACCESS_KEY_SECRET'
const CACHE_TTL_MS = 30_000
const REQUEST_TIMEOUT_MS = 20_000

class BillingError extends Error {
  constructor(code, message, details = undefined) {
    super(message)
    this.name = 'BillingError'
    this.code = code
    this.details = details
  }
}

/** Alibaba Cloud RPC percent-encoding (RFC 3986 plus the gateway's rules). */
function percentEncode(value) {
  return encodeURIComponent(String(value)).replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
}

function timestampUtc() {
  return new Date().toISOString().replace(/\.\d{3}Z$/, 'Z')
}

/**
 * Signed RPC call for the BSS OpenAPI 2017-12-14 product.
 * https://help.aliyun.com/zh/user-center/developer-reference/api-bssopenapi-2017-12-14-queryaccountbalance
 */
async function callBss(action, parameters, credentials, signal) {
  const all = {
    Format: 'JSON',
    Version: '2017-12-14',
    AccessKeyId: credentials.accessKeyId,
    SignatureMethod: 'HMAC-SHA1',
    Timestamp: timestampUtc(),
    SignatureVersion: '1.0',
    SignatureNonce: randomUUID(),
    Action: action,
    ...parameters,
  }
  const canonicalized = Object.keys(all)
    .filter(key => all[key] !== undefined)
    .sort()
    .map(key => `${percentEncode(key)}=${percentEncode(all[key])}`)
    .join('&')
  const stringToSign = `GET&${percentEncode('/')}&${percentEncode(canonicalized)}`
  const signature = createHmac('sha1', `${credentials.accessKeySecret}&`)
    .update(stringToSign)
    .digest('base64')
  const url = `${ENDPOINT}?${canonicalized}&Signature=${percentEncode(signature)}`

  let response
  try {
    const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS)
    const combined = signal === undefined ? timeout : AbortSignal.any([signal, timeout])
    response = await fetch(url, { method: 'GET', headers: { Accept: 'application/json' }, signal: combined })
  } catch (error) {
    const timedOut = error?.name === 'TimeoutError' || error?.name === 'AbortError'
    throw new BillingError('network', timedOut ? '连接阿里云超时，请稍后重试。' : '无法连接阿里云，请检查本机网络。')
  }

  let body
  try {
    body = await response.json()
  } catch {
    throw new BillingError('upstream', `阿里云返回了无法解析的响应（HTTP ${response.status}）。`)
  }
  if (!response.ok || body?.Success !== true) {
    const upstreamCode = String(body?.Code || `HTTP_${response.status}`)
    const message = String(body?.Message || '阿里云请求失败')
    const authFailure = response.status === 401
      || response.status === 403
      || /InvalidAccessKey|SignatureDoesNotMatch|Forbidden|NoPermission|Unauthorized/i.test(upstreamCode)
    throw new BillingError(authFailure ? 'permission' : 'upstream', message, {
      upstreamCode,
      requestId: body?.RequestId ? String(body.RequestId) : undefined,
    })
  }
  return body
}

function cents(value) {
  const number = Number(value)
  return Number.isFinite(number) ? Math.round(number * 100) : 0
}

function amount(value) {
  return (cents(value) / 100).toFixed(2)
}

function normalizeCoupon(coupon) {
  return {
    description: String(coupon.Description || '阿里云代金券'),
    status: String(coupon.Status || ''),
    faceValue: amount(coupon.NominalValue),
    remaining: amount(coupon.Balance),
    effectiveTime: coupon.EffectiveTime || null,
    expiryTime: coupon.ExpiryTime || null,
    applicableProducts: String(coupon.ApplicableProducts || ''),
  }
}

async function fetchSummary(ctx, signal) {
  const [id, secret] = await Promise.all([
    ctx.credentials.resolve(KEY_ID_REF),
    ctx.credentials.resolve(KEY_SECRET_REF),
  ])
  if (!id?.value || !secret?.value) {
    throw new BillingError('missing-credentials', '尚未配置阿里云只读 AccessKey。')
  }
  const credentials = { accessKeyId: id.value.trim(), accessKeySecret: secret.value.trim() }
  const [balanceBody, couponBody] = await Promise.all([
    callBss('QueryAccountBalance', {}, credentials, signal),
    callBss('QueryCashCoupons', { EffectiveOrNot: 'true' }, credentials, signal),
  ])

  const balance = balanceBody.Data || {}
  const now = Date.now()
  const activeCoupons = (Array.isArray(couponBody.Data?.CashCoupon) ? couponBody.Data.CashCoupon : [])
    .filter(coupon => String(coupon.Status || '').toLowerCase() === 'available')
    .filter(coupon => cents(coupon.Balance) > 0)
    .filter(coupon => !coupon.ExpiryTime || Date.parse(coupon.ExpiryTime) > now)
    .map(normalizeCoupon)

  const cashCents = cents(balance.AvailableCashAmount ?? balance.CashAmount)
  const voucherCents = activeCoupons.reduce((sum, coupon) => sum + cents(coupon.remaining), 0)
  const nominalCents = activeCoupons.reduce((sum, coupon) => sum + cents(coupon.faceValue), 0)
  return {
    fetchedAt: new Date().toISOString(),
    currency: String(balance.Currency || 'CNY'),
    summary: {
      cashBalance: (cashCents / 100).toFixed(2),
      voucherBalance: (voucherCents / 100).toFixed(2),
      voucherFaceValue: (nominalCents / 100).toFixed(2),
      totalUsable: ((cashCents + voucherCents) / 100).toFixed(2),
      voucherCount: activeCoupons.length,
    },
    official: {
      availableAmount: amount(balance.AvailableAmount),
      cashAmount: (cashCents / 100).toFixed(2),
      creditAmount: amount(balance.CreditAmount),
      mybankCreditAmount: amount(balance.MybankCreditAmount),
      quotaLimit: amount(balance.QuotaLimit),
    },
    vouchers: activeCoupons,
  }
}

function jsonResponse(status, payload) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  })
}

function publicError(error) {
  if (!(error instanceof BillingError)) {
    return { code: 'internal', message: '读取余额时发生内部错误。' }
  }
  return { code: error.code, message: error.message, ...error.details }
}

function failureResponse(error) {
  const detail = publicError(error)
  const status = detail.code === 'missing-credentials' ? 503
    : detail.code === 'permission' ? 403
      : detail.code === 'network' ? 504
        : detail.code === 'internal' ? 500 : 502
  return jsonResponse(status, {
    ok: false,
    error: detail,
  })
}

// Credentials are the only shared requirement. Web and DSH Go are attached
// optionally below, so a phone engine without a desktop Web server can still
// mount the native surfaces, and desktop profiles without dshGo work as before.
export const inject = ['credentials']

/**
 * Register the single authenticated summary endpoint. A short in-memory cache
 * coalesces page remounts; `?refresh=1` always asks Alibaba again.
 */
export function apply(ctx) {
  let cache
  let inflight

  const load = async (force) => {
    if (!force && cache && cache.expiresAt > Date.now()) return cache.value
    if (!force && inflight) return inflight
    const request = fetchSummary(ctx)
      .then(value => {
        cache = { value, expiresAt: Date.now() + CACHE_TTL_MS }
        return value
      })
      .finally(() => {
        if (inflight === request) inflight = undefined
      })
    inflight = request
    return request
  }

  ctx.inject(['webServer'], (webCtx) => {
    webCtx.effect(() => webCtx.webServer.register({
      kind: 'exact',
      path: ROUTE,
      auth: 'required',
      async resource(request) {
        if (request.method === 'HEAD') {
          return new Response(null, { status: 200, headers: { 'Cache-Control': 'no-store' } })
        }
        const force = new URL(request.url).searchParams.get('refresh') === '1'
        try {
          return jsonResponse(200, { ok: true, data: await load(force) })
        } catch (error) {
          if (!(error instanceof BillingError)) {
            console.warn('[aliyun-billing] summary failed:', error instanceof Error ? error.message : String(error))
          }
          return failureResponse(error)
        }
      },
    }), 'aliyun-billing: read-only summary route')
  })

  // Optional native surfaces for the third-party DSH Go mobile client. Never
  // put dshGo in the top-level inject: desktop hosts don't provide it.
  ctx.inject(['dshGo'], (appCtx) => {
    registerDshGo(appCtx, load, publicError)
  })
}
