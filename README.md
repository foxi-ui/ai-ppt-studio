# AI PPT Studio · 文字一键生成 PPT

基于 **React + Vite** 的网页工具：粘贴一段文字或 Markdown 大纲，即可自动排版为一份可编辑、可预览、可导出的演示文稿（.pptx）。可对接任意 **OpenAI 兼容** 的 AI API（OpenAI / DeepSeek / Moonshot / 智谱 GLM / Ollama 等），未配置 API 时也有内置的本地规则引擎兜底。

## 功能特性

- ✨ **AI 一键生成**：调用 Chat Completions 接口，将文字整理为结构化幻灯片大纲（封面 / 内容要点 / 章节页 / 双栏对比 / 金句引用 / 结尾页）
- ⚡ **10 秒快速配置**：常用服务商一键直达，选服务商自动填好接口与模型，粘贴 Key 回车即保存启用
- 🛠 **本地生成兜底**：不配置任何 API 也能用，内置规则引擎按标题 / 列表 / 段落自动拆分
- 🎨 **6 套主题**：深海蓝 / 极简白 / 自然绿 / 暖阳橙 / 墨黑 / 幻紫，网页预览与 PPTX 导出同源配色
- 📝 **逐页编辑**：修改标题、要点、双栏内容、金句、演讲者备注；增删、复制、排序页面
- 🖱 **选中后编辑**（PowerPoint 风格）：画布上单击文字选中（左侧表单联动高亮），双击就地编辑，Delete 删除选中要点，Enter/Esc 提交或取消
- 📐 **排版工具栏**（参考微软 PowerPoint）：逐页调整标题/正文字号、行距、要点间距、标题/正文/强调色，支持「重置」与「应用到全部」，预览与 PPTX 导出所见即所得
- 🖥 **实时预览**：16:9 大图预览 + 缩略图胶片条 + 全屏放映模式（←/→ 翻页，Esc 退出）
- 📥 **一键导出**：浏览器端直接生成标准 .pptx 文件（含演讲者备注）
- 💾 **本地持久化**：API 设置与演示文稿草稿自动保存在浏览器 localStorage

## 快速开始

```bash
cd ai-ppt-studio
npm install          # 若 ~/.npm 权限异常，可用 npm install --cache ./.npm-cache
npm run dev          # 开发模式，浏览器打开 http://localhost:5173
```

也可以使用 pnpm（`pnpm-lock.yaml` 已纳入版本管理，esbuild 构建脚本已在 `pnpm-workspace.yaml` 放行）：

```bash
pnpm install
pnpm dev             # 同样打开 http://localhost:5173
```

生产构建：

```bash
npm run build        # 输出到 dist/
npm run preview      # 本地预览构建产物
```

## 使用流程

1. **粘贴文字**：支持纯文本、Markdown 大纲（`#` 标题、`-` 列表项）、会议纪要等任意文字。
2. **（可选）配置 AI 接口，最快 10 秒**：
   - **⚡ 快速接入**：输入面板上的常用服务商直达按钮（DeepSeek / OpenAI / Kimi / GLM / Qwen / Ollama），点一下弹出配置框并自动聚焦 Key 输入框；
   - **选服务商自动填好一切**：内置 13 个主流预设（另含「自定义接口」），接口地址与默认模型自动填充，只需填**备注**（默认已按服务商填好）和 **API Key**；
   - **回车即保存并启用**：粘贴 Key 后直接按回车（或点「✓ 保存并启用」），立即生效并关闭弹框；支持一键 📋 粘贴剪贴板；
   - 可保存**多个配置**随时「启用」切换，支持「连接测试」；未配置 Key 时点「✨ AI 生成 PPT」会自动弹出配置框引导。
3. **生成**：点「✨ AI 生成 PPT」走 AI；点「本地生成（无需 API）」走内置规则引擎。
4. **编辑与预览**：右侧实时预览，左侧「编辑」页签逐页调整内容、布局与备注。
5. **导出**：右上角「⬇ 导出 PPTX」下载 .pptx 文件，用 PowerPoint / WPS / Keynote 打开。

## 项目结构

