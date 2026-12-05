/** 놀이 화면의 키캡 타일 그림과 독 아이콘. 시안 v7 c.html 의 ART, PIC, IC 그대로. */

export const tile = (g: string, cls = '') =>
  `<span class="kt ${cls}"><i class="kskirt"></i><span class="kdish"><svg viewBox="0 0 100 100" aria-hidden="true">${g}</svg></span></span>`

export const ART = {
  folder: () =>
    tile('<path d="M16 32a6 6 0 0 1 6-6h18l8 9h28a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H22a6 6 0 0 1-6-6z"/><path class="ac" d="M16 46h68"/>'),
  doc: (ext = 'TXT') =>
    tile(
      `<path d="M30 16h26l16 16v48a4 4 0 0 1-4 4H30a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4z"/><path d="M56 16v16h16"/><path d="M36 44h22M36 54h22"/><text x="49" y="77" font-size="15" font-weight="800" font-family="JetBrains Mono,monospace" text-anchor="middle" class="af" stroke="none">${ext}</text>`,
    ),
  img: () => tile('<rect x="16" y="22" width="68" height="56" rx="8"/><circle class="ac" cx="36" cy="40" r="6"/><path d="M20 72l20-20 14 14 10-10 16 16"/>'),
}

const PIC: Record<number, string> = {
  1: '<rect x="14" y="22" width="72" height="56" rx="9"/><path class="ac" d="M27 44l11 8-11 8" stroke-width="6"/><path d="M46 62h17" stroke-width="6"/>',
  2: '<path d="M46 20C48 40 58 50 78 52C58 54 48 64 46 84C44 64 34 54 14 52C34 50 44 40 46 20z"/><path class="ac" d="M80 16v16M72 24h16"/>',
  3: '<path class="ac" d="M50 18v40M34 44l16 16 16-16" stroke-width="6"/><path d="M22 68v8a4 4 0 0 0 4 4h48a4 4 0 0 0 4-4v-8"/>',
  4: '<path d="M14 26a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v16a8 8 0 0 1-8 8H34l-12 10V50a8 8 0 0 1-8-8z"/><path class="ac" d="M70 40h8a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8v10l-12-10H50a8 8 0 0 1-8-8"/>',
  5: '<path d="M26 74V54M74 74V44" stroke-width="9"/><path class="ac" d="M50 74V28" stroke-width="9"/><path d="M14 86h72" stroke-width="4"/>',
  6: '<path d="M24 50a26 26 0 0 1 44-19l6 6"/><path d="M76 50a26 26 0 0 1-44 19l-6-6"/><path d="M76 20v18H58"/><path d="M24 80V62h18"/><path class="ac" d="M41 50l6 6 12-13"/>',
}

/** n(1~6)장 타일 */
export const thumb = (n: number) => tile(PIC[n])
/** 터미널 앱 타일(호박색) */
export const termTile = () => tile('<path d="M27 36l17 14-17 14" stroke-width="7"/><path d="M54 66h22" stroke-width="7"/>', 'is-amber')

const lineIcon = (cls: string, sw: string, body: string) =>
  `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`

export const IC = {
  folder: lineIcon('kic', '1.55', '<path d="M4.5 8a1.8 1.8 0 0 1 1.8-1.8h3.2l1.9 2h6.3a1.8 1.8 0 0 1 1.8 1.8v7.2a1.8 1.8 0 0 1-1.8 1.8H6.3a1.8 1.8 0 0 1-1.8-1.8z"/>'),
  notes: lineIcon('kic', '1.55', '<rect x="5" y="4.5" width="14" height="15" rx="2.4"/><path d="M8.6 9.5h6.8M8.6 13h6.8M8.6 16.2h3.6"/>'),
  term: lineIcon('kic', '1.9', '<path d="M5.5 8.2l5 3.8-5 3.8"/><path d="M13 16.6h5.6"/>'),
  trash: (full: boolean) =>
    lineIcon(
      'kic',
      '1.55',
      `<path d="M6.6 8.2h10.8l-.9 9.8a1.8 1.8 0 0 1-1.8 1.6H9.3a1.8 1.8 0 0 1-1.8-1.6z"/><path d="M5.2 8.2h13.6M9.6 8.2V6.6a1 1 0 0 1 1-1h2.8a1 1 0 0 1 1 1v1.6"/><path d="M10.2 11.6v5M13.8 11.6v5"/>${full ? '<path d="M8.6 5.2l2-1.8M15.4 5.2l-2-1.8" opacity=".8"/>' : ''}`,
    ),
  sun: '<svg class="sw-on" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 18.5h5M10.3 21h3.4"/><path d="M12 3.5a5.6 5.6 0 0 0-3.3 10.1c.7.5 1.3 1.3 1.3 2.2v.2h4v-.2c0-.9.6-1.7 1.3-2.2A5.6 5.6 0 0 0 12 3.5z"/></svg>',
  moon: '<svg class="sw-off" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 18.5h5M10.3 21h3.4"/><path d="M12 3.5a5.6 5.6 0 0 0-3.3 10.1c.7.5 1.3 1.3 1.3 2.2v.2h4v-.2c0-.9.6-1.7 1.3-2.2A5.6 5.6 0 0 0 12 3.5z" stroke-dasharray="2.2 2.6"/><path d="M12 9.2v3"/></svg>',
}
