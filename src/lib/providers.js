// 主流 AI 服务商预设（均为 OpenAI 兼容 Chat Completions 接口）
// 按常用程度排序：选择服务商后自动填充 Base URL 与模型，用户只需填写备注和 API Key

export const PROVIDERS = [
  {
    id: 'deepseek',
    name: 'DeepSeek 深度求索',
    base: 'https://api.deepseek.com/v1',
    models: ['deepseek-chat', 'deepseek-reasoner'],
    defaultModel: 'deepseek-chat',
    note: '性价比高，中文友好',
  },
  {
    id: 'openai',
    name: 'OpenAI',
    base: 'https://api.openai.com/v1',
    models: ['gpt-4o-mini', 'gpt-4o', 'gpt-4.1-mini'],
    defaultModel: 'gpt-4o-mini',
    note: '官方接口，全球通用',
  },
  {
    id: 'moonshot',
    name: 'Moonshot Kimi',
    base: 'https://api.moonshot.cn/v1',
    models: ['kimi-k2-0711-preview', 'moonshot-v1-32k', 'moonshot-v1-8k'],
    defaultModel: 'kimi-k2-0711-preview',
    note: '长上下文能力强',
  },
  {
    id: 'zhipu',
    name: '智谱 GLM',
    base: 'https://open.bigmodel.cn/api/paas/v4',
    models: ['glm-4-plus', 'glm-4-flash', 'glm-4-air'],
    defaultModel: 'glm-4-plus',
    note: '国产，注册送体验额度',
  },
  {
    id: 'qwen',
    name: '阿里云百炼 Qwen',
    base: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    models: ['qwen-plus', 'qwen-turbo', 'qwen-max'],
    defaultModel: 'qwen-plus',
    note: '通义千问系列',
  },
  {
    id: 'volc',
    name: '火山方舟 豆包',
    base: 'https://ark.cn-beijing.volces.com/api/v3',
    models: ['doubao-seed-1-6-250615', 'doubao-pro-32k'],
    defaultModel: 'doubao-seed-1-6-250615',
    note: '模型名也可填方舟推理接入点 ID',
  },
  {
    id: 'qianfan',
    name: '百度千帆 ERNIE',
    base: 'https://qianfan.baidubce.com/v2',
    models: ['ernie-4.0-8k', 'ernie-speed-128k'],
    defaultModel: 'ernie-4.0-8k',
    note: '文心一言系列',
  },
  {
    id: 'siliconflow',
    name: '硅基流动 SiliconFlow',
    base: 'https://api.siliconflow.cn/v1',
    models: ['Qwen/Qwen2.5-7B-Instruct', 'deepseek-ai/DeepSeek-V3', 'THUDM/glm-4-9b-chat'],
    defaultModel: 'Qwen/Qwen2.5-7B-Instruct',
    note: '开源模型聚合，注册送额度',
  },
  {
    id: 'ollama',
    name: 'Ollama 本地部署',
    base: 'http://localhost:11434/v1',
    models: ['llama3.1', 'qwen2.5', 'deepseek-r1'],
    defaultModel: 'llama3.1',
    note: '本机运行，Key 可任意填写',
  },
  {
    id: 'minimax',
    name: 'MiniMax',
    base: 'https://api.minimax.chat/v1',
    models: ['MiniMax-Text-01'],
    defaultModel: 'MiniMax-Text-01',
    note: '',
  },
  {
    id: 'stepfun',
    name: '阶跃星辰 StepFun',
    base: 'https://api.stepfun.com/v1',
    models: ['step-2-16k'],
    defaultModel: 'step-2-16k',
    note: '',
  },
  {
    id: 'groq',
    name: 'Groq',
    base: 'https://api.groq.com/openai/v1',
    models: ['llama-3.3-70b-versatile'],
    defaultModel: 'llama-3.3-70b-versatile',
    note: '推理速度极快',
  },
  {
    id: 'mistral',
    name: 'Mistral',
    base: 'https://api.mistral.ai/v1',
    models: ['mistral-small-latest', 'mistral-large-latest'],
    defaultModel: 'mistral-small-latest',
    note: '',
  },
  {
    id: 'custom',
    name: '自定义接口',
    base: '',
    models: [],
    defaultModel: '',
    note: '任何 OpenAI 兼容服务，手动填写',
  },
]

// 输入面板「快速接入」直达的服务商（常用前几名）
export const QUICK_PROVIDERS = ['deepseek', 'openai', 'moonshot', 'zhipu', 'qwen', 'ollama']

export function getProvider(id) {
  return PROVIDERS.find((p) => p.id === id) || PROVIDERS[PROVIDERS.length - 1]
}

