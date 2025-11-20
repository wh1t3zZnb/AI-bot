import React, { useState } from 'react'
import { X, Key, Save, MessageSquare, Trash2, AlertTriangle } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { SimpleProviderManager } from './SimpleProviderManager'
import { providerManager } from '../utils/providerManager'

interface SettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { settings, updateSettings, providers, setProviders } = useAppStore()
  const [formData, setFormData] = React.useState(settings)
  const [showClearConfirm, setShowClearConfirm] = useState(false)

  React.useEffect(() => {
    if (isOpen) {
      setFormData(settings)
    }
  }, [isOpen, settings])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    updateSettings(formData)
    onClose()
  }

  const handleClearAllData = () => {
    if (confirm('确定要清除所有AI服务商数据吗？这将删除所有已配置的服务商。')) {
      providerManager.clearAllData()
      setProviders([])
      setShowClearConfirm(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        {/* 头部 */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900 flex items-center">
            <Key className="w-5 h-5 mr-2" />
            设置
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 内容 */}
        <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
          {/* AI服务商配置 - 放在最前面 */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center">
                <Key className="w-5 h-5 mr-2 text-blue-600" />
                AI服务商配置
              </h4>
              {providers.length > 0 && (
                <button
                  onClick={() => setShowClearConfirm(true)}
                  className="flex items-center space-x-2 px-3 py-1.5 text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>清除所有</span>
                </button>
              )}
            </div>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800">
                💡 请先配置AI服务商的API密钥，否则无法使用对话功能
              </p>
            </div>
            <SimpleProviderManager />
          </div>

          {/* 对话设置（先隐藏） */}
          {/*
          <div className="mb-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <MessageSquare className="w-5 h-5 mr-2 text-green-600" />
              对话设置
            </h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  默认对话标题
                </label>
                <input
                  type="text"
                  value={formData.chatModel}
                  onChange={(e) => setFormData({ ...formData, chatModel: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="新对话"
                />
                <p className="text-xs text-gray-500 mt-1">新对话的默认标题</p>
              </div>
            </div>
          </div>
          */}
        </div>

        {/* 底部按钮 */}
        <div className="flex justify-end space-x-3 p-6 border-t border-gray-200 bg-gray-50">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-md transition-colors"
          >
            取消
          </button>
          <button
            type="submit"
            onClick={handleSubmit}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 rounded-md transition-colors flex items-center"
          >
            <Save className="w-4 h-4 mr-2" />
            保存设置
          </button>
        </div>
      </div>

      {/* 清除数据确认对话框 */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center mb-4">
              <AlertTriangle className="w-6 h-6 text-red-500 mr-2" />
              <h3 className="text-lg font-semibold text-gray-900">清除所有数据</h3>
            </div>
            <p className="text-gray-600 mb-6">
              确定要清除所有AI服务商数据吗？这将删除所有已配置的服务商且无法恢复。
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleClearAllData}
                className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-md transition-colors"
              >
                确定清除
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}