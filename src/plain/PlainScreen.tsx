import { CHAPTERS } from '../content'

// 다음 단계에서 시안 화면으로 교체
export default function PlainScreen() {
  return (
    <ul>
      {CHAPTERS.map((c) => (
        <li key={c.n}>{c.n}장 {c.t}</li>
      ))}
    </ul>
  )
}
