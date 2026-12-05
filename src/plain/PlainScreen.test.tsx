import { renderToString } from 'react-dom/server'
import { describe, expect, test } from 'vitest'
import { CHAPTERS, INTRO } from '../content'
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
