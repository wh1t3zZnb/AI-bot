import React, { useState } from 'react'
import { Send, Play, Download } from 'lucide-react'

interface GeneratedVideo {
  id: string
  thumbnail: string
  prompt: string
  model: string
  duration: string
  resolution: string
}

export function TextToVideoMode() {
  const [prompt, setPrompt] = useState('')
  const [selectedModel, setSelectedModel] = useState('sora')
  const [videos, setVideos] = useState<GeneratedVideo[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [duration, setDuration] = useState('5s')
  const [resolution, setResolution] = useState('1080p')

  const models = [
    { id: 'sora', name: 'Sora2' },
    { id: 'veo', name: 'Veo3.1' },
  ]

  const durations = [
    { value: '5s', name: '5秒' },
    { value: '10s', name: '10秒' },
    { value: '15s', name: '15秒' },
  ]

  const resolutions = [
    { value: '720p', name: '720p' },
    { value: '1080p', name: '1080p' },
    { value: '4k', name: '4K' },
  ]

  const handleGenerate = async () => {
    if (!prompt.trim()) return

    setIsLoading(true)
    
    // 模拟视频生成
    setTimeout(() => {
      const newVideo: GeneratedVideo = {
        id: Date.now().toString(),
        thumbnail: `https://trae-api-sg.mchost.guru/api/ide/v1/text_to_image?prompt=${encodeURIComponent('视频缩略图：' + prompt)}&image_size=landscape_16_9`,
        prompt,
        model: selectedModel,
        duration,
        resolution,
      }
      setVideos(prev => [newVideo, ...prev])
      setIsLoading(false)
    }, 3000)
  }

  const handlePlay = (video: GeneratedVideo) => {
    console.log('播放视频：', video.id)
  }

  const handleDownload = (video: GeneratedVideo) => {
    console.log('下载视频：', video.id)
  }

  return (
    <div className="flex flex-col h-full">
      <div className="p-6 border-b border-gray-200">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              提示词
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="输入要生成视频的提示词..."
              className="w-full h-24 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
          </div>
          
          <div className="flex space-x-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                模型选择
              </label>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {models.map((model) => (
                  <option key={model.id} value={model.id}>
                    {model.name}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                视频时长
              </label>
              <select
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {durations.map((d) => (
                  <option key={d.value} value={d.value}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                分辨率
              </label>
              <select
                value={resolution}
                onChange={(e) => setResolution(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {resolutions.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <button
            onClick={handleGenerate}
            disabled={!prompt.trim() || isLoading}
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
                <span>生成视频</span>
              </>
            )}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6">
        {videos.length === 0 ? (
          <div className="text-center text-gray-500 mt-8">
            <p>还没有生成视频</p>
            <p className="text-sm mt-2">输入提示词开始生成</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {videos.map((video) => (
              <div key={video.id} className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="relative">
                  <img
                    src={video.thumbnail}
                    alt={video.prompt}
                    className="w-full h-32 object-cover"
                  />
                  <button
                    onClick={() => handlePlay(video)}
                    className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 text-white hover:bg-opacity-60 transition-colors"
                  >
                    <Play className="w-8 h-8" />
                  </button>
                </div>
                <div className="p-4">
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">{video.prompt}</p>
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-3">
                    <span>{video.model}</span>
                    <span>{video.duration} · {video.resolution}</span>
                  </div>
                  <div className="flex space-x-2">
                    <button
                      onClick={() => handlePlay(video)}
                      className="flex-1 flex items-center justify-center space-x-1 px-2 py-1 text-sm text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    >
                      <Play className="w-3 h-3" />
                      <span>播放</span>
                    </button>
                    <button
                      onClick={() => handleDownload(video)}
                      className="flex-1 flex items-center justify-center space-x-1 px-2 py-1 text-sm text-green-600 hover:bg-green-50 rounded transition-colors"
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