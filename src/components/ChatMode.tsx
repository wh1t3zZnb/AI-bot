import React, { useState, useRef, useEffect } from 'react'
import { Send, Upload } from 'lucide-react'
import { useAppStore, ChatMessage } from '../store/appStore'
import { providerManager } from '../utils/providerManager'
import { ChatHistory } from './ChatHistory'

export function ChatMode() {
  const { 
    providers, 
    selectedChatProvider, 
    selectedVisionProvider,
    setSelectedChatProvider,
    setSelectedVisionProvider,
    createConversation,
    addMessage,
    getCurrentConversation,
    currentConversationId,
    updateConversation
  } = useAppStore()
  
  const [input, setInput] = useState('')
  const [image, setImage] = useState<string | null>(null)
  const [file, setFile] = useState<{ name: string; data: string; type: string } | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  // 当前对话
  const currentConversation = getCurrentConversation()
  const messages = currentConversation?.messages || []

  // 监听数据变化，更新最后保存时间
  useEffect(() => {
    if (messages.length > 0) {
      setLastSaved(new Date())
    }
  }, [messages])

  // 初始化时加载服务商
  useEffect(() => {
    // 只从providerManager加载用户保存的配置，不加载默认配置
    const savedConfigs = providerManager.getConfigurations()
    if (savedConfigs.length > 0 && providers.length === 0) {
      useAppStore.getState().initializeProviders()
    }
    
    // 自动保存对话历史
    const handleBeforeUnload = () => {
      if (currentConversation && currentConversation.messages.length > 0) {
        localStorage.setItem('chat-conversations', JSON.stringify(useAppStore.getState().conversations))
      }
    }
    
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [currentConversationId, currentConversation])

  // 获取可用的服务商
  const chatProviders = providers.filter(p => p.supportsChat)
  const visionProviders = providers.filter(p => p.models.some(m => m.supportsVision))
  
  // 当前选中的服务商
  const currentChatProvider = providers.find(p => p.id === selectedChatProvider)
  const currentVisionProvider = providers.find(p => p.id === selectedVisionProvider)
  
  // 根据是否有图片选择合适的服务商
  const getCurrentProvider = () => {
    return image ? (currentVisionProvider || currentChatProvider) : currentChatProvider
  }

  // 服务商选择处理
  const handleProviderSelect = (providerId: string) => {
    if (image) {
      setSelectedVisionProvider(providerId)
    } else {
      setSelectedChatProvider(providerId)
    }
  }

  const handleSend = async () => {
    if (!input.trim() && !image && !file) return

    // 如果没有当前对话，创建一个新对话
    let conversation = currentConversation
    if (!conversation) {
      conversation = createConversation('新对话')
    }

    // 构建消息内容
    let messageContent = input
    if (file) {
      messageContent = input ? `${input}\n\n[文件: ${file.name}]` : `[文件: ${file.name}]`
    }

    // 添加用户消息到当前对话
    addMessage(conversation.id, {
      role: 'user',
      content: messageContent,
      image: image || undefined,
    })
    
    setInput('')
    setIsLoading(true)

    try {
      const provider = getCurrentProvider()
      if (!provider) {
        throw new Error('请先选择一个AI服务商')
      }

      const providerInstance = providerManager.getProvider(provider.id)
      if (!providerInstance) {
        throw new Error('服务商配置错误')
      }

      // 选择合适的模型
      const models = provider.models
      const model = image 
        ? models.find(m => m.supportsVision) || models[0]
        : models.find(m => m.type === 'chat') || models[0]

      if (!model) {
        throw new Error('该服务商没有可用的模型')
      }

      // 构建消息
      const chatMessages = [
        ...messages.map(msg => ({
          role: msg.role as 'user' | 'assistant' | 'system',
          content: msg.content,
          image: msg.image
        })),
        {
          role: 'user' as const,
          content: messageContent,
          image: image || undefined
        }
      ]

      // 调用AI服务
      const response = await providerInstance.chat({
        model: model.id,
        messages: chatMessages,
        temperature: 0.7,
        maxTokens: model.maxTokens
      })

      // 添加AI回复到对话
      addMessage(conversation.id, {
        role: 'assistant',
        content: response.content,
      })
      
      // 如果是第一条用户消息，自动更新对话标题
      if (messages.length === 0 && (input.trim() || image || file)) {
        let title = '新对话'
        if (input.trim()) {
          title = input.slice(0, 20) + (input.length > 20 ? '...' : '')
        } else if (image) {
          title = '图片对话'
        } else if (file) {
          title = `文件: ${file.name.slice(0, 15)}${file.name.length > 15 ? '...' : ''}`
        }
        updateConversation(conversation.id, { title })
      }
      
      setImage(null)
      setFile(null)
      
    } catch (error) {
      console.error('AI调用失败:', error)
      addMessage(conversation.id, {
        role: 'assistant',
        content: `抱歉，出现了错误: ${error instanceof Error ? error.message : '未知错误'}`,
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploadedFile = e.target.files?.[0]
    if (uploadedFile) {
      const reader = new FileReader()
      reader.onload = (event) => {
        const result = event.target?.result as string
        
        // 判断文件类型
        if (uploadedFile.type.startsWith('image/')) {
          setImage(result)
          setFile(null)
        } else {
          // 非图片文件
          setFile({
            name: uploadedFile.name,
            data: result,
            type: uploadedFile.type
          })
          setImage(null)
        }
      }
      reader.readAsDataURL(uploadedFile)
    }
  }



  return (
    <div className="flex-1 flex flex-col h-full">
      {/* 当前模型显示 */}
      <div className="border-b border-gray-200 p-4 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {providers.length > 0 ? (
              <>
                <div className="flex items-center space-x-2">
                  <label className="text-sm text-gray-600">服务商:</label>
                  <select
                    value={getCurrentProvider()?.id || ''}
                    onChange={(e) => handleProviderSelect(e.target.value)}
                    className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    disabled={(image ? visionProviders : chatProviders).length === 0}
                  >
                    <option value="">请选择服务商</option>
                    {(image ? visionProviders : chatProviders).map((provider) => (
                      <option key={provider.id} value={provider.id}>
                        {provider.name}
                      </option>
                    ))}
                  </select>
                </div>
                {getCurrentProvider() && (
                  <div className="text-sm text-gray-600">
                    模型: {getCurrentProvider()?.models.find(m => 
                      image ? m.supportsVision : m.type === 'chat'
                    )?.name || '默认模型'}
                  </div>
                )}
              </>
            ) : (
              <div className="text-sm text-orange-600">
                请先配置AI服务商
              </div>
            )}
          </div>
          {lastSaved && (
            <div className="text-xs text-green-600 flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
              已同步
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>欢迎使用AI对话功能</p>
            <p className="text-sm mt-2">可以输入文字或上传图片开始对话</p>
            {!getCurrentProvider() ? (
              <p className="text-sm mt-2 text-orange-600">请先选择一个AI服务商</p>
            ) : (
              <p className="text-sm mt-2 text-blue-600">输入消息开始新对话</p>
            )}
          </div>
        ) : (
          messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-500 text-white'
                    : 'bg-gray-200 text-gray-900'
                }`}
              >
                {message.image && (
                  <img
                    src={message.image}
                    alt="Uploaded"
                    className="max-w-full h-auto rounded mb-2"
                  />
                )}
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ))
        )}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-200 text-gray-900 px-4 py-2 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 p-4">
        {/* 文件预览 */}
        {image && (
          <div className="mb-3 relative inline-block">
            <img
              src={image}
              alt="Preview"
              className="w-20 h-20 object-cover rounded-lg"
            />
            <button
              onClick={() => setImage(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        )}
        {file && (
          <div className="mb-3 relative inline-block">
            <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-3">
              <div className="text-sm text-gray-600">
                <div className="font-medium">{file.name}</div>
                <div className="text-xs text-gray-500">{file.type}</div>
              </div>
            </div>
            <button
              onClick={() => setFile(null)}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs hover:bg-red-600"
            >
              ×
            </button>
          </div>
        )}
        <div className="flex items-end space-x-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,.pdf,.txt,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            title="上传文件"
          >
            <Upload className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={getCurrentProvider() ? (image ? "图片描述..." : file ? "文件描述..." : "输入消息...") : "请先选择服务商"}
            disabled={!getCurrentProvider()}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() && !image && !file || !getCurrentProvider()}
            className="p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  )
}