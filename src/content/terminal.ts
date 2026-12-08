/** 터미널 흉내(놀이 화면): 명령 목록, 응답 문구, AI 흉내. 진짜 도구가 아니라 놀이용 흉내라 응답은 일부러 단순하게 둔다. */

/** 응답 한 줄을 이루는 조각. 문자열, 누르면 명령이 입력되는 링크, 색 입힌 글자 */
export type Rich = string | { cmd: string; label?: string } | { cls: 'ok' | 'warn' | 'dim'; text: string }
export type Line = Rich[]
/** 두 칸 줄: 왼쪽 키(링크 가능) + 오른쪽 설명 */
export interface Row {
  k: Rich[]
  d: string
}

const link = (cmd: string, label?: string): Rich => ({ cmd, label })
const ok = (text: string): Rich => ({ cls: 'ok', text })
const warn = (text: string): Rich => ({ cls: 'warn', text })
const dim = (text: string): Rich => ({ cls: 'dim', text })

export const PROMPT = '~ ❯'

export const TERMINAL_UI = {
  title: 'type-to-make 터미널',
  hintBefore: '처음이라면 아래에 ',
  hintCode: 'help',
  hintAfter: ' 를 입력해 보세요',
  hintButton: 'help 실행',
  hintButtonCmd: 'help',
  screenAria: '터미널 화면',
  inputAria: '터미널 입력, 명령을 치고 엔터',
  chipsAria: '눌러서 입력하는 명령',
  chipsLabel: '눌러 보기',
} as const

export const CHIPS = ['help', 'ls', 'open 1', 'mkdir 연습', 'claude "정리해 줘"', 'clear']

/** 탭 완성과 오타 추천에 쓰는 명령 이름 */
export const KNOWN = ['night', 'day', 'help', 'ls', 'open', 'close', 'clear', 'hello', 'whoami', 'pwd', 'date', 'echo', 'cd', 'claude', 'codex', 'gemini', 'rm', 'sudo', 'exit', 'mkdir', 'touch', 'mess', 'ui', 'play']

export const AI_TOOLS = {
  claude: { n: 'Claude Code', think: '생각 중' },
  codex: { n: 'Codex', think: '계획 세우는 중' },
  gemini: { n: 'Gemini CLI', think: '바탕화면 읽는 중' },
} as const
export type AiTool = keyof typeof AI_TOOLS

export const AI = {
  noPrompt: (tool: string, name: string): Line[] => [
    [`${name} 는 아직 설치 전이라, 여기서는 흉내만 내요. 이렇게 말을 걸어 보세요.`],
    [link(`${tool} "바탕화면 정리해 줘"`)],
    ['진짜 설치는 ', link('open 3', '3장'), ' 에서 같이 해요.'],
  ],
  thinking: (think: string) => `✻ ${think}`,
  thinkDone: (think: string) => `✻ ${think} 끝`,
  tidyAlready: (): Line[] => [['● 바탕화면을 살펴봤어요. 이미 줄이 맞춰져 있어요.'], ['다시 어지럽히려면 ', link('mess'), ' 를 쳐 보세요.']],
  tidySteps: (count: number): Line[] => [
    ['● 바탕화면 살펴보기 ', dim(`아이콘 ${count}개 확인`)],
    ['● 폴더는 위쪽, 파일은 아래쪽으로 나누기'],
    ['● 아이콘을 오른쪽 줄에 맞추기 ', dim('이동 중')],
  ],
  tidyDone: (): Line => [ok('✔ 정리 끝.'), ' 바탕화면을 보세요. 흩어졌던 아이콘이 줄을 섰어요.'],
  makeFolderLine: (): Line => ['● 폴더 만들기 ', dim('프로젝트/')],
  makeFileLine: (): Line => ['● 파일 만들기 ', dim('README.txt')],
  makeDone: (): Line => [ok('✔ 끝.'), ' 바탕화면에 새 아이콘 둘이 생겼어요.'],
  makeNames: { folder: '프로젝트', file: 'README.txt' },
  unknown: (tool: string): Line[] => [
    ['이 흉내 모드는 두 가지 말만 알아들어요.'],
    [link(`${tool} "바탕화면 정리해 줘"`)],
    [link(`${tool} "폴더 하나 만들어 줘"`)],
    ['진짜 도구는 ', link('open 3', '3장'), ' 에서 설치해요.'],
  ],
}

export const HELP = {
  intro: '쓸 수 있는 명령이에요. 눌러도 되고, 직접 쳐도 돼요.',
  commands: [
    ['help', '이 안내 다시 보기'],
    ['ls', '여섯 장 목록 보기'],
    ['open 1', '1장 열기 (1부터 6까지)'],
    ['mkdir 연습', '바탕화면에 폴더 만들기'],
    ['touch 메모.txt', '바탕화면에 파일 만들기'],
    ['claude "바탕화면 정리해 줘"', 'AI 흉내 (codex, gemini 도 돼요)'],
    ['rm 메모.txt', '만든 파일 지우기'],
    ['mess', '바탕화면 다시 어지럽히기'],
    ['clear', '화면 지우기'],
    ['night', '방 조명 끄기 (day 는 켜기)'],
    ['ui', '일반 화면으로 보기 (play 는 놀이 화면)'],
    ['close', '열린 창 모두 닫기'],
  ] as [cmd: string, desc: string][],
  /** 링크 없는 키 설명 줄 */
  keys: [
    ['숫자 키 1~6', '입력 칸이 비었을 때 누르면 해당 장 열기'],
    ['⌥ V 키', '놀이 화면과 일반 화면 바꾸기'],
    ['` 키', '터미널 앞으로 가져오기'],
  ] as [key: string, desc: string][],
}

