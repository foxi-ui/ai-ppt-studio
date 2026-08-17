// 验证 settings 迁移与 providers 预设完整性
import { loadSettings, makeConfig, activeConfig, maskKey, providerLabel } from './src/lib/settings.js'
import { PROVIDERS, getProvider } from './src/lib/providers.js'

// 1. providers 预设：每个非 custom 服务商都有 base 与默认模型
const bad = PROVIDERS.filter((p) => p.id !== 'custom' && (!p.base || !p.defaultModel))
console.log('服务商预设数:', PROVIDERS.length, bad.length ? `❌ 缺字段: ${bad.map((b) => b.id)}` : '✅ 全部完整')

// 2. 旧结构迁移
const old = { apiBase: 'https://api.deepseek.com/v1', apiKey: 'sk-test', model: 'deepseek-chat', temperature: 0.5 }
globalThis.localStorage = {
  _d: JSON.stringify(old),
  getItem(k) { return this._d },
  setItem(k, v) { this._d = v },
  removeItem(k) { this._d = null },
}
const migrated = loadSettings()
console.log('旧结构迁移:', migrated.configs.length === 1 && migrated.configs[0].apiBase === 'https://api.deepseek.com/v1' ? '✅' : '❌', 'active=', migrated.activeId)
console.log('activeConfig:', activeConfig(migrated)?.model, '| provider:', providerLabel(activeConfig(migrated)))
console.log('maskKey:', maskKey('sk-abcdef1234567890'))

// 3. 新结构读取
globalThis.localStorage._d = JSON.stringify({
  activeId: 'b',
  configs: [
    makeConfig({ id: 'a', name: 'A', provider: 'openai' }),
    makeConfig({ id: 'b', name: 'B', provider: 'deepseek', apiKey: 'sk-b' }),
  ],
})
const fresh = loadSettings()
console.log('新结构读取:', fresh.configs.length === 2 && activeConfig(fresh).name === 'B' ? '✅' : '❌')

// 4. 预设应用
const p = getProvider('zhipu')
console.log('智谱预设:', p.base, '/', p.defaultModel)
