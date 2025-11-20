export interface AIProvider {
  id: string
  name: string
  type: 'openai' | 'gemini' | 'deepseek' | 'siliconflow' | 'openrouter' | 'volcano' | 'custom'
  baseUrl: string
  apiKey: string
  models: AIModel[]
  supportsChat: boolean
  supportsImageGeneration: boolean
  supportsImageToPrompt: boolean
  supportsVideoGeneration: boolean
  headers?: Record<string, string>
  customRequestConfig?: Record<string, any>
}

export interface AIModel {
  id: string
  name: string
  type: 'chat' | 'image' | 'video' | 'vision'
  maxTokens?: number
  supportsVision?: boolean
  supportsSystemPrompt?: boolean
  pricing?: {
    input: number
    output: number
  }
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  image?: string
}

export interface ChatRequest {
  model: string
  messages: ChatMessage[]
  temperature?: number
  maxTokens?: number
  stream?: boolean
}

export interface ChatResponse {
  content: string
  usage?: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  cost?: number
}

export interface ImageGenerationRequest {
  model: string
  prompt: string
  negativePrompt?: string
  width?: number
  height?: number
  steps?: number
  guidanceScale?: number
  seed?: number
}

export interface ImageGenerationResponse {
  images: string[]
  usage?: any
  cost?: number
}

export interface ImageToPromptRequest {
  model: string
  image: string
  prompt?: string
}

export interface ImageToPromptResponse {
  prompt: string
  usage?: any
  cost?: number
}