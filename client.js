window.__ModuleLoader__.load({
  id: '@local/aliyun-billing',
  factory(require) {
    'use strict'

    const React = require('react')
    const h = React.createElement
    const { useCallback, useEffect, useRef, useState } = React
    const NS = 'aliyunBilling'
    const PANEL_ID = 'aliyun-billing'

    const zh = {
      panel: '阿里云余额',
      eyebrow: '费用与成本 · 只读',
      title: '阿里云 API 余额',
      subtitle: '代金券、充值余额与合计可用，一处看清。',
      refresh: '刷新余额',
      refreshing: '查询中…',
      updated: '更新于',
      summaryAria: '阿里云余额概览',
      estimated: '估算',
      totalLabel: '合计可用',
      totalNote: '充值余额 + 可用代金券；以阿里云结算为准',
      voucherLabel: '代金券余额',
      voucherCardNote: '{count} 张可用 · 券面合计 {face}',
      cashLabel: '充值余额',
      cashNote: '账户现金余额，可用于抵扣云产品账单',
      details: '代金券明细',
      availableCount: '{count} 张可用',
      remainingPercent: '剩余 {pct}%',
      voucherKind: '阿里云代金券',
      remaining: '剩余余额',
      faceValue: '面额',
      expiry: '有效期至',
      daysLeft: '剩余 {days} 天',
      scope: '适用范围',
      statusAvailable: '可用',
      emptyVoucher: '当前没有可用的代金券。',
      loading: '正在向阿里云查询余额…',
      refreshError: '刷新失败',
      staleNotice: '刷新失败，下面显示的是上次成功获取的数据。',
      errorMissing: '尚未配置阿里云只读 AccessKey。',
      errorMissingDetail: '请在 DSH 凭据中添加 ALIYUN_BILLING_ACCESS_KEY_ID 与 ALIYUN_BILLING_ACCESS_KEY_SECRET。',
      errorPermission: '阿里云拒绝了这次只读查询。',
      errorPermissionDetail: '请确认 AccessKey 有效，并为对应的 RAM 用户绑定 AliyunBSSReadOnlyAccess。',
      errorNetwork: '暂时无法连接阿里云。',
      errorNetworkDetail: '请检查网络后重试；已显示的余额不会受影响。',
      errorGeneric: '读取余额失败。',
      errorInternal: 'DSH Host 读取余额时出现内部错误。',
      badResponse: 'DSH Host 返回了无法识别的响应。',
      dshNetwork: '无法连接本机 DSH Host。',
      errorDetailLabel: '技术信息',
      officialAvailable: '阿里云官方可用额度',
      credit: '信控额度',
      mybankCredit: '网商银行信用额度',
      source: '数据来源：阿里云 BSS OpenAPI · QueryAccountBalance / QueryCashCoupons',
      disclaimer: '合计可用 = 充值余额 + 可用代金券余额，仅供参考；实际抵扣范围以阿里云结算为准。',
    }

    const en = {
      panel: 'Alibaba Cloud balance',
      eyebrow: 'Billing & cost · Read only',
      title: 'Alibaba Cloud API balance',
      subtitle: 'Your vouchers, topped-up balance, and estimated usable total in one place.',
      refresh: 'Refresh balance',
      refreshing: 'Checking…',
      updated: 'Updated',
      summaryAria: 'Alibaba Cloud balance overview',
      estimated: 'Estimate',
      totalLabel: 'Usable total',
      totalNote: 'Cash + available vouchers; subject to Alibaba Cloud settlement',
      voucherLabel: 'Voucher balance',
      voucherCardNote: '{count} available · {face} face value',
      cashLabel: 'Topped-up balance',
      cashNote: 'Account cash available to offset cloud bills',
      details: 'Voucher details',
      availableCount: '{count} available',
      remainingPercent: '{pct}% remaining',
      voucherKind: 'Alibaba Cloud voucher',
      remaining: 'Remaining balance',
      faceValue: 'Face value',
      expiry: 'Valid until',
      daysLeft: '{days} days left',
      scope: 'Applies to',
      statusAvailable: 'Available',
      emptyVoucher: 'No vouchers are currently available.',
      loading: 'Fetching your balance from Alibaba Cloud…',
      refreshError: 'Refresh failed',
      staleNotice: 'Refresh failed. Showing the last successfully retrieved balance.',
      errorMissing: 'No read-only Alibaba Cloud AccessKey is configured.',
      errorMissingDetail: 'Add ALIYUN_BILLING_ACCESS_KEY_ID and ALIYUN_BILLING_ACCESS_KEY_SECRET to DSH credentials.',
      errorPermission: 'Alibaba Cloud rejected this read-only query.',
      errorPermissionDetail: 'Check that the AccessKey is active and its RAM user has AliyunBSSReadOnlyAccess.',
      errorNetwork: 'Could not reach Alibaba Cloud.',
      errorNetworkDetail: 'Check your network and retry. Any balance already shown is unaffected.',
      errorGeneric: 'Could not retrieve the balance.',
      errorInternal: 'The DSH Host encountered an internal error while retrieving the balance.',
      badResponse: 'The DSH Host returned an unrecognized response.',
      dshNetwork: 'Could not reach the local DSH Host.',
      errorDetailLabel: 'Technical detail',
      officialAvailable: 'Alibaba Cloud available amount',
      credit: 'Credit limit',
      mybankCredit: 'MYbank credit limit',
      source: 'Source: Alibaba Cloud BSS OpenAPI · QueryAccountBalance / QueryCashCoupons',
      disclaimer: 'Usable total = cash balance + remaining available vouchers. For reference only; Alibaba Cloud settlement decides what can be offset.',
    }

    const styles = `
      .dyb-root { box-sizing: border-box; height: 100%; overflow-y: auto; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base); }
      .dyb-root *, .dyb-root *::before, .dyb-root *::after { box-sizing: border-box; }
      .dyb-page { width: 100%; max-width: 1120px; margin: 0 auto; padding: 36px 40px 56px; }
      .dyb-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 20px 28px; flex-wrap: wrap; margin-bottom: 26px; }
      .dyb-heading { min-width: 240px; flex: 1; }
      .dyb-eyebrow { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; color: var(--dsw-alias-brand-primary); font-size: 12px; line-height: 1.4; font-weight: 650; letter-spacing: .08em; }
      .dyb-eyebrow-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      .dyb-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 30px; line-height: 1.25; font-weight: 700; letter-spacing: -.02em; }
      .dyb-subtitle { margin: 8px 0 0; color: var(--dsw-alias-label-secondary); font-size: 14px; line-height: 1.65; }
      .dyb-actions { display: flex; flex-direction: column; align-items: flex-end; gap: 8px; padding-top: 6px; }
      .dyb-refresh { display: inline-flex; align-items: center; justify-content: center; gap: 7px; min-height: 36px; padding: 8px 14px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; font-weight: 600; line-height: 1.3; cursor: pointer; }
      .dyb-refresh:hover:not([aria-disabled="true"]) { background: var(--dsw-alias-bg-layer-2); }
      .dyb-refresh:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
      .dyb-refresh[aria-disabled="true"] { cursor: default; opacity: .56; }
      .dyb-updated { color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.4; font-variant-numeric: tabular-nums; }
      .dyb-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; margin-bottom: 28px; }
      .dyb-card { position: relative; min-width: 0; overflow: hidden; padding: 22px 24px 21px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); }
      .dyb-card-total { border-color: var(--dsw-alias-brand-primary); }
      .dyb-card-total::before { content: ''; position: absolute; top: 0; bottom: 0; left: 0; width: 3px; background: var(--dsw-alias-brand-primary); }
      .dyb-card-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 18px; }
      .dyb-card-label { display: flex; align-items: center; gap: 8px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.4; font-weight: 600; }
      .dyb-card-tag { padding: 3px 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.35; white-space: nowrap; }
      .dyb-card-tag-success { color: var(--dsw-alias-state-success-primary); }
      .dyb-icon-tile { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 30px; height: 30px; border-radius: 9px; color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
      .dyb-icon-brand { color: var(--dsw-alias-brand-primary); }
      .dyb-icon-success { color: var(--dsw-alias-state-success-primary); }
      .dyb-amount { color: var(--dsw-alias-label-primary); font-size: 38px; line-height: 1.2; font-weight: 700; letter-spacing: -.025em; font-variant-numeric: tabular-nums; white-space: nowrap; }
      .dyb-card-note { margin: 12px 0 0; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.6; }
      .dyb-progress { height: 6px; margin-top: 14px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); overflow: hidden; }
      .dyb-progress > span { display: block; height: 100%; border-radius: inherit; background: var(--dsw-alias-state-success-primary); transition: width .35s ease; }
      .dyb-progress-caption { margin-top: 12px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.4; text-align: right; font-variant-numeric: tabular-nums; }
      .dyb-progress-caption + .dyb-progress { margin-top: 6px; }
      .dyb-section-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin-bottom: 13px; }
      .dyb-section-title { margin: 0; color: var(--dsw-alias-label-primary); font-size: 16px; line-height: 1.45; font-weight: 650; }
      .dyb-count-pill { padding: 3px 9px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; white-space: nowrap; }
      .dyb-voucher-list { display: flex; flex-direction: column; gap: 12px; margin: 0; padding: 0; list-style: none; }
      .dyb-voucher { padding: 18px 20px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); }
      .dyb-voucher-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
      .dyb-voucher-id { display: flex; align-items: center; gap: 11px; min-width: 0; }
      .dyb-voucher-mark { display: inline-flex; align-items: center; justify-content: center; flex: none; width: 36px; height: 36px; border-radius: 10px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-brand-primary); }
      .dyb-voucher-name { overflow-wrap: anywhere; color: var(--dsw-alias-label-primary); font-size: 14px; line-height: 1.55; font-weight: 650; }
      .dyb-voucher-kind { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
      .dyb-badge { display: inline-flex; align-items: center; flex: none; gap: 6px; padding: 3px 9px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 999px; color: var(--dsw-alias-state-success-primary); background: var(--dsw-alias-bg-layer-2); font-size: 12px; line-height: 1.5; font-weight: 600; white-space: nowrap; }
      .dyb-badge-dot { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
      .dyb-voucher-stats { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px 24px; flex-wrap: wrap; margin-top: 18px; }
      .dyb-stat-key { margin-bottom: 3px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.5; }
      .dyb-voucher-balance { color: var(--dsw-alias-label-primary); font-size: 26px; line-height: 1.25; font-weight: 700; letter-spacing: -.02em; font-variant-numeric: tabular-nums; }
      .dyb-voucher-face { padding-bottom: 3px; color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.5; font-variant-numeric: tabular-nums; }
      .dyb-voucher .dyb-progress { height: 5px; margin-top: 13px; }
      .dyb-voucher-meta { display: flex; flex-wrap: wrap; gap: 5px 20px; margin-top: 12px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; line-height: 1.6; }
      .dyb-meta-item { min-width: 0; overflow-wrap: anywhere; }
      .dyb-meta-key { margin-right: 4px; }
      .dyb-empty { padding: 28px 20px; border: 1px dashed var(--dsw-alias-border-l2); border-radius: 14px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); text-align: center; font-size: 13.5px; line-height: 1.6; }
      .dyb-foot { margin-top: 22px; padding-top: 16px; border-top: 1px solid var(--dsw-alias-border-l1); color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 1.7; }
      .dyb-foot-facts { display: flex; flex-wrap: wrap; gap: 4px 18px; margin-bottom: 5px; font-variant-numeric: tabular-nums; }
      .dyb-foot p { margin: 3px 0 0; overflow-wrap: anywhere; }
      .dyb-alert { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 18px; padding: 13px 14px; border: 1px solid var(--dsw-alias-state-error-primary); border-radius: 12px; background: var(--dsw-alias-bg-layer-1); font-size: 13px; line-height: 1.6; }
      .dyb-alert-warn { border-color: var(--dsw-alias-state-warn-primary); }
      .dyb-alert-icon { flex: none; margin-top: 2px; color: var(--dsw-alias-state-error-primary); }
      .dyb-alert-warn .dyb-alert-icon { color: var(--dsw-alias-state-warn-primary); }
      .dyb-alert-body { min-width: 0; }
      .dyb-alert-title { color: var(--dsw-alias-label-primary); font-weight: 650; }
      .dyb-alert-detail { margin-top: 2px; color: var(--dsw-alias-label-secondary); font-size: 12.5px; overflow-wrap: anywhere; }
      .dyb-alert-tech { margin-top: 4px; color: var(--dsw-alias-label-secondary); font-size: 12px; overflow-wrap: anywhere; }
      .dyb-loading { display: flex; align-items: center; justify-content: center; gap: 10px; padding: 36px 24px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 16px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 13px; line-height: 1.6; text-align: center; }
      .dyb-spinner { flex: none; width: 16px; height: 16px; border: 2px solid var(--dsw-alias-border-l2); border-top-color: var(--dsw-alias-brand-primary); border-radius: 50%; animation: dyb-spin .9s linear infinite; }
      .dyb-spin { animation: dyb-spin 1s linear infinite; }
      @keyframes dyb-spin { to { transform: rotate(360deg); } }
      @media (max-width: 920px) {
        .dyb-page { padding: 26px 22px 40px; }
        .dyb-grid { grid-template-columns: 1fr; }
        .dyb-actions { flex-direction: row; flex-wrap: wrap; align-items: center; padding-top: 0; }
        .dyb-amount { font-size: 34px; }
      }
      @media (prefers-reduced-motion: reduce) {
        .dyb-spinner, .dyb-spin { animation: none; }
        .dyb-progress > span { transition: none; }
      }
    `

    function iconProps(size) {
      return {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false',
      }
    }

    function SidebarIcon({ size }) {
      const s = size || 18
      return h('svg', iconProps(s), [
        h('path', { key: 'top', d: 'M4.5 8V7a2.5 2.5 0 0 1 2.5-2.5h10' }),
        h('path', { key: 'wallet', d: 'M4 8h14.5a2.5 2.5 0 0 1 2.5 2.5V17a2.5 2.5 0 0 1-2.5 2.5H5.5A2.5 2.5 0 0 1 3 17V8.5A.5.5 0 0 1 3.5 8H4Z' }),
        h('path', { key: 'pocket', d: 'M15.5 12.5H21v4h-5.5a2 2 0 0 1 0-4Z' }),
        h('circle', { key: 'stud', cx: 17.25, cy: 14.5, r: .75, fill: 'currentColor', stroke: 'none' }),
      ])
    }

    function WalletIcon({ size = 18 }) {
      return h('svg', iconProps(size), [
        h('path', { key: 'flap', d: 'M4.5 8V7a2.5 2.5 0 0 1 2.5-2.5h10' }),
        h('path', { key: 'body', d: 'M4 8h14.5a2.5 2.5 0 0 1 2.5 2.5V17a2.5 2.5 0 0 1-2.5 2.5H5.5A2.5 2.5 0 0 1 3 17V8.5A.5.5 0 0 1 3.5 8H4Z' }),
        h('path', { key: 'pocket', d: 'M15.5 12.5H21v4h-5.5a2 2 0 0 1 0-4Z' }),
        h('circle', { key: 'stud', cx: 17.25, cy: 14.5, r: .75, fill: 'currentColor', stroke: 'none' }),
      ])
    }

    function TicketIcon({ size = 19 }) {
      return h('svg', iconProps(size), [
        h('path', { key: 'body', d: 'M4 8.5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v1.25a2.25 2.25 0 0 0 0 4.5v1.25a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-1.25a2.25 2.25 0 0 0 0-4.5V8.5Z' }),
        h('path', { key: 'perf', d: 'M14.5 8v1.1M14.5 11v1.8M14.5 14.9V17', strokeDasharray: '1.5 1.7' }),
      ])
    }

    function LayersIcon({ size = 18 }) {
      return h('svg', iconProps(size), [
        h('path', { key: 'top', d: 'm12 3.5 8.5 4.4L12 12.3 3.5 7.9 12 3.5Z' }),
        h('path', { key: 'mid', d: 'm3.5 12 8.5 4.4 8.5-4.4' }),
        h('path', { key: 'bottom', d: 'm3.5 16.1 8.5 4.4 8.5-4.4' }),
      ])
    }

    function RefreshIcon({ size = 15 }) {
      return h('svg', iconProps(size), [
        h('path', { key: 'arc', d: 'M20 11a8.2 8.2 0 0 0-14.7-4.1L4 8.5' }),
        h('path', { key: 'head', d: 'M4 4v4.5h4.5' }),
        h('path', { key: 'arc2', d: 'M4 13a8.2 8.2 0 0 0 14.7 4.1L20 15.5' }),
        h('path', { key: 'head2', d: 'M20 20v-4.5h-4.5' }),
      ])
    }

    function AlertIcon({ size = 18 }) {
      return h('svg', iconProps(size), [
        h('path', { key: 'tri', d: 'M10.3 4.9 3.2 17a2 2 0 0 0 1.7 3h14.2a2 2 0 0 0 1.7-3L13.7 4.9a2 2 0 0 0-3.4 0Z' }),
        h('path', { key: 'mark', d: 'M12 9v4' }),
        h('circle', { key: 'dot', cx: 12, cy: 16.6, r: .85, fill: 'currentColor', stroke: 'none' }),
      ])
    }

    function formatMoney(value, currency) {
      const number = Number(value)
      if (!Number.isFinite(number)) return '—'
      const symbol = currency === 'USD' ? '$' : currency === 'JPY' || currency === 'CNY' ? '¥' : `${currency || ''} `
      return symbol + number.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    }

    function formatNumber(value) {
      const number = Number(value)
      return Number.isFinite(number) ? number.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '—'
    }

    function fill(tr, key, values) {
      let text = tr(key)
      for (const [name, value] of Object.entries(values)) text = text.split(`{${name}}`).join(String(value))
      return text
    }

    function formatDate(value) {
      if (!value) return '—'
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '—'
      return new Intl.DateTimeFormat(undefined, { year: 'numeric', month: '2-digit', day: '2-digit' }).format(date)
    }

    function formatTime(value) {
      const date = new Date(value)
      if (Number.isNaN(date.getTime())) return '—'
      return new Intl.DateTimeFormat(undefined, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(date)
    }

    function percentRemaining(remaining, face) {
      const left = Number(remaining)
      const total = Number(face)
      if (!Number.isFinite(left) || !Number.isFinite(total) || total <= 0) return 0
      return Math.max(0, Math.min(100, (left / total) * 100))
    }

    function describeError(tr, error) {
      const code = error && error.code
      if (code === 'missing-credentials') return { title: tr('errorMissing'), detail: tr('errorMissingDetail'), technical: '' }
      if (code === 'permission') return { title: tr('errorPermission'), detail: tr('errorPermissionDetail'), technical: [error.upstreamCode, error.message, error.requestId].filter(Boolean).join(' · ') }
      if (code === 'network') return { title: tr('errorNetwork'), detail: tr('errorNetworkDetail'), technical: error.message || '' }
      if (code === 'internal') return { title: tr('errorInternal'), detail: '', technical: error.message || '' }
      if (code === 'dsh-network') return { title: tr('dshNetwork'), detail: tr('errorNetworkDetail'), technical: '' }
      if (code === 'bad-response') return { title: tr('badResponse'), detail: '', technical: error.status ? `HTTP ${error.status}` : '' }
      return { title: tr('errorGeneric'), detail: error && error.message ? error.message : '', technical: [error && error.upstreamCode, error && error.requestId].filter(Boolean).join(' · ') }
    }

    function ErrorNotice({ tr, error, warning }) {
      const info = describeError(tr, error)
      return h('div', { className: warning ? 'dyb-alert dyb-alert-warn' : 'dyb-alert', role: warning ? 'status' : 'alert' }, [
        h('span', { key: 'icon', className: 'dyb-alert-icon' }, h(AlertIcon, { size: 18 })),
        h('div', { key: 'body', className: 'dyb-alert-body' }, [
          h('div', { key: 'title', className: 'dyb-alert-title' }, warning ? tr('staleNotice') : info.title),
          !warning && info.detail ? h('div', { key: 'detail', className: 'dyb-alert-detail' }, info.detail) : null,
          warning && info.title ? h('div', { key: 'detail2', className: 'dyb-alert-detail' }, info.title + (info.detail ? ' ' + info.detail : '')) : null,
          info.technical ? h('div', { key: 'tech', className: 'dyb-alert-tech' }, tr('errorDetailLabel') + ': ' + info.technical) : null,
        ]),
      ])
    }

    function VoucherItem({ tr, voucher, currency, index }) {
      const ratio = percentRemaining(voucher.remaining, voucher.faceValue)
      const rounded = Math.round(ratio * 10) / 10
      const expiry = voucher.expiryTime ? Date.parse(voucher.expiryTime) : NaN
      const days = Number.isFinite(expiry) ? Math.max(0, Math.ceil((expiry - Date.now()) / 86400000)) : null
      return h('li', { className: 'dyb-voucher', key: (voucher.effectiveTime || '') + ':' + String(index) }, [
        h('div', { key: 'head', className: 'dyb-voucher-head' }, [
          h('div', { key: 'id', className: 'dyb-voucher-id' }, [
            h('span', { key: 'mark', className: 'dyb-voucher-mark' }, h(TicketIcon, { size: 19 })),
            h('div', { key: 'text' }, [
              h('div', { key: 'name', className: 'dyb-voucher-name' }, voucher.description || tr('voucherLabel')),
              h('div', { key: 'kind', className: 'dyb-voucher-kind' }, tr('voucherKind')),
            ]),
          ]),
          h('span', { key: 'badge', className: 'dyb-badge' }, [
            h('span', { key: 'dot', className: 'dyb-badge-dot', 'aria-hidden': true }),
            tr('statusAvailable'),
          ]),
        ]),
        h('div', { key: 'stats', className: 'dyb-voucher-stats' }, [
          h('div', { key: 'left' }, [
            h('div', { key: 'label', className: 'dyb-stat-key' }, tr('remaining')),
            h('div', { key: 'value', className: 'dyb-voucher-balance' }, formatMoney(voucher.remaining, currency)),
          ]),
          h('div', { key: 'right', className: 'dyb-voucher-face' }, tr('faceValue') + ' ' + formatMoney(voucher.faceValue, currency)),
        ]),
        h('div', { key: 'caption', className: 'dyb-progress-caption' }, fill(tr, 'remainingPercent', { pct: rounded.toFixed(1) })),
        h('div', {
          key: 'bar', className: 'dyb-progress', role: 'progressbar', 'aria-label': tr('remaining') + ' ' + rounded + '%',
          'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': rounded,
        }, h('span', { style: { width: ratio + '%' } })),
        h('div', { key: 'meta', className: 'dyb-voucher-meta' }, [
          voucher.expiryTime ? h('span', { key: 'expiry', className: 'dyb-meta-item' }, [
            h('span', { key: 'k', className: 'dyb-meta-key' }, tr('expiry')),
            formatDate(voucher.expiryTime),
            days !== null ? ' · ' + fill(tr, 'daysLeft', { days }) : '',
          ]) : null,
          voucher.applicableProducts ? h('span', { key: 'scope', className: 'dyb-meta-item' }, [
            h('span', { key: 'k', className: 'dyb-meta-key' }, tr('scope')),
            voucher.applicableProducts,
          ]) : null,
        ].filter(Boolean)),
      ])
    }

    function BalanceView({ tr, data }) {
      const summary = data.summary || {}
      const official = data.official || {}
      const vouchers = Array.isArray(data.vouchers) ? data.vouchers : []
      const currency = data.currency || 'CNY'
      const voucherRatio = percentRemaining(summary.voucherBalance, summary.voucherFaceValue)
      const voucherRounded = Math.round(voucherRatio * 10) / 10
      return h(React.Fragment, null, [
        h('div', { key: 'cards', className: 'dyb-grid', role: 'group', 'aria-label': tr('summaryAria') }, [
          h('section', { key: 'total', className: 'dyb-card dyb-card-total', 'aria-label': tr('totalLabel') }, [
            h('div', { className: 'dyb-card-top' }, [
              h('div', { className: 'dyb-card-label', key: 'label' }, [
                h('span', { key: 'icon', className: 'dyb-icon-tile dyb-icon-brand' }, h(LayersIcon, { size: 18 })),
                tr('totalLabel'),
              ]),
              h('span', { key: 'tag', className: 'dyb-card-tag' }, tr('estimated')),
            ]),
            h('div', { className: 'dyb-amount' }, formatMoney(summary.totalUsable, currency)),
            h('p', { className: 'dyb-card-note' }, tr('totalNote')),
          ]),
          h('section', { key: 'voucher', className: 'dyb-card', 'aria-label': tr('voucherLabel') }, [
            h('div', { className: 'dyb-card-top' }, [
              h('div', { className: 'dyb-card-label', key: 'label' }, [
                h('span', { key: 'icon', className: 'dyb-icon-tile dyb-icon-brand' }, h(TicketIcon, { size: 18 })),
                tr('voucherLabel'),
              ]),
            ]),
            h('div', { className: 'dyb-amount' }, formatMoney(summary.voucherBalance, currency)),
            h('div', { className: 'dyb-progress-caption' }, fill(tr, 'remainingPercent', { pct: voucherRounded.toFixed(1) })),
            h('div', {
              className: 'dyb-progress', role: 'progressbar', 'aria-label': tr('voucherLabel') + ' ' + voucherRounded + '%',
              'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': voucherRounded,
            }, h('span', { style: { width: voucherRatio + '%' } })),
            h('p', { className: 'dyb-card-note' }, fill(tr, 'voucherCardNote', { count: summary.voucherCount ?? vouchers.length, face: formatMoney(summary.voucherFaceValue, currency) })),
          ]),
          h('section', { key: 'cash', className: 'dyb-card', 'aria-label': tr('cashLabel') }, [
            h('div', { className: 'dyb-card-top' }, [
              h('div', { className: 'dyb-card-label', key: 'label' }, [
                h('span', { key: 'icon', className: 'dyb-icon-tile dyb-icon-success' }, h(WalletIcon, { size: 18 })),
                tr('cashLabel'),
              ]),
            ]),
            h('div', { className: 'dyb-amount' }, formatMoney(summary.cashBalance, currency)),
            h('p', { className: 'dyb-card-note' }, tr('cashNote')),
          ]),
        ]),
        h('section', { key: 'details', 'aria-labelledby': 'dyb-vouchers-title' }, [
          h('div', { className: 'dyb-section-head' }, [
            h('h2', { key: 'title', className: 'dyb-section-title', id: 'dyb-vouchers-title' }, tr('details')),
            h('span', { key: 'count', className: 'dyb-count-pill' }, fill(tr, 'availableCount', { count: summary.voucherCount ?? vouchers.length })),
          ]),
          vouchers.length === 0
            ? h('div', { className: 'dyb-empty' }, tr('emptyVoucher'))
            : h('ul', { className: 'dyb-voucher-list' }, vouchers.map((voucher, index) => h(VoucherItem, { key: String(index), tr, voucher, currency, index }))),
        ]),
        h('footer', { key: 'foot', className: 'dyb-foot' }, [
          h('div', { key: 'facts', className: 'dyb-foot-facts' }, [
            h('span', { key: 'avail' }, tr('officialAvailable') + ' ' + formatMoney(official.availableAmount, currency)),
            Number(official.creditAmount) > 0 ? h('span', { key: 'credit' }, tr('credit') + ' ' + formatMoney(official.creditAmount, currency)) : null,
            Number(official.mybankCreditAmount) > 0 ? h('span', { key: 'mybank' }, tr('mybankCredit') + ' ' + formatMoney(official.mybankCreditAmount, currency)) : null,
          ].filter(Boolean)),
          h('p', { key: 'source' }, tr('source')),
          h('p', { key: 'disclaimer' }, tr('disclaimer')),
        ]),
      ])
    }

    async function loadSummary(force) {
      let response
      try {
        response = await fetch('/aliyun-billing/summary' + (force ? '?refresh=1' : ''), {
          method: 'GET', credentials: 'same-origin', cache: 'no-store',
        })
      } catch (_error) {
        return { ok: false, error: { code: 'dsh-network' } }
      }
      let body
      try { body = await response.json() } catch (_error) {
        return { ok: false, error: { code: 'bad-response', status: response.status } }
      }
      if (body && typeof body === 'object' && typeof body.ok === 'boolean') return body
      return { ok: false, error: { code: 'bad-response', status: response.status } }
    }

    function AliyunBalancePage(props) {
      const tr = typeof props.t === 'function' ? props.t : key => zh[key] || key
      const fetcher = props.loadSummary
      const alive = useRef(true)
      const inFlight = useRef(false)
      const [state, setState] = useState({ loading: true, refreshing: false, data: null, error: null })

      const read = useCallback(async force => {
        if (inFlight.current) return
        inFlight.current = true
        setState(previous => ({
          ...previous,
          loading: previous.data === null,
          refreshing: previous.data !== null,
          error: null,
        }))
        try {
          let result
          try {
            result = await fetcher(force)
          } catch (_error) {
            result = { ok: false, error: { code: 'dsh-network' } }
          }
          if (!alive.current) return
          if (result && result.ok === true && result.data) {
            setState({ loading: false, refreshing: false, data: result.data, error: null })
          } else {
            setState(previous => ({
              loading: false,
              refreshing: false,
              data: previous.data,
              error: (result && result.error) || { code: 'bad-response' },
            }))
          }
        } finally {
          inFlight.current = false
        }
      }, [fetcher])

      useEffect(() => {
        alive.current = true
        void read(false)
        return () => { alive.current = false }
      }, [read])

      const busy = state.loading || state.refreshing
      const data = state.data
      return h('div', { className: 'dyb-root' }, [
        h('style', { key: 'styles' }, styles),
        h('main', { key: 'page', className: 'dyb-page', 'aria-labelledby': 'dyb-title' }, [
          h('header', { key: 'header', className: 'dyb-head' }, [
            h('div', { key: 'heading', className: 'dyb-heading' }, [
              h('div', { key: 'eyebrow', className: 'dyb-eyebrow' }, [
                h('span', { key: 'dot', className: 'dyb-eyebrow-dot', 'aria-hidden': true }),
                tr('eyebrow'),
              ]),
              h('h1', { key: 'title', className: 'dyb-title', id: 'dyb-title' }, tr('title')),
              h('p', { key: 'subtitle', className: 'dyb-subtitle' }, tr('subtitle')),
            ]),
            h('div', { key: 'actions', className: 'dyb-actions' }, [
              h('button', {
                key: 'refresh', type: 'button', className: 'dyb-refresh', 'aria-disabled': busy, 'aria-busy': busy,
                onClick: () => { if (!busy) void read(true) },
              }, [
                h('span', { key: 'icon', className: state.refreshing ? 'dyb-spin' : undefined, 'aria-hidden': true }, h(RefreshIcon, { size: 15 })),
                busy ? tr('refreshing') : tr('refresh'),
              ]),
              data ? h('div', { key: 'updated', className: 'dyb-updated', role: 'status' }, tr('updated') + ' ' + formatTime(data.fetchedAt)) : null,
            ]),
          ]),
          state.error ? h(ErrorNotice, { key: 'error', tr, error: state.error, warning: Boolean(data) }) : null,
          state.loading
            ? h('div', { key: 'loading', className: 'dyb-loading', role: 'status', 'aria-live': 'polite' }, [
                h('span', { key: 'spinner', className: 'dyb-spinner', 'aria-hidden': true }),
                tr('loading'),
              ])
            : data
              ? h(BalanceView, { key: 'view', tr, data })
              : null,
        ]),
      ])
    }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        const t = ctx.locale.bind(NS)
        const dictionaries = { zh, en, ja: en, de: en, es: en, fr: en, pt: en, ru: en }
        ctx.effect(() => ctx.locale.register(NS, dictionaries), 'aliyun-billing: locale dictionaries')

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => ({ loadSummary }),
        }, AliyunBalancePage))

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 30,
          locale: NS,
          label: () => t('panel'),
        }, SidebarIcon))
      },
    }
  },
})
