import { useEffect, useState } from 'react'
import { SEG } from './content'
import PlainScreen from './plain/PlainScreen'
import PlayScreen from './play/PlayScreen'
import { appStore, installShortcuts, useAppState } from './state'
import './styles/seg.css'

export default function App() {
  const { view, night } = useAppState()

  useEffect(() => installShortcuts(appStore), [])

  // 놀이에서 일반으로 갈 때는 시안처럼 창이 접히는 240ms 를 보여 주고 갈아끼운다
  const [shown, setShown] = useState(view)
  useEffect(() => {
    if (view === shown) return
    const desk = document.getElementById('desk')
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (shown !== 'play' || !desk || reduce || desk.classList.contains('folding')) {
      setShown(view)
      return
    }
    desk.classList.add('folding')
    const t = setTimeout(() => setShown(view), 240)
    return () => {
      clearTimeout(t)
      desk.classList.remove('folding')
    }
  }, [view, shown])

  // 시안의 body[data-view] 와 desk[data-mode] 를 문서 쪽에 둔다
  useEffect(() => {
    document.body.dataset.view = shown
  }, [shown])
  useEffect(() => {
    document.documentElement.dataset.mode = night ? 'night' : 'day'
  }, [night])

  return (
    <>
      {shown === 'play' ? <PlayScreen /> : <PlainScreen />}
      <div className="seg" id="seg" role="radiogroup" aria-label={SEG.ariaLabel}>
        {SEG.options.map((o) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={view === o.v}
            className={view === o.v ? 'on' : undefined}
            title={o.title}
            aria-keyshortcuts={SEG.keyshortcuts}
            onClick={() => appStore.setView(o.v)}
          >
            {o.label}
          </button>
        ))}
      </div>
    </>
  )
}
