import { AIProvider } from '../types/aiProviders'
import { 
  BaseAIProvider, 
  OpenAIProvider, 
  GeminiProvider, 
  DeepSeekProvider, 
  SiliconFlowProvider, 
  OpenRouterProvider,
  VolcanoProvider,
  CustomProvider
} from '../services/aiProviders'

export class ProviderManager {
  private providers: Map<string, BaseAIProvider> = new Map()
  private configurations: Map<string, AIProvider> = new Map()

  constructor() {
    this.loadConfigurations()
    // 清除旧数据 - 移除所有默认服务商
    this.clearOldDefaultData()
  }

  private clearOldDefaultData() {
    const configs = Array.from(this.configurations.values())
    const hasDefaultProviders = configs.some(config => 
      config.id === 'openai' || 
      config.id === 'gemini' || 
      config.id === 'deepseek' || 
      config.id === 'siliconflow' || 
      config.id === 'openrouter' || 
      config.id === 'volcano'
    )
    
    if (hasDefaultProviders) {
      // 清除所有数据，让用户重新配置
      this.configurations.clear()
      this.providers.clear()
      this.saveConfigurations()
      console.log('已清除默认服务商数据，请重新配置您的API密钥')
    }
  }

  private loadConfigurations() {
    const saved = localStorage.getItem('ai-provider-configs')
    if (saved) {
      try {
        const configs = JSON.parse(saved) as AIProvider[]
        configs.forEach(config => {
          this.configurations.set(config.id, config)
          this.createProviderInstance(config)
        })
      } catch (error) {
        console.error('Failed to load provider configurations:', error)
      }
    }
  }

  private saveConfigurations() {
    const configs = Array.from(this.configurations.values())
    localStorage.setItem('ai-provider-configs', JSON.stringify(configs))
  }

  private createProviderInstance(config: AIProvider): BaseAIProvider {
    let provider: BaseAIProvider

    switch (config.type) {
      case 'openai':
        provider = new OpenAIProvider(config)
        break
      case 'gemini':
        provider = new GeminiProvider(config)
        break
      case 'deepseek':
        provider = new DeepSeekProvider(config)
        break
      case 'siliconflow':
        provider = new SiliconFlowProvider(config)
        break
      case 'openrouter':
        provider = new OpenRouterProvider(config)
        break
      case 'volcano':
        provider = new VolcanoProvider(config)
        break
      case 'custom':
        provider = new CustomProvider(config)
        break
      default:
        throw new Error(`Unknown provider type: ${config.type}`)
    }

    return provider
  }

  addProvider(config: AIProvider) {
    this.configurations.set(config.id, config)
    this.createProviderInstance(config)
    this.saveConfigurations()
  }

  updateProvider(id: string, config: Partial<AIProvider>) {
    const existing = this.configurations.get(id)
    if (!existing) {
      throw new Error(`Provider ${id} not found`)
    }

    const updated = { ...existing, ...config }
    this.configurations.set(id, updated)
    this.providers.set(id, this.createProviderInstance(updated))
    this.saveConfigurations()
  }

  removeProvider(id: string) {
    this.configurations.delete(id)
    this.providers.delete(id)
    this.saveConfigurations()
  }

  getProvider(id: string): BaseAIProvider | undefined {
    let provider = this.providers.get(id)
    
    if (!provider) {
      const config = this.configurations.get(id)
      if (config) {
        provider = this.createProviderInstance(config)
        this.providers.set(id, provider)
      }
    }

    return provider
  }

  getConfigurations(): AIProvider[] {
    return Array.from(this.configurations.values())
  }

  getConfiguration(id: string): AIProvider | undefined {
    return this.configurations.get(id)
  }

  getProvidersByCapability(capability: 'chat' | 'image' | 'vision' | 'video'): AIProvider[] {
    const configs = Array.from(this.configurations.values())
    
    return configs.filter(config => {
      switch (capability) {
        case 'chat':
          return config.supportsChat
        case 'image':
          return config.supportsImageGeneration
        case 'vision':
          return config.models.some(model => model.supportsVision)
        case 'video':
          return config.supportsVideoGeneration
        default:
          return false
      }
    })
  }

  validateConfiguration(config: AIProvider): boolean {
    if (!config.id || !config.name || !config.baseUrl || !config.apiKey) {
      return false
    }

    if (!config.models || config.models.length === 0) {
      return false
    }

    // 验证URL格式
    try {
      new URL(config.baseUrl)
    } catch {
      return false
    }

    return true
  }

  testProvider(id: string): Promise<boolean> {
    const provider = this.getProvider(id)
    if (!provider) {
      return Promise.resolve(false)
    }

    // 尝试一个简单的对话请求来测试连接
    return provider.chat({
      model: this.configurations.get(id)?.models[0]?.id || '',
      messages: [{ role: 'user', content: 'Hello' }],
      maxTokens: 10
    })
    .then(() => true)
    .catch(() => false)
  }

  clearAllData() {
    this.configurations.clear()
    this.providers.clear()
    localStorage.removeItem('ai-provider-configs')
    console.log('已清除所有AI服务商数据')
  }
}

export const providerManager = new ProviderManager()