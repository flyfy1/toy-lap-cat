// node --test test/  (Node 23+ strips the types). Shared file: the family GTM loader (src/gtm.ts).
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { linkEvent, errorText, startGtm, gtmEvent, gtmPage, GTM_ID } from '../src/gtm.ts'

test('links to other hosts: host and path only, never the query or fragment', () => {
  assert.deepEqual(linkEvent('https://twitter.com/intent/tweet?text=ZZMARKERZZ#x', 'knock.integ.life', false), [
    'outbound_click',
    { link_domain: 'twitter.com', link_path: '/intent/tweet' },
  ])
  assert.deepEqual(linkEvent('https://smash.integ.life/?from=knock-1&w=secret', 'knock.integ.life', false), [
    'outbound_click',
    { link_domain: 'smash.integ.life', link_path: '/' },
  ])
  assert.equal(linkEvent('https://knock.integ.life/g/?w=abc', 'knock.integ.life', false), null)
  assert.equal(linkEvent('mailto:a@b.c', 'knock.integ.life', false), null)
  assert.equal(linkEvent('javascript:void(0)', 'knock.integ.life', false), null)
  assert.equal(linkEvent('not a url', 'knock.integ.life', false), null)
})

test('file downloads: extension and file name; a private site sends the extension only and no outbound links', () => {
  assert.deepEqual(linkEvent('https://tools.integ.life/out/report.PDF?token=abc', 'tools.integ.life', false), [
    'file_download',
    { file_extension: 'pdf', file_name: 'report.PDF' },
  ])
  assert.deepEqual(linkEvent('https://notes.integ.life/export/diary.zip', 'notes.integ.life', true), [
    'file_download',
    { file_extension: 'zip', file_name: undefined },
  ])
  assert.deepEqual(linkEvent('https://tools.integ.life/blob', 'tools.integ.life', false, true), [
    'file_download',
    { file_extension: 'other', file_name: 'blob' },
  ])
  assert.equal(linkEvent('https://example.com/my-secret-note-link', 'notes.integ.life', true), null)
})

test('error text: type and script file:line:col, never the message; a private site keeps the type only', () => {
  assert.equal(errorText('TypeError', 'https://knock.integ.life/assets/index-abc.js?v=ZZMARKERZZ', 12, 345, false), 'TypeError @index-abc.js:12:345')
  assert.equal(errorText('SyntaxError', '', 0, 0, false), 'SyntaxError')
  assert.equal(errorText('TypeError', 'https://notes.integ.life/a.js', 1, 2, true), 'TypeError')
  assert.equal(errorText('weird name ZZMARKERZZ!', 'not a url', 0, 0, false), 'Error')
  assert.ok(errorText('Error', `https://a.b/${'y'.repeat(300)}.js`, 3, 4, false).length <= 100)
})

type Listener = (e: Record<string, unknown>) => void
function fakeWindow(readyState = 'complete') {
  const listeners: Record<string, Listener[]> = {}
  const on = (type: string, fn: Listener) => void (listeners[type] ||= []).push(fn)
  const scripts: { src: string; async: boolean }[] = []
  const win = {
    dataLayer: [['config', 'G-FZ76Z2ZFKD']] as unknown[],
    location: { hostname: 'knock.integ.life' },
    document: {
      readyState,
      visibilityState: 'visible',
      documentElement: { scrollHeight: 4000 },
      addEventListener: on,
      createElement: () => ({ src: '', async: false }),
      head: { append: (el: { src: string; async: boolean }) => scripts.push(el) },
    },
    performance: { getEntriesByType: () => [{ responseStart: 81.6 }] },
    innerHeight: 800,
    scrollY: 0,
    addEventListener: on,
    setInterval: () => 1,
    clearInterval: () => {},
    requestIdleCallback: (fn: () => void) => fn(),
  }
  ;(win as Record<string, unknown>).top = win
  ;(win as Record<string, unknown>).self = win
  const fire = (type: string, e: Record<string, unknown> = {}) => (listeners[type] || []).forEach((fn) => fn({ type, isTrusted: true, ...e }))
  return { win, scripts, fire }
}

test('startGtm: init push carries the page fields, the container loads once, universal events are plain pushes', () => {
  const { win, scripts, fire } = fakeWindow()
  const page = { page_location: 'https://knock.integ.life/', page_title: 'Toy · Knock on Wood', page_referrer: 'https://www.google.com/' }
  startGtm({ ga_id: 'G-FZ76Z2ZFKD', kind: 'toy', ...page }, win as unknown as Window)
  startGtm({ ga_id: 'G-FZ76Z2ZFKD', kind: 'toy', ...page }, win as unknown as Window) // second call does nothing
  const dl = win.dataLayer as Record<string, unknown>[]
  assert.deepEqual(dl[1], { event: 'integ_init', integ: { v: 1, ga_id: 'G-FZ76Z2ZFKD', kind: 'toy', private: 0, ...page } })
  assert.equal(dl[2].event, 'gtm.js')
  assert.deepEqual(scripts.map((s) => [s.src, s.async]), [[`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`, true]])
  assert.equal(dl.length, 3)

  fire('pointerdown', { timeStamp: 1234.6 })
  fire('pointerdown', { timeStamp: 2000 })
  assert.deepEqual(dl[3], { event: 'integ_first_interaction', integ_ev: { fi_ms: 1235, method: 'pointer' } })
  assert.equal(dl.length, 4)

  win.scrollY = 1300 // (1300 + 800) / 4000 = 52.5 %
  fire('scroll')
  fire('scroll')
  assert.deepEqual(dl.slice(4), [
    { event: 'integ_scroll', integ_ev: { percent_scrolled: 25 } },
    { event: 'integ_scroll', integ_ev: { percent_scrolled: 50 } },
  ])

  const boom = { message: 'Unexpected token Z, "ZZMARKERZZ" is not valid JSON', error: { name: 'SyntaxError' }, filename: 'https://knock.integ.life/assets/a.js', lineno: 7, colno: 9 }
  fire('error', boom)
  fire('error', boom)
  assert.deepEqual(dl[6], { event: 'integ_exception', integ_ev: { description: 'SyntaxError @a.js:7:9', fatal: 0 } })
  assert.equal(dl.length, 7)
  fire('unhandledrejection', { reason: { name: 'AbortError', message: 'ZZMARKERZZ' } })
  assert.deepEqual(dl[7], { event: 'integ_exception', integ_ev: { description: 'AbortError', fatal: 0 } })
  dl.pop()
  assert.ok(!JSON.stringify(dl).includes('ZZMARKERZZ'))

  gtmEvent('tool_use', { item: 'json-format', result: 'ok' })
  assert.deepEqual(dl[7], { event: 'integ_event', integ_ev: { name: 'tool_use', item: 'json-format', method: undefined, result: 'ok', value: undefined } })

  gtmPage({ ...page, page_location: 'https://knock.integ.life/g/', page_referrer: '' })
  assert.equal((dl[8].integ as Record<string, unknown>).page_location, 'https://knock.integ.life/g/')
  assert.equal(dl[8].event, 'integ_page')

  win.document.visibilityState = 'hidden'
  fire('visibilitychange')
  fire('pagehide')
  assert.deepEqual(dl[9], { event: 'integ_web_vitals', integ_ev: { lcp_ms: undefined, fcp_ms: undefined, inp_ms: undefined, cls_x1000: 0, ttfb_ms: 82 } })
  assert.equal(dl.length, 10)
  assert.ok(!dl.some((e) => e.event === 'page_view'), 'never a page_view')
})
