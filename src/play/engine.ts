/**
 * 놀이 화면 엔진. 시안 v7 c.html 의 스크립트를 옮긴 것으로, 창 끌기·최소화·독 튀기·휴지통·
 * 아이콘 정리·터미널 입력 같은 명령형 동작을 그대로 둔다.
 *
 * - 문구와 데이터는 모두 ../content 에서 읽는다.
 * - 앱 상태(조명, 소리, 열어 본 장, 체크, 현재 장)는 appStore 로 주고받는다.
 * - mountPlay 가 돌려주는 해제 함수가 리스너, 타이머, 만든 DOM 을 모두 걷는다.
 *   전환을 여러 번 해도 리스너나 창이 쌓이지 않는다.
 */
import {
  AI,
  AI_TOOLS,
  CHAPTERS,
  CHAPTER_WINDOW,
  CHIPS,
  DESKTOP_FILES,
  DESKTOP_TERMINAL_LABEL,
  DOCK,
  FOLDER_WINDOW,
  HELP,
  INTRO_LINES,
  INTRO_TYPED,
  KNOWN,
  LS,
  MENUBAR,
  MENUS,
  NIGHT,
  NOTES_WINDOW,
  PROMPT,
  RESP,
  SEARCH,
  TERMINAL_UI,
  TODO,
  TOAST,
  WINDOWS,
} from '../content'
import type { AiTool, Line, Rich } from '../content'
import type { AppStore } from '../state'
import { ART, IC, termTile, thumb } from './art'
import { createSound } from './sound'

/* ---------- 시안의 배치 값(문구가 아니라 레이아웃 수치) ---------- */
const THEME = { cols: '#4da6ff', termDy: -24, termShift: 135, viewW: 660, termW: 700, termH: 500, notesW: 300, folderW: 520 }
const ROWH = 96
/** 시안 SLOTS: [쪽, 안쪽 거리, 위에서 거리] */
const SLOTS: [string, number, number][] = [['l', 124, 150], ['l', 30, 62], ['l', 34, 262], ['r', 26, 66], ['r', 34, 330], ['r', 160, 540], ['l', 124, 372], ['r', 26, 470], ['l', 470, 40], ['r', 34, 640], ['r', 160, 660], ['r', 300, 610], ['l', 30, 430], ['r', 24, 200]]
const ORDER = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]

type ItemKind = 'chap' | 'file' | 'folder' | 'app'
interface Item {
  id: string
  kind: ItemKind
  n?: number
  name: string
  raw?: string
  art: string
  created?: number
  x?: number
  y?: number
}

/** 일반 화면에 다녀와도 이어지도록 남기는 값. 인트로를 끝낸 뒤에만 저장한다. */
interface Session {
  outHTML: string
  hist: string[]
  hintGone: boolean
  items: Item[]
  arranged: boolean
  nid: number
  trashed: number
  /** 창 배치. 일반 화면에 다녀와도 위치·크기·닫힘·작게 줄임이 이어지게 */
  wins: WinSnap[]
}
interface WinSnap {
  kind: 'term' | 'notes' | 'folder' | 'chap'
  n?: number
  geo: [string, string, string, string]
  z: number
  min: boolean
  closed: boolean
  max: boolean
  prev?: string
}
let session: Session | null = null
let everMounted = false

