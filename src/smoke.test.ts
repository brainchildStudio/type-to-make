import { describe, expect, test, vi } from 'vitest'
import { CHAPTERS, GUIDES, SCREEN_META, TODO, guideOf } from './content'
import { installShortcuts } from './state/shortcuts'
import { createAppStore, readInitialProgress, readInitialView, titleFor } from './state/store'

describe('콘텐츠', () => {
  test('장은 여섯 개이고 번호가 1부터 이어짐', () => {
    expect(CHAPTERS).toHaveLength(6)
    expect(CHAPTERS.map((c) => c.n)).toEqual([1, 2, 3, 4, 5, 6])
    expect(GUIDES).toHaveLength(6)
    expect(SCREEN_META).toHaveLength(7)
  })

  test('각 장은 필수 필드를 가짐', () => {
    for (const c of CHAPTERS) {
      for (const key of ['dir', 't', 's', 'd', 'cat'] as const) expect(c[key]).toBeTruthy()
      expect(c.pts).toHaveLength(3)
    }
  })

  test('3장 설치 명령은 5단계', () => {
    const steps = guideOf(3)!.steps.map((s) => [s.title, s.cmd])
    expect(steps).toEqual([
      ['Claude Code 설치', 'curl -fsSL https://claude.ai/install.sh | bash'],
      ['Codex 설치', 'curl -fsSL https://chatgpt.com/codex/install.sh | sh'],
      ['Antigravity CLI 설치', 'curl -fsSL https://antigravity.google/cli/install.sh | bash'],
      ['설치 확인', 'claude --version'],
      ['첫 실행, 브라우저 로그인 시작', 'claude'],
    ])
  })

  test('옛 Gemini CLI 안내가 남지 않고, 도구 안 줄은 inTool 로 표시됨', () => {
    const all = JSON.stringify([CHAPTERS, GUIDES])
    expect(all).not.toMatch(/Gemini CLI|gemini-cli|gemini 명령/)
    expect(guideOf(4)!.steps.filter((s) => s.inTool).map((s) => s.cmd)).toEqual(['이 폴더에 무엇이 있는지 알려 줘', '/exit'])
    expect(guideOf(6)!.steps.slice(0, 3).map((s) => s.cmd)).toEqual(['mkdir -p ~/연습', 'cd ~/연습', 'git init'])
  })

  test('체크리스트는 여섯 항목', () => {
    expect(TODO.map((t) => t.key)).toEqual(['found', 'help', 'ls', 'mkdir', 'claude', 'open'])
  })
})

describe('스토어', () => {
  test('?view=plain 을 읽고, 없으면 저장값, 그것도 없으면 play', () => {
    expect(readInitialView('?view=plain', null)).toBe('plain')
    expect(readInitialView('?view=play', 'plain')).toBe('play')
    expect(readInitialView('', 'plain')).toBe('plain')
    expect(readInitialView('?view=x', null)).toBe('play')
    // 폰 폭: 처음이면 plain, 놀이를 골라 둔 적 있으면 play, 주소가 정하면 주소대로
    expect(readInitialView('', null, true)).toBe('plain')
    expect(readInitialView('', 'play', true)).toBe('play')
    expect(readInitialView('?view=play', null, true)).toBe('play')
  })

  test('진행은 저장값을 읽고, ?ch= 가 있으면 그 장으로 엶', () => {
    const saved = JSON.stringify({ chapter: 2, seen: [1, 2], done: ['found', 'ls'] })
    expect(readInitialProgress('', saved)).toEqual({ chapter: 2, seen: [1, 2], done: ['found', 'ls'] })
    expect(readInitialProgress('?ch=4', saved)).toEqual({ chapter: 4, seen: [1, 2, 4], done: ['found', 'ls'] })
    expect(readInitialProgress('?view=plain&ch=3', null)).toEqual({ chapter: 3, seen: [3] })
    // 범위 밖 주소·깨진 저장값·이상한 칸은 버림
    expect(readInitialProgress('?ch=9', null)).toEqual({})
    expect(readInitialProgress('?ch=abc', saved).chapter).toBe(2)
    expect(readInitialProgress('', '{깨짐')).toEqual({})
    expect(readInitialProgress('', JSON.stringify({ chapter: 99, seen: [0, 3, 3, 7, 'x'], done: [1, 'ls'] }))).toEqual({ chapter: 0, seen: [3], done: ['ls'] })
  })

  test('탭 제목은 장마다 다름', () => {
    expect(titleFor(0)).toBe('type-to-make | AI 를 터미널로 쓰는 법')
    expect(titleFor(3)).toBe('3장 설치와 로그인 | type-to-make')
  })

  test('장 이동과 읽음 표시', () => {
    const s = createAppStore()
    expect(s.getState().chapter).toBe(0)
    s.openChapter(3)
    s.openChapter(3)
    expect(s.getState().chapter).toBe(3)
    expect(s.getState().seen).toEqual([3])
    s.setChapter(9)
    expect(s.getState().chapter).toBe(0)
  })

  test('보기 전환은 저장 훅을 부르고 구독자에게 알림', () => {
    const onViewChange = vi.fn()
    const s = createAppStore({}, { onViewChange })
    const l = vi.fn()
    s.subscribe(l)
    s.toggleView()
    expect(s.getState().view).toBe('plain')
    expect(onViewChange).toHaveBeenCalledWith('plain')
    expect(l).toHaveBeenCalledTimes(1)
  })

  test('조명, 소리, 체크', () => {
    const s = createAppStore()
    expect(s.getState().sound).toBe(false)
    s.toggleNight()
    expect(s.getState().night).toBe(true)
    expect(s.getState().done).toEqual(['found'])
    s.check('help')
    s.toggleCheck('found')
    expect(s.getState().done).toEqual(['help'])
  })

  test('단축키: ⌥V 는 두 화면, ⌥D 는 놀이 화면에서만', () => {
    const s = createAppStore()
    let handler: (e: Event) => void = () => {}
    const target = { addEventListener: (_: string, h: (e: Event) => void) => (handler = h), removeEventListener: () => {} }
    installShortcuts(s, target)
    const key = (code: string) => handler({ code, altKey: true, preventDefault() {} } as unknown as Event)
    key('KeyD')
    expect(s.getState().night).toBe(true)
    key('KeyV')
    expect(s.getState().view).toBe('plain')
    key('KeyD')
    expect(s.getState().night).toBe(true)
  })
})
