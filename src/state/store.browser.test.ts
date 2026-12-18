// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest'

describe('브라우저에서 진행 저장과 장 주소', () => {
  test('?ch=3 으로 열고, 장을 옮기면 주소·제목·저장값이 따라감', async () => {
    localStorage.setItem('ttm-progress', JSON.stringify({ chapter: 1, seen: [1], done: ['found'] }))
    history.replaceState(null, '', '/?ch=3')
    vi.resetModules()
    const { appStore, PROGRESS_STORAGE_KEY } = await import('./store')

    expect(appStore.getState().chapter).toBe(3)
    expect(appStore.getState().seen).toEqual([1, 3])
    expect(document.title).toBe('3장 설치와 로그인 | type-to-make')

    appStore.openChapter(5)
    appStore.check('ls')
    expect(location.search).toBe('?ch=5')
    expect(document.title).toBe('5장 세 도구 비교 | type-to-make')
    expect(JSON.parse(localStorage.getItem(PROGRESS_STORAGE_KEY)!)).toEqual({ chapter: 5, seen: [1, 3, 5], done: ['found', 'ls'] })

    appStore.openChapter(0)
    expect(location.search).toBe('')
    expect(document.title).toBe('type-to-make | AI 를 터미널로 쓰는 법')
  })

  test('주소 없이 다시 열면 저장된 장으로 이어지고 주소에도 붙음', async () => {
    localStorage.setItem('ttm-progress', JSON.stringify({ chapter: 2, seen: [2], done: [] }))
    history.replaceState(null, '', '/?view=plain')
    vi.resetModules()
    const { appStore } = await import('./store')
    expect(appStore.getState().chapter).toBe(2)
    expect(new URLSearchParams(location.search).get('ch')).toBe('2')
    expect(new URLSearchParams(location.search).get('view')).toBe('plain')
  })
})
