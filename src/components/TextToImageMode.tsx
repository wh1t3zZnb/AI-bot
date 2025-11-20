import React, { useState, useEffect } from 'react'
import { Send, Download } from 'lucide-react'
import { useAppStore } from '../store/appStore'
import { providerManager } from '../utils/providerManager'
import { ImageGenerationRequest } from '../types/aiProviders'

interface GeneratedImage {
  id: string
  url: string
  prompt: string
  model: string
  provider: string
}

export function TextToImageMode() {
  const { providers, selectedImageProvider, setSelectedImageProvider } = useAppStore()
  const [prompt, setPrompt] = useState('')
  const [negativePrompt, setNegativePrompt] = useState('')
  const [images, setImages] = useState<GeneratedImage[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [width, setWidth] = useState(1024)
  const [height, setHeight] = useState(1024)
  const [steps, setSteps] = useState(20)
  const [guidanceScale, setGuidanceScale] = useState(7.5)

  // 初始化时加载服务商
  useEffect(() => {
    // 只从providerManager加载用户保存的配置，不加载默认配置
    const savedConfigs = providerManager.getConfigurations()
    if (savedConfigs.length > 0 && providers.length === 0) {
      useAppStore.getState().initializeProviders()
    }
  }, [])

  // 获取支持图像生成的服务商
  const imageProviders = providers.filter(p => p.supportsImageGeneration)
  
  // 当前选中的服务商
  const currentProvider = providers.find(p => p.id === selectedImageProvider)

  const handleGenerate = async () => {
    if (!prompt.trim()) return
    if (!currentProvider) {
      alert('请先选择一个图像生成服务商')
      return
    }

    setIsLoading(true)
    
    try {
      const providerInstance = providerManager.getProvider(currentProvider.id)
      if (!providerInstance || !providerInstance.generateImage) {
        throw new Error('该服务商不支持图像生成')
      }

      // 选择合适的模型
      const model = currentProvider.models.find(m => m.type === 'image')
      if (!model) {
        throw new Error('该服务商没有可用的图像生成模型')
      }

      const request: ImageGenerationRequest = {
        model: model.id,
        prompt: prompt,
        negativePrompt: negativePrompt || undefined,
        width: width,
        height: height,
        steps: steps,
        guidanceScale: guidanceScale
      }

      const response = await providerInstance.generateImage(request)

      if (response.images && response.images.length > 0) {
        const newImages: GeneratedImage[] = response.images.map((url, index) => ({
          id: `${Date.now()}-${index}`,
          url: url,
          prompt: prompt,
          model: model.name,
          provider: currentProvider.name
        }))
        
        setImages(prev => [...newImages, ...prev])
      } else {
        throw new Error('图像生成失败：没有返回图片')
      }
      
    } catch (error) {
      console.error('图像生成失败:', error)
      alert(`图像生成失败: ${error instanceof Error ? error.message : '未知错误'}`)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDownload = (image: GeneratedImage) => {
    const link = document.createElement('a')
    link.href = image.url
    link.download = `generated-${image.id}.png`
    link.click()
  }

  return (
    <div className="flex flex-col h-full">
      {/* 当前模型显示 */}
      {currentProvider && (
        <div className="border-b border-gray-200 p-4 bg-white">
          <div className="flex items-center space-x-4">
            <div className="text-sm text-gray-600">
              当前模型: {currentProvider.models.find(m => m.type === 'image')?.name || '默认模型'}
            </div>
            <div className="text-xs text-gray-500">
              服务商: {currentProvider.name}
            </div>
          </div>
        </div>
      )}

      <div className="p-6 border-b border-gray-200">
        <div className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              提示词
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="输入要生成图片的提示词..."
              className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              负面提示词（可选）
            </label>
            <textarea
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              placeholder="输入不希望在图片中出现的内容..."
              className="w-full h-16 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                宽度
              </label>
              <input
                type="number"
                value={width}
                onChange={(e) => setWidth(parseInt(e.target.value) || 1024)}
                min="256"
                max="2048"
                step="64"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                高度
              </label>
              <input
                type="number"
                value={height}
                onChange={(e) => setHeight(parseInt(e.target.value) || 1024)}
                min="256"
                max="2048"
                step="64"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                采样步数
              </label>
              <input
                type="number"
                value={steps}
                onChange={(e) => setSteps(parseInt(e.target.value) || 20)}
                min="1"
                max="100"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                引导系数
              </label>
              <input
                type="number"
                value={guidanceScale}
                onChange={(e) => setGuidanceScale(parseFloat(e.target.value) || 7.5)}
                min="1"
                max="20"
                step="0.1"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading || !currentProvider}
            className="w-full flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>生成中...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                <span>{currentProvider ? '生成图片' : '请先选择服务商'}</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {images.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>还没有生成图片</p>
            <p className="text-sm mt-2">输入提示词开始生成</p>
            {!currentProvider && (
              <p className="text-sm mt-2 text-orange-600">请先选择一个图像生成服务商</p>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {images.map((image) => (
              <div key={image.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <img
                  src={image.url}
                  alt={image.prompt}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{image.prompt}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs text-gray-500">{image.provider}</div>
                      <div className="text-xs text-gray-400">{image.model}</div>
                    </div>
                    <button
                      onClick={() => handleDownload(image)}
                      className="flex items-center space-x-1 px-2 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      <span>下载</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}