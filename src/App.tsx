import React from 'react'
import { Header } from './components/Header'
import { ChatMode } from './components/ChatMode'
import { ImageToPromptMode } from './components/ImageToPromptMode'
import { TextToImageMode } from './components/TextToImageMode'
import { TextToVideoMode } from './components/TextToVideoMode'
import { ChatHistory } from './components/ChatHistory'
import { useAppStore } from './store/appStore'

export default function App() {
  const { currentMode } = useAppStore()
  const [isHistoryOpen, setIsHistoryOpen] = React.useState(true)

  // 切换侧边栏的函数
  const toggleHistory = () => {
    setIsHistoryOpen(prev => !prev)
  }

  const renderMode = () => {
    switch (currentMode) {
      case 'chat':
        return <ChatMode />
      case 'image-to-prompt':
        return <ImageToPromptMode />
      case 'text-to-image':
        return <TextToImageMode />
      case 'text-to-video':
        return <TextToVideoMode />
      default:
        return <ChatMode />
    }
  }

  return (
    <div className="h-screen flex bg-gray-50">
      {/* 左侧边栏 - 历史对话 */}
      <div className={`transition-all duration-300 ${isHistoryOpen ? 'w-80' : 'w-0'} overflow-hidden flex-shrink-0`}>
        <div className="w-80 h-full">
          <ChatHistory isOpen={isHistoryOpen} onToggle={toggleHistory} />
        </div>
      </div>
      
      {/* 主内容区域 */}
      <div className="flex-1 flex flex-col">
        <Header onToggleHistory={toggleHistory} isHistoryOpen={isHistoryOpen} />
        <main className="flex-1 overflow-hidden">
          {renderMode()}
        </main>
      </div>
    </div>
  )
}
