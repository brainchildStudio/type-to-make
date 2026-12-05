// @vitest-environment jsdom
import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeAll, describe, expect, test } from 'vitest'
import { appStore } from '../state'
import PlayScreen from './PlayScreen'

;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

beforeAll(() => {
  window.matchMedia ??= ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, onchange: null, dispatchEvent: () => false })) as unknown as typeof window.matchMedia
  Element.prototype.animate ??= (() => ({ onfinish: null })) as unknown as typeof Element.prototype.animate
})

let host: HTMLElement | null = null
afterEach(() => {
  host?.remove()
  host = null
})

function render() {
  host = document.createElement('div')
  document.body.append(host)
  const root = createRoot(host)
  act(() => root.render(<PlayScreen />))
  return root
}

describe('놀이 화면', () => {
  test('바탕화면, 독, 창이 그려지고 장 번호 키가 여섯 개', () => {
    const root = render()
    expect(host!.querySelector('#desk')).toBeTruthy()
    expect(host!.querySelectorAll('.dk[data-open]')).toHaveLength(6)
    expect(host!.querySelectorAll('.di')).toHaveLength(10)
    expect(host!.querySelector('.win.term')).toBeTruthy()
    expect(host!.querySelectorAll('#mbmenus .mm')).toHaveLength(3)
    act(() => root.unmount())
  })

  test('여러 번 마운트·언마운트해도 창과 DOM 이 쌓이지 않음', () => {
    const before = document.body.children.length
    for (let i = 0; i < 4; i++) {
      const root = render()
      expect(host!.querySelectorAll('.win.term')).toHaveLength(1)
      expect(host!.querySelectorAll('.dk')).toHaveLength(10)
      act(() => root.unmount())
      host!.remove()
      host = null
    }
    expect(document.body.children.length).toBe(before)
    expect(document.querySelector('.menu, .spot')).toBeNull()
    expect((window as { __ttm?: unknown }).__ttm).toBeUndefined()
  })

  test('조명 상태를 desk 에 달고, 체크는 메모 창에 반영', () => {
    const root = render()
    const desk = host!.querySelector<HTMLElement>('#desk')!
    expect(desk.dataset.mode).toBe('day')
    act(() => appStore.setNight(true))
    expect(desk.dataset.mode).toBe('night')
    act(() => appStore.check('ls'))
    expect(host!.querySelector('.td[data-k="ls"]')!.classList.contains('ok')).toBe(true)
    act(() => root.unmount())
    act(() => appStore.setNight(false))
  })
})
