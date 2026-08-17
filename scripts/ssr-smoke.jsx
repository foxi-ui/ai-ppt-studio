// 渲染期冒烟测试：在 Node 中真实渲染 <App />，捕获 TDZ/引用顺序等仅在运行时出现的错误
// 用法：pnpm build:ssr && node .ssr-test/ssr-smoke.js
import { renderToString } from 'react-dom/server'
import App from '../src/App.jsx'

// 浏览器 API 桩（App 的 useState 初始化器会读 localStorage）
globalThis.localStorage = {
  _d: null,
  getItem() { return this._d },
  setItem(k, v) { this._d = v },
  removeItem() { this._d = null },
}

const html = renderToString(<App />)
if (!html.includes('AI PPT Studio')) throw new Error('SSR 渲染内容异常')
console.log(`✅ 渲染冒烟通过：<App /> 成功渲染（${html.length} 字符），无 TDZ/引用顺序错误`)
