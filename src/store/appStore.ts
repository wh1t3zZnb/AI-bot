import { create } from 'zustand'
import { AIProvider } from '../types/aiProviders'
import { defaultProviders } from '../config/aiProviders'
import { providerManager } from '../utils/providerManager'

export type Mode = 'chat' | 'image-to-prompt' | 'text-to-image' | 'text-to-video'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  image?: string
  timestamp: number
}

export interface ChatConversation {
  id: string
  title: string
  messages: ChatMessage[]
  createdAt: number
  updatedAt: number
  providerId: string
  modelId: string
}

interface AppState {
  currentMode: Mode
  providers: AIProvider[]
  selectedChatProvider: string | null
  selectedImageProvider: string | null
  selectedVisionProvider: string | null
  conversations: ChatConversation[]
  currentConversationId: string | null
  settings: {
    baseUrl: string
    chatModel: string
    chatApiKey: string
    imageModelId: string
    nanobananaApiKey: string
    jimengApiKey: string
    soraApiKey: string
    veoApiKey: string
  }
  setCurrentMode: (mode: Mode) => void
  updateSettings: (settings: Partial<AppState['settings']>) => void
  setProviders: (providers: AIProvider[]) => void
  addProvider: (provider: AIProvider) => void
  updateProvider: (id: string, provider: Partial<AIProvider>) => void
  removeProvider: (id: string) => void
  setSelectedChatProvider: (providerId: string | null) => void
  setSelectedImageProvider: (providerId: string | null) => void
  setSelectedVisionProvider: (providerId: string | null) => void
  initializeProviders: () => void
  // 对话管理
  createConversation: (title?: string) => ChatConversation
  loadConversation: (conversationId: string) => void
  deleteConversation: (conversationId: string) => void
  updateConversation: (conversationId: string, updates: Partial<ChatConversation>) => void
  addMessage: (conversationId: string, message: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  clearCurrentConversation: () => void
  getCurrentConversation: () => ChatConversation | null
}

export const useAppStore = create<AppState>((set, get) => {
  // 从本地存储加载对话历史
  const loadConversationsFromStorage = (): ChatConversation[] => {
    try {
      const stored = localStorage.getItem('chat-conversations')
      return stored ? JSON.parse(stored) : []
    } catch (error) {
      console.error('加载对话历史失败:', error)
      return []
    }
  }

  return ({
  currentMode: 'chat',
  providers: [],
  selectedChatProvider: null,
  selectedImageProvider: null,
  selectedVisionProvider: null,
  conversations: loadConversationsFromStorage(),
  currentConversationId: null,
  settings: {
    baseUrl: '',
    chatModel: '',
    chatApiKey: '',
    imageModelId: '',
    nanobananaApiKey: '',
    jimengApiKey: '',
    soraApiKey: '',
    veoApiKey: '',
  },
  
  setCurrentMode: (mode) => set({ currentMode: mode }),
  
  updateSettings: (newSettings) => set((state) => ({
    settings: { ...state.settings, ...newSettings }
  })),
  
  setProviders: (providers) => set({ providers }),
  
  addProvider: (provider) => {
    providerManager.addProvider(provider)
    set((state) => ({
      providers: [...state.providers, provider]
    }))
  },
  
  updateProvider: (id, updatedProvider) => {
    providerManager.updateProvider(id, updatedProvider)
    set((state) => ({
      providers: state.providers.map(p => 
        p.id === id ? { ...p, ...updatedProvider } : p
      )
    }))
  },
  
  removeProvider: (id) => {
    providerManager.removeProvider(id)
    set((state) => ({
      providers: state.providers.filter(p => p.id !== id)
    }))
  },
  
  setSelectedChatProvider: (providerId) => set({ selectedChatProvider: providerId }),
  setSelectedImageProvider: (providerId) => set({ selectedImageProvider: providerId }),
  setSelectedVisionProvider: (providerId) => set({ selectedVisionProvider: providerId }),
  
  initializeProviders: () => {
    // 从providerManager加载已保存的配置
    const savedConfigs = providerManager.getConfigurations()
    
    // 无论有没有保存的配置，都不使用默认配置，必须用户手动添加
    set({ 
      providers: savedConfigs,
      selectedChatProvider: savedConfigs.find(p => p.supportsChat)?.id || null,
      selectedImageProvider: savedConfigs.find(p => p.supportsImageGeneration)?.id || null,
      selectedVisionProvider: savedConfigs.find(p => p.models.some(m => m.supportsVision))?.id || null
    })
  },

  // 对话管理功能
  createConversation: (title) => {
    const { selectedChatProvider, conversations } = get()
    const conversation: ChatConversation = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      title: title || '新对话',
      messages: [],
      createdAt: Date.now(),
      updatedAt: Date.now(),
      providerId: selectedChatProvider || '',
      modelId: ''
    }
    const updatedConversations = [conversation, ...conversations]
    
    // 自动保存到本地存储
    localStorage.setItem('chat-conversations', JSON.stringify(updatedConversations))
    
    set({
      conversations: updatedConversations,
      currentConversationId: conversation.id
    })
    return conversation
  },

  loadConversation: (conversationId) => {
    set({ currentConversationId: conversationId })
  },

  deleteConversation: (conversationId) => {
    set((state) => {
      const newConversations = state.conversations.filter(c => c.id !== conversationId)
      
      // 自动保存到本地存储
      localStorage.setItem('chat-conversations', JSON.stringify(newConversations))
      
      return {
        conversations: newConversations,
        currentConversationId: state.currentConversationId === conversationId 
          ? newConversations[0]?.id || null 
          : state.currentConversationId
      }
    })
  },

  updateConversation: (conversationId, updates) => {
    set((state) => {
      const updatedConversations = state.conversations.map(c => 
        c.id === conversationId 
          ? { ...c, ...updates, updatedAt: Date.now() }
          : c
      )
      
      // 自动保存到本地存储
      localStorage.setItem('chat-conversations', JSON.stringify(updatedConversations))
      
      return { conversations: updatedConversations }
    })
  },

  addMessage: (conversationId, message) => {
    const newMessage: ChatMessage = {
      ...message,
      id: Date.now().toString(),
      timestamp: Date.now()
    }
    set((state) => {
      const updatedConversations = state.conversations.map(c => 
        c.id === conversationId 
          ? { 
              ...c, 
              messages: [...c.messages, newMessage],
              updatedAt: Date.now()
            }
          : c
      )
      
      // 自动保存到本地存储
      localStorage.setItem('chat-conversations', JSON.stringify(updatedConversations))
      
      return { conversations: updatedConversations }
    })
  },

  clearCurrentConversation: () => {
    set({ currentConversationId: null })
  },

  getCurrentConversation: () => {
    const { conversations, currentConversationId } = get()
    return conversations.find(c => c.id === currentConversationId) || null
  }
  })
})