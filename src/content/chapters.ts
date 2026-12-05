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
  /** 그 단계를 왜 하는지 한 줄 */
  why?: string
}

/** 개념 탭 소제목(Chapter.pts) 하나의 본문 */
export interface GuideSection {
  /** 카드 밑 한 줄 */
  summary: string
  paras: string[]
  example?: { cmd: string; note: string }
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
  /** Chapter.pts 와 1:1, 같은 순서 */
  sections: GuideSection[]
  steps: GuideStep[]
  compare: GuideTable
  faq: GuideFaq[]
}

const s = (title: string, cmd: string, why: string): GuideStep => ({ title, cmd, why })
const f = (q: string, a: string): GuideFaq => ({ q, a })

export const GUIDES: Guide[] = [
  {
    steps: [s('현재 위치 확인', 'pwd', '지금 어느 폴더에 있는지 알아야 다음 명령의 결과를 예상할 수 있음'), s('폴더 목록 보기', 'ls', '이 폴더 안에 무엇이 있는지 눈으로 확인'), s('폴더 안으로 이동', 'cd 연습', '작업할 폴더 안으로 들어가 위치를 바꿈'), s('위 폴더로 돌아가기', 'cd ..', '잘못 들어갔을 때 한 단계 위로 빠져나옴')],
    sections: [
      {
        summary: '터미널은 창, 쉘은 명령을 알아듣는 프로그램',
        paras: [
          '터미널은 글자를 입력하고 결과를 보여 주는 창. 흔히 보는 검은 화면이 이 창에 해당함. 창 자체는 명령의 뜻을 알지 못함.',
          '쉘은 창 안에서 입력된 명령을 읽고 컴퓨터에 전달하는 프로그램. 맥은 보통 zsh, 윈도우는 보통 PowerShell이라는 쉘을 씀. 창이 같아도 쉘이 다르면 쓰는 명령이 조금씩 다름.',
          '맨 앞에 보이는 표시가 프롬프트. 쉘이 입력을 기다리는 중이라는 신호. 맥의 zsh는 보통 이름@컴퓨터 ~ %로, 윈도우 PowerShell은 >로 끝나는 경로로 보임. 이 사이트의 연습 터미널은 ~ ❯ 로 보이며, 명령을 치고 Enter를 누르면 실행됨.',
        ],
        example: { cmd: 'echo $SHELL', note: '기본 쉘 프로그램의 경로를 출력. 맥과 리눅스 기준.' },
      },
      {
        summary: '지금 있는 폴더를 보고 다른 폴더로 옮겨 감',
        paras: [
          '터미널은 항상 어떤 폴더 안에 있는 상태. 이 위치가 현재 폴더. 폴더 안의 파일은 ls로, 현재 위치는 pwd로 확인.',
          'cd 뒤에 폴더 이름을 붙이면 그 폴더 안으로 이동. cd ..는 한 단계 위 폴더로 돌아감. 폴더 위치를 적은 문자열이 경로이고, ~는 내 홈 폴더를 뜻하는 줄임 표기.',
          'AI 도구는 시작한 폴더 안의 파일을 대상으로 일함. 그래서 도구를 켜기 전에 작업할 폴더로 먼저 이동하는 습관이 중요함.',
        ],
        example: { cmd: 'cd ~/Desktop', note: '홈 폴더 안의 Desktop 폴더로 이동. 폴더 이름은 사용 환경에 따라 다름.' },
      },
      {
        summary: '입력, Enter, 실행, 프롬프트 복귀 순서',
        paras: [
          '명령은 이름, 옵션, 대상 순서로 띄어 써서 이어 붙임. ls -l 연습에서 ls는 이름, -l은 옵션, 연습은 대상. 옵션은 같은 명령의 동작 방식을 바꾸는 덧붙임.',
          'Enter를 누르기 전에는 아무 일도 일어나지 않음. Enter를 누르면 쉘이 명령을 찾아 실행하고 결과를 화면에 출력함. 끝나면 프롬프트가 다시 나타남.',
          '실행 중인 명령을 멈추려면 Ctrl+C. 맥에서도 Command가 아니라 Control 키를 누름. Enter 전에 잘못 친 글자는 지우고 다시 쓰면 됨.',
        ],
        example: { cmd: 'ls -l', note: '옵션 -l을 붙여 파일 정보를 자세히 표시.' },
      },
    ],
    compare: { head: ['동작', '맥 · 리눅스', '윈도우'], rows: [['현재 위치', 'pwd', 'pwd'], ['목록 보기', 'ls', 'ls'], ['폴더 만들기', 'mkdir 연습', 'mkdir 연습']] },
    faq: [f('명령을 쳤는데 반응이 없음', 'Enter 입력 여부 확인. 실행이 끝나면 맨 앞 프롬프트(~ ❯)가 다시 표시됨.'), f('잘못 친 글자 지우기', 'Backspace 로 한 글자, Ctrl+U 로 한 줄 전체 삭제.')],
  },
  {
    steps: [s('작업 폴더로 이동', 'cd 연습', 'AI 도구는 시작한 폴더 안의 파일을 대상으로 일함'), s('Claude Code 시작', 'claude', 'claude를 입력하면 Claude Code 대화가 시작됨'), s('Codex 시작', 'codex', 'codex를 입력하면 Codex 대화가 시작됨'), s('Gemini CLI 시작', 'gemini', 'gemini를 입력하면 Gemini CLI 대화가 시작됨')],
    sections: [
      {
        summary: '세 회사가 만든 터미널용 AI 도구',
        paras: [
          'Claude Code는 Anthropic, Codex는 OpenAI, Gemini CLI는 Google이 만든 도구. 모두 터미널 안에서 AI와 대화하며 작업을 맡기는 방식.',
          '시작 명령은 각각 claude, codex, gemini. 쓰는 방식은 비슷하고, 로그인 계정과 세부 동작이 다름.',
          'CLI는 명령줄 도구를 뜻하는 말(command-line interface). 화면의 버튼 대신 글자로 조작하는 프로그램이라는 의미.',
        ],
        example: { cmd: 'claude', note: '설치한 뒤 작업 폴더에서 입력하면 Claude Code가 시작됨.' },
      },
      {
        summary: '내 폴더의 파일을 직접 읽고 고침',
        paras: [
          '웹 채팅은 글이나 파일을 붙여 넣어야 내용을 알 수 있음. AI CLI는 시작한 폴더 안의 파일을 스스로 열어 읽음.',
          '답변만 주는 데서 끝나지 않고 파일을 만들거나 고치는 일까지 제안함. 승인한 변경은 내 폴더의 실제 파일에 남음.',
          '변경이 실제 파일에 남으므로 제안 내용을 읽고 승인하는 단계가 중요함. 승인 방식은 4장에서 다룸.',
        ],
      },
      {
        summary: '읽기, 제안, 승인, 변경 순서로 진행',
        paras: [
          '요청을 보내면 AI가 필요한 파일을 찾아 읽음. 읽은 내용을 바탕으로 어떤 파일을 어떻게 바꿀지 제안함.',
          '세 도구 모두 파일을 바꾸거나 명령을 실행하기 전에 승인을 묻는 방식으로 쓸 수 있음. 묻는 범위는 도구와 설정에 따라 달라짐.',
          '프로젝트 안내 파일도 읽음. 이름은 Claude Code가 CLAUDE.md, Codex가 AGENTS.md, Gemini CLI가 GEMINI.md. 작업 규칙을 이 파일에 적어 두면 대화마다 다시 설명하지 않아도 됨.',
        ],
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['주 설치 방식', '설치 스크립트', 'npm', 'npm'], ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', 'brew install gemini-cli']] },
    faq: [f('웹 채팅과 다른 점', '내 폴더의 파일을 직접 읽고 수정 가능. 웹 채팅은 내용 붙여넣기가 필요.'), f('파일을 마음대로 고치는지', '도구마다 승인 방식이 다름. 처음에는 변경 제안을 읽고 승인하는 방식으로 사용.')],
  },
  {
    steps: [
      s('준비물 확인 (npm 으로 설치할 때)', 'node --version', 'npm(Node.js에 딸린 설치 도구)으로 설치하는 도구는 Node.js가 필요하며, Gemini CLI는 20 이상'),
      s('Claude Code 설치', 'curl -fsSL https://claude.ai/install.sh | bash', '설치 스크립트를 내려받아 실행하면 claude 명령이 생김'),
      s('Codex 설치', 'npm i -g @openai/codex', 'npm의 전역 설치로 codex 명령이 생김'),
      s('Gemini CLI 설치', 'npm install -g @google/gemini-cli', 'npm의 전역 설치로 gemini 명령이 생김'),
      s('설치 확인', 'claude --version', '버전 숫자가 나오면 설치가 끝난 상태'),
      s('첫 실행, 브라우저 로그인 시작', 'claude', '처음 실행할 때 로그인 안내가 나타남'),
    ],
    sections: [
      {
        summary: '터미널, 계정, 필요하면 Node.js',
        paras: [
          '필요한 것은 터미널, 인터넷 연결, 각 도구에 로그인할 계정. Claude Code는 Claude 구독 또는 Console 계정(Anthropic Console, API 사용량만큼 결제), Codex는 ChatGPT 계정, Gemini CLI는 Google 계정으로 로그인할 수 있음.',
          'Node.js는 자바스크립트 프로그램을 실행하는 도구. Codex와 Gemini CLI를 npm으로 설치할 때 필요함. npm은 Node.js와 함께 설치되는 프로그램 설치 도구. Claude Code의 설치 스크립트 방식에는 필요하지 않음.',
          'Node.js 설치 여부는 node --version으로 확인. 버전 숫자가 나오면 설치된 상태이고, Gemini CLI는 Node.js 20 이상이 필요함. 버전이 낮거나 명령을 찾을 수 없다는 메시지가 나오면 nodejs.org에서 LTS 버전(오래 지원되는 안정 버전)을 설치.',
        ],
        example: { cmd: 'node --version', note: '설치된 Node.js 버전을 출력.' },
      },
      {
        summary: '도구마다 설치 명령이 다르고 한 번만 실행',
        paras: [
          '설치는 도구를 컴퓨터에 내려받아 claude, codex, gemini 같은 명령으로 쓸 수 있게 만드는 과정. 프로그램마다 한 번만 하면 됨.',
          'Claude Code는 설치 스크립트를 내려받아 실행하는 방식이 권장됨. Codex와 Gemini CLI는 이 가이드에서 npm을 사용함. -g는 전역 설치 옵션으로, 어느 폴더에서든 명령을 쓸 수 있게 컴퓨터 전체에 설치한다는 뜻.',
          'Homebrew(맥용 프로그램 설치 도구)가 있는 맥에서는 brew 명령으로도 설치할 수 있음. 윈도우 명령을 포함한 전체 목록은 명령 탭의 「도구별 명령 차이」 표에 정리됨.',
        ],
        example: { cmd: 'npm install -g @google/gemini-cli', note: 'Gemini CLI를 전역 설치.' },
      },
      {
        summary: '버전 확인 뒤 첫 실행에서 브라우저 로그인',
        paras: [
          '설치가 끝나면 터미널 창을 새로 열고 claude --version 처럼 버전을 확인. 숫자가 나오면 설치 성공. command not found가 나오면 창을 닫고 새로 연 뒤 다시 시도.',
          '도구를 처음 실행하면 로그인 안내가 나옴. Claude Code는 브라우저에서 인증을 마침. Codex는 Sign in with ChatGPT를 고르고, Gemini CLI는 Sign in with Google 방식을 고를 수 있음.',
          'Claude Code는 로그인 정보를 저장하므로 보통 한 번만 하면 됨. 계정을 바꾸려면 실행 중에 /login을 입력.',
        ],
        example: { cmd: 'claude --version', note: '설치된 Claude Code 버전을 출력.' },
      },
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
    steps: [s('작업 폴더로 이동', 'cd 연습', '대화를 시작할 폴더가 AI의 작업 범위가 됨'), s('Claude Code 시작', 'claude', '대화를 시작해 요청을 받을 준비를 함'), s('첫 요청 입력', '이 폴더에 무엇이 있는지 알려 줘', '무엇을 원하는지 한 줄로 전달함. 이 줄은 도구 안에서 입력'), s('결과 확인', 'ls', '도구를 끝낸 뒤 ls로 폴더 내용이 AI 설명과 맞는지 대조')],
    sections: [
      {
        summary: '작업 폴더에서 도구를 켜고 한 줄로 요청',
        paras: [
          '작업할 폴더로 이동한 뒤 claude, codex, gemini 중 하나를 입력. 도구의 입력창이 나타나면 대화 준비 완료.',
          '요청은 평소 말하듯 한국어로 적고 Enter. 무엇을, 어느 파일에 대해, 어떤 결과를 원하는지 담으면 결과가 정확해짐.',
          '처음에는 파일을 바꾸지 않는 요청이 안전함. 폴더 안 내용을 설명해 달라는 요청이 그 예.',
        ],
        example: { cmd: '이 폴더에 무엇이 있는지 알려 줘', note: '도구 안에서 입력하는 요청 문장. 터미널 명령이 아님.' },
      },
      {
        summary: '변경 제안을 읽고 직접 허락하거나 막음',
        paras: [
          '파일을 바꾸는 요청이면 도구가 변경 내용을 보여 주며 진행해도 되는지 물을 수 있음. 어느 파일의 어느 부분이 바뀌는지 먼저 읽기.',
          '승인하면 실제 파일이 바뀜. 거절하면 파일은 그대로이고 같은 대화가 이어지므로, 이유를 적어 다시 요청할 수 있음.',
          '묻는 범위는 도구와 설정마다 다름. Claude Code는 실행 중 Shift+Tab으로 권한 모드(변경마다 물을지 등 승인 방식)를 바꿀 수 있음. 익숙해지기 전에는 묻는 방식을 유지.',
        ],
      },
      {
        summary: '종료 명령 입력 뒤 쉘 프롬프트 복귀 확인',
        paras: [
          '세 도구 모두 /exit 입력으로 끝남. Gemini CLI는 /quit도 같은 역할. 슬래시로 시작하는 입력은 요청이 아니라 도구 자체의 명령.',
          '끝나면 쉘 프롬프트가 다시 나타남. 모양은 환경마다 달라서, 맥의 zsh는 보통 이름@컴퓨터 ~ %, 윈도우 PowerShell은 >로 끝나는 경로로 보임. 이 사이트의 연습 터미널은 ~ ❯ 로 보임. 도구가 바꾼 파일은 폴더에 그대로 남음.',
        ],
        example: { cmd: '/exit', note: '세 도구 모두 도구 안에서 입력. 도구를 종료하고 쉘로 돌아감.' },
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['첫 실행', '브라우저 로그인 안내', '브라우저 로그인 안내', '브라우저 로그인 안내']] },
    faq: [f('응답이 너무 긴 경우', '요청을 더 좁혀 다시 입력. 한 번에 결과 하나만 요청.'), f('제안을 거절한 뒤', '파일 변경 없이 같은 대화가 이어짐.')],
  },
  {
    steps: [s('같은 요청 정하기', '이 폴더 파일을 날짜순으로 정리하는 방법을 설명해 줘', '같은 문장을 써야 도구 차이를 공정하게 비교할 수 있음. 파일을 바꾸지 않는 요청이라 안전함'), s('Claude Code 시작 후 요청 입력', 'claude', '첫 도구에 같은 요청을 입력해 결과를 확인'), s('Codex 시작 후 요청 입력', 'codex', '같은 요청을 입력해 결과를 비교'), s('Gemini CLI 시작 후 요청 입력', 'gemini', '마지막 도구에도 같은 요청을 입력해 결과를 비교')],
    sections: [
      {
        summary: '같은 요청도 도구마다 답의 방식이 다름',
        paras: [
          '세 도구는 모두 폴더를 읽고 파일을 고치는 같은 종류의 도구. 다만 쓰는 AI 모델이 달라 말투, 설명 분량, 작업 순서가 다르게 나옴.',
          '어느 쪽이 낫다고 미리 정하기 어려움. 같은 요청을 세 도구에 차례로 넣어 보고 읽기 편한 쪽을 고르는 방식이 확실함.',
          '모델, 요금제, 기능처럼 자주 바뀌는 항목은 각 공식 문서에서 확인.',
        ],
      },
      {
        summary: '시작 명령, 설치 방식, 안내 파일 이름이 다름',
        paras: [
          '시작 명령은 claude, codex, gemini로 서로 다름. 설치는 Claude Code가 설치 스크립트, 나머지 둘이 npm을 주로 씀. 명령 탭의 「도구별 명령 차이」 표에서 확인.',
          '프로젝트 안내 파일 이름도 Claude Code는 CLAUDE.md, Codex는 AGENTS.md, Gemini CLI는 GEMINI.md. 폴더에 이 파일을 두면 도구가 작업 규칙으로 읽음. 이름만 다르고 역할은 같음. 세 도구 모두 /init으로 안내 파일 초안을 만들 수 있음.',
          '슬래시로 시작하는 도구 안 명령도 이름이 조금씩 다름. Claude Code와 Gemini CLI는 /help로 목록을 볼 수 있고, Codex는 /만 입력해도 명령 목록이 나타남.',
        ],
      },
      {
        summary: '계정, 익숙함, 결과 만족도 순으로 고름',
        paras: [
          '먼저 이미 가진 계정을 확인. Claude 구독이 있으면 Claude Code, ChatGPT 유료 요금제가 있으면 Codex, Google 계정이 있으면 Gemini CLI로 바로 로그인할 수 있음.',
          '다음으로 결과가 마음에 드는지 확인. 같은 요청과 같은 폴더로 세 도구를 비교하면 판단 근거가 생김. 비교할 때는 한 번에 한 도구만 파일을 고치게 하기.',
          '정답은 하나가 아님. 작업마다 도구를 바꿔 써도 문제 없음.',
        ],
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['주 설치 방식', '설치 스크립트', 'npm', 'npm'], ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', 'brew install gemini-cli']] },
    faq: [f('가장 나은 도구', '작업 종류별 차이가 큼. 같은 요청으로 세 도구를 비교한 뒤 선택.'), f('한 폴더에서 세 도구 함께 사용', '가능. 파일 수정은 한 번에 한 도구만 맡기는 방식 권장.')],
  },
  {
    steps: [
      s('기록 저장소 만들기', 'git init', '이 폴더의 변경 이력을 기록하기 시작함'),
      s('연습용 README(프로젝트 설명 파일) 만들기', 'echo "연습용 폴더" > README.md', '읽을 파일이 없으면 먼저 만듦. >는 같은 이름의 파일이 있으면 덮어씀'),
      s('파일을 기록 대상에 올리기', 'git add .', '현재 파일 전체를 다음 커밋(기록)에 담음'),
      s('작업 전 상태를 커밋으로 기록', 'git commit -m "시작"', '이 시점을 되돌릴 기준으로 남김. 처음이면 git config user.name과 user.email 설정이 먼저 필요함'),
      s('작은 요청으로 시작', 'README 만 먼저 읽어 줘', '읽기만 하는 요청은 파일을 바꾸지 않아 안전함. 이 줄은 도구 안에서 입력'),
      s('바뀐 파일 목록 확인', 'git status', '바뀐 파일과 새로 생긴 파일의 이름을 먼저 확인'),
      s('변경 내용 확인', 'git diff', 'AI가 기존 파일에서 바꾼 줄을 직접 읽고 의도와 맞는지 판단. 새 파일은 나오지 않음'),
      s('마음에 안 드는 변경 되돌리기', 'git restore README.md', '파일 하나를 마지막 커밋(기록) 상태로 되돌림. 되돌린 변경은 다시 살릴 수 없으므로 git diff로 확인한 뒤 실행'),
      s('자주 쓰는 요청 저장', 'echo "요약해 줘" > 요청.txt', '반복하는 요청 문장을 파일에 적어 두고 재사용. >는 같은 이름의 파일이 있으면 덮어씀'),
    ],
    sections: [
      {
        summary: '한 번에 결과 하나만 확인할 크기로 요청',
        paras: [
          '큰 요청 하나보다 작은 요청 여러 개가 결과를 확인하기 쉬움. 한 번에 많이 바뀌면 어디서 틀어졌는지 찾기 어려움.',
          '읽기만 하는 요청으로 시작하고, 내용을 이해한 뒤 고치는 요청으로 넘어가는 순서가 좋음. 요청마다 원하는 결과의 모양을 한 줄로 적으면 기대와 맞추기 쉬움.',
          '요청 하나가 끝나면 결과를 확인한 다음 새 요청을 보냄. 이 반복이 기본 리듬.',
        ],
        example: { cmd: 'README 만 먼저 읽어 줘', note: 'README(프로젝트 설명 파일)를 읽기만 하는 작은 요청의 예.' },
      },
      {
        summary: 'git으로 기록하고 바뀐 내용을 보고 복원',
        paras: [
          'git은 파일의 변경 이력을 기록하는 도구. 작업 전에 현재 상태를 커밋(기록)해 두면 나중에 바뀐 부분을 비교하고 되돌릴 수 있음. git init으로 폴더를 기록 대상으로 만들고, git add .로 파일을 담은 뒤 git commit -m "시작"으로 기록.',
          '커밋 전에 git config user.name과 git config user.email로 이름과 이메일을 한 번 설정해야 함. 맥에서 git을 처음 실행하면 명령줄 도구 설치 창이 뜰 수 있음. 설치를 마친 뒤 같은 명령을 다시 입력.',
          'git status는 바뀐 파일과 새로 생긴 파일의 목록을 먼저 보여 줌. git diff는 기존 파일에서 바뀐 줄을 보여 주며 새 파일은 나오지 않음. 추가된 줄과 지워진 줄을 읽고 의도한 변경인지 확인.',
          '마음에 안 드는 변경은 git restore 파일이름으로 그 파일을 마지막 커밋(기록) 상태로 되돌림. 되돌린 변경은 다시 살릴 수 없으므로 git diff로 확인한 뒤 실행.',
        ],
        example: { cmd: 'git status', note: '바뀐 파일과 새 파일의 목록을 표시.' },
      },
      {
        summary: '목적, 범위, 형식을 적은 문장을 재사용',
        paras: [
          '반복해서 쓰는 요청은 문장으로 저장해 두면 편함. 대상 파일, 원하는 결과 형식, 하지 말 것을 함께 적음.',
          '요약 요청은 대상과 분량을, 설명 요청은 읽는 사람의 수준을, 수정 요청은 바꿀 범위를 적음. 막연한 요청은 결과가 들쭉날쭉해지기 쉬움. 대상, 분량, 형식을 적으면 원하는 결과에 가까워짐.',
          '파일에 저장해 두고 복사해 쓰거나, 프로젝트 안내 파일(CLAUDE.md 등)에 규칙으로 적어 두는 방법이 있음.',
        ],
        example: { cmd: 'README.md 를 세 문장으로 요약해 줘', note: '대상과 분량을 함께 적은 요청의 예.' },
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Gemini CLI'], rows: [['시작 명령', 'claude', 'codex', 'gemini'], ['변경 목록', 'git status', 'git status', 'git status'], ['변경 확인', 'git diff', 'git diff', 'git diff'], ['되돌리기', 'git restore 파일', 'git restore 파일', 'git restore 파일']] },
    faq: [f('잘못 고친 파일 되돌리기', '작업 전 git 커밋(기록) 권장. git restore 파일이름으로 파일 복원 가능. 되돌린 변경은 다시 살릴 수 없으므로 git diff 확인 뒤 실행.'), f('요청을 나누는 크기', '한 번에 결과 하나를 확인할 수 있는 크기.')],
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
  // 걸리는 시간 = 본문 읽기(약 400자/분) + 명령 단계마다 1~2분. 설치는 내려받기·로그인 몫을 더함.
  { minutes: 5, level: '입문', tools: ['공통', '공통', '공통'] },
  { minutes: 5, level: '입문', tools: ['공통', '공통', '공통'] },
  { minutes: 5, level: '입문', tools: ['다룸', '다룸', '다룸'] },
  { minutes: 15, level: '보통', tools: ['다룸', '다룸', '다룸'] },
  { minutes: 10, level: '입문', tools: ['다룸', '다룸', '다룸'] },
  { minutes: 15, level: '보통', tools: ['다룸', '다룸', '다룸'] },
  { minutes: 15, level: '보통', tools: ['다룸', '다룸', '다룸'] },
]
