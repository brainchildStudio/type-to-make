import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// 오프라인용 서비스 워커: 빌드 결과 파일 목록을 넣어 dist/sw.js 로 낸다
function serviceWorker(): Plugin {
  return {
    name: 'ttm-sw',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = ['/', '/index.html', '/manifest.webmanifest', '/favicon.svg', '/favicon-16.png',
        '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png',
        ...Object.keys(bundle).filter((f) => f !== 'index.html').map((f) => '/' + f)]
      const version = createHash('sha1').update(files.join('|')).digest('hex').slice(0, 10)
      const src = readFileSync(new URL('./src/sw-template.js', import.meta.url), 'utf8')
        .replace('__PRECACHE__', JSON.stringify(files))
        .replace('__VERSION__', version)
      this.emitFile({ type: 'asset', fileName: 'sw.js', source: src })
    },
  }
}

export default defineConfig({
  plugins: [react(), serviceWorker()],
})
