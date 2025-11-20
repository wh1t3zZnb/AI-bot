import { AIProvider, AIModel } from '../types/aiProviders'

export const defaultProviders: AIProvider[] = [
  {
    id: 'openai',
    name: 'OpenAI',
    type: 'openai',
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    models: [
      { id: 'gpt-4o', name: 'GPT-4o', type: 'chat', maxTokens: 4096, supportsVision: true, supportsSystemPrompt: true },
      { id: 'gpt-4o-mini', name: 'GPT-4o Mini', type: 'chat', maxTokens: 16384, supportsVision: true, supportsSystemPrompt: true },
      { id: 'gpt-4', name: 'GPT-4', type: 'chat', maxTokens: 8192, supportsSystemPrompt: true },
      { id: 'gpt-3.5-turbo', name: 'GPT-3.5 Turbo', type: 'chat', maxTokens: 4096, supportsSystemPrompt: true },
      { id: 'dall-e-3', name: 'DALL-E 3', type: 'image' },
      { id: 'dall-e-2', name: 'DALL-E 2', type: 'image' }
    ],
    supportsChat: true,
    supportsImageGeneration: true,
    supportsImageToPrompt: false,
    supportsVideoGeneration: false
  },
  {
    id: 'gemini',
    name: 'Google Gemini',
    type: 'gemini',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    apiKey: '',
    models: [
      { id: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', type: 'chat', maxTokens: 8192, supportsVision: true, supportsSystemPrompt: true },
      { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', type: 'chat', maxTokens: 8192, supportsVision: true, supportsSystemPrompt: true },
      { id: 'gemini-pro', name: 'Gemini Pro', type: 'chat', maxTokens: 30720, supportsSystemPrompt: true },
      { id: 'gemini-pro-vision', name: 'Gemini Pro Vision', type: 'vision', maxTokens: 12288, supportsVision: true }
    ],
    supportsChat: true,
    supportsImageGeneration: false,
    supportsImageToPrompt: true,
    supportsVideoGeneration: false
  },
  {
    id: 'deepseek',
    name: 'DeepSeek',
    type: 'deepseek',
    baseUrl: 'https://api.deepseek.com/v1',
    apiKey: '',
    models: [
      { id: 'deepseek-chat', name: 'DeepSeek Chat', type: 'chat', maxTokens: 4096, supportsSystemPrompt: true },
      { id: 'deepseek-coder', name: 'DeepSeek Coder', type: 'chat', maxTokens: 4096, supportsSystemPrompt: true }
    ],
    supportsChat: true,
    supportsImageGeneration: false,
    supportsImageToPrompt: false,
    supportsVideoGeneration: false
  },
  {
    id: 'siliconflow',
    name: '硅基流动',
    type: 'siliconflow',
    baseUrl: 'https://api.siliconflow.cn/v1',
    apiKey: '',
    models: [
      { id: 'deepseek-ai/DeepSeek-V2.5', name: 'DeepSeek V2.5', type: 'chat', maxTokens: 4096, supportsSystemPrompt: true },
      { id: 'Qwen/Qwen2.5-72B-Instruct', name: 'Qwen 2.5 72B', type: 'chat', maxTokens: 4096, supportsSystemPrompt: true },
      { id: 'black-forest-labs/FLUX.1-schnell', name: 'FLUX.1 Schnell', type: 'image' },
      { id: 'stabilityai/stable-diffusion-3-medium', name: 'Stable Diffusion 3', type: 'image' }
    ],
    supportsChat: true,
    supportsImageGeneration: true,
    supportsImageToPrompt: false,
    supportsVideoGeneration: false
  },
  {
    id: 'openrouter',
    name: 'OpenRouter',
    type: 'openrouter',
    baseUrl: 'https://openrouter.ai/api/v1',
    apiKey: '',
    models: [
      { id: 'openai/gpt-4o', name: 'GPT-4o (OpenAI)', type: 'chat', maxTokens: 4096, supportsVision: true, supportsSystemPrompt: true },
      { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet', type: 'chat', maxTokens: 4096, supportsVision: true, supportsSystemPrompt: true },
      { id: 'google/gemini-pro-1.5', name: 'Gemini Pro 1.5', type: 'chat', maxTokens: 8192, supportsVision: true, supportsSystemPrompt: true },
      { id: 'meta-llama/llama-3.1-70b-instruct', name: 'Llama 3.1 70B', type: 'chat', maxTokens: 4096, supportsSystemPrompt: true }
    ],
    supportsChat: true,
    supportsImageGeneration: false,
    supportsImageToPrompt: false,
    supportsVideoGeneration: false,
    headers: {
      'HTTP-Referer': window.location.origin,
      'X-Title': 'AI Tools'
    }
  },
  {
    id: 'volcano',
    name: '火山引擎',
    type: 'volcano',
    baseUrl: 'https://ark.cn-beijing.volces.com/api/v3',
    apiKey: '',
    models: [
      { id: 'doubao-pro-32k', name: '豆包 Pro 32K', type: 'chat', maxTokens: 32768, supportsSystemPrompt: true },
      { id: 'doubao-pro-128k', name: '豆包 Pro 128K', type: 'chat', maxTokens: 131072, supportsSystemPrompt: true },
      { id: 'doubao-lite-32k', name: '豆包 Lite 32K', type: 'chat', maxTokens: 32768, supportsSystemPrompt: true },
      { id: 'doubao-lite-128k', name: '豆包 Lite 128K', type: 'chat', maxTokens: 131072, supportsSystemPrompt: true }
    ],
    supportsChat: true,
    supportsImageGeneration: false,
    supportsImageToPrompt: false,
    supportsVideoGeneration: false
  }
]

export const getProviderModels = (providerType: string): AIModel[] => {
  const provider = defaultProviders.find(p => p.type === providerType)
  return provider?.models || []
}