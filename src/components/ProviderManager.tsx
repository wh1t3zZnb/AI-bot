import React, { useState, useEffect } from 'react'
import { Settings, Plus, Edit, Trash2, TestTube, Check, X } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { AIProvider } from '../types/aiProviders'
import { defaultProviders, getProviderModels } from '../config/aiProviders'
import { providerManager } from '../utils/providerManager'

export function ProviderManager() {
  const { providers, addProvider, updateProvider, removeProvider } = useAppStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProvider, setEditingProvider] = useState<AIProvider | null>(null)
  const [testingProvider, setTestingProvider] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, boolean>>({})

  const [formData, setFormData] = useState<Partial<AIProvider>>({
    name: '',
    type: 'openai',
    baseUrl: '',
    apiKey: '',
    models: [],
    supportsChat: true,
    supportsImageGeneration: false,
    supportsImageToPrompt: false,
    supportsVideoGeneration: false
  })

  const providerTypes = [
    { value: 'openai', label: 'OpenAI' },
    { value: 'gemini', label: 'Google Gemini' },
    { value: 'deepseek', label: 'DeepSeek' },
    { value: 'siliconflow', label: '硅基流动' },
    { value: 'openrouter', label: 'OpenRouter' },
    { value: 'volcano', label: '火山引擎' },
    { value: 'custom', label: '自定义' }
  ]

  const handleAddProvider = () => {
    const newProvider: AIProvider = {
      id: Date.now().toString(),
      name: formData.name || 'New Provider',
      type: formData.type || 'openai',
      baseUrl: formData.baseUrl || '',
      apiKey: formData.apiKey || '',
      models: formData.models || getProviderModels(formData.type || 'openai'),
      supportsChat: formData.supportsChat || false,
      supportsImageGeneration: formData.supportsImageGeneration || false,
      supportsImageToPrompt: formData.supportsImageToPrompt || false,
      supportsVideoGeneration: formData.supportsVideoGeneration || false
    }

    if (providerManager.validateConfiguration(newProvider)) {
      addProvider(newProvider)
      setShowAddModal(false)
      resetForm()
    } else {
      alert('请填写完整的配置信息')
    }
  }

  const handleEditProvider = (provider: AIProvider) => {
    setEditingProvider(provider)
    setFormData(provider)
    setShowAddModal(true)
  }

  const handleUpdateProvider = () => {
    if (editingProvider && formData) {
      const updatedProvider = { ...editingProvider, ...formData }
      if (providerManager.validateConfiguration(updatedProvider)) {
        updateProvider(editingProvider.id, updatedProvider)
        setShowAddModal(false)
        setEditingProvider(null)
        resetForm()
      } else {
        alert('请填写完整的配置信息')
      }
    }
  }

  const handleDeleteProvider = (id: string) => {
    if (confirm('确定要删除这个服务商吗？')) {
      removeProvider(id)
    }
  }

  const handleTestProvider = async (providerId: string) => {
    setTestingProvider(providerId)
    try {
      const result = await providerManager.testProvider(providerId)
      setTestResults(prev => ({ ...prev, [providerId]: result }))
      
      setTimeout(() => {
        setTestResults(prev => {
          const newResults = { ...prev }
          delete newResults[providerId]
          return newResults
        })
      }, 3000)
    } catch (error) {
      setTestResults(prev => ({ ...prev, [providerId]: false }))
    } finally {
      setTestingProvider(null)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'openai',
      baseUrl: '',
      apiKey: '',
      models: [],
      supportsChat: true,
      supportsImageGeneration: false,
      supportsImageToPrompt: false,
      supportsVideoGeneration: false
    })
  }

  const handleTypeChange = (type: string) => {
    const defaultModels = getProviderModels(type)
    setFormData(prev => ({
      ...prev,
      type: type as any,
      models: defaultModels,
      supportsChat: defaultModels.some(m => m.type === 'chat'),
      supportsImageGeneration: defaultModels.some(m => m.type === 'image'),
      supportsImageToPrompt: type === 'gemini',
      supportsVideoGeneration: false
    }))
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">AI服务商管理</h2>
        <button
          onClick={() => setShowAddModal(true)}
          className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span>添加服务商</span>
        </button>
      </div>

      <div className="grid gap-4">
        {providers.map((provider) => (
          <div key={provider.id} className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-gray-900">{provider.name}</h3>
                <p className="text-sm text-gray-500 mb-2">{providerTypes.find(t => t.value === provider.type)?.label}</p>
                
                <div className="flex flex-wrap gap-2 mb-3">
                  {provider.supportsChat && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">聊天</span>
                  )}
                  {provider.supportsImageGeneration && (
                    <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">图像生成</span>
                  )}
                  {provider.supportsImageToPrompt && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">图像转提示</span>
                  )}
                  {provider.supportsVideoGeneration && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">视频生成</span>
                  )}
                </div>

                <div className="text-sm text-gray-600">
                  <p>模型数量: {provider.models.length}</p>
                  <p className="truncate">{provider.baseUrl}</p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                {testResults[provider.id] !== undefined && (
                  <div className="flex items-center">
                    {testResults[provider.id] ? (
                      <Check className="w-5 h-5 text-green-500" />
                    ) : (
                      <X className="w-5 h-5 text-red-500" />
                    )}
                  </div>
                )}
                
                <button
                  onClick={() => handleTestProvider(provider.id)}
                  disabled={testingProvider === provider.id}
                  className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                  title="测试连接"
                >
                  <TestTube className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => handleEditProvider(provider)}
                  className="p-2 text-gray-500 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                  title="编辑"
                >
                  <Edit className="w-4 h-4" />
                </button>
                
                <button
                  onClick={() => handleDeleteProvider(provider.id)}
                  className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="删除"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}

        {providers.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg">还没有配置任何AI服务商</p>
            <p className="text-sm">点击上方按钮添加你的第一个服务商</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <h3 className="text-lg font-semibold mb-4">
              {editingProvider ? '编辑服务商' : '添加服务商'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">名称</label>
                <input
                  type="text"
                  value={formData.name || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="例如: My OpenAI"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">类型</label>
                <select
                  value={formData.type || 'openai'}
                  onChange={(e) => handleTypeChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {providerTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">API地址</label>
                <input
                  type="text"
                  value={formData.baseUrl || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://api.openai.com/v1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">API密钥</label>
                <input
                  type="password"
                  value={formData.apiKey || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="sk-..."
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.supportsChat || false}
                    onChange={(e) => setFormData(prev => ({ ...prev, supportsChat: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm">支持聊天</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.supportsImageGeneration || false}
                    onChange={(e) => setFormData(prev => ({ ...prev, supportsImageGeneration: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm">图像生成</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.supportsImageToPrompt || false}
                    onChange={(e) => setFormData(prev => ({ ...prev, supportsImageToPrompt: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm">图像转提示</span>
                </label>

                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={formData.supportsVideoGeneration || false}
                    onChange={(e) => setFormData(prev => ({ ...prev, supportsVideoGeneration: e.target.checked }))}
                    className="rounded"
                  />
                  <span className="text-sm">视频生成</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddModal(false)
                  setEditingProvider(null)
                  resetForm()
                }}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={editingProvider ? handleUpdateProvider : handleAddProvider}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                {editingProvider ? '更新' : '添加'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}