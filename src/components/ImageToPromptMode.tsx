import React, { useState, useEffect } from 'react'
import { Upload, Copy, ArrowRight } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { providerManager } from '../utils/providerManager'
import { ImageToPromptRequest } from '../types/aiProviders'

export function ImageToPromptMode() {
  const { providers, selectedVisionProvider, setSelectedVisionProvider } = useAppStore()
  const [image, setImage] = useState<string | null>(null)
  const [prompt, setPrompt] = useState('')
  const [variants, setVariants] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const fileInputRef = React.useRef<HTMLInputElement>(null)

  // 初始化时加载服务商
  useEffect(() => {
    // 只从providerManager加载用户保存的配置，不加载默认配置
    const savedConfigs = providerManager.getConfigurations()
    if (savedConfigs.length > 0 && providers.length === 0) {
      useAppStore.getState().initializeProviders()
    }
  }, [])

  // 获取支持图像转提示词的服务商
  const visionProviders = providers.filter(p => p.supportsImageToPrompt || p.models.some(m => m.supportsVision))
  
  // 当前选中的服务商
  const currentProvider = providers.find(p => p.id === selectedVisionProvider)

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = async (event) => {
      const imageData = event.target?.result as string
      setImage(imageData)
      setIsLoading(true)
      setPrompt('')
      setVariants([])

      try {
        const provider = currentProvider
        if (!provider) {
          throw new Error('请先选择一个支持视觉理解的服务商')
        }

        const providerInstance = providerManager.getProvider(provider.id)
        if (!providerInstance || !providerInstance.imageToPrompt) {
          throw new Error('该服务商不支持图像转提示词功能')
        }

        // 选择合适的模型
        const model = provider.models.find(m => m.supportsVision) || provider.models[0]
        if (!model) {
          throw new Error('该服务商没有可用的模型')
        }

        // 构建请求
        const request: ImageToPromptRequest = {
          model: model.id,
          image: imageData,
          prompt: '请详细描述这张图片的内容，包括主要物体、场景、颜色、光线、情感氛围等'
        }

        // 调用AI服务
        const response = await providerInstance.imageToPrompt(request)
        
        setPrompt(response.prompt)
        
        // 生成变体
        const newVariants = [
          `简短版：${response.prompt.slice(0, 50)}${response.prompt.length > 50 ? '...' : ''}`,
          `详细版：${response.prompt}`,
          `关键词版：${response.prompt.split('，').slice(0, 3).join('，')}`
        ]
        setVariants(newVariants)
        
      } catch (error) {
        console.error('图像理解失败:', error)
        setPrompt(`抱歉，图像理解失败: ${error instanceof Error ? error.message : '未知错误'}`)
        setVariants([])
      } finally {
        setIsLoading(false)
      }
    }
    reader.readAsDataURL(file)
  }

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const handleSendToImageGen = () => {
    // 这里可以切换到文字→图片模式并传入提示词
    console.log('发送到图片生成：', prompt)
  }

  return (
    <div className="flex h-full">
      {/* 当前模型显示 */}
      {currentProvider && (
        <div className="border-b border-gray-200 p-4 bg-white">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              当前模型: {currentProvider.models.find(m => m.supportsVision)?.name || '默认模型'}
            </div>
            <div className="text-xs text-gray-500">
              服务商: {currentProvider.name}
            </div>
          </div>
        </div>
      )}

      <div className="flex-1 p-6">
        <div className="space-y-4 mb-6">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
            {image ? (
              <div className="space-y-4">
                <img
                  src={image}
                  alt="Uploaded"
                  className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                />
                <button
                  onClick={() => {
                    setImage(null)
                    setPrompt('')
                    setVariants([])
                  }}
                  className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  重新上传
                </button>
              </div>
            ) : (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="cursor-pointer space-y-4"
              >
                <Upload className="w-12 h-12 text-gray-400 mx-auto" />
                <div>
                  <p className="text-lg font-medium text-gray-700">点击上传图片</p>
                  <p className="text-sm text-gray-500 mt-1">支持 JPG、PNG、GIF 格式</p>
                  {!currentProvider && (
                    <p className="text-sm text-orange-600 mt-2">请先选择一个支持视觉理解的服务商</p>
                  )}
                </div>
              </div>
            )}
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            disabled={!currentProvider}
          />
        </div>
      </div>

      <div className="flex-1 p-6 border-l border-gray-200">
        <div className="space-y-6">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-900">生成的主提示词</h3>
              {prompt && (
                <button
                  onClick={() => handleCopy(prompt)}
                  className="flex items-center space-x-1 text-sm text-blue-600 hover:text-blue-700"
                >
                  <Copy className="w-4 h-4" />
                  <span>复制</span>
                </button>
              )}
            </div>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={currentProvider ? "上传图片后将自动生成提示词" : "请先选择一个支持视觉理解的服务商"}
              className="w-full h-32 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              disabled={!prompt && !currentProvider}
            />
            {prompt && (
              <button
                onClick={handleSendToImageGen}
                className="mt-2 flex items-center space-x-1 px-3 py-1 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
              >
                <span>发送到文字→图片</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {variants.length > 0 && (
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-3">提示词变体</h3>
              <div className="space-y-2">
                {variants.map((variant, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="flex-1 p-3 bg-gray-50 rounded-lg">
                      <p className="text-sm text-gray-700">{variant}</p>
                    </div>
                    <button
                      onClick={() => handleCopy(variant)}
                      className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}