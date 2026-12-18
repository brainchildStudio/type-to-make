/** 화면 곳곳의 고정 문구: 메뉴, 토스트, 독, 창, 검색, 일반 화면 라벨. 문구는 시안 그대로. */
import type { View } from '../state/store'

/** 「놀이 · 일반」 세그먼트 */
export const SEG = {
  ariaLabel: '화면 보기 방식',
  keyshortcuts: 'Alt+V',
  options: [
    { v: 'play', label: '놀이', title: '놀이 화면, 단축키 옵션 V' },
    { v: 'plain', label: '일반', title: '일반 화면, 단축키 옵션 V' },
  ] satisfies { v: View; label: string; title: string }[],
} as const

/** 메뉴 막대. 액션이 @ 로 시작하면 화면 동작, 아니면 터미널에 치는 명령 */
export const MENUS: Record<string, [label: string, action: string][]> = {
  보기: [['장 목록 보기', 'ls'], ['화면 지우기', 'clear'], ['바탕화면 어지럽히기', 'mess'], ['방 조명 켜기·끄기', '@night'], ['키 소리 켜기·끄기', '@sound']],
  윈도우: [['터미널 앞으로', '@term'], ['모든 창 닫기', 'close']],
  도움말: [['help 실행', 'help'], ['인사 듣기', 'hello']],
}

export const MENUBAR = {
  menusAria: '메뉴',
  soundAria: '키 소리 켜기 또는 끄기',
  soundOn: '소리 켜짐',
  soundOff: '소리 꺼짐',
  searchAria: '장 검색, 단축키 커맨드 K',
  searchKey: '⌘K',
} as const

export const NIGHT = {
  /** night=true 일 때 스위치의 다음 동작 문구 */
  tipWhenNight: '방 조명 켜기',
  tipWhenDay: '방 조명 끄기',
  keyHint: '⌥ D',
  ariaSuffix: '단축키 옵션 D',
} as const

/** 알림 배너(토스트): [제목, 본문] */
export const TOAST = {
  soundUnsupported: ['소리', '이 브라우저는 소리를 지원하지 않아요'],
  sound: (on: boolean) => ['소리', on ? '키 소리를 켰어요' : '키 소리를 껐어요'],
  light: (night: boolean) => ['조명', night ? '방 조명을 껐어요. 키 불빛만 남았어요' : '방 조명을 켰어요'],
  chapterOpened: (n: number, title: string) => [`${n}장 열림`, title],
  fileInfo: (name: string, isFolder: boolean) => [name, isFolder ? '연습용 폴더라 비어 있어요' : '연습용 파일이라 열 내용이 없어요'],
  trashed: (name: string) => ['휴지통', `${name} 옮겼어요`],
  trashDenyApp: ['휴지통', '터미널은 버릴 수 없어요'],
  trashDenyChapter: ['휴지통', '장 폴더는 안내서의 일부라 버릴 수 없어요'],
  trashEmptied: ['휴지통', '비웠어요'],
  trashAlreadyEmpty: ['휴지통', '비어 있어요'],
  aiTidyDone: (tool: string) => [tool, '바탕화면을 정리했어요'],
  aiMakeDone: (tool: string) => [tool, '폴더와 파일을 만들었어요'],
  folderMade: (name: string) => ['바탕화면', `폴더 '${name}' 만들었어요`],
  fileMade: (name: string) => ['바탕화면', `파일 '${name}' 만들었어요`],
  safe: ['안전 안내', '아무것도 지워지지 않았어요'],
} as const

/** 키캡 독 */
export interface DockKey {
  id: string
  tip: string
  kbd: string
  aria: string
}
export const DOCK = {
  ariaLabel: '키캡 독',
  folder: { id: 'folder', tip: '폴더', kbd: '⌥ F', aria: '폴더, 단축키 옵션 F' },
  notes: { id: 'notes', tip: '메모', kbd: '⌥ N', aria: '메모, 단축키 옵션 N' },
  term: { id: 'term', tip: '터미널', kbd: '`', aria: '터미널, 단축키 백틱' },
  trash: { id: 'trash', tip: '휴지통', kbd: '⌥ ⌫', aria: '휴지통, 단축키 옵션 백스페이스' },
  chapter: (n: number, title: string): DockKey => ({ id: String(n), tip: `${n} ${title}`, kbd: String(n), aria: `${n}장 ${title}, 단축키 ${n}` }),
} as const

