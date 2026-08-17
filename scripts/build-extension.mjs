// Chrome 插件打包脚本：在 vite build（extension/）之后执行
// 1) 生成 manifest.json（MV3） 2) 生成 background service worker 3) 程序化绘制图标（零依赖 PNG 编码）
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync, readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const extDir = join(root, 'extension')
const iconDir = join(extDir, 'icons')

// ---------- PNG 编码（最小实现：RGBA 8bit，无外部依赖） ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c >>> 0
  }
  return t
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}

function encodePNG(size, rgba) {
  const sig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  const stride = size * 4
  const raw = Buffer.alloc((stride + 1) * size)
  for (let y = 0; y < size; y++) {
    raw[y * (stride + 1)] = 0 // filter: none
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const idat = deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, pngChunk('IHDR', ihdr), pngChunk('IDAT', idat), pngChunk('IEND', Buffer.alloc(0))])
}

// ---------- 图标绘制：圆角渐变底 + 白色菱形（对应应用 ◆ logo） ----------
const lerp = (a, b, t) => a + (b - a) * t
const clamp01 = (v) => Math.max(0, Math.min(1, v))

function drawIcon(size) {
  const rgba = Buffer.alloc(size * size * 4)
  const cx = (size - 1) / 2
  const cy = (size - 1) / 2
  const half = size / 2
  const corner = Math.max(2, size * 0.22)
  const diag = size * 0.3 // 菱形半对角线

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // 圆角矩形 SDF 抗锯齿
      const qx = Math.abs(x - cx) - (half - corner)
      const qy = Math.abs(y - cy) - (half - corner)
      const dist = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - corner
      const rectA = clamp01(0.5 - dist)

      // 对角渐变（左上 → 右下）
      const t = clamp01((x + y) / (2 * size))
      const r = Math.round(lerp(0x6c, 0x38, t))
      const g = Math.round(lerp(0x7c, 0xbd, t))
      const b = Math.round(lerp(0xff, 0xf8, t))

      // 白色菱形（曼哈顿距离 SDF）
      const md = Math.abs(x - cx) + Math.abs(y - cy)
      const diaA = clamp01(0.5 + (diag - md))

      const i = (y * size + x) * 4
      rgba[i] = Math.round(lerp(r, 255, diaA))
      rgba[i + 1] = Math.round(lerp(g, 255, diaA))
      rgba[i + 2] = Math.round(lerp(b, 255, diaA))
      rgba[i + 3] = Math.round(255 * rectA)
    }
  }
  return encodePNG(size, rgba)
}

// ---------- 主流程 ----------
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'))

mkdirSync(iconDir, { recursive: true })

// 图标
const iconPaths = {}
for (const s of [16, 48, 128]) {
  const name = `icon-${s}.png`
  writeFileSync(join(iconDir, name), drawIcon(s))
  iconPaths[s] = `icons/${name}`
}

// manifest.json（MV3）
const manifest = {
  manifest_version: 3,
  name: 'AI PPT Studio',
  version: pkg.version,
  description: '文字一键生成 PPT 演示文稿：可对接主流 AI API，支持本地规则生成与 .pptx 导出',
  icons: iconPaths,
  action: {
    default_title: '打开 AI PPT Studio',
    default_icon: iconPaths,
  },
  background: {
    service_worker: 'background.js',
  },
  // clipboardRead：配置弹框里的「一键粘贴 Key」
  permissions: ['clipboardRead'],
  // 用户可配置任意 OpenAI 兼容接口（含 http://localhost 的 Ollama），故申请全量 host 权限
  host_permissions: ['http://*/*', 'https://*/*'],
}

writeFileSync(join(extDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n')

// background service worker：点击图标 → 新标签页打开应用；安装后自动打开一次
writeFileSync(
  join(extDir, 'background.js'),
  `// AI PPT Studio —— 点击工具栏图标，在新标签页打开应用
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('index.html') })
})

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL('index.html') })
  }
})
`,
)

console.log('✅ Chrome 插件打包完成：')
console.log('   extension/manifest.json')
console.log(`   version ${manifest.version} · MV3`)
for (const s of [16, 48, 128]) console.log(`   icons/icon-${s}.png`)
console.log('   加载方式：chrome://extensions → 开发者模式 → 加载已解压的扩展程序 → 选择 extension/ 目录')
