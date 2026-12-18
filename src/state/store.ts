import { useSyncExternalStore } from 'react'
import { CHAPTER_COUNT, chapterOf } from '../content/chapters'
import { INITIAL_DONE } from '../content/intro'

export type View = 'play' | 'plain'

export interface AppState {
  view: View
  /** 0 = 첫 화면(처음 오신 분께), 1~6 = 장 */
  chapter: number
  /** 조명 끔(밤) */
  night: boolean
  /** 키 소리. 기본 꺼짐 */
  sound: boolean
  /** 열어 본 장 번호(시안 seen) */
  seen: number[]
  /** 체크한 항목 key(시안 done) */
  done: string[]
}

/** 시안이 view 를 저장하던 localStorage 키 */
export const VIEW_STORAGE_KEY = 'ttm-view'

/** ?view=plain|play 가 먼저, 다음은 저장값, 둘 다 없으면 폰 폭(narrow)은 읽기 좋은 plain, 그 밖은 play */
export function readInitialView(search: string, saved: string | null, narrow = false): View {
  const q = new URLSearchParams(search).get('view')
  if (q === 'plain' || q === 'play') return q
  if (saved === 'plain' || saved === 'play') return saved
  return narrow ? 'plain' : 'play'
}

/** 일반 화면 CSS 가 폰 배치로 바뀌는 폭과 같게 */
export const NARROW_QUERY = '(max-width:720px)'

const clampChapter = (n: number) => (Number.isInteger(n) && n >= 0 && n <= CHAPTER_COUNT ? n : 0)

/** 진행(지금 장·읽은 장·체크)을 저장하는 localStorage 키 */
export const PROGRESS_STORAGE_KEY = 'ttm-progress'

/** 장 주소에 쓰는 쿼리 이름. ?ch=3 이면 3장 */
export const CHAPTER_PARAM = 'ch'

const DEFAULT_TITLE = 'type-to-make | AI 를 터미널로 쓰는 법'

/** 탭 제목. 첫 화면은 기본 제목, 장은 「3장 설치와 로그인 | type-to-make」 */
export function titleFor(chapter: number): string {
  const c = chapterOf(chapter)
  return c ? `${c.n}장 ${c.t} | type-to-make` : DEFAULT_TITLE
}

/**
 * 처음 열 때의 진행. 저장값을 먼저 깔고, 주소의 ?ch= 가 있으면 그 장으로 연다(읽음 표시 포함).
 * 저장값이 깨졌거나 범위 밖이면 그 칸만 버린다.
 */
export function readInitialProgress(search: string, saved: string | null): Partial<AppState> {
  const out: Partial<AppState> = {}
  try {
    const p = saved ? (JSON.parse(saved) as Partial<Record<'chapter' | 'seen' | 'done', unknown>>) : null
    if (p && typeof p === 'object') {
      if (typeof p.chapter === 'number') out.chapter = clampChapter(p.chapter)
      if (Array.isArray(p.seen)) out.seen = [...new Set(p.seen.filter((n): n is number => typeof n === 'number' && clampChapter(n) === n && n > 0))]
      if (Array.isArray(p.done)) out.done = [...new Set(p.done.filter((k): k is string => typeof k === 'string'))]
    }
  } catch {
    /* 깨진 저장값은 무시 */
  }
  const raw = new URLSearchParams(search).get(CHAPTER_PARAM)
  const ch = raw === null ? 0 : clampChapter(Number(raw))
  if (ch > 0) {
    out.chapter = ch
    const seen = out.seen ?? []
    out.seen = seen.includes(ch) ? seen : [...seen, ch]
  }
  return out
}

export interface StoreOptions {
  /** view 가 바뀔 때마다 부르는 저장 훅(브라우저에서는 localStorage + URL) */
  onViewChange?: (view: View) => void
}

