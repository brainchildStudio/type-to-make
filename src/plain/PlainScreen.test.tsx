import { renderToString } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { CHAPTERS, GUIDES, INTRO } from '../content'
import { appStore } from '../state'
import PlainScreen from './PlainScreen'
import { searchChapters } from './Search'

describe('일반 화면', () => {
  test('첫 화면은 패널 셋과 여섯 장 목차를 그림', () => {
    const html = renderToString(<PlainScreen />).replace(/<!-- -->/g, '')
    expect(html).toContain('class="pl"')
    expect(html).toContain('class="pm"')
    expect(html).toContain('class="pr"')
    for (const c of CHAPTERS) expect(html).toContain(c.t)
    expect(html).toContain(INTRO.lead)
  })

  test('3장을 열면 장 제목과 이전 장 이동이 나옴', () => {
    appStore.openChapter(3)
    const html = renderToString(<PlainScreen />).replace(/<!-- -->/g, '')
    expect(html).toContain('3 / 6장')
    expect(html).toContain('2장 AI CLI 알아보기')
    expect(html).toContain('4장 첫 대화')
  })

  test('검색은 제목과 내용으로 거름', () => {
    expect(searchChapters('')).toHaveLength(6)
    expect(searchChapters('로그인').map((c) => c.n)).toEqual([3])
    expect(searchChapters('없는낱말')).toHaveLength(0)
  })
})

describe('장별 본문 데이터', () => {
  const sentences = (t: string) => t.split(/(?<=[.!?])\s+/)
  test('장마다 소제목 수와 같은 본문, 빈 문단 없음', () => {
    CHAPTERS.forEach((c, i) => {
      const g = GUIDES[i]
      expect(g.sections).toHaveLength(3)
      expect(g.sections).toHaveLength(c.pts.length)
      for (const sec of g.sections) {
        expect(sec.summary.trim()).not.toBe('')
        expect(sec.paras.length).toBeGreaterThanOrEqual(2)
        expect(sec.paras.length).toBeLessThanOrEqual(4)
        for (const p of sec.paras) expect(p.trim()).not.toBe('')
      }
      for (const st of g.steps) expect(st.why?.trim()).toBeTruthy()
    })
  })

  test('em-dash 와 해요체, 한다체 끝맺음이 없음', () => {
    const texts = GUIDES.flatMap((g) => [
      ...g.sections.flatMap((s) => [s.summary, ...s.paras, ...(s.example ? [s.example.note] : [])]),
      ...g.steps.map((st) => st.why ?? ''),
    ])
    for (const t of texts) {
      expect(t).not.toContain('—')
      for (const sen of sentences(t)) {
        expect(sen).not.toMatch(/요\.$/)
        expect(sen).not.toMatch(/다\.$/)
      }
      expect(t).not.toMatch(/요$/)
    }
  })
})
