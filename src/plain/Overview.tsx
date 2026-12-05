import { CHAPTERS, CHAPTER_COUNT, CHAPTER_WINDOW, GUIDES, INTRO_COMMANDS, PLAIN, SCREEN_META, TODO, TOOL_NAMES } from '../content'
import { IcoInfo, IcoProg, IcoTool } from './icons'

/** 오른쪽 개요 패널. n = 0 이면 첫 화면. opened = 열어 본 장 수, checked = 체크 수 */
export default function Overview({ n, opened, checked }: { n: number; opened: number; checked: number }) {
  const c = n ? CHAPTERS[n - 1] : null
  const meta = SCREEN_META[n]
  const total = CHAPTER_COUNT + TODO.length
  const rem = CHAPTER_COUNT - opened
  const P = PLAIN
  const cmdCount = c ? GUIDES[n - 1].steps.length : INTRO_COMMANDS.length

  return (
    <div className="pr-in">
      <div className="st">
        <div className="st-h">
          <IcoProg />
          {P.progress.head}
          <span>{P.progress.headSide(TODO.length)}</span>
        </div>
        <div className="st-b">
          <p className="st-l">{P.progress.total}</p>
          <div className="st-big">
            {opened + checked}
            <small>/ {total}</small>
          </div>
          <div className="pbar" role="progressbar" aria-label={P.progress.total} aria-valuemin={0} aria-valuemax={total} aria-valuenow={opened + checked}>
            <i className="b1" style={{ width: `${(opened / total) * 100}%` }} />
            <i className="b2" style={{ width: `${(checked / total) * 100}%` }} />
          </div>
          <div className="lg">
            <span>{P.progress.opened}</span>
            <b>
              {opened} / {CHAPTER_COUNT}
            </b>
            <span className="a">{P.progress.checked}</span>
            <b>
              {checked} / {TODO.length}
            </b>
          </div>
        </div>
        <div className="st-2">
          <div>
            <p className="st-l">{P.progress.check}</p>
            <b>
              {checked} / {TODO.length}
            </b>
          </div>
          <div>
            <p className="st-l">{P.progress.remain}</p>
            <b>{P.progress.remainUnit(rem)}</b>
          </div>
        </div>
      </div>
      <div className="st">
        <div className="st-h">
          <IcoInfo />
          {P.info.head}
          <span>{c ? CHAPTER_WINDOW.kick(c.n) : P.info.first}</span>
        </div>
        <div className="st-2" style={{ borderTop: 0 }}>
          <div>
            <p className="st-l">{P.info.category}</p>
            <b>{c ? c.cat : P.info.first}</b>
          </div>
          <div>
            <p className="st-l">{P.info.time}</p>
            <b>{P.info.timeValue(meta.minutes)}</b>
          </div>
        </div>
        <div className="st-2">
          <div>
            <p className="st-l">{P.info.level}</p>
            <b>{meta.level}</b>
          </div>
          <div>
            <p className="st-l">{P.info.cmdCount}</p>
            <b>{P.info.cmdCountValue(cmdCount)}</b>
          </div>
        </div>
      </div>
      <div className="st">
        <div className="st-h">
          <IcoTool />
          {P.tools.head}
          <span>{c ? P.tools.sideChapter : P.tools.sideAll}</span>
        </div>
        <ul className="tl">
          {TOOL_NAMES.map((name, i) => {
            const covered = meta.tools[i] === '다룸'
            return (
              <li key={name} className={covered ? 'y' : undefined}>
                {name}
                <em className={covered ? 'y' : undefined}>{meta.tools[i]}</em>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="kv">
        <div>
          {P.kv.opened}
          <b>{opened}</b>
        </div>
        <div>
          {P.kv.remain}
          <b>{rem}</b>
        </div>
        <div>
          {P.kv.checked}
          <b>{checked}</b>
        </div>
        <div>
          {P.kv.view}
          <b>{P.kv.viewValue}</b>
        </div>
      </div>
    </div>
  )
}
