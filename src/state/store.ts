import { useSyncExternalStore } from 'react'
import { CHAPTER_COUNT } from '../content/chapters'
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
  /** 체크한 항목 key(시안 done). 시안처럼 저장하지 않음 */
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

function browserInitial(): Partial<AppState> {
  if (typeof window === 'undefined') return {}
  let saved: string | null = null
  try {
    saved = localStorage.getItem(VIEW_STORAGE_KEY)
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
  return { view: readInitialView(location.search, saved, typeof matchMedia === 'function' && matchMedia(NARROW_QUERY).matches) }
}

function persistView(view: View) {
  try {
    localStorage.setItem(VIEW_STORAGE_KEY, view)
  } catch {
    /* 저장소를 못 쓰는 환경 */
  }
  const url = new URL(location.href)
  url.searchParams.set('view', view)
  history.replaceState(null, '', url)
}

export const appStore = createAppStore(browserInitial(), { onViewChange: persistView })

/** 컴포넌트에서 상태를 읽는다. 상태 객체 전체를 돌려주고, 바뀔 때만 다시 그린다. */
export function useAppState(): AppState {
  return useSyncExternalStore(appStore.subscribe, appStore.getState, appStore.getState)
}
