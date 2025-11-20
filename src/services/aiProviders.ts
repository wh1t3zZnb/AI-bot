import {
  AIProvider,
  ChatRequest,
  ChatResponse,
  ImageGenerationRequest,
  ImageGenerationResponse,
  ImageToPromptRequest,
  ImageToPromptResponse
} from '../types/aiProviders'

export abstract class BaseAIProvider {
  constructor(protected config: AIProvider) {}

  abstract chat(request: ChatRequest): Promise<ChatResponse>
  
  async generateImage?(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    throw new Error('该服务商不支持图像生成功能')
  }
  
  async imageToPrompt?(request: ImageToPromptRequest): Promise<ImageToPromptResponse> {
    throw new Error('该服务商不支持图像转提示词功能')
  }

  protected getHeaders(): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.config.apiKey}`,
      ...this.config.headers
    }
  }

  protected async makeRequest(url: string, options: RequestInit): Promise<Response> {
    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getHeaders(),
        ...options.headers
      }
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`API request failed: ${error}`)
    }

    return response
  }
}

export class OpenAIProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const messages = request.messages.map(msg => ({
      role: msg.role,
      content: msg.image 
        ? [
            { type: 'text', text: msg.content },
            { 
              type: 'image_url', 
              image_url: { url: msg.image }
            }
          ]
        : msg.content
    }))

    const response = await this.makeRequest(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens,
        stream: false
      })
    })

    const data = await response.json()
    
    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    }
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    const response = await this.makeRequest(`${this.config.baseUrl}/images/generations`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        prompt: request.prompt,
        n: 1,
        size: `${request.width || 1024}x${request.height || 1024}`
      })
    })

    const data = await response.json()
    
    return {
      images: data.data.map((item: any) => item.url)
    }
  }
}

export class GeminiProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const model = request.model

    const parts = request.messages.map(msg => {
      if (msg.image) {
        return [
          { text: msg.content },
          {
            inlineData: {
              mimeType: 'image/jpeg',
              data: msg.image.split(',')[1]
            }
          }
        ]
      }
      return { text: msg.content }
    })

    const response = await this.makeRequest(
      `${this.config.baseUrl}/models/${model}:generateContent?key=${this.config.apiKey}`,
      {
        method: 'POST',
        body: JSON.stringify({
          contents: [{
            parts
          }],
          generationConfig: {
            temperature: request.temperature || 0.7,
            maxOutputTokens: request.maxTokens
          }
        })
      }
    )

    const data = await response.json()
    
    return {
      content: data.candidates[0].content.parts[0].text
    }
  }

  async imageToPrompt(request: ImageToPromptRequest): Promise<ImageToPromptResponse> {
    const response = await this.makeRequest(
      `${this.config.baseUrl}/models/gemini-pro-vision:generateContent?key=${this.config.apiKey}`,
      {
        method: 'POST',
        body: JSON.stringify({
          contents: [{
            parts: [
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: request.image.split(',')[1]
                }
              },
              {
                text: request.prompt || 'Describe this image in detail'
              }
            ]
          }]
        })
      }
    )

    const data = await response.json()
    
    return {
      prompt: data.candidates[0].content.parts[0].text
    }
  }
}

export class DeepSeekProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const messages = request.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }))

    const response = await this.makeRequest(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens,
        stream: false
      })
    })

    const data = await response.json()
    
    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    }
  }
}

export class SiliconFlowProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const messages = request.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }))

    const response = await this.makeRequest(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens,
        stream: false
      })
    })

    const data = await response.json()
    
    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    }
  }

  async generateImage(request: ImageGenerationRequest): Promise<ImageGenerationResponse> {
    const response = await this.makeRequest(`${this.config.baseUrl}/images/generations`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        prompt: request.prompt,
        negative_prompt: request.negativePrompt,
        width: request.width || 1024,
        height: request.height || 1024,
        num_inference_steps: request.steps || 20,
        guidance_scale: request.guidanceScale || 7.5
      })
    })

    const data = await response.json()
    
    return {
      images: data.images.map((item: any) => item.url)
    }
  }
}

export class OpenRouterProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const messages = request.messages.map(msg => ({
      role: msg.role,
      content: msg.content
    }))

    const response = await this.makeRequest(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens,
        stream: false
      })
    })

    const data = await response.json()
    
    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined,
      cost: data.usage?.total_cost
    }
  }
}

export class VolcanoProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    // 根据火山引擎文档，构建支持图片的消息格式
    const messages = request.messages.map(msg => {
      if (msg.image) {
        // 火山引擎支持的多模态消息格式
        return {
          role: msg.role,
          content: [
            {
              type: 'text',
              text: msg.content
            },
            {
              type: 'image_url',
              image_url: {
                url: msg.image,
                detail: 'low' // 默认使用低细节模式，平衡速度和效果
              }
            }
          ]
        }
      }
      return {
        role: msg.role,
        content: msg.content
      }
    })

    const response = await this.makeRequest(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        messages,
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens,
        stream: false
      })
    })

    const data = await response.json()
    
    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    }
  }
}

export class CustomProvider extends BaseAIProvider {
  async chat(request: ChatRequest): Promise<ChatResponse> {
    const customConfig = this.config.customRequestConfig || {}
    
    const response = await this.makeRequest(`${this.config.baseUrl}/chat/completions`, {
      method: 'POST',
      body: JSON.stringify({
        model: request.model,
        messages: request.messages.map(msg => ({
          role: msg.role,
          content: msg.content
        })),
        temperature: request.temperature || 0.7,
        max_tokens: request.maxTokens,
        stream: false,
        ...customConfig
      })
    })

    const data = await response.json()
    
    return {
      content: data.choices[0].message.content,
      usage: data.usage ? {
        promptTokens: data.usage.prompt_tokens,
        completionTokens: data.usage.completion_tokens,
        totalTokens: data.usage.total_tokens
      } : undefined
    }
  }
}