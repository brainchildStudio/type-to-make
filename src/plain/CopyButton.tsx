import { useEffect, useRef, useState, type ReactNode } from 'react'
import { PLAIN } from '../content'

export async function copyText(t: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(t)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = t
      ta.style.cssText = 'position:fixed;opacity:0'
      document.body.append(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

/** 눌렀을 때 1.6초 동안 「복사됨」 또는 「복사 안 됨」으로 바뀌는 복사 버튼. 복사되는 값은 text 그대로(화면 줄바꿈과 무관). */
export function CopyButton({
  text,
  className,
  title,
  icon,
  label = PLAIN.copy,
  wrapLabel,
}: {
  text: string
  className: string
  title?: string
  icon?: ReactNode
  label?: string
  /** true 면 라벨을 span 으로 감싼다(머리 버튼) */
  wrapLabel?: boolean
}) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const shown = state === 'idle' ? label : state === 'ok' ? PLAIN.copied : PLAIN.copyFailed
  return (
    <button
      type="button"
      className={state === 'ok' ? `${className} done` : className}
      title={title}
      onClick={async () => {
        const ok = await copyText(text)
        setState(ok ? 'ok' : 'fail')
        window.clearTimeout(timer.current)
        timer.current = window.setTimeout(() => setState('idle'), 1600)
      }}
    >
      {icon}
      {wrapLabel ? <span>{shown}</span> : shown}
    </button>
  )
}