export function createAppStore(initial: Partial<AppState> = {}, options: StoreOptions = {}) {
  let state: AppState = { view: 'play', chapter: 0, night: false, sound: false, seen: [], done: [...INITIAL_DONE], ...initial }
  const listeners = new Set<() => void>()
  const set = (patch: Partial<AppState>) => {
    state = { ...state, ...patch }
    listeners.forEach((l) => l())
  }

  const store = {
    getState: () => state,
    subscribe: (l: () => void) => {
      listeners.add(l)
      return () => {
        listeners.delete(l)
      }
    },
    setView(view: View) {
      if (view === state.view) return
      set({ view })
      options.onViewChange?.(view)
    },
    toggleView() {
      store.setView(state.view === 'plain' ? 'play' : 'plain')
    },
    /** 현재 장만 바꾼다(읽음 표시 없음). 놀이 화면에서 앞에 놓인 창이 바뀔 때 */
    setChapter(n: number) {
      const chapter = clampChapter(n)
      if (chapter !== state.chapter) set({ chapter })
    },
    /** 장을 열고 읽음으로 표시한다(시안 openChap 의 seen.add). 0 은 첫 화면이라 표시 없음 */
    openChapter(n: number) {
      const chapter = clampChapter(n)
      set({ chapter, seen: chapter && !state.seen.includes(chapter) ? [...state.seen, chapter] : state.seen })
    },
    setNight(night: boolean) {
      if (night !== state.night) set({ night })
    },
    toggleNight() {
      store.setNight(!state.night)
    },
    setSound(sound: boolean) {
      if (sound !== state.sound) set({ sound })
    },
    toggleSound() {
      store.setSound(!state.sound)
    },
    /** 체크 항목을 켠다(시안 tick) */
    check(key: string) {
      if (!state.done.includes(key)) set({ done: [...state.done, key] })
    },
    /** 체크 항목을 뒤집는다(일반 화면 확인 탭) */
    toggleCheck(key: string) {
      set({ done: state.done.includes(key) ? state.done.filter((k) => k !== key) : [...state.done, key] })
    },
  }
  return store
}

export type AppStore = ReturnType<typeof createAppStore>

function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null /* 저장소를 못 쓰는 환경 */
  }
}

function writeStorage(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
}

function browserInitial(): Partial<AppState> {
  if (typeof window === 'undefined') return {}
  return {
    ...readInitialProgress(location.search, readStorage(PROGRESS_STORAGE_KEY)),
    view: readInitialView(location.search, readStorage(VIEW_STORAGE_KEY), typeof matchMedia === 'function' && matchMedia(NARROW_QUERY).matches),
  }
}

function persistView(view: View) {
  writeStorage(VIEW_STORAGE_KEY, view)
  const url = new URL(location.href)
  url.searchParams.set('view', view)
  history.replaceState(null, '', url)
}

/** 장이 바뀌면 주소(?ch=)와 탭 제목을, 진행이 바뀌면 저장값을 맞춘다 */
function syncProgress(store: AppStore) {
  const showChapter = (chapter: number) => {
    document.title = titleFor(chapter)
    const url = new URL(location.href)
    if (chapter > 0) url.searchParams.set(CHAPTER_PARAM, String(chapter))
    else url.searchParams.delete(CHAPTER_PARAM)
    if (url.href !== location.href) history.replaceState(null, '', url)
  }
  let prev = store.getState()
  showChapter(prev.chapter)
  const sync = () => {
    const s = store.getState()
    const was = prev
    prev = s
    if (s.chapter !== was.chapter) showChapter(s.chapter)
    if (s.chapter !== was.chapter || s.seen !== was.seen || s.done !== was.done) {
      writeStorage(PROGRESS_STORAGE_KEY, JSON.stringify({ chapter: s.chapter, seen: s.seen, done: s.done }))
    }
  }
  store.subscribe(sync)
}

export const appStore = createAppStore(browserInitial(), { onViewChange: persistView })
if (typeof window !== 'undefined') syncProgress(appStore)

/** 컴포넌트에서 상태를 읽는다. 상태 객체 전체를 돌려주고, 바뀔 때만 다시 그린다. */
export function useAppState(): AppState {
  return useSyncExternalStore(appStore.subscribe, appStore.getState, appStore.getState)
}
