import React, { useState } from 'react'
import { Plus, Search, Trash2, Clock, MessageCircle, Image as ImageIcon, Bot, Settings, ChevronRight, Video, Type } from 'lucide-react'
import { useAppStore, ChatConversation, Mode } from '../store/appStore'

interface ChatHistoryProps {
  isOpen: boolean
  onToggle: () => void
}

export function ChatHistory({ isOpen, onToggle }: ChatHistoryProps) {
  const { 
    conversations, 
    currentConversationId, 
    createConversation, 
    loadConversation, 
    deleteConversation,
    currentMode,
    setCurrentMode
  } = useAppStore()

  const [searchTerm, setSearchTerm] = React.useState('')
  const [startX, setStartX] = useState(0)
  const [currentX, setCurrentX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)

  // 功能分类
  const features: { id: Mode; name: string; icon: any; description: string }[] = [
    { id: 'chat', name: 'AI对话', icon: MessageCircle, description: '智能对话助手' },
    // { id: 'image-to-prompt', name: '图片→提示词', icon: ImageIcon, description: '图像理解生成提示词' },
    // { id: 'text-to-image', name: '文字→图片', icon: ImageIcon, description: '根据文字生成图片' },
    // { id: 'text-to-video', name: '文字→视频', icon: Video, description: '根据文字生成视频' },
  ]

  const filteredConversations = conversations.filter(conv => 
    conv.title.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    const now = new Date()
    const diffTime = Math.abs(now.getTime() - date.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) {
      return '今天'
    } else if (diffDays === 1) {
      return '昨天'
    } else if (diffDays < 7) {
      return `${diffDays}天前`
    } else {
      return date.toLocaleDateString('zh-CN')
    }
  }

  const handleNewConversation = () => {
    const newConv = createConversation()
    loadConversation(newConv.id)
  }

  const handleDeleteConversation = (e: React.MouseEvent, conversationId: string) => {
    e.stopPropagation()
    if (confirm('确定要删除这个对话吗？')) {
      deleteConversation(conversationId)
    }
  }

  // 获取真实数据统计
  const totalConversations = conversations.length
  const totalMessages = conversations.reduce((sum, conv) => sum + conv.messages.length, 0)
  const todayConversations = conversations.filter(conv => {
    const today = new Date()
    const convDate = new Date(conv.createdAt)
    return convDate.toDateString() === today.toDateString()
  }).length

  // 触摸滑动相关事件
  const handleTouchStart = (e: React.TouchEvent) => {
    setStartX(e.touches[0].clientX)
    setIsDragging(true)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return
    const currentX = e.touches[0].clientX
    setCurrentX(currentX)
    
    const diffX = startX - currentX
    if (diffX > 50 && isOpen) {
      // 从右向左滑动超过50px，关闭侧边栏
      onToggle()
      setIsDragging(false)
    } else if (diffX < -50 && !isOpen) {
      // 从左向右滑动超过50px，打开侧边栏
      onToggle()
      setIsDragging(false)
    }
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    setStartX(0)
    setCurrentX(0)
  }

  return (
    <div className="flex flex-col h-full bg-gray-50 border-r border-gray-200">
      {/* 顶部品牌区域 */}
      <div className="p-4 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <h1 className="text-lg font-bold text-gray-900">AIbot</h1>
          </div>
          <button
            onClick={handleNewConversation}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            title="新建对话"
          >
            <Plus className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* 功能导航区域 */}
      <div className="p-3 bg-white border-b border-gray-200">
        <div className="space-y-1">
          {features.map((feature) => {
            const Icon = feature.icon
            return (
              <button
                key={feature.id}
                onClick={() => setCurrentMode(feature.id)}
                className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                  currentMode === feature.id
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <div className="flex-1 text-left">
                  <div className="text-sm font-medium">{feature.name}</div>
                  <div className="text-xs text-gray-500">{feature.description}</div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400" />
              </button>
            )
          })}
        </div>
      </div>

      {/* 搜索区域 */}
      <div className="p-3 bg-white border-b border-gray-200">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="搜索历史对话..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white text-sm"
          />
        </div>
      </div>

      {/* 历史对话标题 */}
      <div className="px-4 py-2 bg-gray-50">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-medium text-gray-500 uppercase tracking-wide">历史对话</h3>
          <div className="text-xs text-gray-400">
            {totalConversations} 条
          </div>
        </div>
      </div>

      {/* 对话列表 */}
      <div className="flex-1 overflow-y-auto bg-white">
        {filteredConversations.length === 0 ? (
          <div className="p-6 text-center">
            <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <MessageCircle className="w-6 h-6 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500 mb-2">
              {searchTerm ? '没有找到相关对话' : '还没有对话记录'}
            </p>
            <button
              onClick={handleNewConversation}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              开始新对话
            </button>
          </div>
        ) : (
          <div className="py-2">
            {filteredConversations.map((conversation) => (
              <div
                key={conversation.id}
                onClick={() => loadConversation(conversation.id)}
                className={`group mx-2 mb-1 px-3 py-2.5 rounded-lg cursor-pointer transition-colors ${
                  conversation.id === currentConversationId
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-sm font-medium truncate">
                      {conversation.title}
                    </h4>
                    <div className="flex items-center mt-1 text-xs text-gray-500">
                      <span>{formatDate(conversation.updatedAt)}</span>
                      <span className="mx-1">•</span>
                      <span>{conversation.messages.length} 条消息</span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDeleteConversation(e, conversation.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-600 transition-all flex-shrink-0"
                    title="删除对话"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 底部设置区域（先隐藏） */}
      {/*
      <div className="p-3 bg-white border-t border-gray-200">
        <button className="w-full flex items-center space-x-3 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
          <Settings className="w-5 h-5" />
          <span className="text-sm font-medium">设置</span>
        </button>
      </div>
      */}
    </div>
  )
}
