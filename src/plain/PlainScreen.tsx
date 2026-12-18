import { useEffect, useRef, useState } from 'react'
import {
  CHAPTERS,
  CHAPTER_CHECKLIST_LABEL,
  CHAPTER_COUNT,
  CHAPTER_WINDOW,
  GUIDES,
  INTRO,
  INTRO_CHECKLIST_LABEL,
  INTRO_COMMANDS,
  INTRO_COMMANDS_LABEL,
  OFFICIAL_DOCS,
  PLAIN,
  PROMPT,
  SITE,
  TODO,
  chapterOf,
} from '../content'
import { appStore, useAppState } from '../state'
import { CopyButton } from './CopyButton'
import { IcoCopy, IcoSearch, IcoTerm, ChapterTile } from './icons'
import Overview from './Overview'
import Search from './Search'
import './plain.css'

/** 놀이 화면에서 넘어왔을 때만 펼침 애니메이션을 준다(시안은 처음 열 때는 없음) */
let switchedOnce = false
let lastView = appStore.getState().view
appStore.subscribe(() => {
  const v = appStore.getState().view
  if (v !== lastView) switchedOnce = true
  lastView = v
})

function CodeBox({ cmd, inTool }: { cmd: string; inTool?: boolean }) {
  return (
    <div className="pcode">
      <code>
        {inTool ? <span className="ps tool">{PLAIN.toolPrompt}</span> : <span className="ps">{PROMPT}</span>} {cmd}
      </code>
      <CopyButton className="pcopy" text={cmd} />
    </div>
  )
}

/** 「놀이 화면의 터미널에서 해 보기」. 놀이 화면으로 바꾸고, 명령을 알린다(받는 쪽은 놀이 화면) */
function tryInTerminal(cmd: string) {
  appStore.setView('play')
  window.setTimeout(() => window.dispatchEvent(new CustomEvent('ttm:type', { detail: cmd })), 620)
}

