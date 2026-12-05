import { memo, useLayoutEffect, useRef } from 'react'
import { DOCK, MENUBAR } from '../content'
import { appStore } from '../state'
import { mountPlay } from './engine'
import './play.css'

/**
 * 놀이 화면의 뼈대. 정적인 껍데기만 React 가 그리고, 바탕화면 아이콘·창·독·터미널은
 * engine.ts 가 마운트 때 채우고 언마운트 때 비운다. 상태는 appStore 로 주고받는다.
 * 뼈대는 상태를 구독하지 않으므로 다시 그려지지 않는다(엔진이 단 클래스가 지워질 일이 없음).
 */
const Shell = memo(function Shell({ deskRef }: { deskRef: React.RefObject<HTMLDivElement | null> }) {
  return (
    <div className="desk" id="desk" data-theme="c" ref={deskRef}>
      <div className="wallpaper" aria-hidden="true">
        <div className="wp-pool" />
        <div className="wp-dark" />
        <div className="wp-floor" />
        <svg className="grain" aria-hidden="true">
          <filter id="matteNoise">
            <feTurbulence type="fractalNoise" baseFrequency="0.82" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#matteNoise)" />
        </svg>
      </div>
      <header className="menubar" id="menubar">
        <div className="mb-l">
          <span className="logo" aria-hidden="true">
            &gt;_
          </span>
          <strong id="appname">type-to-make</strong>
          <nav className="mb-menus" id="mbmenus" aria-label={MENUBAR.menusAria} />
        </div>
        <div className="say" id="notis" role="status" aria-live="polite" />
        <div className="mb-r">
          <button className="mbtn" id="soundbtn" aria-pressed="false" aria-label={MENUBAR.soundAria}>
            <i className="led" aria-hidden="true" />
            <svg className="off" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor" />
              <path d="M16 9.5l5 5M21 9.5l-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <svg className="on" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 9.5h3.5L12 5.5v13L7.5 14.5H4z" fill="currentColor" />
              <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.3 6.4a8 8 0 0 1 0 11.2" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span className="mb-hide" id="soundlbl">
              {MENUBAR.soundOff}
            </span>
          </button>
          <button className="mbtn" id="spotbtn" aria-label={MENUBAR.searchAria}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" strokeWidth="2.2" />
              <path d="M15.5 15.5L21 21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
            </svg>
            <span className="mb-hide">{MENUBAR.searchKey}</span>
          </button>
          <svg className="mb-ico" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2.5 9a14 14 0 0 1 19 0M5.7 12.4a9.4 9.4 0 0 1 12.6 0M9 15.8a4.7 4.7 0 0 1 6 0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <circle cx="12" cy="19.3" r="1.5" fill="currentColor" />
          </svg>
          <svg className="mb-ico" viewBox="0 0 28 24" aria-hidden="true">
            <rect x="2" y="7" width="20" height="10" rx="3" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <rect x="4" y="9" width="13" height="6" rx="1.5" fill="currentColor" />
            <path d="M24 10.5v3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <time className="hp" id="clock" />
        </div>
      </header>
      <div className="dlayer" id="dlayer" />
      <main className="stage" id="stage" />
      <div className="scrim" id="scrim" />
      <nav className="dock" id="dock" aria-label={DOCK.ariaLabel} />
    </div>
  )
})

export default function PlayScreen() {
  const deskRef = useRef<HTMLDivElement>(null)
  // 첫 그림 전에 채워야 조명 끔 상태로 돌아올 때 낮 화면이 한 프레임 비치지 않는다
  useLayoutEffect(() => mountPlay(deskRef.current!, appStore), [])
  return <Shell deskRef={deskRef} />
}
