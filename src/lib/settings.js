// AI 接口配置的数据模型与持久化
// settings = { activeId, configs: [ { id, name, provider, apiBase, apiKey, model, temperature } ] }

import { getProvider } from './providers.js'

export const LS_SETTINGS = 'ai-ppt-studio:settings'

export function makeConfig(partial = {}) {
  return {
    id: `cfg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    name: '新配置',
    provider: 'custom',
    apiBase: 'https://api.openai.com/v1',
    apiKey: '',
    model: '',
    temperature: 0.7,
    ...partial,
  }
}

export function defaultSettings() {
  return {
    activeId: 'default',
    configs: [makeConfig({ id: 'default', name: '默认配置', provider: 'openai', model: 'gpt-4o-mini' })],
  }
}

// 读取并迁移旧版 localStorage 结构（旧结构为平铺的 apiBase/apiKey/model/temperature）
export function loadSettings() {
  try {
    const raw = JSON.parse(localStorage.getItem(LS_SETTINGS) || 'null')
    if (!raw) return defaultSettings()

    // 旧结构迁移
    if (raw.configs === undefined && typeof raw.apiBase === 'string') {
      return {
        activeId: 'default',
        configs: [
          makeConfig({
            id: 'default',
            name: '默认配置',
            provider: 'custom',
            apiBase: raw.apiBase,
            apiKey: raw.apiKey || '',
            model: raw.model || '',
            temperature: raw.temperature ?? 0.7,
          }),
        ],
      }
    }

    if (Array.isArray(raw.configs)) {
      const configs = raw.configs.map((c) => makeConfig(c))
      const activeId = configs.some((c) => c.id === raw.activeId) ? raw.activeId : configs[0]?.id
      return { activeId, configs }
    }
    return defaultSettings()
  } catch {
    return defaultSettings()
  }
}

export function saveSettings(settings) {
  try {
    localStorage.setItem(LS_SETTINGS, JSON.stringify(settings))
  } catch {
    // 存储不可用时静默失败
  }
}

export function activeConfig(settings) {
  const list = settings?.configs || []
  return list.find((c) => c.id === settings.activeId) || list[0] || null
}

// Key 掩码展示：sk-abc...1234
export function maskKey(key) {
  if (!key) return '未填写'
  if (key.length <= 8) return '••••'
  return `${key.slice(0, 3)}••••${key.slice(-4)}`
}

export function providerLabel(config) {
  return getProvider(config?.provider || 'custom').name
}
