# AIbot 前端（Vite + React）

一个基于 Vite + React + TypeScript 的前端项目，支持：

- 聊天（本地保存会话，选择不同 AI 服务商）
- 图片→提示词、文字→图片、文字→视频（界面已有，部分功能需配置服务商；示例截图中“图片→提示词”模式会提示“请先选择一个支持视觉理解的服务商”）

## 架构（一句话版）

- 页面骨架与模式切换：`src/App.tsx`
- 组件：`Header`、`ChatMode`、`ChatHistory`、`SettingsModal`
- 服务商对接：`utils/providerManager.ts` + `services/aiProviders.ts`
- 全局状态：`store/appStore.ts`（Zustand）
- 类型：`types/aiProviders.ts`
- 构建：`vite.config.ts`

## 安装与启动

1. 安装依赖：`npm i`
2. 类型检查：`npm run check`
3. 启动开发：`npm run dev`

浏览器打开提示的本地地址即可访问。

## 配置 AI 服务商（必看）

1. 打开右上角“设置”→“AI 服务商管理”
2. 手动添加服务商：填写 `模型ID`、`API 密钥`，必要时填写 `API 地址`
3. 测试连通性：点击卡片上的试管按钮

提示：密钥会保存在浏览器本地（`localStorage`），请勿在公共设备使用。

## 打包（不部署）

需要静态网页时运行：`npm run build`，产物在 `dist/`，可直接用于 GitHub Pages。

> 当前任务不做部署，只做本地验证与文档更新。

## 常见问题

- 没有选择服务商时，聊天输入框会被禁用。
- 如果使用 Google Gemini / OpenAI 等，需确保账号与密钥可用且接口地址正确。

## 版本

每次更新会同步版本号（见 `package.json`）。本次计划升级到 `0.1.0`。
