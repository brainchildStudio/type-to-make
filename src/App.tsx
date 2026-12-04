import { useEffect } from 'react'
import { SEG } from './content'
import PlainScreen from './plain/PlainScreen'
import PlayScreen from './play/PlayScreen'
import { appStore, installShortcuts, useAppState } from './state'
import './styles/seg.css'

export default function App() {
  const { view, night } = useAppState()

  useEffect(() => installShortcuts(appStore), [])

  // 시안의 body[data-view] 와 desk[data-mode] 를 문서 쪽에 둔다
  useEffect(() => {
    document.body.dataset.view = view
  }, [view])
  useEffect(() => {
    document.documentElement.dataset.mode = night ? 'night' : 'day'
  }, [night])

  return (
    <>
      {view === 'play' ? <PlayScreen /> : <PlainScreen />}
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
