import React from 'react'
import { MessageCircle, Settings, ChevronLeft, ChevronRight } from 'lucide-react'
import { useAppStore, Mode } from '../store/appStore'
import { SettingsModal } from './SettingsModal'

const modes: { id: Mode; name: string; icon: any }[] = [
  { id: 'chat', name: '对话', icon: MessageCircle },
]

interface HeaderProps {
  onToggleHistory?: () => void
  isHistoryOpen?: boolean
}

export function Header({ onToggleHistory, isHistoryOpen }: HeaderProps) {
  const { currentMode, setCurrentMode } = useAppStore()
  const [showSettings, setShowSettings] = React.useState(false)

  // 按钮点击处理函数
  const handleToggleClick = () => {
    console.log('按钮被点击了！')
    onToggleHistory?.()
  }

  // 调试信息：检查按钮是否应该显示
  console.log('Header组件：onToggleHistory存在吗？', !!onToggleHistory, '类型：', typeof onToggleHistory)

  return (
    <>
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            {/* 侧边栏切换按钮 */}
            {onToggleHistory && (
              <div className="relative">
                <button
                  onClick={handleToggleClick}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  title={isHistoryOpen ? '收起侧边栏' : '展开侧边栏'}
                >
                  {isHistoryOpen ? (
                    <ChevronLeft className="w-5 h-5" />
                  ) : (
                    <ChevronRight className="w-5 h-5" />
                  )}
                </button>
              </div>
            )}
            <h1 className="text-xl font-bold text-gray-900">AIbot</h1>
            <nav className="flex space-x-1">
              {modes.map((mode) => {
                const Icon = mode.icon
                const isActive = currentMode === mode.id
                return (
                  <div
                    key={mode.id}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-100 cursor-pointer'
                    }`}
                    onClick={isActive ? undefined : () => setCurrentMode(mode.id)}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="text-sm font-medium">{mode.name}</span>
                  </div>
                )
              })}
            </nav>
          </div>
          <button
            onClick={() => setShowSettings(true)}
            className="flex items-center space-x-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <Settings className="w-4 h-4" />
            <span className="text-sm font-medium">设置</span>
          </button>
        </div>
      </header>
      <SettingsModal isOpen={showSettings} onClose={() => setShowSettings(false)} />
    </>
  )
}