```
ai-ppt-studio/
├── index.html
├── vite.config.js
├── package.json
└── src/
    ├── main.jsx                 # 入口
    ├── App.jsx                  # 应用编排（状态 / 生成 / 导出 / 放映）
    ├── styles.css               # 全部样式
    ├── lib/
    │   ├── ai.js                # OpenAI 兼容客户端 + JSON 鲁棒解析 + 数据规整
    │   ├── fallback.js          # 本地规则生成引擎（无 API 兜底）
    │   ├── themes.js            # 主题色板 / 布局定义 / 画布尺寸
    │   ├── styles.js            # 逐页排版模型（字号/行距/间距/颜色，预览与导出共用）
    │   ├── providers.js         # 主流 AI 服务商预设（接口地址 + 默认模型）
    │   ├── settings.js          # API 配置数据模型 / 持久化 / 旧结构迁移
    │   └── exportPptx.js        # pptxgenjs 导出
    ├── components/
    │   ├── InputPanel.jsx       # 文字输入 + 生成按钮
    │   ├── SettingsModal.jsx    # AI 接口配置弹框（服务商预设 + 多配置管理）
    │   ├── FormatToolbar.jsx    # 排版工具栏（字号/行距/间距/颜色）
    │   ├── Editor.jsx           # 单页编辑器
    │   ├── Preview.jsx          # 大图预览 + 胶片条
    │   └── SlideView.jsx        # 960x540 幻灯片渲染器
    └── hooks/
        └── useScale.js          # 预览缩放
```

## AI 输出协议

AI 生成结果约定为如下 JSON（`SYSTEM_PROMPT` 会要求模型严格遵守）：

```json
{
  "title": "演示总标题",
  "slides": [
    { "layout": "title", "title": "封面标题", "subtitle": "副标题" },
    { "layout": "content", "title": "要点页", "bullets": ["要点1", "要点2"] },
    { "layout": "twoColumn", "title": "对比", "bullets": ["旧"], "right": ["新"] },
    { "layout": "quote", "quote": "金句", "author": "出处" },
    { "layout": "closing", "title": "谢谢观看" }
  ]
}
```

即使模型输出格式不规范（代码块围栏、多余文字、纯数组等），解析器也会尽力提取。

## 注意事项

- API Key 仅保存在浏览器本地（localStorage），只发送到你填写的 Base URL，请确保服务支持浏览器跨域（CORS）。
- 若你的服务在浏览器跨域被拦截，可在本地起一个代理转发，或使用支持 CORS 的服务商。
- 导出使用 [pptxgenjs](https://gitbrent.github.io/PptxGenJS/)，纯浏览器端生成，无需后端。

## Chrome 插件打包

应用可一键打包成 Chrome 扩展程序（Manifest V3），点击工具栏图标即可在新标签页打开完整应用：

```bash
npm run build:ext        # 输出到 extension/ 目录（已 gitignore）
```

**安装**：打开 `chrome://extensions` → 开启「开发者模式」→「加载已解压的扩展程序」→ 选择 `extension/` 目录。

**插件行为**：
- 点击工具栏图标 → 新标签页打开应用；安装后首次自动打开一次
- `host_permissions: ["http://*/*", "https://*/*"]`：因为你可能配置任意 AI 服务商（含 `http://localhost:11434` 的 Ollama），安装时会提示「读取和更改所有网站的数据」，这是 AI 请求所需
- `clipboardRead` 权限：支撑配置弹框里的「一键粘贴 Key」
- 配置与草稿仍保存在插件独立的 localStorage 中

**重新打包**：改完代码后重跑 `npm run build:ext`，再到 `chrome://extensions` 点该插件上的「刷新」即可。

## 测试

```bash
node test-smoke.mjs     # 本地生成引擎 + AI JSON 解析冒烟测试
node test-export.mjs    # PPTX 导出冒烟测试（含排版覆盖，生成 smoke-test.pptx）
node test-settings.mjs  # 配置模型迁移 + 服务商预设完整性测试
node test-styles.mjs    # 排版样式模型（默认值/覆盖/非法回退/sanitize）测试
```

## 文档

- `docs/local-generation-improvement-plan.md` — 本地生成引擎改进方案（Intl.Segmenter 分句 / markdown-it 解析 / TextRank 关键句抽取 / 本地小模型），待实施参考