export const LS = {
  intro: '여섯 장이 들어 있어요. 이름을 누르면 열려요.',
  mine: '내가 만든 것',
}

export const RESP = {
  openNoArg: (): Line => ['어느 장을 열지 알려 주세요. 예: ', link('open 1')],
  openOutOfRange: (arg: string): Line => [`장은 1부터 6까지예요. '${arg}' 장은 없어요. `, link('ls'), ' 로 목록을 볼 수 있어요.'],
  opened: (n: number, title: string) => `${n}장 ${title} 창을 열었어요.`,
  closedOne: (n: number) => `${n}장 창을 닫았어요.`,
  closedAll: '열린 장 창을 모두 닫았어요.',
  hello: ['안녕하세요! type-to-make 예요.', '검은 창에 글자를 치면 컴퓨터가 일하는 곳이에요. 처음부터 같이 해 봐요.'],
  whoami: 'guest (방문자)예요. 여기서는 무엇을 쳐도 컴퓨터에 아무 일도 생기지 않아요.',
  pwd: '~/type-to-make',
  cd: (): Line => ['폴더 이동은 cd 로 해요. 여기서는 ', link('open 1'), ' 처럼 장을 열어 보세요. 1장에서 자세히 알려 드려요.'],
  mkdirNeedName: (): Line => ['폴더 이름이 필요해요. 예: ', link('mkdir 연습')],
  mkdirExists: (name: string) => `'${name}' 는 이미 있어요. 다른 이름을 써 보세요.`,
  mkdirDone: (name: string) => `폴더 '${name}' 를 만들었어요. 바탕화면을 보세요!`,
  touchNeedName: (): Line => ['파일 이름이 필요해요. 예: ', link('touch 메모.txt')],
  touchExists: (name: string) => `'${name}' 는 이미 있어요.`,
  touchDone: (name: string) => `빈 파일 '${name}' 를 만들었어요. 바탕화면을 보세요!`,
  night: '방 조명을 껐어요. 이제 키 불빛만 남았어요. 독 오른쪽 스위치로도 바꿀 수 있어요.',
  day: '방 조명을 켰어요.',
  ui: '일반 화면으로 바꿀게요. 돌아오려면 위쪽 놀이 버튼이나 ⌥ V 를 눌러요.',
  play: (): Line => ['이미 놀이 화면이에요. 일반 화면은 ', link('ui'), ' 로 볼 수 있어요.'],
  mess: (): Line => ['바탕화면을 어지럽혔어요. ', link('claude "바탕화면 정리해 줘"'), ' 로 다시 치울 수 있어요.'],
  sudo: ['비밀번호는 필요 없어요. 여기는 놀이터라 누구나 관리자 놀이를 할 수 있어요.', '진짜 터미널에서는 sudo 를 칠 때 한 번 더 생각해 보면 좋아요.'],
  exit: '창은 닫지 않아요. 진짜 터미널에서는 exit 로 나갈 수 있어요.',
  rmNeedName: (): Line => ['지울 이름이 필요해요. 예: ', link('rm 연습')],
  rmChapter: (dir: string): Line => [`${dir} 는 안내서의 일부라 지울 수 없어요. 대신 `, link('mkdir 연습'), ' 으로 내 폴더를 만들어 보세요.'],
  rmMissing: (name: string): Line => [`'${name}' 는 바탕화면에 없어요. `, link('ls'), ' 로 확인해 보세요.'],
  rmApp: (name: string) => `'${name}' 는 이 놀이터의 앱이라 지울 수 없어요.`,
  rmTrashed: (name: string) => `'${name}' 를 휴지통으로 옮겼어요. 진짜 터미널의 rm 은 휴지통을 거치지 않으니 조심해야 해요.`,
  prankIntro: (): Line => [warn('rm -rf /'), ' 는 진짜 컴퓨터에서는 아주 위험한 명령이에요. 어떻게 되는지 구경만 해 봐요.'],
  prankCount: ['3…', '2…', '1…'],
  prankDone: (): Line => [ok('장난이에요.'), ' 여기서는 아무것도 지워지지 않아요. 바탕화면 아이콘도 그대로예요.'],
  unknown: (cmd: string, near?: string): Line => [`'${cmd}' 는 모르는 명령이에요. 오타여도 괜찮아요.`, ...(near ? [' 혹시 ', link(near), ' 일까요?'] : [' ', link('help'), ' 를 쳐 보세요.'])],
}

/** 처음 열릴 때 스스로 치는 인트로 */
export const INTRO_TYPED = 'hello'
export const INTRO_LINES: Line[] = [
  ['안녕하세요! type-to-make 예요.'],
  ['검은 창에 글자를 치면 컴퓨터가 일하는 곳이에요. 처음부터 같이 해 봐요.'],
  ['처음이라면 ', link('help'), ' 를 쳐 보세요. 바탕화면에 폴더도 만들 수 있어요. ', link('mkdir 연습'), ' 을 쳐 보세요.'],
]