export default function PlainScreen() {
  const { chapter: n, seen, done } = useAppState()
  const [tabState, setTabState] = useState({ n, t: 0 })
  const tab = tabState.n === n ? tabState.t : 0
  const [searching, setSearching] = useState(false)
  const bodyRef = useRef<HTMLDivElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const [unfurl, setUnfurl] = useState(switchedOnce)

  const c = chapterOf(n) ?? null
  const g = c ? GUIDES[n - 1] : null
  const checked = TODO.filter((t) => done.includes(t.key)).length
  const next = chapterOf(n + 1) ?? null
  const prev = n > 1 ? chapterOf(n - 1)! : null
  // 머리 「첫 명령 복사」: 진짜 터미널에 붙일 수 있는 그 장의 첫 셸 명령. 놀이 전용 명령(open 3 등)은 복사하지 않는다.
  const firstStep = g?.steps.find((st) => !st.inTool)
  const opener = c ? `open ${c.n}` : 'help'
  const go = (m: number) => appStore.openChapter(m)

  useEffect(() => {
    if (!unfurl) return
    const id = window.setTimeout(() => setUnfurl(false), 300)
    return () => window.clearTimeout(id)
  }, [unfurl])

  // 장이나 탭이 바뀌면 본문을 맨 위로, 목차는 고른 항목이 보이게
  useEffect(() => {
    if (bodyRef.current) bodyRef.current.scrollTop = 0
    const on = navRef.current?.querySelector('.on')
    if (on?.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [n, tab])

  // ⌘K 검색, 1~6 장 이동
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearching((s) => !s)
        return
      }
      if (e.key === 'Escape') {
        setSearching(false)
        return
      }
      if (e.isComposing || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || searching) return
      const m = /^Digit([1-6])$/.exec(e.code)
      const el = e.target as Element | null
      if (m && !(el?.matches && el.matches('input,textarea'))) go(+m[1])
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [searching])

  const tabs: [string, number][] = c
    ? [[PLAIN.tabsChapter[0], c.pts.length], [PLAIN.tabsChapter[1], g!.steps.length], [PLAIN.tabsChapter[2], TODO.length]]
    : [[PLAIN.tabsFirst[0], CHAPTER_COUNT], [PLAIN.tabsFirst[1], INTRO_COMMANDS.length], [PLAIN.tabsFirst[2], TODO.length]]

  const restTodo = TODO.filter((t) => !done.includes(t.key)).slice(0, 3)

  return (
    <div className={unfurl ? 'plain unfurl' : 'plain'} id="plain">
      <svg className="grain" aria-hidden="true">
        <filter id="matteNoise2">
          <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#matteNoise2)" />
      </svg>
      <div className="pg">
        <aside className="pl" aria-label={PLAIN.navAria}>
          <div className="pl-brand">
            <span className="logo" aria-hidden="true">
              &gt;_
            </span>
            <strong>{SITE.name}</strong>
            <span className="pl-badge">{PLAIN.badge}</span>
          </div>
          <button type="button" className="pl-search" onClick={() => setSearching(true)}>
            <IcoSearch />
            {PLAIN.search}
            <kbd>{PLAIN.searchKey}</kbd>
          </button>
          <nav className="pnav" ref={navRef}>
            <button type="button" className={n === 0 ? 'pni on' : 'pni'} aria-current={n === 0 ? 'page' : undefined} onClick={() => go(0)}>
              <span className="gl">&gt;_</span>
              {PLAIN.firstNav}
            </button>
            {CHAPTERS.map((x) => (
              <button key={x.n} type="button" className={n === x.n ? 'pni on' : 'pni'} aria-current={n === x.n ? 'page' : undefined} onClick={() => go(x.n)}>
                <ChapterTile n={x.n} />
                {x.t}
              </button>
            ))}
          </nav>
          <div className="plc">
            <div className="plc-h">
              {PLAIN.checkCardHead}
              <span>
                {checked}/{TODO.length}
              </span>
            </div>
            {restTodo.length ? (
              <ul>
                {restTodo.map((t) => (
                  <li key={t.key}>
                    <button type="button" className="pc2" onClick={() => appStore.toggleCheck(t.key)}>
                      <i />
                      {t.label}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="none">{PLAIN.checkDone}</p>
            )}
            <button type="button" className="abtn" onClick={() => appStore.setView('play')}>
              {PLAIN.toPlay}
            </button>
          </div>
        </aside>

        <section className="pm" aria-label={PLAIN.mainAria}>
          <div className="pm-head">
            {c && <span className="kick">{CHAPTER_WINDOW.kick(c.n)}</span>}
            <h1>{c ? c.t : INTRO.title}</h1>
            {firstStep && <CopyButton className="gb" title={PLAIN.copyCmd} icon={<IcoCopy />} label={PLAIN.copyCmd} text={firstStep.cmd} wrapLabel />}
            <button type="button" className="gb" title={PLAIN.openInTerminal} onClick={() => tryInTerminal(opener)}>
              <IcoTerm />
              <span>{PLAIN.openInTerminal}</span>
            </button>
            <button type="button" className="abtn sm" onClick={() => go(next ? next.n : 0)}>
              {next ? PLAIN.nextChapter : PLAIN.toStart}
            </button>
          </div>
          <div className="pm-body" ref={bodyRef}>
            {!c && (
              <div className="pphone" role="note">
                <div>
                  <b>{PLAIN.phoneNote.title}</b>
                  <span>{PLAIN.phoneNote.body}</span>
                </div>
                <CopyButton text={typeof location === 'undefined' ? '' : location.origin + '/'} className="pphone-b" label={PLAIN.phoneNote.copy} />
              </div>
            )}
            <div className="ptabs" role="tablist">
              {tabs.map(([l, k], i) => (
                <button key={l} type="button" role="tab" aria-selected={i === tab} className={i === tab ? 'on' : undefined} onClick={() => setTabState({ n, t: i })}>
                  {l}
                  <b>{k}</b>
                </button>
              ))}
            </div>

            {c && g && tab === 0 && (
              <>
                <p className="pdesc">{c.d}</p>
                <p className="plab">{PLAIN.previewLabel}</p>
                <div className="pgrid">
                  {c.pts.map((x, i) => (
                    <button key={x} type="button" className="pcd" onClick={() => document.getElementById(`sec-${n}-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>
                      <span className="num">{i + 1}</span>
                      <b>{x}</b>
                      <span className="sub">{g.sections[i].summary}</span>
                      <span className="tg">{c.cat}</span>
                    </button>
                  ))}
                </div>
                <p className="plab">{PLAIN.bodyLabel}</p>
                <div className="psecs">
                  {c.pts.map((x, i) => {
                    const sec = g.sections[i]
                    return (
                      <section key={x} className="psec" id={`sec-${n}-${i}`}>
                        <h3>
                          <span className="num">{i + 1}</span>
                          {x}
                        </h3>
                        {sec.paras.map((p) => (
                          <p key={p}>{p}</p>
                        ))}
                        {sec.example && (
                          <div className="pex">
                            <p className="pnote">{sec.example.note}</p>
                            <CodeBox cmd={sec.example.cmd} inTool={sec.example.inTool} />
                          </div>
                        )}
                      </section>
                    )
                  })}
                </div>
                <p className="plab">{PLAIN.stuckLabel}</p>
                <div className="pqs" key={n}>
                  {g.faq.map((f, i) => (
                    <details key={f.q} className="pq" open={i === 0}>
                      <summary>{f.q}</summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                </div>
              </>
            )}

            {c && g && tab === 1 && (
              <>
                <p className="plab">{PLAIN.stepsLabel}</p>
                <ol className="psteps">
                  {g.steps.map((s, i) => (
                    <li key={i}>
                      <span className="num">{i + 1}</span>
                      <div>
                        <b>{s.title}</b>
                        {s.why && <span className="why">{s.why}</span>}
                        <CodeBox cmd={s.cmd} inTool={s.inTool} />
                      </div>
                    </li>
                  ))}
                </ol>
                {c.n === 3 && (
                  <>
                    <p className="plab">{OFFICIAL_DOCS.label}</p>
                    <ul className="pdocs">
                      {OFFICIAL_DOCS.items.map((d) => (
                        <li key={d.name}>
                          <a href={d.href} target="_blank" rel="noopener noreferrer">
                            {d.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                )}
                <p className="plab">{c.n === 1 ? PLAIN.compareFirst : PLAIN.compareTools}</p>
                <div className="ptbw">
                  <table className="ptb">
                    <thead>
                      <tr>
                        {g.compare.head.map((h) => (
                          <th key={h}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {g.compare.rows.map((r) => (
                        <tr key={r[0]}>
                          {r.map((x, i) =>
                            i ? (
                              <td key={i}>
                                <code>{x}</code>
                              </td>
                            ) : (
                              <th key={i} scope="row">
                                {x}
                              </th>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}

            {!c && tab === 0 && (
              <>
                <p className="pdesc">{INTRO.lead}</p>
                <p className="plab">{INTRO.chaptersLabel}</p>
                <div className="pgrid">
                  {CHAPTERS.map((x) => (
                    <button key={x.n} type="button" className="pcd" onClick={() => go(x.n)}>
                      <ChapterTile n={x.n} />
                      <b>
                        {x.n}장 {x.t}
                      </b>
                      <span className="sub">{x.d}</span>
                    </button>
                  ))}
                </div>
                <p className="plab">{INTRO.howtoLabel}</p>
                <div className="pgrid">
                  {INTRO.howto.map((h, i) => (
                    <div key={h.t} className="pcd">
                      <span className="num">{i + 1}</span>
                      <b>{h.t}</b>
                      <span className="sub">{h.d}</span>
                    </div>
                  ))}
                </div>
                <p className="plab">{INTRO.suppliesLabel}</p>
                <div className="st">
                  <ul className="tl">
                    {INTRO.supplies.map((s) => (
                      <li key={s.t} className={s.required ? 'y' : ''}>
                        <span>
                          <b style={{ color: '#f4f4f5', fontWeight: 600 }}>{s.t}</b>
                          <span style={{ display: 'block', marginTop: 2, fontSize: 13, color: 'var(--ink2)' }}>{s.d}</span>
                        </span>
                        <em className={s.required ? 'y' : ''}>{s.required ? INTRO.requiredTag : INTRO.optionalTag}</em>
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="plab">{INTRO.screensLabel}</p>
                <div className="pgrid">
                  {INTRO.screens.map((s) => (
                    <div key={s.t} className="pcd">
                      <b>{s.t}</b>
                      <span className="sub">{s.d}</span>
                    </div>
                  ))}
                </div>
                <p className="pdesc" style={{ fontSize: 14.5, color: 'var(--ink2)' }}>
                  {INTRO.switchNote}
                </p>
              </>
            )}

            {!c && tab === 1 && (
              <>
                <p className="plab">{INTRO_COMMANDS_LABEL}</p>
                <div className="pcmds">
                  {INTRO_COMMANDS.map(([cmd, desc]) => (
                    <div key={cmd} className="pcmd">
                      <p>{desc}</p>
                      <CodeBox cmd={cmd} />
                    </div>
                  ))}
                </div>
              </>
            )}

            {tab === 2 && (
              <>
                <p className="plab">{c ? CHAPTER_CHECKLIST_LABEL : INTRO_CHECKLIST_LABEL}</p>
                <ul className="pck">
                  {TODO.map((t) => {
                    const ok = done.includes(t.key)
                    return (
                      <li key={t.key}>
                        <button type="button" className={ok ? 'pc ok' : 'pc'} role="checkbox" aria-checked={ok} onClick={() => appStore.toggleCheck(t.key)}>
                          <i />
                          {t.label}
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </>
            )}

            {c && (
              <nav className="ppn" aria-label={PLAIN.chapterNavAria}>
                {prev ? (
                  <button type="button" onClick={() => go(prev.n)}>
                    <small>{PLAIN.prevChapter}</small>
                    {prev.n}장 {prev.t}
                  </button>
                ) : (
                  <button type="button" onClick={() => go(0)}>
                    <small>{PLAIN.prev}</small>
                    {INTRO.title}
                  </button>
                )}
                {next ? (
                  <button type="button" onClick={() => go(next.n)}>
                    <small>{PLAIN.nextChapter}</small>
                    {next.n}장 {next.t}
                  </button>
                ) : (
                  <button type="button" className="none" tabIndex={-1} aria-hidden="true" />
                )}
              </nav>
            )}
            <footer className="pfoot">
              <a href="https://www.brainchild.studio" target="_blank" rel="noopener noreferrer">
                {PLAIN.footer.studio}
              </a>
              <a href="https://github.com/brainchildStudio/type-to-make" target="_blank" rel="noopener noreferrer">
                {PLAIN.footer.source}
              </a>
              <span>{OFFICIAL_DOCS.checked}</span>
            </footer>
          </div>
        </section>

        <aside className="pr" aria-label={PLAIN.overviewAria}>
          <div className="pr-head">{PLAIN.overviewHead}</div>
          <Overview n={n} opened={seen.length} checked={checked} />
        </aside>
      </div>
      {searching && (
        <Search
          onClose={() => setSearching(false)}
          onGo={(m) => {
            setSearching(false)
            go(m)
          }}
        />
      )}
    </div>
  )
}
