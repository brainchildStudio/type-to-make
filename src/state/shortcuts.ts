import type { AppStore } from './store'

/**
 * 전역 단축키. 시안과 같게 ⌥V 는 두 화면 모두, ⌥D 는 놀이 화면에서만 동작.
 * 한글 입력 중(isComposing)이거나 ⌘·Ctrl 이 같이 눌리면 무시한다. 해제 함수를 돌려준다.
 */
export function installShortcuts(store: AppStore, target: Pick<Window, 'addEventListener' | 'removeEventListener'> = window) {
  const onKey = (e: Event) => {
    const k = e as KeyboardEvent
    if (k.isComposing || k.metaKey || k.ctrlKey || !k.altKey) return
    if (k.code === 'KeyV') {
      k.preventDefault()
      store.toggleView()
    } else if (k.code === 'KeyD' && store.getState().view === 'play') {
      k.preventDefault()
      store.toggleNight()
    }
  }
  target.addEventListener('keydown', onKey)
  return () => target.removeEventListener('keydown', onKey)
}
