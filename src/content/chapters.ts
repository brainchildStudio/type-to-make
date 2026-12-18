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
  { n: 1, dir: '1-terminal', t: '터미널 알아보기', s: '터미널', d: '검은 창이 무엇인지, 글자로 컴퓨터를 다루는 방식을 처음부터 살펴봐요', pts: ['터미널과 쉘의 차이', '폴더 보기와 이동 (ls, cd)', '명령 한 줄이 실행되는 순서'], cat: '기초' },
  { n: 2, dir: '2-ai-cli', t: 'AI CLI 알아보기', s: 'AI CLI', d: '채팅창 대신 터미널에서 쓰는 AI 도구의 정체를 알아봐요', pts: ['Claude Code, Codex, Antigravity CLI 소개', '웹 채팅과 다른 점', 'AI가 파일을 읽고 고치는 방식'], cat: '개념' },
  { n: 3, dir: '3-install', t: '설치와 로그인', s: '설치', d: '도구를 내려받고 내 계정으로 연결하는 과정을 따라 해요', pts: ['설치 전 준비물', '도구별 설치 명령', '로그인과 설치 확인'], cat: '준비' },
  { n: 4, dir: '4-first-chat', t: '첫 대화', s: '첫 대화', d: '처음 말을 걸고 결과를 확인해요', pts: ['첫 요청 보내기', 'AI가 제안한 변경 승인과 거절', '대화 끝내기'], cat: '실습' },
  { n: 5, dir: '5-compare', t: '세 도구 비교', s: '비교', d: '같은 일을 시켰을 때 세 도구가 어떻게 다른지 견주어 봐요', pts: ['쓰는 느낌의 차이', '명령과 화면의 차이', '상황별로 고르는 기준'], cat: '비교' },
  { n: 6, dir: '6-workflow', t: '작업 방식', s: '작업', d: 'AI와 일을 나누는 습관을 익혀요', pts: ['작게 나눠 요청하기', '결과 확인과 되돌리기', '자주 쓰는 요청 문장'], cat: '활용' },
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
  /** true 면 셸이 아니라 도구 안에서 치는 줄(셸 프롬프트 대신 도구 표시) */
  inTool?: boolean
}

