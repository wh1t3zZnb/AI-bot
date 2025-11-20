import React, { useState } from 'react'
import { Plus, Edit, Trash2, TestTube, Check, X, Key, Globe, Tag } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { AIProvider } from '../types/aiProviders'
import { providerManager } from '../utils/providerManager'

export function SimpleProviderManager() {
  const { providers, addProvider, updateProvider, removeProvider } = useAppStore()
  const [showAddModal, setShowAddModal] = useState(false)
  const [editingProvider, setEditingProvider] = useState<AIProvider | null>(null)
  const [testingProvider, setTestingProvider] = useState<string | null>(null)
  const [testResults, setTestResults] = useState<Record<string, boolean>>({})

  // 简单的表单 - 用户手动输入所有信息
  const [formData, setFormData] = useState({
    name: '', // 用户自定义的名称
    type: 'openai' as AIProvider['type'],
    apiKey: '',
    baseUrl: '', // 模型URL
    modelId: '' // 模型ID
  })

  const providerTypes = [
    { value: 'openai' as const, label: 'OpenAI' },
    { value: 'gemini' as const, label: 'Google Gemini' },
    { value: 'deepseek' as const, label: 'DeepSeek' },
    { value: 'volcano' as const, label: '火山引擎' },
    { value: 'openrouter' as const, label: 'OpenRouter' },
    { value: 'siliconflow' as const, label: '硅基流动' },
    { value: 'custom' as const, label: '自定义' }
  ]

  const handleAddProvider = () => {
    if (!formData.apiKey || !formData.modelId) {
      alert('请填写API密钥和模型ID')
      return
    }

    // 根据不同服务商设置默认URL
    let finalBaseUrl = formData.baseUrl
    if (!finalBaseUrl) {
      switch (formData.type) {
        case 'openai':
          finalBaseUrl = 'https://api.openai.com/v1'
          break
        case 'gemini':
          finalBaseUrl = 'https://generativelanguage.googleapis.com/v1beta'
          break

        case 'volcano':
          finalBaseUrl = 'https://ark.cn-beijing.volces.com/api/v3'
          break
        case 'deepseek':
          finalBaseUrl = 'https://api.deepseek.com/v1'
          break
        default:
          finalBaseUrl = 'https://api.openai.com/v1'
      }
    }

    // 根据模型ID判断是否支持视觉
    const supportsVision = formData.modelId.toLowerCase().includes('vision') || 
                          formData.modelId.toLowerCase().includes('visual') ||
                          formData.modelId.toLowerCase().includes('gpt-4o') ||
                          formData.modelId.toLowerCase().includes('claude-3') ||
                          formData.modelId.toLowerCase().includes('gemini-pro') ||
                          formData.modelId.toLowerCase().includes('gemini-flash')

    const newProvider: AIProvider = {
      id: Date.now().toString(),
      name: formData.name || `${formData.type}-${formData.modelId}`,
      type: formData.type,
      baseUrl: finalBaseUrl,
      apiKey: formData.apiKey,
      models: [{
        id: formData.modelId,
        name: formData.modelId,
        type: 'chat',
        supportsVision: supportsVision
      }],
      supportsChat: true,
      supportsImageGeneration: false,
      supportsImageToPrompt: false,
      supportsVideoGeneration: false
    }

    if (providerManager.validateConfiguration(newProvider)) {
      addProvider(newProvider)
      setShowAddModal(false)
      resetForm()
      alert('✅ 服务商添加成功！')
    } else {
      alert('配置验证失败，请检查输入信息')
    }
  }

  const handleEditProvider = (provider: AIProvider) => {
    setEditingProvider(provider)
    setFormData({
      name: provider.name,
      type: provider.type,
      apiKey: provider.apiKey,
      baseUrl: provider.baseUrl,
      modelId: provider.models[0]?.id || ''
    })
    setShowAddModal(true)
  }

  const handleUpdateProvider = () => {
    if (!formData.apiKey || !formData.modelId) {
      alert('请填写API密钥和模型ID')
      return
    }

    if (editingProvider) {
      // 根据模型ID判断是否支持视觉
      const supportsVision = formData.modelId.toLowerCase().includes('vision') || 
                            formData.modelId.toLowerCase().includes('visual') ||
                            formData.modelId.toLowerCase().includes('gpt-4o') ||
                            formData.modelId.toLowerCase().includes('claude-3') ||
                            formData.modelId.toLowerCase().includes('gemini-pro') ||
                            formData.modelId.toLowerCase().includes('gemini-flash')

      const updatedProvider: AIProvider = {
        ...editingProvider,
        name: formData.name || `${formData.type}-${formData.modelId}`,
        type: formData.type,
        baseUrl: formData.baseUrl,
        apiKey: formData.apiKey,
        models: [{
          id: formData.modelId,
          name: formData.modelId,
          type: 'chat',
          supportsVision: supportsVision
        }]
      }

      updateProvider(editingProvider.id, updatedProvider)
      setShowAddModal(false)
      setEditingProvider(null)
      resetForm()
      alert('✅ 服务商更新成功！')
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
      apiKey: '',
      baseUrl: '',
      modelId: ''
    })
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">AI服务商管理</h2>
          <p className="text-sm text-gray-600 mt-1">手动配置服务商信息</p>
        </div>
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
                <div className="flex items-center space-x-2 mb-2">
                  <h3 className="text-lg font-semibold text-gray-900">{provider.name}</h3>
                  <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                    {providerTypes.find(t => t.value === provider.type)?.label}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 space-y-1">
                  <div>模型ID: <span className="font-mono bg-gray-100 px-2 py-1 rounded">{provider.models[0]?.id}</span></div>
                  <div className="truncate">URL: {provider.baseUrl}</div>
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
            <Key className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-lg mb-2">还没有配置任何AI服务商</p>
            <p className="text-sm">点击上方按钮，手动配置你的第一个服务商</p>
          </div>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">
                {editingProvider ? '编辑服务商' : '添加服务商'}
              </h3>
            </div>

            <div className="space-y-4">
              {/* 服务商类型选择 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">选择服务商类型</label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as AIProvider['type'] }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {providerTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 自定义名称 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <Tag className="w-4 h-4 mr-1" />
                  自定义名称
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="给你的服务商起个名字"
                />
                <p className="text-xs text-gray-500 mt-1">例如：我的GPT-4、公司Gemini等</p>
              </div>

              {/* 模型ID */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <Globe className="w-4 h-4 mr-1" />
                  模型ID <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.modelId}
                  onChange={(e) => setFormData(prev => ({ ...prev, modelId: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="输入具体的模型ID"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.type === 'openai' && '例如：gpt-4o-mini、gpt-3.5-turbo'}
                  {formData.type === 'gemini' && '例如：gemini-1.5-flash、gemini-pro'}
                  {formData.type === 'volcano' && '例如：doubao-lite-4k、doubao-pro-32k'}
                  {formData.type === 'deepseek' && '例如：deepseek-chat、deepseek-coder'}
                  {formData.type === 'custom' && '例如：你的自定义模型ID'}
                </p>
              </div>

              {/* 模型URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <Globe className="w-4 h-4 mr-1" />
                  模型URL
                </label>
                <input
                  type="text"
                  value={formData.baseUrl}
                  onChange={(e) => setFormData(prev => ({ ...prev, baseUrl: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="留空将使用默认URL"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.type === 'openai' && '默认：https://api.openai.com/v1'}
                  {formData.type === 'gemini' && '默认：https://generativelanguage.googleapis.com/v1beta'}
                  {formData.type === 'volcano' && '默认：https://ark.cn-beijing.volces.com/api/v3'}
                  {formData.type === 'deepseek' && '默认：https://api.deepseek.com/v1'}
                  {formData.type === 'custom' && '输入你的自定义API地址'}
                </p>
              </div>

              {/* API密钥 */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1 flex items-center">
                  <Key className="w-4 h-4 mr-1" />
                  API密钥 <span className="text-red-500">*</span>
                </label>
                <input
                  type="password"
                  value={formData.apiKey}
                  onChange={(e) => setFormData(prev => ({ ...prev, apiKey: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="输入你的API密钥"
                />
                <p className="text-xs text-gray-500 mt-1">
                  {formData.type === 'openai' && '例如：sk-... (OpenAI API密钥)'}
                  {formData.type === 'gemini' && '例如：AIza... (Google AI Studio密钥)'}
                  {formData.type === 'volcano' && '例如：你的火山引擎API密钥'}
                  {formData.type === 'deepseek' && '例如：你的DeepSeek API密钥'}
                  {formData.type === 'custom' && '输入你的自定义API密钥'}
                </p>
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
                disabled={!formData.apiKey || !formData.modelId}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center space-x-2"
              >
                <span>{editingProvider ? '更新' : '添加'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}