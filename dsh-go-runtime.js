/**
 * Live feed behind the DSH Go native surfaces.
 *
 * DSH Go's bridge consumes plain JSON views/data; it never executes Client
 * JavaScript from the desktop Web plugin. This runtime is mounted only when a
 * `dshGo` service exists (ctx.inject below never runs in other DSH hosts), so
 * the same bundle keeps its Web panel on desktop and gains native surfaces in
 * the mobile App.
 */
import { balanceView, nativeData, stripData, summaryText, words } from './dsh-go.js'

const DEFAULT_AUTO_REFRESH_MS = 5 * 60 * 1000

/**
 * @param ctx child Cordis context that provides `dshGo`
 * @param load shared signed-API loader from index.js
 * @param toPublicError converts Host errors into credential-free error facts
 */
export function registerDshGo(ctx, load, toPublicError, options = {}) {
  const autoRefreshMs = options.autoRefreshMs ?? DEFAULT_AUTO_REFRESH_MS
  let state = { status: 'idle', data: null, error: null }
  let active
  let timer
  let disposed = false
  const listeners = new Set()

  const publish = listener => {
    if (disposed) return
    try {
      listener.emit(listener.format(state, listener.locale))
    } catch (error) {
      console.warn('[aliyun-billing] DSH Go emit failed:', error instanceof Error ? error.message : String(error))
    }
  }
  const notify = () => {
    for (const listener of [...listeners]) publish(listener)
  }
  const stopTimer = () => {
    if (timer !== undefined) {
      clearInterval(timer)
      timer = undefined
    }
  }
  const startTimer = () => {
    if (timer !== undefined || disposed || !(autoRefreshMs > 0)) return
    timer = setInterval(() => {
      if (listeners.size > 0) void refresh(false)
    }, autoRefreshMs)
    timer.unref?.()
  }

  /**
   * Fetch once, preserve the last good snapshot on failure, and broadcast the
   * full next state. Concurrent panel/strip reads share the in-flight promise.
   */
  function refresh(force = false) {
    if (disposed) return Promise.resolve()
    if (active) return active
    const hadData = state.data !== null
    state = hadData
      ? { ...state, status: 'refreshing', error: null }
      : { status: 'loading', data: null, error: null }
    notify()
    const request = load(force)
      .then(data => {
        if (disposed) return
        state = { status: 'ready', data, error: null }
      })
      .catch(error => {
        if (disposed) return
        state = { status: state.data ? 'stale' : 'error', data: state.data, error: toPublicError(error) }
      })
      .finally(() => {
        if (active === request) active = undefined
        if (!disposed) notify()
      })
    active = request
    return request
  }

  function subscribe(locale, emit, format) {
    if (disposed) return () => {}
    const listener = {
      locale: typeof locale === 'string' && locale ? locale : 'zh',
      emit,
      format,
    }
    listeners.add(listener)
    startTimer()
    if (state.status === 'idle') void refresh(false)
    else publish(listener)
    return () => {
      listeners.delete(listener)
      if (listeners.size === 0) stopTimer()
    }
  }

  function dispose() {
    disposed = true
    stopTimer()
    listeners.clear()
  }

  ctx.effect(() => () => dispose(), 'aliyun-billing: DSH Go feed lifecycle')

  ctx.dshGo.panel('aliyun-balance', {
    view: (scope, caps) => balanceView(scope, caps),
    data: (scope, emit, caps) => subscribe(caps?.locale, emit, nativeData),
    actions: {
      refresh: (_scope, event) => {
        void refresh(true)
        return { toast: words(event?.locale).refreshToast }
      },
      copy: (_scope, event) => {
        const locale = event?.locale || 'zh'
        return {
          copy: summaryText(state, locale),
          toast: words(locale).copiedToast,
        }
      },
    },
  })

  ctx.dshGo.strip('balance-strip', (scope, emit, caps) => subscribe(caps?.locale, emit, stripData))
}
