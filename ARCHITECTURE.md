# 项目架构详解（AIbot 前端）

## 总览

- 技术栈：Vite + React 18 + TypeScript + TailwindCSS + Zustand
- 运行入口：`index.html` 挂载 `#root`，加载 `src/main.tsx`（index.html:21-23；src/main.tsx:1-10）
- 页面骨架：`src/App.tsx`（src/App.tsx:1-50）

## 模块拆分

- 组件层：
  - `Header` 顶部导航与设置入口（src/components/Header.tsx:1-86）
  - `ChatMode` 聊天主功能（发送文字/图片/文件，调用服务商）（src/components/ChatMode.tsx:1-372）
  - `ChatHistory` 左侧历史、功能入口、触摸滑动控制（src/components/ChatHistory.tsx:1-240）
  - `SettingsModal` 设置弹窗，集成服务商管理（src/components/SettingsModal.tsx:1-157）

- 状态层（Zustand）：
  - `store/appStore.ts` 管理当前模式、服务商选择、会话与消息、设置等（src/store/appStore.ts:1-235）
  - 会话持久化：使用 `localStorage` 键 `chat-conversations`（src/store/appStore.ts:66-74, 158-159, 175-177, 195-197, 219-221）

- 服务商层：
  - `utils/providerManager.ts` 统一读取/保存配置，实例化具体服务商，校验与测试（src/utils/providerManager.ts:13-203）
    - 配置持久化：`localStorage` 键 `ai-provider-configs`（src/utils/providerManager.ts:44-61）
    - 提供 `add/update/remove/get/test` 等操作（src/utils/providerManager.ts:95-201）
  - `services/aiProviders.ts` 针对 OpenAI/Gemini/DeepSeek/SiliconFlow/OpenRouter/Volcano/Custom 的实现（src/services/aiProviders.ts:1-380）
    - 通用头与请求：`BaseAIProvider`（src/services/aiProviders.ts:11-48）
    - 各家 `chat` / `generateImage` / `imageToPrompt` 实现：对应类中方法

- 类型层：
  - `types/aiProviders.ts` 定义服务商、模型、消息、请求/响应结构（src/types/aiProviders.ts:1-80）

- 配置与构建：
  - `vite.config.ts` 插件与构建配置（src/vite.config.ts:1-30）
  - Tailwind 配置与全局样式（tailwind.config.js:3-13；src/index.css:1-14）

## 数据流说明

1. 进入页面：`App` 渲染左侧历史、右侧主区。当前模式来自 `useAppStore().currentMode`（src/App.tsx:7-18, 41-47）
2. 设置服务商：在 `SettingsModal` → `SimpleProviderManager` 中新增/编辑，数据写入 `providerManager` 并持久化（src/components/SettingsModal.tsx:60-81；src/components/SimpleProviderManager.tsx:87-95, 146-150, 152-170）
3. 选择服务商与模型：`ChatMode` 根据是否有图片选择聊天/视觉模型（src/components/ChatMode.tsx:66-70, 232-237）
4. 发送消息：
   - 先把用户消息写入会话（src/components/ChatMode.tsx:95-101）
   - 获取服务商实例并发起 `chat` 请求（src/components/ChatMode.tsx:106-147；src/services/aiProviders.ts:*）
   - 把 AI 回复写入会话（src/components/ChatMode.tsx:149-152）
   - 会话自动保存到 `localStorage`（src/components/ChatMode.tsx:47-56）

## 错误处理

- 服务商请求失败：捕获后在对话中追加一条错误提示（src/components/ChatMode.tsx:170-176）
- 读取配置失败：控制台记录并回退为空（src/store/appStore.ts:67-74）

## 交互要点

- 侧边栏可通过按钮或触摸滑动开/关（src/components/Header.tsx:24-31, 38-52；src/components/ChatHistory.tsx:75-102）
- 聊天输入框回车发送（src/components/ChatMode.tsx:352-367）

## 本地存储键位

- `chat-conversations`：会话数组（含消息）
- `ai-provider-configs`：服务商配置数组

## 启动与打包

- 安装：`npm i`
- 检查：`npm run check`
- 开发：`npm run dev`
- 打包：`npm run build` → 产物在 `dist/`（用于静态部署）

## 约定与规范

- 每次改动同步版本号（见 `package.json`）
- 模块化、清晰职责；避免在仓库中保留真实密钥