import { useEffect, useRef, useState } from 'react'
import { CHAPTERS, SEARCH } from '../content'
import { ChapterTile } from './icons'

/** 시안 spotRender 의 걸러내기 규칙 */
export function searchChapters(q: string) {
  const w = q.trim().toLowerCase()
  return CHAPTERS.filter((c) => !w || `${c.n}장 ${c.t} ${c.d} ${c.pts.join(' ')} ${c.dir}`.toLowerCase().includes(w))
}

/** 장 검색(⌘K). 시안 spot. 고르면 onGo(n) */
export default function Search({ onClose, onGo }: { onClose: () => void; onGo: (n: number) => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const res = searchChapters(q)
  const cur = Math.min(sel, Math.max(res.length - 1, 0))

  useEffect(() => inputRef.current?.focus(), [])

  return (
    <div
      className="spot"
      onClick={(e) => {
        if (!(e.target as Element).closest('.spot-box')) onClose()
      }}
    >
      <div className="spot-box" role="dialog" aria-label={SEARCH.ariaLabel}>
        <div className="spot-in">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            autoComplete="off"
            spellCheck={false}
            placeholder={SEARCH.placeholder}
            aria-label={SEARCH.ariaLabel}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              setSel(0)
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return
              if (e.key === 'ArrowDown') {
                e.preventDefault()
                setSel(Math.min(cur + 1, res.length - 1))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setSel(Math.max(cur - 1, 0))
              } else if (e.key === 'Enter' && res[cur]) onGo(res[cur].n)
            }}
          />
          <kbd>{SEARCH.escKey}</kbd>
        </div>
        <div className="spot-r" role="listbox">
          {res.length ? (
            res.map((c, i) => (
              <button key={c.n} type="button" className={i === cur ? 'sr on' : 'sr'} role="option" aria-selected={i === cur} onClick={() => onGo(c.n)}>
                <span className="sr-i">
                  <ChapterTile n={c.n} />
                </span>
                <span className="sr-t">
                  <b>
                    {c.n}장 {c.t}
                  </b>
                  <span>{c.pts[0]}</span>
                </span>
                <span className="sr-k">{SEARCH.open}</span>
              </button>
            ))
          ) : (
            <p className="sr-none">{SEARCH.none}</p>
          )}
        </div>
      </div>
    </div>
  )
}