const esc = (s: unknown) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!)
const dist = (a: string, b: string) => {
  const m: number[][] = [...Array(a.length + 1)].map((_, i) => [i])
  for (let j = 1; j <= b.length; j++) m[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
  return m[a.length][b.length]
}
const parse = (l: string) => {
  const r: string[] = []
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g
  let m: RegExpExecArray | null
  while ((m = re.exec(l))) r.push(m[1] ?? m[2] ?? m[3])
  return r
}

export function mountPlay(desk: HTMLElement, store: AppStore): () => void {
  const ac = new AbortController()
  const sig = ac.signal
  let dead = false
  const timers = new Set<number>()
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.delete(id)
      if (!dead) fn()
    }, ms)
    timers.add(id)
  }
  function on<K extends keyof GlobalEventHandlersEventMap>(t: EventTarget, type: K, fn: (e: GlobalEventHandlersEventMap[K]) => void, opts?: AddEventListenerOptions) {
    t.addEventListener(type, fn as EventListener, { ...opts, signal: sig })
  }

  const $ = <E extends HTMLElement = HTMLElement>(s: string, r: ParentNode = desk) => r.querySelector(s) as E
  const $$ = (s: string, r: ParentNode = desk) => [...r.querySelectorAll<HTMLElement>(s)]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const mobile = () => matchMedia('(max-width:720px)').matches
  const coarse = matchMedia('(pointer:coarse)').matches
  const MB = () => $('.menubar').offsetHeight
  const tt = (a: readonly string[]) => toast(a[0], a[1])

  const stage = $('#stage')
  const dl = $('#dlayer')
  const dock = $('#dock')
  const SND = createSound()
  let z = 20
  const chaps = new Map<number, HTMLElement>()
  const extras = new Map<string, HTMLElement>()
  let termEl!: HTMLElement
  let introDone = false
  let skip = false

  /* ---------- 메뉴 막대 ---------- */
  $('#mbmenus').innerHTML = Object.keys(MENUS).map((k) => `<button class="mm" data-menu="${k}" aria-haspopup="true">${k}</button>`).join('')
  const menuEl = document.createElement('div')
  menuEl.className = 'menu'
  menuEl.hidden = true
  document.body.append(menuEl)
  function closeMenu() {
    menuEl.hidden = true
    $$('.mm').forEach((b) => b.classList.remove('on'))
  }
  on($('#mbmenus'), 'click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.mm')
    if (!b) return
    e.stopPropagation()
    if (b.classList.contains('on')) return closeMenu()
    closeMenu()
    b.classList.add('on')
    menuEl.innerHTML = MENUS[b.dataset.menu!].map(([l, c]) => `<button data-mc="${esc(c)}">${l}</button>`).join('')
    const r = b.getBoundingClientRect()
    menuEl.style.left = r.left + 'px'
    menuEl.style.top = r.bottom + 2 + 'px'
    menuEl.hidden = false
  })
  on(menuEl, 'click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-mc]')
    if (!b) return
    closeMenu()
    const c = b.dataset.mc!
    if (c === '@term') showTerm()
    else if (c === '@night') store.toggleNight()
    else if (c === '@sound') setSound(!store.getState().sound)
    else {
      showTerm()
      void typed(c)
    }
  })
  on(document, 'click', (e) => {
    if (!(e.target as Element).closest('.menu')) closeMenu()
  })
  const clock = () => {
    const d = new Date()
    $('#clock').innerHTML = `<span class="cd">${d.toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}</span> ${d.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' })}`
  }
  clock()
  const clockId = window.setInterval(clock, 15000)

  /* ---------- 알림 배너 ---------- */
  let toastT: number | undefined
  function toast(title: string, text: string) {
    const n = $('#notis')
    const mb = $('#menubar')
    n.innerHTML = `<i class="n-led"></i><b>${esc(title)}</b><span>${esc(text)}</span>`
    n.classList.add('on')
    mb.classList.add('saying')
    clearTimeout(toastT)
    toastT = window.setTimeout(() => {
      n.classList.remove('on')
      mb.classList.remove('saying')
    }, 3200)
  }

  /* ---------- 키 소리(기본 꺼짐) ---------- */
  function setSound(on: boolean) {
    if (on && !SND.init()) {
      tt(TOAST.soundUnsupported)
      return
    }
    store.setSound(on)
  }
  function applySound(on: boolean, quiet?: boolean) {
    SND.on = on
    const b = $('#soundbtn')
    b.classList.toggle('is-on', on)
    b.setAttribute('aria-pressed', String(on))
    $('#soundlbl').textContent = on ? MENUBAR.soundOn : MENUBAR.soundOff
    if (quiet) return
    if (on) SND.play(() => SND.down(3))
    tt(TOAST.sound(on))
  }
  on($('#soundbtn'), 'click', () => setSound(!store.getState().sound))

  /* ---------- 키캡 독 ---------- */
  const kbdTxt = (k: string) => (k ? ` <kbd>${k}</kbd>` : '')
  const key = (attr: string, cls: string, legend: string, tip: string, kbd: string, label: string) =>
    `<button class="keycap dk ${cls}" ${attr} aria-label="${label || tip}"><span class="ktip" aria-hidden="true">${tip}${kbdTxt(kbd)}</span><span class="kskirt" aria-hidden="true"></span><span class="kdish">${legend}</span></button>`
  const swTip = `${NIGHT.tipWhenDay}${kbdTxt(NIGHT.keyHint)}`
  dock.innerHTML =
    `<div class="chassis"><i class="amb" id="amb" aria-hidden="true"></i><i class="spill" id="spb" aria-hidden="true"></i><i class="spill amber" id="spa" aria-hidden="true"></i><div class="tray" id="tray">` +
    key('data-x="folder"', 'xx', IC.folder, DOCK.folder.tip, DOCK.folder.kbd, DOCK.folder.aria) +
    key('data-x="notes"', 'xx', IC.notes, DOCK.notes.tip, DOCK.notes.kbd, DOCK.notes.aria) +
    '<i class="groove"></i>' +
    key('data-term="1"', 'is-amber', IC.term, DOCK.term.tip, DOCK.term.kbd, DOCK.term.aria) +
    '<i class="groove"></i>' +
    CHAPTERS.map((c) => {
      const k = DOCK.chapter(c.n, c.t)
      return key(`data-open="${c.n}"`, '', `<i class="kpip" style="background:${THEME.cols}"></i><span class="kn">${c.n}</span>`, k.tip, k.kbd, k.aria)
    }).join('') +
    '<i class="groove"></i>' +
    key('data-trash="1"', '', IC.trash(false), DOCK.trash.tip, DOCK.trash.kbd, DOCK.trash.aria) +
    `</div><button class="kswitch" id="nsw" role="switch" aria-checked="false" aria-label="${NIGHT.tipWhenDay}, ${NIGHT.ariaSuffix}"><span class="ktip" aria-hidden="true">${swTip}</span><i class="sw-glow" aria-hidden="true"></i><i class="sw-led top" aria-hidden="true"></i><span class="sw-knob">${IC.sun}${IC.moon}</span><i class="sw-led bot" aria-hidden="true"></i></button></div>`
  const tray = $('#tray')
  function moveSpill() {
    const place = (sp: HTMLElement | null, k: HTMLElement | null) => {
      if (!sp) return
      if (!k || !k.offsetParent) {
        sp.style.opacity = '0'
        return
      }
      const x = tray.offsetLeft + k.offsetLeft + k.offsetWidth / 2
      sp.style.opacity = '1'
      sp.style.transform = `translateX(${x - sp.offsetWidth / 2}px)`
    }
    let t: HTMLElement | null = null
    chaps.forEach((e) => {
      if (e.dataset.min) return
      if (!t || +e.style.zIndex > +t.style.zIndex) t = e
    })
    const top = t as HTMLElement | null
    const k = top ? $(`.dk[data-open="${top.dataset.n}"]`, dock) : null
    place($('#spb'), k)
    place($('#amb'), k)
    place($('#spa'), termEl && !termEl.dataset.closed && !termEl.dataset.min ? $('.dk[data-term]', dock) : null)
  }
  function bounce(sel: string) {
    const b = $(sel, dock)
    if (!b) return
    b.classList.remove('bounce')
    void b.offsetWidth
    b.classList.add('bounce')
    later(() => b.classList.remove('bounce'), 1000)
  }
  function syncDock() {
    $$('.dk[data-open]').forEach((b) => {
      const o = chaps.has(+b.dataset.open!)
      b.classList.toggle('is-blue', o)
      b.setAttribute('aria-pressed', String(o))
    })
    $$('.dk[data-x]').forEach((b) => b.classList.toggle('is-lit', extras.has(b.dataset.x!)))
    $('.dk[data-term]').classList.toggle('is-on', !termEl.dataset.closed && !termEl.dataset.min)
    $$('.di', dl).forEach((b) => {
      const m = /^c(\d)$/.exec(b.dataset.id!)
      if (m) b.classList.toggle('is-open', chaps.has(+m[1]))
      if (b.dataset.id === 'a0') b.classList.toggle('is-on', !termEl.dataset.closed && !termEl.dataset.min)
    })
    $('#scrim').classList.toggle('on', chaps.size > 0)
    moveSpill()
  }
  /* 키 눌림 연출: 마우스·터치 */
  on(dock, 'pointerdown', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.keycap')
    if (!b) return
    b.classList.add('is-pressed')
    SND.play(() => SND.down(+(b.dataset.open || 0)))
  })
  for (const ev of ['pointerup', 'pointerleave', 'pointercancel'] as const) {
    on(
      dock,
      ev,
      (e) => {
        const t = e.target as Element
        const b = t.closest && t.closest<HTMLElement>('.keycap')
        if (!b || !b.classList.contains('is-pressed')) return
        b.classList.remove('is-pressed')
        if (ev === 'pointerup') SND.play(() => SND.up())
      },
      { capture: true },
    )
  }
  on(document, 'touchstart', () => {}, { passive: true })
  /* 키 눌림 연출: 키보드·터미널 타자 */
  function pressKey(b: HTMLElement | null, ms = 140) {
    if (!b) return
    b.classList.add('is-pressed')
    SND.play(() => SND.down(+(b.dataset.open || 0)))
    later(() => {
      b.classList.remove('is-pressed')
      SND.play(() => SND.up())
    }, ms)
  }
  function pulseTerm() {
    const k = $('.dk[data-term]', dock)
    k.classList.remove('pulse-glow')
    void k.offsetWidth
    k.classList.add('pulse-glow')
  }
  function keyFx(ch: string) {
    if (/^[1-6]$/.test(ch)) pressKey($(`.dk[data-open="${ch}"]`, dock), 120)
    else SND.play(() => SND.type())
    pulseTerm()
  }

  /* ---------- 낮밤 스위치: 상태는 store, 화면은 여기서 ---------- */
  let quietNight = false
  function applyNight(night: boolean, quiet: boolean, first = false) {
    desk.dataset.mode = night ? 'night' : 'day'
    if (!first && night && !reduce) {
      desk.classList.remove('flick')
      void desk.offsetWidth
      desk.classList.add('flick')
      later(() => desk.classList.remove('flick'), 900)
    }
    const s = $('#nsw')
    s.classList.toggle('is-active', night)
    s.setAttribute('aria-checked', String(night))
    const t = night ? NIGHT.tipWhenNight : NIGHT.tipWhenDay
    $('.ktip', s).innerHTML = `${t}${kbdTxt(NIGHT.keyHint)}`
    s.setAttribute('aria-label', `${t}, ${NIGHT.ariaSuffix}`)
    if (first) return
    SND.play(() => SND.clunk(night))
    if (!quiet) tt(TOAST.light(night))
  }
  const setNightQuiet = (on: boolean) => {
    quietNight = true
    store.setNight(on)
    quietNight = false
  }
  on($('#nsw'), 'click', () => store.toggleNight())

  /* ---------- 창 공통 ---------- */
  function front(w: HTMLElement) {
    w.style.zIndex = String(++z)
    $$('.win').forEach((x) => x.classList.toggle('active', x === w))
    if (w.dataset.n) store.setChapter(+w.dataset.n)
    moveSpill()
  }
  function refocus() {
    let t: HTMLElement | null = null
    $$('.win').forEach((w) => {
      if (w.style.display !== 'none' && (!t || +w.style.zIndex > +t.style.zIndex)) t = w
    })
    if (t) front(t)
    else $$('.win').forEach((x) => x.classList.remove('active'))
  }
  function drag(el: HTMLElement) {
    const bar = $('.bar', el)
    on(bar, 'pointerdown', (e) => {
      if (mobile() || (e.target as Element).closest('button') || el.classList.contains('max')) return
      const r = el.getBoundingClientRect()
      const dx = e.clientX - r.left
      const dy = e.clientY - r.top
      bar.setPointerCapture(e.pointerId)
      el.classList.add('dragging')
      const mv = (ev: PointerEvent) => {
        el.style.left = Math.min(Math.max(ev.clientX - dx, -el.offsetWidth + 90), innerWidth - 90) + 'px'
        el.style.top = Math.min(Math.max(ev.clientY - dy, MB()), innerHeight - 48) + 'px'
      }
      const up = () => {
        bar.removeEventListener('pointermove', mv)
        bar.removeEventListener('pointerup', up)
        bar.removeEventListener('pointercancel', up)
        el.classList.remove('dragging')
      }
      bar.addEventListener('pointermove', mv)
      bar.addEventListener('pointerup', up)
      bar.addEventListener('pointercancel', up)
    })
    on(bar, 'dblclick', (e) => {
      if (!(e.target as Element).closest('button')) zoom(el)
    })
  }
  const barHTML = (title: string, name: string) =>
    `<div class="bar"><div class="btns"><button class="b-close" aria-label="${WINDOWS.barCloseAria(name)}"></button><button class="b-min" aria-label="${WINDOWS.barMinAria(name)}"></button><button class="b-max" aria-label="${WINDOWS.barMaxAria(name)}"></button></div><div class="ttl">${title}</div></div>`
  function makeWin(cls: string, app: string, html: string, w?: number) {
    const el = document.createElement('section')
    el.className = 'win ' + cls
    el.dataset.app = app
    el.innerHTML = html
    if (w) el.style.width = w + 'px'
    stage.append(el)
    drag(el)
    on(el, 'pointerdown', () => front(el), { capture: true })
    on($('.b-min', el), 'click', () => minimize(el))
    on($('.b-max', el), 'click', () => zoom(el))
    return el
  }
  function dockTarget(el: HTMLElement): HTMLElement | null {
    if (el === termEl) return $('.dk[data-term]')
    if (el.dataset.n) {
      const b = $(`.dk[data-open="${el.dataset.n}"]`)
      return b && b.offsetParent ? b : $('.dk[data-x="folder"]')
    }
    if (el.dataset.x) return $(`.dk[data-x="${el.dataset.x}"]`)
    return null
  }
  function flyVec(el: HTMLElement) {
    const t = dockTarget(el)
    const r = el.getBoundingClientRect()
    const tr = t ? t.getBoundingClientRect() : { left: innerWidth / 2, top: innerHeight, width: 0, height: 0 }
    return `translate(${tr.left + tr.width / 2 - (r.left + r.width / 2)}px,${tr.top + tr.height / 2 - (r.top + r.height / 2)}px) scale(.06)`
  }
  function minimize(el: HTMLElement) {
    if (el.dataset.min) return
    const v = flyVec(el)
    const a = el.animate([{ transform: 'none', opacity: 1 }, { transform: v, opacity: 0.15 }], { duration: reduce ? 1 : 420, easing: 'cubic-bezier(.55,0,.85,.4)' })
    a.onfinish = () => {
      if (dead) return
      el.dataset.min = '1'
      el.style.display = 'none'
      refocus()
      syncDock()
    }
  }
  function restore(el: HTMLElement) {
    el.style.display = ''
    delete el.dataset.min
    el.animate([{ transform: flyVec(el), opacity: 0.15 }, { transform: 'none', opacity: 1 }], { duration: reduce ? 1 : 380, easing: 'cubic-bezier(.2,.9,.3,1)' })
    front(el)
    syncDock()
  }
  function zoom(el: HTMLElement) {
    if (mobile()) return
    if (el.classList.toggle('max')) {
      el.dataset.prev = [el.style.left, el.style.top, el.style.width, el.style.height].join('|')
      Object.assign(el.style, { left: '10px', top: MB() + 8 + 'px', width: innerWidth - 20 + 'px', height: innerHeight - MB() - 120 + 'px' })
    } else {
      const p = el.dataset.prev!.split('|')
      Object.assign(el.style, { left: p[0], top: p[1], width: p[2], height: p[3] })
    }
  }
  function shake(el: HTMLElement) {
    el.classList.remove('shake')
    void el.offsetWidth
    el.classList.add('shake')
    later(() => el.classList.remove('shake'), 500)
  }

  /* ---------- 터미널 창 ---------- */
  termEl = makeWin(
    'term',
    WINDOWS.terminalName,
    barHTML(TERMINAL_UI.title, WINDOWS.terminalName) +
      `<div class="well"><div class="hintbar" id="hint"><span class="hint-t">${TERMINAL_UI.hintBefore}<code>${TERMINAL_UI.hintCode}</code>${TERMINAL_UI.hintAfter}</span><button class="hint-b" data-cmd="${TERMINAL_UI.hintButtonCmd}">${TERMINAL_UI.hintButton}</button></div>
<div class="screen" id="screen" role="log" aria-live="polite" aria-label="${TERMINAL_UI.screenAria}"><div id="out"></div><label class="line"><span class="ps">${esc(PROMPT)}</span><input id="inp" type="text" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="${TERMINAL_UI.inputAria}" readonly></label></div>
<div class="chips" id="chips" aria-label="${TERMINAL_UI.chipsAria}"><span class="chips-l">${TERMINAL_UI.chipsLabel}</span>${CHIPS.map((c) => `<button class="chip" data-cmd="${esc(c)}">${esc(c)}</button>`).join('')}</div></div>`,
    THEME.termW,
  )
  termEl.id = 'w-term'
  on($('.b-close', termEl), 'click', () => {
    termEl.style.display = 'none'
    termEl.dataset.closed = '1'
    syncDock()
    refocus()
  })
  const out = $('#out')
  const inp = $<HTMLInputElement>('#inp')
  const screen = $('#screen')
  function placeTerm() {
    const W = innerWidth
    const H = innerHeight
    if (mobile()) {
      const STRIP = 3 * ROWH + 8
      desk.style.setProperty('--strip', STRIP + 'px')
      termEl.style.width = termEl.style.height = termEl.style.left = termEl.style.top = ''
      return
    }
    const w = Math.min(700, W - 40)
    const h0 = Math.min(THEME.termH, H - MB() - 130)
    const top = Math.max(MB() + 12, 152, (H - h0) / 2 - 24 + THEME.termDy)
    const h = Math.max(300, Math.min(h0, H - 122 - top))
    termEl.style.width = w + 'px'
    termEl.style.height = h + 'px'
    termEl.style.left = Math.max(244, (W - w) / 2 - THEME.termShift) + 'px'
    termEl.style.top = top + 'px'
  }
  placeTerm()
  front(termEl)
  function showTerm() {
    if (termEl.dataset.closed) {
      delete termEl.dataset.closed
      termEl.style.display = ''
      termEl.classList.add('pop')
    } else if (termEl.dataset.min) restore(termEl)
    else front(termEl)
    syncDock()
    if (!coarse) inp.focus({ preventScroll: true })
  }

  /* ---------- 장 보기 창 ---------- */
  const chapBody = (n: number) => {
    const c = CHAPTERS[n - 1]
    return `<div class="ch-head"><span class="ch-ico">${thumb(c.n)}</span><div><p class="ch-kick">${CHAPTER_WINDOW.kick(c.n)}</p><h2>${c.t}</h2></div></div>
<p class="ch-desc">${c.d}</p>
<div class="ch-row"><span class="ch-k">${CHAPTER_WINDOW.category}</span><span class="tag">${c.cat}</span></div>
<details class="ch-prev" open><summary>${CHAPTER_WINDOW.preview}</summary><ul class="ch-pts">${c.pts.map((p) => `<li>${p}</li>`).join('')}</ul>
<div class="ch-cmd"><span class="ch-cmd-l">${CHAPTER_WINDOW.openCmdLabel}</span><code><span class="ps">${esc(PROMPT)}</span> open ${c.n}</code></div></details>
<div class="ch-foot"><button class="btn" type="button" data-read="${c.n}">${CHAPTER_WINDOW.read(c.n)}</button><button class="btn ghost" data-cmd="${CHAPTER_WINDOW.otherCmd}">${CHAPTER_WINDOW.other}</button></div>`
  }
  const sideHTML = (n: number) =>
    `<p class="side-h">${CHAPTER_WINDOW.sideHead}</p>` +
    CHAPTERS.map((c) => `<button class="si ${c.n === n ? 'on' : ''}" data-go="${c.n}"><span class="si-i">${thumb(c.n)}</span><span class="si-t">${c.n} ${c.s}</span></button>`).join('')
  function chapHTML(n: number) {
    const c = CHAPTERS[n - 1]
    return barHTML(WINDOWS.chapterTitle(c.n, c.t), WINDOWS.chapterName) + `<div class="split"><aside class="side">${sideHTML(n)}</aside><div class="body">${chapBody(n)}</div></div>`
  }
  function slotPos(k: number, w: number, h: number) {
    const W = innerWidth
    const H = innerHeight
    const tl = parseFloat(termEl.style.left) || 14
    const tp = parseFloat(termEl.style.top) || MB() + 20
    return [Math.max(12, Math.min(tl + 440 + k * 28, W - w - 24)), Math.max(MB() + 8, Math.min(tp - 6 + k * 28, H - h - 100))]
  }
  function pulse(el: HTMLElement) {
    el.classList.remove('pulse')
    void el.offsetWidth
    el.classList.add('pulse')
  }
  function openChap(n: number) {
    const c = CHAPTERS[n - 1]
    if (!c) return false
    store.openChapter(n)
    let el = chaps.get(n)
    if (el) {
      if (el.dataset.min) restore(el)
      else {
        front(el)
        pulse(el)
      }
      syncDock()
      return true
    }
    el = makeWin('chap', WINDOWS.chapterName, chapHTML(n), THEME.viewW)
    const win = el
    win.dataset.n = String(n)
    const [x, y] = slotPos(chaps.size, THEME.viewW, 500)
    win.style.left = x + 'px'
    win.style.top = y + 'px'
    on($('.b-close', win), 'click', () => closeChap(+win.dataset.n!))
    chaps.set(n, win)
    front(win)
    win.classList.add('pop')
    syncDock()
    return true
  }
  function setChap(el: HTMLElement, m: number) {
    const old = +el.dataset.n!
    if (old === m) return
    const o = chaps.get(m)
    if (o) {
      if (o.dataset.min) restore(o)
      else front(o)
      pulse(o)
      return
    }
    chaps.delete(old)
    chaps.set(m, el)
    el.dataset.n = String(m)
    const c = CHAPTERS[m - 1]
    $('.ttl', el).textContent = WINDOWS.chapterTitle(c.n, c.t)
    $('.side', el).innerHTML = sideHTML(m)
    $('.body', el).innerHTML = chapBody(m)
    $('.body', el).scrollTop = 0
    if (el.classList.contains('active')) store.setChapter(m)
    syncDock()
  }
  function closeChap(n: number) {
    const el = chaps.get(n)
    if (!el) return
    el.classList.add('bye')
    later(() => el.remove(), reduce ? 0 : 140)
    chaps.delete(n)
    syncDock()
    refocus()
  }
  function openUI(n: number) {
    openChap(n)
    bounce(`.dk[data-open="${n}"]`)
    tt(TOAST.chapterOpened(n, CHAPTERS[n - 1].t))
    store.check('open')
  }
  function topChap() {
    let t: HTMLElement | null = null
    chaps.forEach((e) => {
      if (!t || +e.style.zIndex > +t.style.zIndex) t = e
    })
    return t as HTMLElement | null
  }
  on($('#scrim'), 'click', () => {
    const t = topChap()
    if (t) closeChap(+t.dataset.n!)
  })

  /* ---------- 메모·폴더 창 ---------- */
  function paintChecks() {
    const n = extras.get('notes')
    const done = store.getState().done
    if (n) $$('.td', n).forEach((li) => li.classList.toggle('ok', done.includes(li.dataset.k!)))
  }
  function openExtra(kind: 'notes' | 'folder', pos?: number[]) {
    let el = extras.get(kind)
    if (el) {
      if (el.dataset.min) restore(el)
      else front(el)
      return el
    }
    if (kind === 'notes') {
      const done = store.getState().done
      el = makeWin(
        'notes',
        WINDOWS.notesName,
        barHTML(NOTES_WINDOW.title, WINDOWS.notesName) +
          `<div class="body"><h3>${NOTES_WINDOW.heading}</h3><p>${NOTES_WINDOW.lead}</p><ul>${TODO.map((t) => `<li class="td ${done.includes(t.key) ? 'ok' : ''}" data-k="${t.key}"><i></i>${t.label}</li>`).join('')}</ul></div>`,
        THEME.notesW,
      )
    } else {
      el = makeWin(
        'folder',
        WINDOWS.folderName,
        barHTML(WINDOWS.folderTitle, WINDOWS.folderName) +
          `<div class="split"><aside class="side"><p class="side-h">${FOLDER_WINDOW.favHead}</p>${FOLDER_WINDOW.favs.map((f) => `<span class="si"><span class="si-t">${f}</span></span>`).join('')}<span class="si on"><span class="si-t">${FOLDER_WINDOW.current}</span></span><p class="side-h">${FOLDER_WINDOW.tagHead}</p>${FOLDER_WINDOW.tags.map((f) => `<span class="si"><span class="si-t">${f}</span></span>`).join('')}</aside><div class="body fgrid">${CHAPTERS.map((c) => `<button class="fi" data-open="${c.n}"><span class="ico">${thumb(c.n)}</span><span class="lbl"><b>${c.n}</b> ${c.t}</span></button>`).join('')}</div></div>`,
        THEME.folderW,
      )
    }
    const win = el
    win.dataset.x = kind
    const p = pos || [innerWidth / 2 - 150 + extras.size * 30, MB() + 80 + extras.size * 30]
    win.style.left = p[0] + 'px'
    win.style.top = p[1] + 'px'
    win.style.height = kind === 'notes' ? '330px' : '290px'
    on($('.b-close', win), 'click', () => {
      win.classList.add('bye')
      later(() => win.remove(), reduce ? 0 : 140)
      extras.delete(kind)
      syncDock()
      refocus()
    })
    extras.set(kind, win)
    front(win)
    win.classList.add('pop')
    syncDock()
    return win
  }

  /* ---------- 바탕화면 아이콘 ---------- */
  let items: Item[] = []
  let arranged = false
  let nid = 0
  let trashed = 0
  const mslots = () => {
    const W = innerWidth
    const cols = Math.max(3, Math.floor((W - 16) / 78))
    const cw = (W - 16) / cols
    const r: number[][] = []
    for (let i = 0; i < cols * 3; i++) {
      const j = Math.sin(i * 7.3) * 8
      const k = Math.cos(i * 5.1) * 5
      r.push([8 + (i % cols) * cw + (cw - 78) / 2 + j, MB() + 8 + Math.floor(i / cols) * ROWH + k])
    }
    return r
  }
  const dslots = () => {
    const W = innerWidth
    const H = innerHeight
    const sy = Math.min(1.1, (H - 140) / 800)
    return SLOTS.map(([s, x, y]) => [s === 'l' ? x : W - x - 108, Math.min(MB() + 8 + (y - 40) * sy, H - 190)])
  }
  const slotList = () => (mobile() ? mslots() : dslots())
  const sortedForArrange = () => [...items].sort((a, b) => Number(a.kind === 'file') - Number(b.kind === 'file') || (a.kind === 'chap' ? a.n! : 100) - (b.kind === 'chap' ? b.n! : 100) || (a.created ?? 0) - (b.created ?? 0))
  function arrangedPos(list: Item[]) {
    const W = innerWidth
    const H = innerHeight
    if (mobile()) {
      const cols = Math.max(3, Math.floor((W - 16) / 78))
      const cw = (W - 16) / cols
      return list.map((_, i) => [8 + (i % cols) * cw + (cw - 78) / 2, MB() + 8 + Math.floor(i / cols) * ROWH])
    }
    const rows = Math.max(3, Math.floor((H - MB() - 150) / 124))
    return list.map((_, i) => [W - 22 - 108 - Math.floor(i / rows) * 118, MB() + 16 + (i % rows) * 124])
  }
  function scatterSlot(it: Item) {
    const s = slotList()
    const used = items.filter((o) => o !== it && o.x != null).map((o) => [o.x!, o.y!])
    const idx = items.indexOf(it)
    if (idx < ORDER.length && !it.created) return s[ORDER[idx] % s.length]
    return s.find((p) => used.every((u) => Math.hypot(u[0] - p[0], u[1] - p[1]) > 70)) || [8 + Math.random() * (innerWidth - 100), MB() + 10 + Math.random() * (mobile() ? 170 : 300)]
  }
  const elOf = (it: Item) => $(`.di[data-id="${it.id}"]`, dl)
  function place(it: Item, fly: boolean, delay?: number) {
    const el = elOf(it)
    if (!el) return
    if (fly) {
      el.style.setProperty('--d', (delay || 0) + 'ms')
      el.classList.add('fly')
      later(() => el.classList.remove('fly'), 2200)
    }
    el.style.left = it.x + 'px'
    el.style.top = it.y + 'px'
  }
  function mkEl(it: Item) {
    const b = document.createElement('button')
    b.className = 'di'
    b.dataset.id = it.id
    b.innerHTML = `<span class="ico">${it.art}</span><span class="lbl">${it.name}</span>`
    dl.append(b)
    return b
  }
  function layoutAll(fly: boolean) {
    if (arranged) {
      const list = sortedForArrange()
      const pos = arrangedPos(list)
      list.forEach((it, i) => {
        it.x = pos[i][0]
        it.y = pos[i][1]
        place(it, fly, i * 55)
      })
    } else
      items.forEach((it, i) => {
        const p = scatterSlot(it)
        it.x = p[0]
        it.y = p[1]
        place(it, fly, i * 45)
      })
  }
  const fileArt = (name: string) => (/\.png$/i.test(name) ? ART.img() : ART.doc((name.split('.').pop() || 'txt').slice(0, 4).toUpperCase()))
  function addItem(kind: 'folder' | 'file', name: string) {
    const it: Item = { id: 'n' + ++nid, kind, name: esc(name), raw: name, created: nid, art: kind === 'folder' ? ART.folder() : ART.doc((name.split('.').pop() || 'txt').slice(0, 4).toUpperCase()) }
    items.push(it)
    const el = mkEl(it)
    if (arranged) {
      const p = arrangedPos(sortedForArrange())
      const i = sortedForArrange().indexOf(it)
      ;[it.x, it.y] = p[i]
    } else {
      const s = scatterSlot(it)
      ;[it.x, it.y] = s
    }
    el.style.left = it.x + 'px'
    el.style.top = it.y + 'px'
    el.classList.add('pop')
    later(() => el.classList.remove('pop'), 700)
    if (arranged) clearZone()
    return it
  }
  const plainName = (it: Item) => String(it.raw || it.name).replace(/<[^>]*>/g, '')
  function shakeIcons() {
    $$('.di', dl).forEach((e, i) => {
      e.style.setProperty('--d', (i % 5) * 40 + 'ms')
      e.classList.remove('wob')
      void e.offsetWidth
      e.classList.add('wob')
      later(() => e.classList.remove('wob'), 900)
    })
  }
  const updateTrash = () => {
    $('.dk[data-trash] .kdish').innerHTML = IC.trash(trashed > 0)
  }
  function trashItem(it: Item) {
    const el = elOf(it)
    const t = $('.dk[data-trash]').getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const a = el.animate(
      [{ transform: 'none', opacity: 1 }, { transform: `translate(${t.left + t.width / 2 - (r.left + r.width / 2)}px,${t.top + t.height / 2 - (r.top + r.height / 2)}px) scale(.1) rotate(25deg)`, opacity: 0 }],
      { duration: reduce ? 1 : 420, easing: 'cubic-bezier(.5,0,.8,.5)' },
    )
    items.splice(items.indexOf(it), 1)
    trashed++
    a.onfinish = () => {
      if (dead) return
      el.remove()
      updateTrash()
    }
    tt(TOAST.trashed(plainName(it)))
  }
  const trashRect = () => {
    const r = $('.dk[data-trash]').getBoundingClientRect()
    return { l: r.left - 14, r: r.right + 14, t: r.top - 20, b: r.bottom + 10 }
  }
  const overTrash = (e: PointerEvent) => {
    const r = trashRect()
    return e.clientX > r.l && e.clientX < r.r && e.clientY > r.t && e.clientY < r.b
  }
  function select(b: HTMLElement | null) {
    $$('.di', dl).forEach((x) => x.classList.toggle('sel', x === b))
  }
  function activate(it: Item) {
    if (it.kind === 'chap') {
      openUI(it.n!)
      print(`<span class="ps">${esc(PROMPT)}</span> <span class="typed">open ${it.n}</span>`, 'cmdline')
      print(esc(RESP.opened(it.n!, CHAPTERS[it.n! - 1].t)))
    } else if (it.kind === 'app') showTerm()
    else tt(TOAST.fileInfo(plainName(it), it.kind === 'folder'))
  }
  const itemOf = (b: HTMLElement) => items.find((i) => i.id === b.dataset.id)!
  let dg: { b: HTMLElement; it: Item; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null = null
  on(dl, 'pointerdown', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.di')
    if (!b) return
    if (!introDone) skipIntro()
    select(b)
    const it = itemOf(b)
    dg = { b, it, sx: e.clientX, sy: e.clientY, ox: it.x!, oy: it.y!, moved: false }
    b.setPointerCapture(e.pointerId)
  })
  on(dl, 'pointermove', (e) => {
    if (!dg) return
    const dx = e.clientX - dg.sx
    const dy = e.clientY - dg.sy
    if (!dg.moved && Math.hypot(dx, dy) > 5) {
      dg.moved = true
      dg.b.classList.add('dragging')
      dg.b.classList.remove('fly')
    }
    if (dg.moved) {
      dg.it.x = dg.ox + dx
      dg.it.y = dg.oy + dy
      dg.b.style.left = dg.it.x + 'px'
      dg.b.style.top = dg.it.y + 'px'
      $('.dk[data-trash]').classList.toggle('drop', overTrash(e))
    }
  })
  const shakeOne = (b: HTMLElement) => {
    b.classList.remove('wob')
    void b.offsetWidth
    b.classList.add('wob')
    later(() => b.classList.remove('wob'), 900)
  }
  const endDrag = (e: PointerEvent) => {
    if (!dg) return
    const dg0 = dg
    const { b, it, moved } = dg
    dg = null
    b.classList.remove('dragging')
    $('.dk[data-trash]').classList.remove('drop')
    if (moved) {
      if (overTrash(e)) {
        if (it.kind === 'chap' || it.kind === 'app') {
          it.x = dg0.ox
          it.y = dg0.oy
          place(it, true, 0)
          tt(it.kind === 'app' ? TOAST.trashDenyApp : TOAST.trashDenyChapter)
          later(() => shakeOne(b), 500)
        } else trashItem(it)
      } else {
        it.x = Math.min(Math.max(it.x!, 0), innerWidth - 108)
        it.y = Math.min(Math.max(it.y!, MB()), innerHeight - 120)
        b.style.left = it.x + 'px'
        b.style.top = it.y + 'px'
      }
    } else if (e.type === 'pointerup' && (coarse || mobile() || e.pointerType === 'touch')) activate(it)
  }
  on(dl, 'pointerup', endDrag)
  on(dl, 'pointercancel', endDrag)
  on(dl, 'dblclick', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('.di')
    if (b) activate(itemOf(b))
  })
  on(dl, 'keydown', (e) => {
    if (e.key === 'Enter') {
      const b = (e.target as Element).closest<HTMLElement>('.di')
      if (b) activate(itemOf(b))
    }
  })
  on($('.wallpaper'), 'pointerdown', () => select(null))
  on(stage, 'pointerdown', (e) => {
    if (e.target === stage) select(null)
  })
  function clearZone() {
    if (mobile()) return
    const rows = Math.max(3, Math.floor((innerHeight - MB() - 150) / 124))
    const cols = Math.ceil(items.length / rows)
    const zl = innerWidth - 22 - 108 - (cols - 1) * 118 - 14
    $$('.win', stage).forEach((w) => {
      if (w === termEl || w.style.display === 'none' || w.classList.contains('max')) return
      const l = parseFloat(w.style.left) || 0
      const wd = w.offsetWidth
      if (l + wd > zl) {
        w.classList.add('slide')
        w.style.left = Math.max(12, zl - wd) + 'px'
        later(() => w.classList.remove('slide'), 900)
      }
    })
  }
  async function arrange(on: boolean) {
    arranged = on
    layoutAll(true)
    if (on) clearZone()
    await sleep(reduce ? 0 : 900)
  }

  /* ---------- 터미널 엔진 ---------- */
  let hist: string[] = []
  let hi = 0
  let locked = false
  let busy = false
  const sleep = (ms: number) =>
    new Promise<void>((r) => {
      const id = window.setTimeout(() => {
        timers.delete(id)
        r()
      }, reduce || skip ? 0 : ms)
      timers.add(id)
    }).then(() => (dead ? new Promise<void>(() => {}) : undefined))
  const bottom = () => {
    screen.scrollTop = screen.scrollHeight
  }
  function print(html: string, cls = '') {
    out.insertAdjacentHTML('beforeend', `<div class="ln ${cls}">${html}</div>`)
    bottom()
    return out.lastElementChild as HTMLElement
  }
  const echo = (t: string) => print(`<span class="ps">${esc(PROMPT)}</span> <span class="typed">${esc(t)}</span>`, 'cmdline')
  const lk = (cmd: string, label?: string) => `<button class="lnk" data-cmd="${esc(cmd)}">${esc(label || cmd)}</button>`
  const rich = (parts: Rich[]) => parts.map((p) => (typeof p === 'string' ? esc(p) : 'cmd' in p ? lk(p.cmd, p.label) : `<span class="${p.cls === 'dim' ? 'ai-dim' : p.cls}">${esc(p.text)}</span>`)).join('')
  const printLines = (ls: Line[]) => ls.forEach((l) => print(rich(l)))
  const row = (k: string, d: string) => print(`<span class="k">${k}</span><span class="d">${esc(d)}</span>`, 'row')
  let kind: 'ok' | 'err' | 'help' | 'open' | 'clear' = 'ok'
  const react = (k: typeof kind) => {
    kind = k
  }
  const tidyDelays = [650, 650, 300]
  async function ai(tool: AiTool, prompt: string) {
    const a = AI_TOOLS[tool]
    if (!prompt) {
      printLines(AI.noPrompt(tool, a.n))
      return react('ok')
    }
    locked = true
    inp.readOnly = true
    const intent = /정리|청소|clean|tidy|arrange|organi[sz]e/i.test(prompt) ? 'tidy' : /(폴더|파일).*(만들|생성)|만들/.test(prompt) ? 'make' : '?'
    print(`<span class="aih">${a.n}</span> <span class="aiq">${esc(prompt)}</span>`)
    const th = print(`<span class="ai-dim">${esc(AI.thinking(a.think))}<span class="dots"></span></span>`)
    await sleep(1300)
    th.innerHTML = `<span class="ai-dim">${esc(AI.thinkDone(a.think))}</span>`
    if (intent === 'tidy') {
      if (arranged) printLines(AI.tidyAlready())
      else {
        const steps = AI.tidySteps(items.length)
        for (let i = 0; i < steps.length; i++) {
          print(rich(steps[i]))
          await sleep(tidyDelays[i])
        }
        await arrange(true)
        print(rich(AI.tidyDone()))
        tt(TOAST.aiTidyDone(a.n))
      }
      store.check('claude')
    } else if (intent === 'make') {
      await sleep(500)
      print(rich(AI.makeFolderLine()))
      addItem('folder', AI.makeNames.folder)
      await sleep(500)
      print(rich(AI.makeFileLine()))
      addItem('file', AI.makeNames.file)
      print(rich(AI.makeDone()))
      tt(TOAST.aiMakeDone(a.n))
      store.check('claude')
      store.check('mkdir')
    } else printLines(AI.unknown(tool))
    locked = false
    inp.readOnly = false
    react('ok')
    bottom()
    if (!coarse) inp.focus({ preventScroll: true })
  }
  const CMD: Record<string, (a: string[]) => void | Promise<void>> = {
    help() {
      print(esc(HELP.intro))
      HELP.commands.forEach(([c, d]) => row(lk(c), d))
      HELP.keys.forEach(([k, d]) => row(esc(k), d))
      $('#hint').classList.add('gone')
      store.check('help')
      react('help')
    },
    ls() {
      print(esc(LS.intro))
      CHAPTERS.forEach((c) => row(lk('open ' + c.n, c.dir + '/'), c.t))
      items.filter((i) => i.created).forEach((i) => row(esc(plainName(i)) + (i.kind === 'folder' ? '/' : ''), LS.mine))
      store.check('ls')
      react('ok')
    },
    open(a) {
      const n = parseInt(a[0], 10)
      if (!a[0]) {
        print(rich(RESP.openNoArg()))
        return react('err')
      }
      const m = CHAPTERS.find((c) => c.dir === a[0].replace(/\/$/, ''))
      const num = m ? m.n : n
      if (!(num >= 1 && num <= 6)) {
        print(rich(RESP.openOutOfRange(a[0])))
        return react('err')
      }
      openUI(num)
      print(esc(RESP.opened(num, CHAPTERS[num - 1].t)))
      react('open')
    },
    close(a) {
      const n = parseInt(a[0], 10)
      if (a[0] && n >= 1 && n <= 6) {
        closeChap(n)
        print(esc(RESP.closedOne(n)))
      } else {
        ;[...chaps.keys()].forEach(closeChap)
        print(esc(RESP.closedAll))
      }
      react('ok')
    },
    clear() {
      out.innerHTML = ''
      react('clear')
    },
    hello() {
      RESP.hello.forEach((l) => print(esc(l)))
      react('ok')
    },
    whoami() {
      print(esc(RESP.whoami))
      react('ok')
    },
    pwd() {
      print(esc(RESP.pwd))
      react('ok')
    },
    date() {
      print(new Date().toLocaleString('ko-KR'))
      react('ok')
    },
    echo(a) {
      print(esc(a.join(' ')) || '&nbsp;')
      react('ok')
    },
    cd() {
      print(rich(RESP.cd()))
      react('ok')
    },
    mkdir(a) {
      const name = a.join(' ')
      if (!name) {
        print(rich(RESP.mkdirNeedName()))
        return react('err')
      }
      if (items.some((i) => plainName(i) === name)) {
        print(esc(RESP.mkdirExists(name)))
        return react('err')
      }
      addItem('folder', name)
      print(esc(RESP.mkdirDone(name)))
      tt(TOAST.folderMade(name))
      store.check('mkdir')
      react('ok')
    },
    touch(a) {
      const name = a.join(' ')
      if (!name) {
        print(rich(RESP.touchNeedName()))
        return react('err')
      }
      if (items.some((i) => plainName(i) === name)) {
        print(esc(RESP.touchExists(name)))
        return react('err')
      }
      addItem('file', name)
      print(esc(RESP.touchDone(name)))
      tt(TOAST.fileMade(name))
      store.check('mkdir')
      react('ok')
    },
    night() {
      setNightQuiet(true)
      print(esc(RESP.night))
      react('ok')
    },
    day() {
      setNightQuiet(false)
      print(esc(RESP.day))
      react('ok')
    },
    ui() {
      print(esc(RESP.ui))
      later(() => {
        // 시안 setView 와 같게 접히는 연출을 보이고 나서 넘긴다
        desk.classList.add('folding')
        later(() => store.setView('plain'), reduce ? 0 : 240)
      }, 420)
      react('ok')
    },
    play() {
      print(rich(RESP.play()))
      react('ok')
    },
    mess() {
      arranged = false
      layoutAll(true)
      print(rich(RESP.mess()))
      react('ok')
    },
    rm(a) {
      const flags = a.filter((x) => x.startsWith('-'))
      const rest = a.filter((x) => !x.startsWith('-'))
      if (flags.some((f) => /r/.test(f)) && rest.some((x) => x === '/' || x === '~' || x === '*' || x === '/*')) return prank()
      const name = rest.join(' ')
      if (!name) {
        print(rich(RESP.rmNeedName()))
        return react('err')
      }
      const chap = CHAPTERS.find((c) => c.dir === name.replace(/\/$/, ''))
      if (chap) {
        print(rich(RESP.rmChapter(chap.dir)))
        const e = elOf(items.find((i) => i.id === 'c' + chap.n)!)
        if (e) shakeOne(e)
        return react('ok')
      }
      const it = items.find((i) => plainName(i) === name)
      if (!it) {
        print(rich(RESP.rmMissing(name)))
        return react('err')
      }
      if (it.kind === 'app') {
        print(esc(RESP.rmApp(name)))
        return react('ok')
      }
      trashItem(it)
      print(esc(RESP.rmTrashed(name)))
      react('ok')
    },
    sudo() {
      RESP.sudo.forEach((l) => print(esc(l)))
      react('ok')
    },
    exit() {
      print(esc(RESP.exit))
      react('ok')
    },
    claude: (a) => ai('claude', a.join(' ')),
    codex: (a) => ai('codex', a.join(' ')),
    gemini: (a) => ai('gemini', a.join(' ')),
  }
  async function prank() {
    locked = true
    inp.readOnly = true
    print(rich(RESP.prankIntro()))
    for (const s of RESP.prankCount) {
      await sleep(480)
      print(esc(s))
    }
    shakeIcons()
    shake(termEl)
    await sleep(700)
    print(rich(RESP.prankDone()))
    tt(TOAST.safe)
    locked = false
    inp.readOnly = false
    react('ok')
    if (!coarse) inp.focus({ preventScroll: true })
  }
  function run(raw: string) {
    if (locked) return
    echo(raw)
    const line = raw.trim()
    if (!line) return
    hist.push(line)
    hi = hist.length
    const [c, ...a] = parse(line)
    const f = Object.hasOwn(CMD, c.toLowerCase()) ? CMD[c.toLowerCase()] : undefined
    if (f) {
      const r = f(a)
      if (r && typeof r.then === 'function') {
        void r.then(bottom)
        return
      }
    } else {
      const near = KNOWN.find((k) => dist(k, c.toLowerCase()) <= 1)
      print(rich(RESP.unknown(c, near)))
      react('err')
    }
    if (kind === 'err') shake(termEl)
    bottom()
  }
  function typeCmd(text: string, speed: number) {
    return new Promise<void>((res) => {
      if (reduce || skip) {
        inp.value = text
        return res()
      }
      let i = 0
      busy = true
      const id = window.setInterval(() => {
        if (skip) inp.value = text
        else {
          inp.value = text.slice(0, ++i)
          keyFx(text[i - 1])
        }
        if (skip || i >= text.length) {
          clearInterval(id)
          timers.delete(id)
          busy = false
          res()
        }
      }, speed)
      timers.add(id)
    }).then(() => (dead ? new Promise<void>(() => {}) : undefined))
  }
  async function typed(cmd: string) {
    if (busy || !introDone || locked) return
    inp.value = ''
    inp.readOnly = true
    await typeCmd(cmd, 30)
    await sleep(160)
    inp.value = ''
    inp.readOnly = false
    run(cmd)
    if (!coarse && !locked) inp.focus({ preventScroll: true })
  }
  on(inp, 'keydown', (e) => {
    if (e.isComposing) return
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) keyFx(e.key)
    if (e.key === 'Enter') {
      const v = inp.value
      inp.value = ''
      SND.play(() => SND.down(5))
      pulseTerm()
      run(v)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      if (hi > 0) inp.value = hist[--hi]
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      hi = Math.min(hi + 1, hist.length)
      inp.value = hist[hi] || ''
    } else if (e.key === 'Tab') {
      e.preventDefault()
      const v = inp.value.trim()
      if (v) {
        const m = KNOWN.filter((k) => k.startsWith(v))
        if (m.length === 1) inp.value = m[0] + ' '
      }
    }
  })
  on(screen, 'click', () => {
    if (!getSelection()!.toString() && !inp.readOnly) inp.focus({ preventScroll: true })
  })

  /* ---------- 검색(⌘K) ---------- */
  const spot = document.createElement('div')
  spot.className = 'spot'
  spot.hidden = true
  spot.innerHTML = `<div class="spot-box" role="dialog" aria-label="${SEARCH.ariaLabel}"><div class="spot-in"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><input id="sq" type="text" autocomplete="off" spellcheck="false" placeholder="${SEARCH.placeholder}" aria-label="${SEARCH.ariaLabel}"><kbd>${SEARCH.escKey}</kbd></div><div class="spot-r" id="sr" role="listbox"></div></div>`
  document.body.append(spot)
  const sq = $<HTMLInputElement>('#sq', spot)
  let sel = 0
  let res: typeof CHAPTERS = []
  function spotRender() {
    const q = sq.value.trim().toLowerCase()
    res = CHAPTERS.filter((c) => !q || `${c.n}장 ${c.t} ${c.d} ${c.pts.join(' ')} ${c.dir}`.toLowerCase().includes(q))
    sel = Math.min(sel, Math.max(res.length - 1, 0))
    $('#sr', spot).innerHTML = res.length
      ? res.map((c, i) => `<button class="sr ${i === sel ? 'on' : ''}" role="option" data-sn="${c.n}"><span class="sr-i">${thumb(c.n)}</span><span class="sr-t"><b>${c.n}장 ${c.t}</b><span>${c.pts[0]}</span></span><span class="sr-k">${SEARCH.open}</span></button>`).join('')
      : `<p class="sr-none">${SEARCH.none}</p>`
  }
  function spotOpen() {
    closeMenu()
    spot.hidden = false
    sq.value = ''
    sel = 0
    spotRender()
    sq.focus()
  }
  const spotClose = () => {
    spot.hidden = true
  }
  function spotGo(n: number) {
    spotClose()
    openUI(n)
  }
  on(sq, 'input', () => {
    sel = 0
    spotRender()
  })
  on(sq, 'keydown', (e) => {
    if (e.isComposing) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      sel = Math.min(sel + 1, res.length - 1)
      spotRender()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      sel = Math.max(sel - 1, 0)
      spotRender()
    } else if (e.key === 'Enter' && res[sel]) spotGo(res[sel].n)
  })
  on(spot, 'click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-sn]')
    if (b) return spotGo(+b.dataset.sn!)
    if (!(e.target as Element).closest('.spot-box')) spotClose()
  })
  on($('#spotbtn'), 'click', spotOpen)
  on(window, 'keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault()
      if (spot.hidden) spotOpen()
      else spotClose()
      return
    }
    if (e.key === 'Escape') {
      if (!spot.hidden) return spotClose()
      closeMenu()
      const t = topChap()
      if (t) closeChap(+t.dataset.n!)
    }
  })
  on(window, 'keydown', (e) => {
    const t = e.target as Element
    if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || t.matches('input,textarea') || !spot.hidden || inp.readOnly) return
    if (termEl.style.display !== 'none' && !termEl.dataset.min) inp.focus({ preventScroll: true })
  })
  /* ---------- 독 단축키(⌥V, ⌥D 는 전역 단축키가 맡음) ---------- */
  on(window, 'keydown', (e) => {
    if (e.isComposing || e.metaKey || e.ctrlKey || !spot.hidden) return
    const t = e.target as Element
    const field = t.matches && t.matches('input,textarea')
    const empty = t === inp && !inp.value && !inp.readOnly
    const hit = (s: string) => {
      e.preventDefault()
      const b = $(s, dock)
      pressKey(b)
      if (b) b.click()
    }
    if (e.altKey) {
      if (e.code === 'KeyF') hit('.dk[data-x="folder"]')
      else if (e.code === 'KeyN') hit('.dk[data-x="notes"]')
      else if (e.code === 'Backspace') hit('.dk[data-trash]')
      return
    }
    if (e.shiftKey) return
    if (e.code === 'Backquote') return hit('.dk[data-term]')
    const m = /^Digit([1-6])$/.exec(e.code)
    if (m && (!field || empty)) hit(`.dk[data-open="${m[1]}"]`)
  })
  /* ---------- 클릭 위임 ---------- */
  on(desk, 'click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-cmd],[data-open],[data-term],[data-x],[data-go],[data-noop],[data-trash],[data-read]')
    // 메모·폴더 창 자신도 data-x 를 달고 있다. 창 안을 누른 것(닫기 단추 포함)은 독 단추가 아니다
    if (!t || t.classList.contains('win')) return
    // 「N장 읽기」: 그 장의 자세한 본문이 있는 일반 화면으로 넘긴다
    if (t.dataset.read) {
      store.openChapter(Number(t.dataset.read))
      store.setView('plain')
      return
    }
    if (t.hasAttribute('data-noop')) {
      e.preventDefault()
      return
    }
    if (t.dataset.trash) {
      if (trashed) {
        trashed = 0
        updateTrash()
        tt(TOAST.trashEmptied)
      } else tt(TOAST.trashAlreadyEmpty)
      return
    }
    if (t.dataset.term) {
      showTerm()
      return
    }
    if (t.dataset.x) {
      openExtra(t.dataset.x as 'notes' | 'folder')
      return
    }
    if (t.dataset.go) {
      setChap(t.closest<HTMLElement>('.win')!, +t.dataset.go)
      return
    }
    if (t.dataset.open) {
      if (!introDone) skipIntro()
      const n = +t.dataset.open
      if (t.closest('.dock') && chaps.has(n)) {
        openChap(n)
        return
      }
      if (t.closest('.fi')) {
        openUI(n)
        return
      }
      openUI(n)
      print(`<span class="ps">${esc(PROMPT)}</span> <span class="typed">open ${n}</span>`, 'cmdline')
      print(esc(RESP.opened(n, CHAPTERS[n - 1].t)))
      return
    }
    if (t.dataset.cmd) {
      if (mobile() && t.closest('.chap')) [...chaps.keys()].forEach(closeChap)
      showTerm()
      void typed(t.dataset.cmd)
    }
  })

  /* ---------- 인트로 ---------- */
  function skipIntro() {
    skip = true
  }
  for (const ev of ['keydown', 'pointerdown'] as const) {
    on(
      window,
      ev,
      () => {
        if (!introDone) skipIntro()
      },
      { capture: true },
    )
  }
  async function intro() {
    moveSpill()
    await sleep(600)
    await typeCmd(INTRO_TYPED, 95)
    await sleep(320)
    inp.value = ''
    echo(INTRO_TYPED)
    for (const l of INTRO_LINES) {
      await sleep(420)
      print(rich(l))
    }
    introDone = true
    skip = false
    inp.readOnly = false
    if (!coarse) inp.focus({ preventScroll: true })
    ttm.ready = true
  }

  /* ---------- 창 배치 저장·되살리기 ---------- */
  function snapOf(el: HTMLElement, kind: WinSnap['kind'], n?: number): WinSnap {
    return {
      kind,
      n,
      geo: [el.style.left, el.style.top, el.style.width, el.style.height],
      z: +el.style.zIndex || 0,
      min: !!el.dataset.min,
      closed: !!el.dataset.closed,
      max: el.classList.contains('max'),
      prev: el.dataset.prev,
    }
  }
  function snapWins(): WinSnap[] {
    const list: WinSnap[] = [snapOf(termEl, 'term')]
    extras.forEach((el, k) => list.push(snapOf(el, k as 'notes' | 'folder')))
    chaps.forEach((el, n) => list.push(snapOf(el, 'chap', n)))
    return list
  }
  function applySnap(el: HTMLElement, w: WinSnap) {
    // 폰 폭에서는 창 배치를 CSS 가 정하므로 크기·위치는 옮기지 않는다
    if (!mobile()) {
      const [l, t, wd, h] = w.geo
      Object.assign(el.style, { left: l, top: t, width: wd, height: h })
      el.classList.toggle('max', w.max)
      if (w.prev) el.dataset.prev = w.prev
    }
    el.classList.remove('pop')
    if (w.closed) {
      el.dataset.closed = '1'
      el.style.display = 'none'
    } else if (w.min) {
      el.dataset.min = '1'
      el.style.display = 'none'
    }
  }
  function restoreWins(list: WinSnap[]) {
    for (const w of list) {
      if (w.kind === 'term') applySnap(termEl, w)
      else if (w.kind === 'chap') {
        if (w.n && openChap(w.n)) applySnap(chaps.get(w.n)!, w)
      } else applySnap(openExtra(w.kind), w)
    }
    // 겹침 순서도 그대로
    list
      .filter((w) => !w.min && !w.closed)
      .sort((a, b) => a.z - b.z)
      .forEach((w) => {
        const el = w.kind === 'term' ? termEl : w.kind === 'chap' ? chaps.get(w.n!) : extras.get(w.kind)
        if (el) front(el)
      })
    refocus()
    syncDock()
  }

  /* ---------- 시작 ---------- */
  const ttm: { ready: boolean; run?: (c: string) => void } = { ready: false }
  ;(window as unknown as { __ttm?: typeof ttm }).__ttm = ttm
  ttm.run = (c) => run(c)

  const s0 = store.getState()
  applyNight(s0.night, true, true)
  applySound(s0.sound, true)
  if (s0.sound) SND.init()
  let prev = s0
  const unsub = store.subscribe(() => {
    const s = store.getState()
    const was = prev
    prev = s
    if (s.night !== was.night) applyNight(s.night, quietNight)
    if (s.sound !== was.sound) applySound(s.sound)
    if (s.done !== was.done) paintChecks()
  })

  if (session) {
    const ss = session
    out.innerHTML = ss.outHTML
    hist = [...ss.hist]
    hi = hist.length
    if (ss.hintGone) $('#hint').classList.add('gone')
    items = ss.items.map((i) => ({ ...i }))
    arranged = ss.arranged
    nid = ss.nid
    trashed = ss.trashed
    items.forEach((it) => {
      mkEl(it)
      place(it, false)
    })
    updateTrash()
    introDone = true
    inp.readOnly = false
    ttm.ready = true
    bottom()
  } else {
    CHAPTERS.forEach((c) => items.push({ id: 'c' + c.n, kind: 'chap', n: c.n, name: `<b>${c.n}</b> ${c.t}`, art: thumb(c.n) }))
    DESKTOP_FILES.forEach((d, i) => items.push({ id: 'd' + i, kind: d.kind, name: esc(d.name), art: d.kind === 'folder' ? ART.folder() : fileArt(d.name) }))
    items.push({ id: 'a0', kind: 'app', name: DESKTOP_TERMINAL_LABEL, art: termTile() })
    items.forEach(mkEl)
    layoutAll(false)
  }
  syncDock()
  if (session?.wins) restoreWins(session.wins)
  else if (!mobile()) {
    const W = innerWidth
    const H = innerHeight
    openExtra('notes', [W * 0.66, H < 800 ? 48 : H * 0.13])
    const lb = Math.max(0, ...$$('.di').map((e) => e.getBoundingClientRect()).filter((r) => r.left < 580).map((r) => r.bottom))
    const fy = Math.max(H * 0.5, lb + 12)
    const fh = Math.max(176, Math.min(290, H - 124 - fy))
    openExtra('folder', [28, fy]).style.height = fh + 'px'
    front(termEl)
  }
  // 일반 화면에서 고른 장이 있으면 그 장 창을 연다
  if (s0.chapter > 0) openChap(s0.chapter)

  if (everMounted && session) {
    desk.classList.add('unfold')
    later(() => desk.classList.remove('unfold'), 360)
  }
  everMounted = true

  if (!introDone) void (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => (dead ? undefined : intro()))

  // 일반 화면의 「터미널에서 열기」: 놀이로 넘어온 뒤 명령을 터미널에 쳐 준다
  on(window, 'ttm:type' as keyof GlobalEventHandlersEventMap, ((e: CustomEvent<string>) => {
    if (typeof e.detail !== 'string' || !e.detail) return
    showTerm()
    void typed(e.detail)
  }) as unknown as (e: Event) => void)

  let wasM = mobile()
  on(window, 'resize', () => {
    const m = mobile()
    placeTerm()
    moveSpill()
    if (m !== wasM) {
      wasM = m
      layoutAll(false)
    }
  })

  /* ---------- 해제 ---------- */
  return () => {
    if (introDone) {
      session = { outHTML: out.innerHTML, hist: [...hist], hintGone: $('#hint').classList.contains('gone'), items: items.map((i) => ({ ...i })), arranged, nid, trashed, wins: snapWins() }
    } else session = null
    dead = true
    ac.abort()
    unsub()
    timers.forEach((id) => {
      clearTimeout(id)
      clearInterval(id)
    })
    timers.clear()
    clearTimeout(toastT)
    clearInterval(clockId)
    menuEl.remove()
    spot.remove()
    for (const c of [dl, stage, dock, $('#mbmenus'), $('#notis'), $('#clock')]) c.innerHTML = ''
    $('#menubar').classList.remove('saying')
    desk.classList.remove('flick', 'unfold', 'folding')
    desk.style.removeProperty('--strip')
    delete desk.dataset.mode
    SND.close()
    delete (window as unknown as { __ttm?: unknown }).__ttm
  }
}
