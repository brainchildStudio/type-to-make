import type { ReactNode } from 'react'

/** 시안 ICO. 일반 화면 패널 머리글과 버튼에 쓰는 선 아이콘 */
const Ico = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    {children}
  </svg>
)

export const IcoCopy = () => (
  <Ico>
    <rect x="8" y="8" width="11" height="11" rx="2.5" />
    <path d="M5 15V6.5A1.5 1.5 0 0 1 6.5 5H15" />
  </Ico>
)
export const IcoTerm = () => (
  <Ico>
    <rect x="3.5" y="5" width="17" height="14" rx="3" />
    <path d="M7.5 10l3 2.5-3 2.5M12.5 15h4" />
  </Ico>
)
export const IcoProg = () => (
  <Ico>
    <path d="M4 13h4l2.5-6 3 11 2.5-5H20" />
  </Ico>
)
export const IcoInfo = () => (
  <Ico>
    <circle cx="12" cy="12" r="8" />
    <path d="M12 11v5M12 8v.5" />
  </Ico>
)
export const IcoTool = () => (
  <Ico>
    <path d="M14.5 6.5a4 4 0 0 0-5 5L4.5 16.5a1.8 1.8 0 0 0 2.5 2.5l5-5a4 4 0 0 0 5-5l-2.5 2.5-2-.5-.5-2z" />
  </Ico>
)
export const IcoSearch = () => (
  <Ico>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4" />
  </Ico>
)

/** 시안 PIC. 장별 키캡 타일 안 그림 */
const PIC: Record<number, ReactNode> = {
  1: (
    <>
      <rect x="14" y="22" width="72" height="56" rx="9" />
      <path className="ac" d="M27 44l11 8-11 8" strokeWidth="6" />
      <path d="M46 62h17" strokeWidth="6" />
    </>
  ),
  2: (
    <>
      <path d="M46 20C48 40 58 50 78 52C58 54 48 64 46 84C44 64 34 54 14 52C34 50 44 40 46 20z" />
      <path className="ac" d="M80 16v16M72 24h16" />
    </>
  ),
  3: (
    <>
      <path className="ac" d="M50 18v40M34 44l16 16 16-16" strokeWidth="6" />
      <path d="M22 68v8a4 4 0 0 0 4 4h48a4 4 0 0 0 4-4v-8" />
    </>
  ),
  4: (
    <>
      <path d="M14 26a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H34l-12 10V50a8 8 0 0 1-8-8z" />
      <path className="ac" d="M70 40h8a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8v10l-12-10H50a8 8 0 0 1-8-8" />
    </>
  ),
  5: (
    <>
      <path d="M26 74V54M74 74V44" strokeWidth="9" />
      <path className="ac" d="M50 74V28" strokeWidth="9" />
      <path d="M14 86h72" strokeWidth="4" />
    </>
  ),
  6: (
    <>
      <path d="M24 50a26 26 0 0 1 44-19l6 6" />
      <path d="M76 50a26 26 0 0 1-44 19l-6-6" />
      <path d="M76 20v18H58" />
      <path d="M24 80V62h18" />
      <path className="ac" d="M41 50l6 6 12-13" />
    </>
  ),
}

/** 시안 thumb(n). 키캡 타일. 크기는 부모의 --ks, --kr, --kp 로 정함 */
export function ChapterTile({ n }: { n: number }) {
  return (
    <span className="kt">
      <i className="kskirt" />
      <span className="kdish">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {PIC[n]}
        </svg>
      </span>
    </span>
  )
}