/** 놀이 화면 창들 */
export const WINDOWS = {
  barCloseAria: (name: string) => `${name} 창 닫기`,
  barMinAria: (name: string) => `${name} 창을 Dock 으로 내리기`,
  barMaxAria: (name: string) => `${name} 창 크게 보기`,
  terminalName: '터미널',
  chapterName: '장 보기',
  notesName: '메모',
  folderName: '폴더',
  folderTitle: 'type-to-make',
  chapterTitle: (n: number, title: string) => `${n}장 ${title}`,
} as const

/** 장 보기 창 본문(시안 chapBody, sideHTML) */
export const CHAPTER_WINDOW = {
  kick: (n: number) => `${n} / 6장`,
  category: '분류',
  preview: '미리보기',
  openCmdLabel: '이 창을 여는 명령',
  read: (n: number) => `${n}장 읽기`,
  other: '다른 장 보기',
  otherCmd: 'ls',
  sideHead: '가이드',
} as const

/** 폴더 창(시안 openExtra 'folder') */
export const FOLDER_WINDOW = {
  favHead: '즐겨찾기',
  favs: ['바탕화면', '문서'],
  current: 'type-to-make',
  tagHead: '태그',
  tags: ['처음 시작'],
} as const

/** 바탕화면에 처음 놓이는 연습 파일 */
export const DESKTOP_FILES = [
  { kind: 'file', name: '스크린샷.png' },
  { kind: 'file', name: '할 일.txt' },
  { kind: 'folder', name: '새 폴더' },
] as const
export const DESKTOP_TERMINAL_LABEL = '터미널'

/** 검색(⌘K) */
export const SEARCH = {
  ariaLabel: '장 검색',
  placeholder: '장 검색, 예: 설치, 로그인, 비교',
  none: '찾는 장이 없어요. 다른 낱말로 검색해 보세요',
  open: '열기',
  escKey: 'esc',
} as const

/** 일반 화면(패널 셋) 라벨 */
export const PLAIN = {
  /** 폰 폭에서만 첫 화면 위에 보이는 안내 */
  phoneNote: { title: '따라 하기는 컴퓨터에서', body: '폰에서는 읽기와 맛보기만 할 수 있어요. 주소를 복사해 컴퓨터에서 열어 보세요', copy: '주소 복사' },
  navAria: '가이드 목차',
  badge: '가이드',
  search: '검색',
  searchKey: '⌘K',
  mainAria: '가이드 본문',
  overviewAria: '개요',
  overviewHead: '개요',
  firstNav: '처음 오신 분께',
  checkCardHead: '처음 오신 분께',
  checkDone: '체크리스트 완료',
  toPlay: '놀이 화면에서 해 보기',
  copyCmd: '첫 명령 복사',
  /** 셸이 아니라 도구 안에서 치는 줄 앞에 붙는 표시 */
  toolPrompt: '도구 안',
  footer: { studio: 'Studio', source: '소스' },
  openInTerminal: '터미널에서 열기',
  copy: '복사',
  copied: '복사됨',
  copyFailed: '복사 안 됨',
  nextChapter: '다음 장',
  toStart: '처음으로',
  prevChapter: '이전 장',
  prev: '이전',
  chapterNavAria: '장 이동',
  tabsChapter: ['개념', '명령', '확인'],
  tabsFirst: ['장 목록', '명령', '확인'],
  previewLabel: '미리보기',
  stuckLabel: '막히면',
  stepsLabel: '따라 하기',
  compareFirst: '맥과 윈도우 비교',
  compareTools: '도구별 명령 차이',
  bodyLabel: '본문',
  /** 개요 패널 */
  progress: {
    head: '진행',
    headSide: (todo: number) => `장 6 + 체크 ${todo}`,
    total: '전체 진행',
    opened: '열어 본 장',
    checked: '체크 완료',
    check: '체크',
    remain: '남은 장',
    remainUnit: (n: number) => `${n}개`,
  },
  info: {
    head: '이 장 정보',
    first: '시작',
    category: '분류',
    time: '걸리는 시간',
    timeValue: (m: number) => `약 ${m}분`,
    level: '난이도',
    cmdCount: '명령 수',
    cmdCountValue: (n: number) => `${n}개`,
  },
  tools: { head: '세 도구', sideChapter: '이 장 기준', sideAll: '전체' },
  kv: { opened: '열어 본 장', remain: '남은 장', checked: '체크 완료', view: '화면', viewValue: '일반' },
} as const