/** 개념 탭 소제목(Chapter.pts) 하나의 본문 */
export interface GuideSection {
  /** 카드 밑 한 줄 */
  summary: string
  paras: string[]
  example?: { cmd: string; note: string; inTool?: boolean }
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

const s = (title: string, cmd: string, why: string, inTool = false): GuideStep => ({ title, cmd, why, ...(inTool ? { inTool } : {}) })
const f = (q: string, a: string): GuideFaq => ({ q, a })

export const GUIDES: Guide[] = [
  {
    steps: [s('현재 위치 확인', 'pwd', '지금 어느 폴더에 있는지 알아야 다음 명령의 결과를 예상할 수 있어요'), s('폴더 목록 보기', 'ls', '이 폴더 안에 무엇이 있는지 눈으로 확인해요'), s('연습 폴더 만들기', 'mkdir -p 연습', '이동해 볼 폴더를 먼저 만들어요. 이미 있어도 오류 없이 넘어가요'), s('폴더 안으로 이동', 'cd 연습', '작업할 폴더 안으로 들어가 위치를 바꿔요'), s('위 폴더로 돌아가기', 'cd ..', '잘못 들어갔을 때 한 단계 위로 빠져나와요')],
    sections: [
      {
        summary: '터미널은 창, 쉘은 명령을 알아듣는 프로그램이에요',
        paras: [
          '터미널은 글자를 입력하고 결과를 보여 주는 창이에요. 흔히 보는 검은 화면이 이 창에 해당해요. 창 자체는 명령의 뜻을 알지 못해요.',
          '쉘은 창 안에서 입력된 명령을 읽고 컴퓨터에 전달하는 프로그램이에요. 맥은 보통 zsh, 윈도우는 보통 PowerShell이라는 쉘을 써요. 창이 같아도 쉘이 다르면 쓰는 명령이 조금씩 달라요.',
          '맨 앞에 보이는 표시가 프롬프트예요. 쉘이 입력을 기다리는 중이라는 신호예요. 맥의 zsh는 보통 이름@컴퓨터 ~ %로, 윈도우 PowerShell은 >로 끝나는 경로로 보여요. 이 사이트의 연습 터미널은 ~ ❯ 로 보이며, 명령을 치고 Enter를 누르면 실행돼요.',
        ],
        example: { cmd: 'echo $SHELL', note: '기본 쉘 프로그램의 경로를 보여 줘요. 맥과 리눅스 기준이에요.' },
      },
      {
        summary: '지금 있는 폴더를 보고 다른 폴더로 옮겨 가요',
        paras: [
          '터미널은 항상 어떤 폴더 안에 있어요. 이 위치가 현재 폴더예요. 폴더 안의 파일은 ls로, 현재 위치는 pwd로 확인해요.',
          'cd 뒤에 폴더 이름을 붙이면 그 폴더 안으로 이동해요. cd ..는 한 단계 위 폴더로 돌아가요. 폴더 위치를 적은 문자열이 경로이고, ~는 내 홈 폴더를 뜻하는 줄임 표기예요.',
          'AI 도구는 시작한 폴더 안의 파일을 대상으로 일해요. 그래서 도구를 켜기 전에 작업할 폴더로 먼저 이동하는 습관이 중요해요.',
        ],
        example: { cmd: 'cd ~/Desktop', note: '홈 폴더 안의 Desktop 폴더로 이동해요. 폴더 이름은 사용 환경에 따라 달라요.' },
      },
      {
        summary: '입력, Enter, 실행, 프롬프트 복귀 순서예요',
        paras: [
          '명령은 이름, 옵션, 대상 순서로 띄어 써서 이어 붙여요. ls -l 연습에서 ls는 이름, -l은 옵션, 연습은 대상이에요. 옵션은 같은 명령의 동작 방식을 바꾸는 덧붙임이에요.',
          'Enter를 누르기 전에는 아무 일도 일어나지 않아요. Enter를 누르면 쉘이 명령을 찾아 실행하고 결과를 화면에 보여 줘요. 끝나면 프롬프트가 다시 나타나요.',
          '실행 중인 명령을 멈추려면 Ctrl+C를 눌러요. 맥에서도 Command가 아니라 Control 키를 눌러요. Enter 전에 잘못 친 글자는 지우고 다시 쓰면 돼요.',
        ],
        example: { cmd: 'ls -l', note: '옵션 -l을 붙여 파일 정보를 자세히 보여 줘요.' },
      },
    ],
    compare: { head: ['동작', '맥 · 리눅스', '윈도우'], rows: [['현재 위치', 'pwd', 'pwd'], ['목록 보기', 'ls', 'ls'], ['폴더 만들기', 'mkdir -p 연습', 'mkdir 연습']] },
    faq: [f('명령을 쳤는데 반응이 없음', 'Enter를 눌렀는지 확인해 보세요. 실행이 끝나면 맨 앞 프롬프트(~ ❯)가 다시 나타나요.'), f('잘못 친 글자 지우기', 'Backspace 로 한 글자, Ctrl+U 로 한 줄 전체를 지워요.')],
  },
  {
    steps: [s('작업 폴더로 이동', 'cd 연습', 'AI 도구는 시작한 폴더 안의 파일을 대상으로 일해요. 연습 폴더는 1장에서 만들었어요'), s('Claude Code 시작 (3장 설치 뒤)', 'claude', '설치를 마친 뒤 claude를 입력하면 Claude Code 대화가 시작돼요'), s('Codex 시작 (3장 설치 뒤)', 'codex', '설치를 마친 뒤 codex를 입력하면 Codex 대화가 시작돼요'), s('Antigravity CLI 시작 (3장 설치 뒤)', 'agy', '설치를 마친 뒤 agy를 입력하면 Antigravity CLI 대화가 시작돼요')],
    sections: [
      {
        summary: '세 회사가 만든 터미널용 AI 도구예요',
        paras: [
          'Claude Code는 Anthropic, Codex는 OpenAI, Antigravity CLI는 Google이 만든 도구예요. 모두 터미널 안에서 AI와 대화하며 작업을 맡겨요.',
          '시작 명령은 각각 claude, codex, agy예요. 쓰는 방식은 비슷하고, 로그인 계정과 세부 동작이 달라요.',
          'CLI는 명령줄 도구를 뜻하는 말(command-line interface)이에요. 화면의 버튼 대신 글자로 조작하는 프로그램이라는 뜻이에요.',
        ],
        example: { cmd: 'claude', note: '설치한 뒤 작업 폴더에서 입력하면 Claude Code가 시작돼요.' },
      },
      {
        summary: '내 폴더의 파일을 직접 읽고 고쳐요',
        paras: [
          '웹 채팅은 글이나 파일을 붙여 넣어야 내용을 알 수 있어요. AI CLI는 시작한 폴더 안의 파일을 스스로 열어 읽어요.',
          '답변만 주는 데서 끝나지 않고 파일을 만들거나 고치는 일까지 제안해요. 승인한 변경은 내 폴더의 실제 파일에 남아요.',
          '변경이 실제 파일에 남으므로 제안 내용을 읽고 승인하는 단계가 중요해요. 승인 방식은 4장에서 다뤄요.',
        ],
      },
      {
        summary: '읽기, 제안, 승인, 변경 순서로 진행돼요',
        paras: [
          '요청을 보내면 AI가 필요한 파일을 찾아 읽어요. 읽은 내용을 바탕으로 어떤 파일을 어떻게 바꿀지 제안해요.',
          '세 도구 모두 파일을 바꾸거나 명령을 실행하기 전에 승인을 묻는 방식으로 쓸 수 있어요. 묻는 범위는 도구와 설정에 따라 달라져요.',
          '프로젝트 안내 파일도 읽어요. 이름은 Claude Code가 CLAUDE.md, Codex와 Antigravity CLI가 AGENTS.md예요. Antigravity CLI는 GEMINI.md도 읽어요. 작업 규칙을 이 파일에 적어 두면 대화마다 다시 설명하지 않아도 돼요.',
        ],
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Antigravity CLI'], rows: [['시작 명령', 'claude', 'codex', 'agy'], ['주 설치 방식', '설치 스크립트', '설치 스크립트', '설치 스크립트'], ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', '-']] },
    faq: [f('웹 채팅과 다른 점', '내 폴더의 파일을 직접 읽고 수정할 수 있어요. 웹 채팅은 내용을 붙여 넣어야 해요.'), f('파일을 마음대로 고치는지', '도구마다 승인 방식이 달라요. 처음에는 변경 제안을 읽고 승인하는 방식으로 쓰세요.')],
  },
  {
    steps: [
      s('Claude Code 설치', 'curl -fsSL https://claude.ai/install.sh | bash', '설치 스크립트를 내려받아 실행하면 claude 명령이 생겨요'),
      s('Codex 설치', 'curl -fsSL https://chatgpt.com/codex/install.sh | sh', '설치 스크립트를 내려받아 실행하면 codex 명령이 생겨요'),
      s('Antigravity CLI 설치', 'curl -fsSL https://antigravity.google/cli/install.sh | bash', '설치 스크립트를 내려받아 실행하면 agy 명령이 생겨요'),
      s('설치 확인', 'claude --version', '버전 숫자가 나오면 설치가 끝난 거예요'),
      s('첫 실행, 브라우저 로그인 시작', 'claude', '처음 실행할 때 로그인 안내가 나타나요'),
    ],
    sections: [
      {
        summary: '터미널, 계정, 필요하면 Node.js',
        paras: [
          '필요한 것은 터미널, 인터넷 연결, 각 도구에 로그인할 계정이에요. Claude Code는 Claude 구독(Pro 이상) 또는 Console 계정(Anthropic Console, API 사용량만큼 결제)이 있어야 하고, 무료 플랜으로는 쓸 수 없어요. Codex는 무료 요금제를 포함한 ChatGPT 계정으로, Antigravity CLI는 Google 계정으로 로그인할 수 있어요.',
          '이 가이드의 설치 명령은 세 도구 모두 설치 스크립트라서 Node.js가 필요하지 않아요. Node.js는 자바스크립트 프로그램을 실행하는 도구예요. Codex를 npm(Node.js와 함께 설치되는 프로그램 설치 도구)으로 설치할 때만 필요해요. 명령 탭 표에서 윈도우의 Codex 명령이 npm이라 이때 필요해요.',
          'Node.js 설치 여부는 node --version으로 확인해요. 버전 숫자가 나오면 설치된 거예요. 명령을 찾을 수 없다는 메시지가 나오면 nodejs.org에서 LTS 버전(오래 지원되는 안정 버전)을 설치하세요.',
        ],
        example: { cmd: 'node --version', note: 'Codex를 npm으로 설치할 때만 필요해요. 설치된 Node.js 버전을 보여 줘요.' },
      },
      {
        summary: '도구마다 설치 명령이 다르고 한 번만 실행해요',
        paras: [
          '설치는 도구를 컴퓨터에 내려받아 claude, codex, agy 같은 명령으로 쓸 수 있게 만드는 과정이에요. 프로그램마다 한 번만 하면 돼요.',
          '세 도구 모두 설치 스크립트를 내려받아 실행하는 방식을 먼저 권해요. 윈도우는 PowerShell용 명령이 따로 있어요. Codex는 npm으로도 설치할 수 있고, npm 명령의 -g는 어느 폴더에서든 명령을 쓸 수 있게 컴퓨터 전체에 설치한다는 뜻이에요.',
          'Homebrew(맥용 프로그램 설치 도구)가 있는 맥에서는 brew 명령으로도 설치할 수 있어요. 윈도우 명령을 포함한 전체 목록은 명령 탭의 「도구별 명령 차이」 표에 정리돼 있어요.',
        ],
        example: { cmd: 'curl -fsSL https://antigravity.google/cli/install.sh | bash', note: 'Antigravity CLI를 설치해요. 맥과 리눅스 기준이에요.' },
      },
      {
        summary: '버전을 확인하고 첫 실행에서 브라우저로 로그인해요',
        paras: [
          '설치가 끝나면 터미널 창을 새로 열고 claude --version 처럼 버전을 확인하세요. 숫자가 나오면 설치에 성공한 거예요. command not found가 나오면 창을 닫고 새로 연 뒤 다시 해 보세요.',
          '도구를 처음 실행하면 로그인 안내가 나와요. Claude Code는 브라우저에서 인증을 마쳐요. Codex는 Sign in with ChatGPT를 고르고, Antigravity CLI는 Google 계정으로 로그인해요.',
          'Claude Code는 로그인 정보를 저장하므로 보통 한 번만 하면 돼요. 계정을 바꾸려면 실행 중에 /login을 입력하세요.',
        ],
        example: { cmd: 'claude --version', note: '설치된 Claude Code 버전을 보여 줘요.' },
      },
    ],
    compare: {
      head: ['항목', 'Claude Code', 'Codex', 'Antigravity CLI'],
      rows: [
        ['권장 설치', 'curl -fsSL https://claude.ai/install.sh | bash', 'curl -fsSL https://chatgpt.com/codex/install.sh | sh', 'curl -fsSL https://antigravity.google/cli/install.sh | bash'],
        ['윈도우', 'irm https://claude.ai/install.ps1 | iex', 'npm i -g @openai/codex', 'irm https://antigravity.google/cli/install.ps1 | iex'],
        ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', '-'],
        ['시작', 'claude', 'codex', 'agy'],
      ],
    },
    faq: [
      f('command not found 표시', '설치 뒤 터미널 창을 닫고 새로 열어 보세요. 그래도 같으면 설치 경로를 확인하세요.'),
      f('로그인 창이 열리지 않음', '처음 실행하면 브라우저 로그인 안내가 나와요. 터미널에 나온 안내를 따라 브라우저에서 진행하세요.'),
      f('권한 오류 표시', 'npm으로 설치했다면 sudo 로 덮지 말고 npm 전역 설치 경로를 내 사용자 폴더로 설정하는 방식을 권장해요.'),
    ],
  },
  {
    steps: [s('작업 폴더로 이동', 'cd 연습', '대화를 시작할 폴더가 AI의 작업 범위가 돼요'), s('Claude Code 시작', 'claude', '대화를 시작해 요청을 받을 준비를 해요'), s('첫 요청 입력', '이 폴더에 무엇이 있는지 알려 줘', '무엇을 원하는지 한 줄로 전달해요. 이 줄은 도구 안에서 입력해요', true), s('도구 끝내기', '/exit', '도구 안에서 입력해요. 도구가 끝나면 쉘 프롬프트로 돌아와요', true), s('결과 확인', 'ls', '도구를 끝낸 뒤 ls로 폴더 내용이 AI 설명과 맞는지 대조해요')],
    sections: [
      {
        summary: '작업 폴더에서 도구를 켜고 한 줄로 요청해요',
        paras: [
          '작업할 폴더로 이동한 뒤 claude, codex, agy 중 하나를 입력하세요. 도구의 입력창이 나타나면 대화 준비가 끝난 거예요.',
          '요청은 평소 말하듯 한국어로 적고 Enter를 누르세요. 무엇을, 어느 파일에 대해, 어떤 결과를 원하는지 담으면 결과가 정확해져요.',
          '처음에는 파일을 바꾸지 않는 요청이 안전해요. 폴더 안 내용을 설명해 달라는 요청이 그 예예요.',
        ],
        example: { cmd: '이 폴더에 무엇이 있는지 알려 줘', note: '도구 안에서 입력하는 요청 문장이에요. 터미널 명령이 아니에요.', inTool: true },
      },
      {
        summary: '변경 제안을 읽고 직접 허락하거나 막아요',
        paras: [
          '파일을 바꾸는 요청이면 도구가 변경 내용을 보여 주며 진행해도 되는지 물을 수 있어요. 어느 파일의 어느 부분이 바뀌는지 먼저 읽어 보세요.',
          '승인하면 실제 파일이 바뀌어요. 거절하면 파일은 그대로이고 같은 대화가 이어지므로, 이유를 적어 다시 요청할 수 있어요.',
          '묻는 범위는 도구와 설정마다 달라요. Claude Code는 실행 중 Shift+Tab으로 권한 모드(변경마다 물을지 등 승인 방식)를 바꿀 수 있어요. 익숙해지기 전에는 묻는 방식을 유지하세요.',
        ],
      },
      {
        summary: '종료 명령을 입력하고 쉘 프롬프트가 돌아오는지 확인해요',
        paras: [
          '세 도구 모두 /exit 입력으로 끝나요. 슬래시로 시작하는 입력은 요청이 아니라 도구 자체의 명령이에요.',
          '끝나면 쉘 프롬프트가 다시 나타나요. 모양은 환경마다 달라서, 맥의 zsh는 보통 이름@컴퓨터 ~ %, 윈도우 PowerShell은 >로 끝나는 경로로 보여요. 이 사이트의 연습 터미널은 ~ ❯ 로 보여요. 도구가 바꾼 파일은 폴더에 그대로 남아요.',
        ],
        example: { cmd: '/exit', note: '세 도구 모두 도구 안에서 입력해요. 도구를 끝내고 쉘로 돌아가요.', inTool: true },
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Antigravity CLI'], rows: [['시작 명령', 'claude', 'codex', 'agy'], ['첫 실행', '브라우저 로그인 안내', '브라우저 로그인 안내', '브라우저 로그인 안내']] },
    faq: [f('응답이 너무 긴 경우', '요청을 더 좁혀 다시 입력하세요. 한 번에 결과 하나만 요청해 보세요.'), f('제안을 거절한 뒤', '파일 변경 없이 같은 대화가 이어져요.')],
  },
  {
    steps: [s('같은 요청 정하기', '이 폴더 파일을 날짜순으로 정리하는 방법을 설명해 줘', '같은 문장을 써야 도구 차이를 공정하게 비교할 수 있어요. 파일을 바꾸지 않는 요청이라 안전해요. 이 줄은 도구 안에서 입력해요', true), s('Claude Code 시작 후 요청 입력', 'claude', '첫 도구에 같은 요청을 입력해 결과를 확인해요'), s('Codex 시작 후 요청 입력', 'codex', '같은 요청을 입력해 결과를 비교해요'), s('Antigravity CLI 시작 후 요청 입력', 'agy', '마지막 도구에도 같은 요청을 입력해 결과를 비교해요')],
    sections: [
      {
        summary: '같은 요청도 도구마다 답하는 방식이 달라요',
        paras: [
          '세 도구는 모두 폴더를 읽고 파일을 고치는 같은 종류의 도구예요. 다만 쓰는 AI 모델이 달라 말투, 설명 분량, 작업 순서가 다르게 나와요.',
          '어느 쪽이 낫다고 미리 정하기 어려워요. 같은 요청을 세 도구에 차례로 넣어 보고 읽기 편한 쪽을 고르는 방식이 확실해요.',
          '모델, 요금제, 기능처럼 자주 바뀌는 항목은 각 공식 문서에서 확인하세요.',
        ],
      },
      {
        summary: '시작 명령, 설치 방식, 안내 파일 이름이 달라요',
        paras: [
          '시작 명령은 claude, codex, agy로 서로 달라요. 설치는 세 도구 모두 설치 스크립트를 주로 써요. 명령 탭의 「도구별 명령 차이」 표에서 확인하세요.',
          '프로젝트 안내 파일 이름도 Claude Code는 CLAUDE.md, Codex와 Antigravity CLI는 AGENTS.md예요. Antigravity CLI는 GEMINI.md도 읽어요. 폴더에 이 파일을 두면 도구가 작업 규칙으로 읽어요. 이름만 다르고 역할은 같아요. Claude Code와 Codex는 /init으로 안내 파일 초안을 만들 수 있어요.',
          '슬래시로 시작하는 도구 안 명령도 이름이 조금씩 달라요. Claude Code와 Antigravity CLI는 /help로 목록을 볼 수 있고, Codex는 /만 입력해도 명령 목록이 나타나요.',
        ],
      },
      {
        summary: '계정, 익숙함, 결과 만족도 순으로 골라요',
        paras: [
          '먼저 이미 가진 계정을 확인하세요. Claude 구독이 있으면 Claude Code, ChatGPT 계정이 있으면 무료 요금제여도 Codex, Google 계정이 있으면 Antigravity CLI로 바로 로그인할 수 있어요.',
          '다음으로 결과가 마음에 드는지 확인하세요. 같은 요청과 같은 폴더로 세 도구를 비교하면 판단 근거가 생겨요. 비교할 때는 한 번에 한 도구만 파일을 고치게 하세요.',
          '정답은 하나가 아니에요. 작업마다 도구를 바꿔 써도 괜찮아요.',
        ],
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Antigravity CLI'], rows: [['시작 명령', 'claude', 'codex', 'agy'], ['주 설치 방식', '설치 스크립트', '설치 스크립트', '설치 스크립트'], ['Homebrew', 'brew install --cask claude-code', 'brew install --cask codex', '-']] },
    faq: [f('가장 나은 도구', '작업 종류별 차이가 커요. 같은 요청으로 세 도구를 비교한 뒤 고르세요.'), f('한 폴더에서 세 도구 함께 사용', '가능해요. 파일 수정은 한 번에 한 도구만 맡기는 방식을 권장해요.')],
  },
  {
    steps: [
      s('연습 폴더 만들기', 'mkdir -p ~/연습', '작업 폴더를 먼저 만들어요. 이미 있어도 오류 없이 넘어가요'),
      s('작업 폴더로 이동', 'cd ~/연습', '이 폴더 안에서만 git을 시작해요. 홈 폴더에서 시작하면 홈 전체가 기록 대상이 돼요'),
      s('기록 저장소 만들기', 'git init', '이 폴더의 변경 이력을 기록하기 시작해요'),
      s('연습용 README(프로젝트 설명 파일) 만들기', 'echo "연습용 폴더" > README.md', '읽을 파일이 없으면 먼저 만들어요. >는 같은 이름의 파일이 있으면 덮어써요'),
      s('파일을 기록 대상에 올리기', 'git add .', '현재 파일 전체를 다음 커밋(기록)에 담아요'),
      s('작업 전 상태를 커밋으로 기록', 'git commit -m "시작"', '이 시점을 되돌릴 기준으로 남겨요. 처음이면 git config user.name과 user.email 설정이 먼저 필요해요'),
      s('작은 요청으로 시작', 'README 만 먼저 읽어 줘', '읽기만 하는 요청은 파일을 바꾸지 않아 안전해요. 이 줄은 도구 안에서 입력해요', true),
      s('바뀐 파일 목록 확인', 'git status', '바뀐 파일과 새로 생긴 파일의 이름을 먼저 확인해요'),
      s('변경 내용 확인', 'git diff', 'AI가 기존 파일에서 바꾼 줄을 직접 읽고 의도와 맞는지 판단해요. 새 파일은 나오지 않아요'),
      s('마음에 안 드는 변경 되돌리기', 'git restore README.md', '파일 하나를 마지막 커밋(기록) 상태로 되돌려요. 되돌린 변경은 다시 살릴 수 없으므로 git diff로 확인한 뒤 실행하세요'),
      s('자주 쓰는 요청 저장', 'echo "요약해 줘" > 요청.txt', '반복하는 요청 문장을 파일에 적어 두고 재사용해요. >는 같은 이름의 파일이 있으면 덮어써요'),
    ],
    sections: [
      {
        summary: '한 번에 결과 하나만 확인할 크기로 요청해요',
        paras: [
          '큰 요청 하나보다 작은 요청 여러 개가 결과를 확인하기 쉬워요. 한 번에 많이 바뀌면 어디서 틀어졌는지 찾기 어려워요.',
          '읽기만 하는 요청으로 시작하고, 내용을 이해한 뒤 고치는 요청으로 넘어가는 순서가 좋아요. 요청마다 원하는 결과의 모양을 한 줄로 적으면 기대와 맞추기 쉬워요.',
          '요청 하나가 끝나면 결과를 확인한 다음 새 요청을 보내요. 이 반복이 기본 리듬이에요.',
        ],
        example: { cmd: 'README 만 먼저 읽어 줘', note: 'README(프로젝트 설명 파일)를 읽기만 하는 작은 요청의 예예요. 도구 안에서 입력해요.', inTool: true },
      },
      {
        summary: 'git으로 기록하고 바뀐 내용을 보고 되돌려요',
        paras: [
          'git은 파일의 변경 이력을 기록하는 도구예요. 작업 전에 현재 상태를 커밋(기록)해 두면 나중에 바뀐 부분을 비교하고 되돌릴 수 있어요. git init으로 폴더를 기록 대상으로 만들고, git add .로 파일을 담은 뒤 git commit -m "시작"으로 기록해요.',
          '커밋 전에 git config user.name과 git config user.email로 이름과 이메일을 한 번 설정해야 해요. 맥에서 git을 처음 실행하면 명령줄 도구 설치 창이 뜰 수 있어요. 설치를 마친 뒤 같은 명령을 다시 입력하세요.',
          'git status는 바뀐 파일과 새로 생긴 파일의 목록을 먼저 보여 줘요. git diff는 기존 파일에서 바뀐 줄을 보여 주며 새 파일은 나오지 않아요. 추가된 줄과 지워진 줄을 읽고 의도한 변경인지 확인하세요.',
          '마음에 안 드는 변경은 git restore 파일이름으로 그 파일을 마지막 커밋(기록) 상태로 되돌려요. 되돌린 변경은 다시 살릴 수 없으므로 git diff로 확인한 뒤 실행하세요.',
        ],
        example: { cmd: 'git status', note: '바뀐 파일과 새 파일의 목록을 보여 줘요.' },
      },
      {
        summary: '목적, 범위, 형식을 적은 문장을 다시 써요',
        paras: [
          '반복해서 쓰는 요청은 문장으로 저장해 두면 편해요. 대상 파일, 원하는 결과 형식, 하지 말 것을 함께 적어요.',
          '요약 요청은 대상과 분량을, 설명 요청은 읽는 사람의 수준을, 수정 요청은 바꿀 범위를 적어요. 막연한 요청은 결과가 들쭉날쭉해지기 쉬워요. 대상, 분량, 형식을 적으면 원하는 결과에 가까워져요.',
          '파일에 저장해 두고 복사해 쓰거나, 프로젝트 안내 파일(CLAUDE.md 등)에 규칙으로 적어 두는 방법이 있어요.',
        ],
        example: { cmd: 'README.md 를 세 문장으로 요약해 줘', note: '대상과 분량을 함께 적은 요청의 예예요. 도구 안에서 입력해요.', inTool: true },
      },
    ],
    compare: { head: ['항목', 'Claude Code', 'Codex', 'Antigravity CLI'], rows: [['시작 명령', 'claude', 'codex', 'agy'], ['변경 목록', 'git status', 'git status', 'git status'], ['변경 확인', 'git diff', 'git diff', 'git diff'], ['되돌리기', 'git restore 파일', 'git restore 파일', 'git restore 파일']] },
    faq: [f('잘못 고친 파일 되돌리기', '작업 전에 git 커밋(기록)을 권장해요. git restore 파일이름으로 파일을 되돌릴 수 있어요. 되돌린 변경은 다시 살릴 수 없으므로 git diff로 확인한 뒤 실행하세요.'), f('요청을 나누는 크기', '한 번에 결과 하나를 확인할 수 있는 크기로 나누세요.')],
  },
]

/** n(1~6)번 장의 본문 */
export const guideOf = (n: number): Guide | undefined => GUIDES[n - 1]

export const TOOL_NAMES = ['Claude Code', 'Codex', 'Antigravity CLI'] as const

/** 공식 설치 문서와 사실 확인 날짜. 도구가 몇 달마다 바뀌므로 고칠 때 날짜도 함께 고친다. */
export const OFFICIAL_DOCS = {
  label: '공식 설치 문서',
  items: [
    { name: 'Claude Code', href: 'https://code.claude.com/docs/en/quickstart' },
    { name: 'Codex', href: 'https://learn.chatgpt.com/docs/codex/cli' },
    { name: 'Antigravity CLI', href: 'https://antigravity.google/docs/install?tab=cli' },
  ],
  checked: '사실 확인 2026-12',
} as const

/** 오른쪽 개요 패널의 「이 장 정보」. 인덱스 0 = 첫 화면(처음 오신 분께), 1~6 = 장. */
export interface ScreenMeta {
  /** 걸리는 시간(분) */
  minutes: number
  /** 난이도 */
  level: string
  /** 세 도구(Claude Code, Codex, Antigravity CLI) 순서. 「공통」 또는 「다룸」 */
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
