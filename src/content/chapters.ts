/** 장 6개와 장별 본문. 문구는 시안 v7 c.html 그대로. */

export interface Chapter {
  n: number
  dir: string
  /** 제목 */
  t: string
  /** 짧은 이름(사이드바) */
  s: string
  /** 설명 */
  d: string
  /** 미리보기 항목 */
  pts: string[]
  /** 분류 */
  cat: string
}

export const CHAPTERS: Chapter[] = [
  { n: 1, dir: '1-terminal', t: '터미널 알아보기', s: '터미널', d: '검은 창이 무엇인지, 글자로 컴퓨터를 다루는 방식을 처음부터 살펴보는 장', pts: ['터미널과 쉘의 차이', '폴더 보기와 이동 (ls, cd)', '명령 한 줄이 실행되는 순서'], cat: '기초' },
  { n: 2, dir: '2-ai-cli', t: 'AI CLI 알아보기', s: 'AI CLI', d: '채팅창 대신 터미널에서 쓰는 AI 도구의 정체를 알아보는 장', pts: ['Claude Code, Codex, Gemini CLI 소개', '웹 채팅과 다른 점', 'AI가 파일을 읽고 고치는 방식'], cat: '개념' },
  { n: 3, dir: '3-install', t: '설치와 로그인', s: '설치', d: '도구를 내려받고 내 계정으로 연결하는 과정을 따라 하는 장', pts: ['설치 전 준비물', '도구별 설치 명령', '로그인과 설치 확인'], cat: '준비' },
  { n: 4, dir: '4-first-chat', t: '첫 대화', s: '첫 대화', d: '처음 말을 걸고 결과를 확인하는 장', pts: ['첫 요청 보내기', 'AI가 제안한 변경 승인과 거절', '대화 끝내기'], cat: '실습' },
  { n: 5, dir: '5-compare', t: '세 도구 비교', s: '비교', d: '같은 일을 시켰을 때 세 도구가 어떻게 다른지 견주어 보는 장', pts: ['쓰는 느낌의 차이', '명령과 화면의 차이', '상황별로 고르는 기준'], cat: '비교' },
  { n: 6, dir: '6-workflow', t: '작업 방식', s: '작업', d: 'AI와 일을 나누는 습관을 익히는 장', pts: ['작게 나눠 요청하기', '결과 확인과 되돌리기', '자주 쓰는 요청 문장'], cat: '활용' },
]

export const CHAPTER_COUNT = CHAPTERS.length

/** n(1~6)번 장. 범위 밖이면 undefined */
export const chapterOf = (n: number): Chapter | undefined => CHAPTERS[n - 1]

/** 명령 탭의 한 단계: 설명 + 명령 */
export interface GuideStep {
  title: string
  cmd: string
}

export interface GuideTable {
  head: string[]
  rows: string[][]
}

export interface GuideFaq {
  q: string
  a: string
}

/** 장별 본문(일반 화면 개념·명령 탭). 시안 GD 배열. */
export interface Guide {
  steps: GuideStep[]
  compare: GuideTable
  faq: GuideFaq[]
}

const s = (title: string, cmd: string): GuideStep => ({ title, cmd })
const f = (q: string, a: string): GuideFaq => ({ q, a })

