/** 첫 화면(처음 오신 분께), 체크리스트, 놀이 화면 터미널 명령 목록. 문구는 시안 그대로. */

export const SITE = {
  name: 'type-to-make',
  description: 'AI 를 터미널로 쓰는 법, 완전 처음이라면 여기서 시작해요',
} as const

export interface TitledText {
  t: string
  d: string
}

export interface Supply extends TitledText {
  /** true 면 필수, false 면 선택 */
  required: boolean
}

export const INTRO = {
  title: '처음 오신 분께',
  lead: 'AI 를 터미널로 쓰는 법, 완전 처음이라면 여기서 시작해요. 장을 고르면 같은 내용이 놀이 화면에도 열려요.',
  chaptersLabel: '여섯 장',
  howtoLabel: '이 가이드 쓰는 법',
  howto: [
    { t: '장 고르기', d: '왼쪽 목차에서 1장부터 차례로 골라요' },
    { t: '명령 따라 치기', d: '명령 탭의 코드를 복사해 터미널에 붙여 넣어요' },
    { t: '확인 체크', d: '확인 탭이나 왼쪽 카드에서 한 단계씩 체크해요' },
  ] satisfies TitledText[],
  suppliesLabel: '준비물',
  supplies: [
    { t: '컴퓨터', d: '맥, 윈도우, 리눅스 중 하나면 돼요', required: true },
    { t: '터미널 앱', d: '기본으로 설치된 터미널 앱이면 돼요', required: true },
    { t: '도구별 계정', d: 'Claude Code, Codex, Antigravity CLI 각각 로그인해요', required: true },
    { t: 'Node', d: 'Codex 를 npm 으로 설치할 때만 필요해요. LTS 버전이면 돼요', required: false },
  ] satisfies Supply[],
  /** 「필수」「선택」 꼬리표 */
  requiredTag: '필수',
  optionalTag: '선택',
  screensLabel: '놀이 화면과 일반 화면',
  screens: [
    { t: '놀이 화면', d: '바탕화면처럼 창을 열고 터미널에 직접 쳐 보는 체험 화면이에요' },
    { t: '일반 화면', d: '문서처럼 읽고 명령을 복사하는 가이드 화면이에요' },
  ] satisfies TitledText[],
  switchNote: '우상단 토글, ⌥ V, 터미널의 ui, play 명령 어느 쪽으로든 바꿀 수 있어요. 장 선택과 체크는 두 화면에서 같이 움직여요.',
} as const

/** 체크리스트(시안 TODO). 놀이 화면 메모 창과 일반 화면 확인 탭이 같은 값을 씀. */
export interface TodoItem {
  key: string
  label: string
}

export const TODO: TodoItem[] = [
  { key: 'found', label: '터미널 창 찾기' },
  { key: 'help', label: 'help 입력해 보기' },
  { key: 'ls', label: 'ls 로 목록 보기' },
  { key: 'mkdir', label: 'mkdir 로 폴더 만들기' },
  { key: 'claude', label: 'claude 로 정리 맡기기' },
  { key: 'open', label: '장 하나 열어 보기' },
]

/** 처음부터 체크돼 있는 항목 */
export const INITIAL_DONE: string[] = ['found']

/** 놀이 화면 메모 창 */
export const NOTES_WINDOW = {
  title: '처음 오신 분께',
  heading: '처음 오신 분께',
  lead: '터미널에 아래 순서로 쳐 보세요. 하나씩 하면 여기에 체크가 들어가요.',
} as const

/** 첫 화면 명령 탭: 놀이 화면의 터미널에 입력할 명령(시안 EXC) */
export const INTRO_COMMANDS: [cmd: string, desc: string][] = [
  ['help', '명령 안내 보기'],
  ['ls', '여섯 장 목록 보기'],
  ['open 1', '1장 열기'],
  ['mkdir 연습', '바탕화면에 폴더 만들기'],
  ['claude "바탕화면 정리해 줘"', 'AI 도구에 정리 맡기기, 흉내'],
  ['ui', '일반 화면으로 바꾸기'],
  ['play', '놀이 화면으로 돌아오기'],
]

export const INTRO_COMMANDS_LABEL = '놀이 화면의 터미널에 입력할 명령'
export const INTRO_CHECKLIST_LABEL = '시작 체크리스트, 놀이 화면 메모 창과 같은 값'
export const CHAPTER_CHECKLIST_LABEL = '시작 체크리스트'