export const GUIDES: Guide[] = [
  {
    steps: [s('현재 위치 확인', 'pwd'), s('폴더 목록 보기', 'ls'), s('폴더 안으로 이동', 'cd 연습'), s('위 폴더로 돌아가기', 'cd ..')],
    compare: { head: ['동작', '맥 · 리눅스', '윈도우'], rows: [['현재 위치', 'pwd', 'pwd'], ['목록 보기', 'ls', 'ls'], ['폴더 만들기', 'mkdir 연습', 'mkdir 연습']] },
    faq: [f('명령을 쳤는데 반응이 없음', 'Enter 입력 여부 확인. 실행이 끝나면 맨 앞 프롬프트(~ ❯)가 다시 표시됨.'), f('잘못 친 글자 지우기', 'Backspace 로 한 글자, Ctrl+U 로 한 줄 전체 삭제.')],
  },
  {
    steps: [s('작업 폴더로 이동', 'cd 연습'), s('Claude Code 시작', 'claude'), s('Codex 시작', 'codex'), s('Gemini CLI 시작', 'gemini')],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['주 설치 방식', '설치 스크립트', 'npm', 'npm'], ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', 'brew install gemini-cli']] },
    faq: [f('웹 채팅과 다른 점', '내 폴더의 파일을 직접 읽고 수정 가능. 웹 채팅은 내용 붙여넣기가 필요.'), f('파일을 마음대로 고치는지', '도구마다 승인 방식이 다름. 처음에는 변경 제안을 읽고 승인하는 방식으로 사용.')],
  },
  {
    steps: [
      s('준비물 확인 (npm 으로 설치할 때)', 'node --version'),
      s('Claude Code 설치', 'curl -fsSL https://claude.ai/install.sh | bash'),
      s('Codex 설치', 'npm i -g @openai/codex'),
      s('Gemini CLI 설치', 'npm install -g @google/gemini-cli'),
      s('설치 확인', 'claude --version'),
      s('첫 실행, 브라우저 로그인 시작', 'claude'),
    ],
    compare: {
      head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'],
      rows: [
        ['권장 설치', 'curl -fsSL https://claude.ai/install.sh | bash', 'npm i -g @openai/codex', 'npm install -g @google/gemini-cli'],
        ['윈도우', 'irm https://claude.ai/install.ps1 | iex', 'npm i -g @openai/codex', 'npm install -g @google/gemini-cli'],
        ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', 'brew install gemini-cli'],
        ['시작', 'claude', 'codex', 'gemini'],
      ],
    },
    faq: [
      f('command not found 표시', '설치 뒤 터미널 창을 닫고 새로 열기. 그래도 같으면 설치 경로 확인.'),
      f('로그인 창이 열리지 않음', '처음 실행하면 브라우저 로그인 안내가 표시됨. 터미널에 나온 안내를 따라 브라우저에서 진행.'),
      f('권한 오류 표시', 'sudo 로 덮지 말고 npm 전역 설치 경로를 내 사용자 폴더로 설정하는 방식 권장.'),
    ],
  },
  {
    steps: [s('작업 폴더로 이동', 'cd 연습'), s('Claude Code 시작', 'claude'), s('첫 요청 입력', '이 폴더에 무엇이 있는지 알려 줘'), s('결과 확인', 'ls')],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['첫 실행', '브라우저 로그인 안내', '브라우저 로그인 안내', '브라우저 로그인 안내']] },
    faq: [f('응답이 너무 긴 경우', '요청을 더 좁혀 다시 입력. 한 번에 결과 하나만 요청.'), f('제안을 거절한 뒤', '파일 변경 없이 같은 대화가 이어짐.')],
  },
  {
    steps: [s('같은 요청 정하기', '파일 이름을 날짜순으로 정리해 줘'), s('Claude Code 시작 후 요청 입력', 'claude'), s('Codex 시작 후 요청 입력', 'codex'), s('Gemini CLI 시작 후 요청 입력', 'gemini')],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['주 설치 방식', '설치 스크립트', 'npm', 'npm'], ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', 'brew install gemini-cli']] },
    faq: [f('가장 나은 도구', '작업 종류별 차이가 큼. 같은 요청으로 세 도구를 견준 뒤 선택.'), f('한 폴더에서 세 도구 함께 사용', '가능. 파일 수정은 한 번에 한 도구만 맡기는 방식 권장.')],
  },
  {
    steps: [s('작은 요청으로 시작', 'README 만 먼저 읽어 줘'), s('변경 내용 확인', 'git diff'), s('마음에 안 드는 변경 되돌리기', 'git checkout -- README.md'), s('자주 쓰는 요청 저장', 'echo "요약해 줘" > 요청.txt')],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['변경 확인', 'git diff', 'git diff', 'git diff'], ['되돌리기', 'git checkout -- 파일', 'git checkout -- 파일', 'git checkout -- 파일']] },
    faq: [f('잘못 고친 파일 되돌리기', '작업 전 git 커밋 권장. git checkout 으로 파일 복원 가능.'), f('요청을 나누는 크기', '한 번에 결과 하나를 확인할 수 있는 크기.')],
  },
]

/** n(1~6)번 장의 본문 */
export const guideOf = (n: number): Guide | undefined => GUIDES[n - 1]

export const TOOL_NAMES = ['Claude Code', 'Codex', 'Gemini CLI'] as const

/** 오른쪽 개요 패널의 「이 장 정보」. 인덱스 0 = 첫 화면(처음 오신 분께), 1~6 = 장. */
export interface ScreenMeta {
  /** 걸리는 시간(분) */
  minutes: number
  /** 난이도 */
  level: string
  /** 세 도구(Claude Code, Codex, Gemini CLI) 순서. 「공통」 또는 「다룸」 */
  tools: [string, string, string]
}

export const SCREEN_META: ScreenMeta[] = [
  { minutes: 5, level: '입문', tools: ['공통', '공통', '공통'] }, // 시안용 값
  { minutes: 8, level: '입문', tools: ['공통', '공통', '공통'] }, // 시안용 값
  { minutes: 8, level: '입문', tools: ['다룸', '다룸', '다룸'] }, // 시안용 값
  { minutes: 10, level: '보통', tools: ['다룸', '다룸', '다룸'] }, // 시안용 값
  { minutes: 5, level: '입문', tools: ['다룸', '다룸', '다룸'] }, // 시안용 값
  { minutes: 10, level: '보통', tools: ['다룸', '다룸', '다룸'] }, // 시안용 값
  { minutes: 10, level: '보통', tools: ['다룸', '다룸', '다룸'] }, // 시안용 값
]
