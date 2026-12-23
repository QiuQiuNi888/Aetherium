<div align="center">

<img src="docs/assets/logo.png" alt="Aetherium Logo" width="120" height="120">

# ✦ Aetherium ✦

**An Open-Source AI Roleplay & Storytelling Platform**

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0.html)
[![Status: Alpha](https://img.shields.io/badge/status-alpha-orange)](https://github.com/QiuQiuNi888/Aetherium)
[![Platform: Cloudflare](https://img.shields.io/badge/platform-Cloudflare%20Pages%20%2B%20Workers-7c6aef)](https://pages.cloudflare.com)
[![PWA: iPhone](https://img.shields.io/badge/iPhone-PWA-ff6b9d)](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6)](https://www.typescriptlang.org)
[![React](https://img.shields.io/badge/React-18-61dafb)](https://react.dev)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen)](CONTRIBUTING.md)

[English](#english) · [简体中文](#简体中文) · [繁體中文](#繁體中文) · [日本語](#日本語) · [한국어](#한국어)

</div>

---

<a name="english"></a>

# 🇬🇧 English

## What is Aetherium?

**Aetherium** is a free and open-source AI roleplay and interactive storytelling platform. Create AI characters, have immersive conversations, advance branching storylines, build relationships, and explore infinite worlds — with **all your data under your control**.

> Not just another "AI chat wrapper." Aetherium is a **complete roleplay engine + social creation platform** built for depth, freedom, and immersion.

### 🌟 Why Aetherium?

| | SillyTavern | Janitor AI | **Aetherium** |
|---|---|---|---|
| Open Source | ✅ AGPL | ❌ | ✅ **AGPL v3** |
| Deployment | Local only | Cloud SaaS only | **Triple-target** (Cloud / Self-host / Local) |
| Onboarding | Steep learning curve | Easy | **Easy → Expert (progressive)** |
| Memory System | WorldInfo | Chat Memory | **Triple-track Memory Engine** |
| RPG System | Basic | None | **Fully custom stats** |
| Storylines | None | None | **Branching + Save/Load + Multiple endings** |
| Feature Toggles | Limited | None | **370+ features, all toggleable** |
| Social / Group Chat | None | Partial | **Group chat + Collaborative stories** |
| Output Panel | None | None | **Affection / Inner OS / Stats visualization** |
| iPhone Experience | Responsive web | Native app | **Deep PWA optimization** |
| Data Sovereignty | ✅ Local | ❌ Platform-owned | ✅ **One-click SQLite export** |
| Cost | Free | Free + Paid | **100% Free, BYO API** |

### ✨ Key Features

#### 🧠 Triple-track Memory Engine
Solves the #1 pain point in AI roleplay — "the AI forgot what happened 10 chapters ago."
- **Short-term**: Rolling context + auto-summarization for seamless conversations
- **Mid-term**: Key fact extraction (names, relationships, promises, items, emotional shifts)
- **Long-term**: Vector retrieval + WorldBook trigger activation — remember across 100+ chapters
- **Memory Panel**: Visualize, edit, lock, and manage what the AI remembers
- **AI Preference Learning**: The AI learns your style over time (can be turned off)

#### 🤖 Multi-model Gateway (BYO API)
Bring your own API key — no subscriptions, no lock-in.
- OpenAI · Claude · Gemini · DeepSeek · Qwen · Llama · Mistral · Ollama · KoboldAI · OpenRouter
- Custom OpenAI-compatible endpoints
- Model capability tags (long context / roleplay-friendly / cheap / fast / creative)
- Model preset bundles (sampling params + system prompts + character adapters)
- Auto-routing by scene / cost / speed
- A/B comparison across models
- Token usage tracking with cost conversion

#### 📊 Unified Output Panel (Industry-first)
Every AI response is parsed into structured blocks and visualized:
```
┌────────────────────────────────────┐
│  💗 Affection  ████████░░ 78 (+5)   │
│     ↳ Reason: "You said something  │
│        sweet"                       │
│  😊 Emotion: Happy (80%)            │
│  📍 Scene: Café · Evening · Rain    │
│  📊 Stats: STR+1 | CHA+2           │
│  🧠 Memory: "User likes latte"      │
│  💭 Inner OS: "Why is he so sweet   │
│     today..."                       │
└────────────────────────────────────┘
```
- Inner monologue display (italic / quote / overlay / panel / hidden)
- Affection change with reason
- Stat changes with progress bars
- Scene info (location / time / weather / mood)
- Memory update notifications
- **Every element individually toggleable**

#### 🎲 Custom RPG System
- **Define your own stats**: Strength, Charisma, Gold, Fame, Sanity — anything you want
- **Stat templates**: DND / JRPG / Modern / Custom
- **Stat change mechanics** (all toggleable): AI story inference / Manual / Dice rolls / Quest rewards / Affection linkage / Event triggers
- Backpack, Quest system, Dice rolls, Turn-based combat, DM mode
- Party management, NPC control, Multi-character coordination

#### 📖 Storyline Engine
- Main/side quest progression with triggers
- AI-generated branching choices (2-3 options)
- Interactive story tree (browse / jump / backtrack)
- Save & Load at any point
- Multiple ending tracking with collection rate
- Scene transitions (time / weather / location / mood)
- Script export (Markdown / EPUB / PDF)

#### 🎛️ Everything Toggleable
370+ features. Every single one can be turned on/off.
- Three-level override: **Global → Session → Character**
- Pure mode presets: Full / Chat-only / Novel / TTRPG / Minimal / Privacy
- Configure once, switch anytime

#### 📱 iPhone-first PWA
- Add to Home Screen → full-screen app experience
- Swipe gestures (reply / delete / menu / like)
- Haptic feedback on key actions
- Face ID / Touch ID lock
- Background audio (TTS / voice calls)
- Offline support with Service Worker
- Widget (daily check-in / affection / recent chats)
- Dark mode / Dynamic Type / Low Power Mode
- Cold start < 1.5s · 60fps animations · < 150MB memory

#### 🎨 Premium UI
- **3 themes**: Dark Night (default) / Bright / Custom Theme Editor
- **5 languages**: English · Simplified Chinese · Traditional Chinese · Japanese · Korean
- **20+ meaningful animations**: Message entrance / Affection float / Achievement unlock / Scene transition / Story branch expand...
- **9 particle effects**: Fireworks / Snow / Rain / Stars / Hearts / Fireflies / Falling leaves / Cherry blossoms / Dark particles
- **Glassmorphism** design with layered depth
- **8 responsive breakpoints** (320px → 1920px+)

#### 🔒 Your Data, Always
- **Local-first**: SQLite file on your machine (Lite mode)
- **One-click export**: Full data → standard SQLite file
- **Transparent logs**: See exactly what prompt is sent to the AI
- **One-click wipe**: Delete all traces anytime
- **Anonymous mode**: Use without any account

#### 🌍 Free & Open Source
- AGPL v3 license
- No registration required (anonymous mode available)
- No fees, no subscriptions — bring your own API key
- No tracking, no telemetry
- Self-host, modify, deploy — freedom guaranteed

### 🚀 Quick Start

#### Option 1: Cloudflare (Recommended — Free, Always Online)

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
pnpm install

npx wrangler pages deploy ./apps/web/dist    # Frontend → Pages
npx wrangler deploy                           # Backend → Workers
npx wrangler d1 create aetherium-db           # Database → D1
npx wrangler r2 bucket create aetherium-files # Files → R2

# Open https://your-app.pages.dev on iPhone → Add to Home Screen
```

#### Option 2: Local (100% Data on Your Machine)

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
cp config/lite.config.yaml config/config.yaml
pnpm install
pnpm dev
# → http://localhost:3000
```

#### Option 3: Self-hosted (Docker, Any VPS)

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
docker compose up -d
# → http://localhost:3000
```

### 📱 iPhone Setup

1. Open your deployment URL in **Safari**
2. Tap the **Share** button
3. Tap **Add to Home Screen**
4. Done — full-screen app with gestures, notifications, and offline support

### 🏗️ Architecture

```
┌──────────────────────────────────────────────────┐
│            iPhone PWA · Web · Desktop             │
├──────────────────────────────────────────────────┤
│  Chat · Characters · Social · Gamification        │
│  World Building · Stories · RPG · Plugins          │
├──────────────────────────────────────────────────┤
│  Triple-track Memory │ Multi-model Gateway         │
│  Multi-modal (Image / Voice / Live2D / BGM)        │
├──────────────────────────────────────────────────┤
│  Platform Adapter Layer (Adapter Pattern)          │
│  D1 / SQLite / PostgreSQL                          │
│  R2 / Local FS / S3                                │
│  Vectorize / sqlite-vec / pgvector                 │
├──────────────────────────────────────────────────┤
│  Cloudflare (Free) │ Self-hosted │ Local           │
└──────────────────────────────────────────────────┘
```

### 📂 Project Structure

```
Aetherium/
├── packages/
│   ├── core/            # Business logic (memory/gateway/character/chat/RPG/story)
│   ├── platform/        # Platform adapters (D1/SQLite/PG · R2/Local/S3)
│   ├── ui/              # Design system (components/motion/particles/i18n)
│   └── shared/          # Shared utilities & types
├── apps/
│   ├── web/             # React PWA main app
│   ├── worker/          # Cloudflare Workers backend
│   └── server/          # Self-hosted Node.js backend
├── config/              # cloudflare.config.yaml / selfhosted.config.yaml / lite.config.yaml
├── docker/              # Docker one-click deployment
├── docs/                # Documentation (user/dev/API/deployment)
└── tests/               # Tests (unit/integration/e2e)
```

### 🤝 Contributing

We welcome contributions! Please read [CONTRIBUTING.md](CONTRIBUTING.md).

- 🐛 Report bugs → [Issues](https://github.com/QiuQiuNi888/Aetherium/issues)
- 💡 Suggest features → [Discussions](https://github.com/QiuQiuNi888/Aetherium/discussions)
- 🔧 Submit PRs → Fork & Pull Request

### 📜 License

This project is licensed under [AGPL v3](LICENSE).

**You may:**
- ✅ Use, modify, and deploy privately
- ✅ Deploy publicly (with obligations below)
- ✅ Use commercially (under AGPL v3)

**You must:**
- 📌 Preserve attribution (copyright headers + links)
- 📌 Any public deployment must **open-source all modifications**
- 📌 Derivative projects must also use AGPL v3

**Recommended attribution:**
> Powered by [Aetherium](https://github.com/QiuQiuNi888/Aetherium), licensed under AGPL v3.

---

<a name="简体中文"></a>

# 🇨🇳 简体中文

## Aetherium 是什么？

**Aetherium** 是一个免费开源的 AI 角色扮演与互动叙事平台。你可以创建 AI 角色，与它们进行沉浸式对话，推进分支剧情、养成好感度、探索无限世界——**所有数据掌握在自己手里**。

> 不是又一个"AI 聊天壳子"。Aetherium 是一个**完整的角色扮演引擎 + 社交创作平台**，为深度、自由和沉浸感而生。

### 🌟 为什么选 Aetherium？

| | SillyTavern | Janitor AI | **Aetherium** |
|---|---|---|---|
| 开源 | ✅ AGPL | ❌ | ✅ **AGPL v3** |
| 部署方式 | 仅本地 | 仅云端 SaaS | **三种可选**（云端/自托管/本地） |
| 上手难度 | 高 | 低 | **低→高渐进** |
| 记忆系统 | 世界书 | Chat Memory | **三轨记忆引擎** |
| RPG 系统 | 基础 | 无 | **完全自定义属性** |
| 故事线 | 无 | 无 | **分支 + 存读档 + 多结局** |
| 功能开关 | 有限 | 无 | **370+ 功能全部可开关** |
| 社交/群聊 | 无 | 部分 | **群聊 + 协作故事** |
| 输出面板 | 无 | 无 | **好感度/内心OS/属性可视化** |
| iPhone 体验 | 响应式网页 | 有 App | **PWA 深度优化** |
| 数据主权 | ✅ 本地 | ❌ 平台所有 | ✅ **一键导出 SQLite** |
| 费用 | 免费 | 免费+付费 | **完全免费，自带 API** |

### ✨ 核心特性

#### 🧠 三轨记忆引擎
解决 AI 角色扮演的最大痛点——"AI 忘了十章前说过的话"。
- **短期**：滚动上下文 + 自动摘要，对话流畅不中断
- **中期**：关键事实抽取（人名/关系/承诺/物品/情感变化）
- **长期**：向量检索 + 世界书触发词激活，百章剧情不崩设定
- **记忆面板**：可视化查看/编辑/锁定 AI 记住了什么
- **AI 偏好学习**：越聊越懂你（可关闭）

#### 🤖 多模型网关（自带 API）
自带 API key——不收订阅费，不绑定平台。
- OpenAI · Claude · Gemini · DeepSeek · Qwen · Llama · Mistral · Ollama · KoboldAI · OpenRouter
- 自定义 OpenAI 兼容接口
- 模型能力标签（长上下文/角色扮演友好/便宜/快/创意写作）
- 模型预设包（采样参数 + 系统提示词 + 角色适配）
- 按场景/成本/速度自动路由
- A/B 多模型对比
- Token 用量追踪 + 成本换算

#### 📊 统一输出面板（业界首创）
每条 AI 回复解析为结构化区块，可视化呈现：
```
┌────────────────────────────────────┐
│  💗 好感度  ████████░░ 78 (+5)       │
│     ↳ 原因："你说了一句贴心的话"     │
│  😊 情绪：开心 (80%)                │
│  📍 场景：咖啡厅 · 傍晚 · 小雨       │
│  📊 属性：力量+1 | 魅力+2           │
│  🧠 记忆："用户喜欢拿铁"             │
│  💭 内心OS："他今天怎么这么温柔..."   │
└────────────────────────────────────┘
```
- 内心 OS 显示（斜体/引号/浮层/面板/隐藏）
- 好感度变化 + 原因
- 属性变化 + 进度条
- 场景信息（地点/时间/天气/氛围）
- 记忆更新提示
- **每个元素都可单独开关**

#### 🎲 自定义 RPG 系统
- **自定义属性**：力量/魅力/金钱/声望/SAN 值……想定义什么就定义什么
- **属性模板**：DND / 日式 RPG / 现代都市 / 自定义
- **变化机制**（全部可关）：AI 剧情推断 / 手动调整 / 掷骰判定 / 任务奖励 / 好感度联动 / 事件触发
- 背包系统、任务系统、掷骰系统、回合制战斗、DM 主持人模式
- 队伍管理、NPC 控制、多角色协同

#### 📖 故事线引擎
- 主线/支线推进 + 触发器
- AI 生成分支选择（2-3 个走向）
- 交互式剧情树（浏览/跳转/回溯）
- 任意节点存档/读档
- 多结局追踪 + 收集率
- 场景切换（时间/天气/地点/氛围）
- 剧本导出（Markdown / EPUB / PDF）

#### 🎛️ 一切皆可开关
370+ 功能点，每一个都可以开/关。
- 三层覆盖：**全局 → 会话 → 角色**
- 纯净模式预设：全功能 / 纯聊天 / 小说 / 跑团 / 纯净 / 隐私
- 一次配置，随时切换

#### 📱 iPhone 优先 PWA
- 添加到主屏幕 → 全屏 App 体验
- 滑动手势（回复/删除/菜单/点赞）
- 关键操作触觉反馈
- Face ID / Touch ID 锁定
- 后台音频（TTS/语音通话）
- Service Worker 离线支持
- Widget 组件（签到/好感度/最近会话）
- 深色模式/动态字体/低电量模式
- 冷启动 < 1.5s · 60fps 动画 · < 150MB 内存

#### 🎨 顶级 UI
- **三主题**：暗夜（默认）/ 明亮 / 自定义主题编辑器
- **五语言**：English · 简体中文 · 繁體中文 · 日本語 · 한국어
- **20+ 有意义动效**：消息入场/好感度飘字/成就解锁/场景切换/剧情分支展开……
- **9 种粒子效果**：烟花/飘雪/飘雨/星星/爱心/萤火虫/落叶/樱花/暗夜微粒
- **毛玻璃质感** + 分层深度
- **8 个响应式断点**（320px → 1920px+）

#### 🔒 数据是你的
- **本地优先**：SQLite 文件在你的电脑上（Lite 模式）
- **一键导出**：全部数据 → 标准 SQLite 文件
- **透明日志**：查看发送给 AI 的完整 prompt
- **一键清除**：随时删除所有数据
- **匿名模式**：无需注册即可使用

#### 🌍 免费开源
- AGPL v3 开源协议
- 无需注册（支持匿名模式）
- 不收费、不订阅——自带 API key
- 不追踪、不遥测
- 自托管、修改、部署——自由有保障

### 🚀 快速开始

#### 方式一：Cloudflare 部署（推荐——免费、永不下线）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
pnpm install

npx wrangler pages deploy ./apps/web/dist    # 前端 → Pages
npx wrangler deploy                           # 后端 → Workers
npx wrangler d1 create aetherium-db           # 数据库 → D1
npx wrangler r2 bucket create aetherium-files # 文件 → R2

# iPhone Safari 打开你的地址 → 添加到主屏幕
```

#### 方式二：本地运行（数据 100% 在自己电脑）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
cp config/lite.config.yaml config/config.yaml
pnpm install
pnpm dev
# → http://localhost:3000
```

#### 方式三：Docker 自托管（一台 VPS 搞定）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
docker compose up -d
# → http://localhost:3000
```

### 📱 iPhone 使用方法

1. Safari 打开你的部署地址
2. 点击 **分享** 按钮
3. 点击 **添加到主屏幕**
4. 完成——现在就是一个支持手势、通知、离线的全屏 App

### 🏗️ 架构

```
┌──────────────────────────────────────────────────┐
│            iPhone PWA · Web · Desktop             │
├──────────────────────────────────────────────────┤
│  对话 · 角色 · 社交 · 游戏化 · 世界构建 · 故事线   │
│  RPG · 生产力 · 管理后台 · 插件                    │
├──────────────────────────────────────────────────┤
│  三轨记忆 │ 多模型网关                             │
│  多模态生成（图像/语音/Live2D/BGM）                │
├──────────────────────────────────────────────────┤
│  平台适配层（Adapter 模式）                        │
│  D1 / SQLite / PostgreSQL                         │
│  R2 / 本地文件 / S3                                │
│  Vectorize / sqlite-vec / pgvector                │
├──────────────────────────────────────────────────┤
│  Cloudflare（免费）│ 自托管 │ 本地                 │
└──────────────────────────────────────────────────┘
```

### 📂 项目结构

```
Aetherium/
├── packages/
│   ├── core/            # 业务逻辑（记忆/网关/角色/对话/RPG/故事线）
│   ├── platform/        # 平台适配层（D1/SQLite/PG · R2/本地/S3）
│   ├── ui/              # 设计系统（组件/动效/粒子/多语言）
│   └── shared/          # 共享工具与类型
├── apps/
│   ├── web/             # React PWA 主应用
│   ├── worker/          # Cloudflare Workers 后端
│   └── server/          # 自托管 Node.js 后端
├── config/              # cloudflare / selfhosted / lite 配置
├── docker/              # Docker 一键部署
├── docs/                # 文档（用户/开发/API/部署）
└── tests/               # 测试（单测/集成/E2E）
```

### 🤝 贡献

欢迎贡献！请阅读 [CONTRIBUTING.md](CONTRIBUTING.md)。

- 🐛 提交 Bug → [Issues](https://github.com/QiuQiuNi888/Aetherium/issues)
- 💡 功能建议 → [Discussions](https://github.com/QiuQiuNi888/Aetherium/discussions)
- 🔧 提交 PR → Fork + Pull Request

### 📜 开源协议

本项目采用 [AGPL v3](LICENSE) 协议开源。

**你可以：**
- ✅ 自用、修改、私有部署
- ✅ 公网部署（遵守下方义务）
- ✅ 商用（遵守 AGPL v3）

**你必须：**
- 📌 保留本项目出处（版权头 + 链接）
- 📌 任何公网部署，**修改后的源码必须公开**
- 📌 派生项目同样采用 AGPL v3

**推荐署名：**
> Powered by [Aetherium](https://github.com/QiuQiuNi888/Aetherium), licensed under AGPL v3.

---

<a name="繁體中文"></a>

# 🇹🇼 繁體中文

## Aetherium 是什麼？

**Aetherium** 是一個免費開源的 AI 角色扮演與互動敘事平台。你可以創建 AI 角色，與它們進行沉浸式對話，推進分支劇情、養成好感度、探索無限世界——**所有數據掌握在自己手裡**。

> 不是又一個「AI 聊天殼子」。Aetherium 是一個**完整的角色扮演引擎 + 社交創作平台**，為深度、自由和沉浸感而生。

### 🌟 為什麼選 Aetherium？

| | SillyTavern | Janitor AI | **Aetherium** |
|---|---|---|---|
| 開源 | ✅ AGPL | ❌ | ✅ **AGPL v3** |
| 部署方式 | 僅本地 | 僅雲端 SaaS | **三種可選**（雲端/自託管/本地） |
| 上手難度 | 高 | 低 | **低→高漸進** |
| 記憶系統 | 世界書 | Chat Memory | **三軌記憶引擎** |
| RPG 系統 | 基礎 | 無 | **完全自定義屬性** |
| 故事線 | 無 | 無 | **分支 + 存讀檔 + 多結局** |
| 功能開關 | 有限 | 無 | **370+ 功能全部可開關** |
| 社交/群組 | 無 | 部分 | **群組 + 協作故事** |
| 輸出面板 | 無 | 無 | **好感度/內心OS/屬性可視化** |
| iPhone 體驗 | 響應式網頁 | 有 App | **PWA 深度優化** |
| 數據主權 | ✅ 本地 | ❌ 平台所有 | ✅ **一鍵匯出 SQLite** |
| 費用 | 免費 | 免費+付費 | **完全免費，自帶 API** |

### ✨ 核心特性

#### 🧠 三軌記憶引擎
解決 AI 角色扮演的最大痛點——「AI 忘了十章前說過的話」。
- **短期**：滾動上下文 + 自動摘要，對話流暢不中斷
- **中期**：關鍵事實抽取（人名/關係/承諾/物品/情感變化）
- **長期**：向量檢索 + 世界書觸發詞啟動，百章劇情不崩設定
- **記憶面板**：可視化查看/編輯/鎖定 AI 記住了什麼
- **AI 偏好學習**：越聊越懂你（可關閉）

#### 🤖 多模型閘道（自帶 API）
自帶 API key——不收訂閱費，不綁定平台。
- OpenAI · Claude · Gemini · DeepSeek · Qwen · Llama · Mistral · Ollama · KoboldAI · OpenRouter
- 自定義 OpenAI 兼容介面
- 模型能力標籤（長上下文/角色扮演友好/便宜/快/創意寫作）
- 模型預設包（採樣參數 + 系統提示詞 + 角色適配）
- 按場景/成本/速度自動路由
- A/B 多模型對比
- Token 用量追蹤 + 成本換算

#### 📊 統一輸出面板（業界首創）
每條 AI 回覆解析為結構化區塊，可視化呈現：
```
┌────────────────────────────────────┐
│  💗 好感度  ████████░░ 78 (+5)       │
│     ↳ 原因：「你說了一句貼心的話」   │
│  😊 情緒：開心 (80%)                │
│  📍 場景：咖啡廳 · 傍晚 · 小雨       │
│  📊 屬性：力量+1 | 魅力+2           │
│  🧠 記憶：「用戶喜歡拿鐵」           │
│  💭 內心OS：「他今天怎麼這麼溫柔...」 │
└────────────────────────────────────┘
```
- 內心 OS 顯示（斜體/引號/浮層/面板/隱藏）
- 好感度變化 + 原因
- 屬性變化 + 進度條
- 場景資訊（地點/時間/天氣/氛圍）
- 記憶更新提示
- **每個元素都可單獨開關**

#### 🎲 自定義 RPG 系統
- **自定義屬性**：力量/魅力/金錢/聲望/SAN 值……想定義什麼就定義什麼
- **屬性模板**：DND / 日式 RPG / 現代都市 / 自定義
- **變化機制**（全部可關）：AI 劇情推斷 / 手動調整 / 擲骰判定 / 任務獎勵 / 好感度聯動 / 事件觸發
- 背包系統、任務系統、擲骰系統、回合制戰鬥、DM 主持人模式
- 隊伍管理、NPC 控制、多角色協同

#### 📖 故事線引擎
- 主線/支線推進 + 觸發器
- AI 生成分支選擇（2-3 個走向）
- 互動式劇情樹（瀏覽/跳轉/回溯）
- 任意節點存檔/讀檔
- 多結局追蹤 + 收集率
- 場景切換（時間/天氣/地點/氛圍）
- 劇本匯出（Markdown / EPUB / PDF）

#### 🎛️ 一切皆可開關
370+ 功能點，每一個都可以開/關。
- 三層覆蓋：**全局 → 會話 → 角色**
- 純淨模式預設：全功能 / 純聊天 / 小說 / 跑團 / 純淨 / 隱私

#### 📱 iPhone 優先 PWA
- 新增到主螢幕 → 全屏 App 體驗
- 滑動手勢（回覆/刪除/選單/點讚）
- 關鍵操作觸覺反饋
- Face ID / Touch ID 鎖定
- 背景音訊（TTS/語音通話）
- Service Worker 離線支援
- Widget 組件（簽到/好感度/最近對話）
- 深色模式/動態字體/低電量模式
- 冷啟動 < 1.5s · 60fps 動畫 · < 150MB 記憶體

#### 🎨 頂級 UI
- **三主題**：暗夜（預設）/ 明亮 / 自定義主題編輯器
- **五語言**：English · 简体中文 · 繁體中文 · 日本語 · 한국어
- **20+ 有意義動效**：消息入場/好感度飄字/成就解鎖/場景切換/劇情分支展開……
- **9 種粒子效果**：煙花/飄雪/飄雨/星星/愛心/螢火蟲/落葉/櫻花/暗夜微粒
- **毛玻璃質感** + 分層深度
- **8 個響應式斷點**（320px → 1920px+）

#### 🔒 數據是你的
- **本地優先**：SQLite 文件在你的電腦上
- **一鍵匯出**：全部數據 → 標準 SQLite 文件
- **透明日誌**：查看發送給 AI 的完整 prompt
- **一鍵清除**：隨時刪除所有數據
- **匿名模式**：無需註冊即可使用

#### 🌍 免費開源
- AGPL v3 開源協議
- 無需註冊、不收費、不追蹤
- 自託管、修改、部署——自由有保障

### 🚀 快速開始

#### 方式一：Cloudflare 部署（推薦——免費、永不下線）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
pnpm install

npx wrangler pages deploy ./apps/web/dist    # 前端 → Pages
npx wrangler deploy                           # 後端 → Workers
npx wrangler d1 create aetherium-db           # 資料庫 → D1
npx wrangler r2 bucket create aetherium-files # 檔案 → R2
```

#### 方式二：本地運行（數據 100% 在自己電腦）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
cp config/lite.config.yaml config/config.yaml
pnpm install
pnpm dev
# → http://localhost:3000
```

#### 方式三：Docker 自託管

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
docker compose up -d
```

### 📱 iPhone 使用方法

1. Safari 打開部署網址
2. 點擊 **分享** 按鈕
3. 點擊 **新增到主螢幕**
4. 完成——全屏 App，支援手勢、通知、離線

### 🏗️ 架構

```
┌──────────────────────────────────────────────────┐
│            iPhone PWA · Web · Desktop             │
├──────────────────────────────────────────────────┤
│  對話 · 角色 · 社交 · 遊戲化 · 世界建構 · 故事線   │
│  RPG · 生產力 · 管理後台 · 外掛                    │
├──────────────────────────────────────────────────┤
│  三軌記憶 │ 多模型閘道                             │
│  多模態生成（圖像/語音/Live2D/BGM）                │
├──────────────────────────────────────────────────┤
│  平台適配層（Adapter 模式）                        │
│  D1 / SQLite / PostgreSQL                         │
│  R2 / 本地檔案 / S3                                │
│  Vectorize / sqlite-vec / pgvector                │
├──────────────────────────────────────────────────┤
│  Cloudflare（免費）│ 自託管 │ 本地                 │
└──────────────────────────────────────────────────┘
```

### 📂 專案結構

```
Aetherium/
├── packages/
│   ├── core/            # 業務邏輯（記憶/閘道/角色/對話/RPG/故事線）
│   ├── platform/        # 平台適配層（D1/SQLite/PG · R2/本地/S3）
│   ├── ui/              # 設計系統（元件/動效/粒子/多語言）
│   └── shared/          # 共享工具與型別
├── apps/
│   ├── web/             # React PWA 主應用
│   ├── worker/          # Cloudflare Workers 後端
│   └── server/          # 自託管 Node.js 後端
├── config/              # cloudflare / selfhosted / lite 設定
├── docker/              # Docker 一鍵部署
├── docs/                # 文檔（用戶/開發/API/部署）
└── tests/               # 測試（單元/整合/E2E）
```

### 🤝 貢獻

歡迎貢獻！請閱讀 [CONTRIBUTING.md](CONTRIBUTING.md)。

- 🐛 報告 Bug → [Issues](https://github.com/QiuQiuNi888/Aetherium/issues)
- 💡 功能建議 → [Discussions](https://github.com/QiuQiuNi888/Aetherium/discussions)
- 🔧 提交 PR → Fork + Pull Request

### 📜 開源協議

本專案採用 [AGPL v3](LICENSE) 協議開源。

**你可以：**
- ✅ 自用、修改、私有部署
- ✅ 公網部署（遵守下方義務）
- ✅ 商用（遵守 AGPL v3）

**你必須：**
- 📌 保留本專案出處（版權頭 + 連結）
- 📌 任何公網部署，**修改後的原始碼必須公開**
- 📌 派生專案同樣採用 AGPL v3

**推薦署名：**
> Powered by [Aetherium](https://github.com/QiuQiuNi888/Aetherium), licensed under AGPL v3.

---

<a name="日本語"></a>

# 🇯🇵 日本語

## Aetherium とは？

**Aetherium** は、無料かつオープンソースの AI ロールプレイ＆インタラクティブ・ストーリーテリング・プラットフォームです。AI キャラクターを作成し、没入感のある会話を楽しみ、分岐ストーリーを進め、関係性を育て、無限の世界を探検できます——**すべてのデータはあなたの手の中に**。

> 単なる「AI チャットのラッパー」ではありません。Aetherium は**完全なロールプレイングエンジン＋ソーシャル創作プラットフォーム**であり、深さ・自由・没入感のために構築されています。

### 🌟 Aetherium を選ぶ理由

| | SillyTavern | Janitor AI | **Aetherium** |
|---|---|---|---|
| オープンソース | ✅ AGPL | ❌ | ✅ **AGPL v3** |
| デプロイ | ローカルのみ | クラウド SaaS のみ | **3 つから選択**（クラウド/セルフホスト/ローカル） |
| 学習曲線 | 急峻 | 簡単 | **簡単 → エキスパート（段階的）** |
| メモリシステム | WorldInfo | Chat Memory | **三層メモリエンジン** |
| RPG システム | 基本 | なし | **完全カスタムステータス** |
| ストーリー | なし | なし | **分岐 + セーブ/ロード + マルチエンディング** |
| 機能トグル | 限定的 | なし | **370+ 機能すべてトグル可能** |
| ソーシャル / グループ | なし | 部分的 | **グループチャット + 協力ストーリー** |
| 出力パネル | なし | なし | **好感度 / 内面モノローグ / ステータス可視化** |
| iPhone 体験 | レスポンシブ Web | アプリあり | **PWA 深層最適化** |
| データ主権 | ✅ ローカル | ❌ プラットフォーム所有 | ✅ **SQLite 一括エクスポート** |
| 費用 | 無料 | 無料+有料 | **完全無料、BYO API** |

### ✨ 主な機能

#### 🧠 三層メモリエンジン
AI ロールプレイ最大の痛点——「AI が 10 章前のことを忘れてしまう」——を解決。
- **短期**：ローリングコンテキスト + 自動要約、会話はシームレス
- **中期**：重要事実抽出（名前/関係/約束/アイテム/感情の変化）
- **長期**：ベクトル検索 + WorldBook トリガー起動、100+ 章でも記憶維持
- **メモリパネル**：AI の記憶を可視化・編集・ロック
- **AI 嗜好学習**：会話するほど理解が深まる（オフ可能）

#### 🤖 マルチモデルゲートウェイ（BYO API）
API キーを持ち込む——サブスクリプションなし、ロックインなし。
- OpenAI · Claude · Gemini · DeepSeek · Qwen · Llama · Mistral · Ollama · KoboldAI · OpenRouter
- カスタム OpenAI 互換エンドポイント
- モデル能力タグ（長コンテキスト / ロールプレイ対応 / 安い / 高速 / クリエイティブ）
- モデルプリセットバンドル（サンプリングパラメータ + システムプロンプト + キャラクターアダプタ）
- シーン / コスト / 速度による自動ルーティング
- A/B モデル比較
- Token 使用量トラッキング + コスト換算

#### 📊 統一出力パネル（業界初）
すべての AI 応答を構造化ブロックとして解析し、可視化：
```
┌────────────────────────────────────┐
│  💗 好感度  ████████░░ 78 (+5)       │
│     ↳ 理由：「優しいことを言ってくれた」│
│  😊 感情：ハッピー (80%)             │
│  📍 シーン：カフェ · 夕方 · 雨        │
│  📊 ステータス：STR+1 | CHA+2       │
│  🧠 メモリ：「ユーザーはラテが好き」   │
│  💭 内面モノローグ：「今日はどうして   │
│     こんなに優しいの...」             │
└────────────────────────────────────┘
```
- 内面モノローグ表示（斜体/引用/オーバーレイ/パネル/非表示）
- 好感度変化 + 理由
- ステータス変化 + プログレスバー
- シーン情報（場所/時間/天気/雰囲気）
- メモリ更新通知
- **すべての要素を個別にトグル可能**

#### 🎲 カスタム RPG システム
- **独自ステータス定義**：力/魅力/ゴールド/名声/SAN 値……何でも定義可能
- **ステータステンプレート**：DND / JRPG / モダン / カスタム
- **変更メカニズム**（すべてトグル可能）：AI ストーリー推論 / 手動 / サイコロ判定 / クエスト報酬 / 好感度連動 / イベントトリガー
- バックパック、クエストシステム、サイコロ、ターンバトル、DM モード
- パーティ管理、NPC 制御、マルチキャラクター調整

#### 📖 ストーリーラインエンジン
- メイン/サイドクエスト進行 + トリガー
- AI 生成分岐選択（2-3 選択肢）
- インタラクティブストーリーツリー（閲覧/ジャンプ/バックトラック）
- 任意のポイントでセーブ/ロード
- マルチエンディングトラッキング + 収集率
- シーン遷移（時間/天気/場所/雰囲気）
- スクリプトエクスポート（Markdown / EPUB / PDF）

#### 🎛️ すべてトグル可能
370+ の機能、すべて ON/OFF 可能。
- 3 階層オーバーライド：**グローバル → セッション → キャラクター**
- ピュアモードプリセット：フル / チャットのみ / ノベル / TTRPG / ミニマル / プライバシー

#### 📱 iPhone ファースト PWA
- ホーム画面に追加 → フルスクリーンアプリ体験
- スワイプジェスチャー（返信/削除/メニュー/いいね）
- 触覚フィードバック
- Face ID / Touch ID ロック
- バックグラウンドオーディオ（TTS/音声通話）
- Service Worker オフライン対応
- ウィジェット（チェックイン/好感度/最近のチャット）
- ダークモード/ダイナミックタイプ/低電力モード
- コールドスタート < 1.5s · 60fps · < 150MB メモリ

#### 🎨 プレミアム UI
- **3 テーマ**：ダークナイト（デフォルト）/ ブライト / カスタムテーマエディタ
- **5 言語**：English · 简体中文 · 繁體中文 · 日本語 · 한국어
- **20+ 有意義なアニメーション**：メッセージ入場/好感度フロート/実績解除/シーン遷移/ストーリー分岐展開……
- **9 種のパーティクルエフェクト**：花吹雪/雪/雨/星/ハート/蛍/落ち葉/桜/ダークパーティクル
- **グラスモーフィズム** デザイン
- **8 つのレスポンシブブレークポイント**（320px → 1920px+）

#### 🔒 あなたのデータ
- **ローカルファースト**：SQLite ファイルがあなたのマシンに
- **一括エクスポート**：全データ → 標準 SQLite ファイル
- **透明ログ**：AI に送信される完全なプロンプトを確認
- **一括削除**：いつでも全データ削除
- **匿名モード**：アカウントなしで利用可能

#### 🌍 無料 & オープンソース
- AGPL v3 ライセンス
- 登録不要、無料、トラッキングなし
- セルフホスト・変更・デプロイ——自由が保証

### 🚀 クイックスタート

#### オプション 1：Cloudflare（推奨——無料、常時オンライン）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
pnpm install

npx wrangler pages deploy ./apps/web/dist    # フロントエンド → Pages
npx wrangler deploy                           # バックエンド → Workers
npx wrangler d1 create aetherium-db           # DB → D1
npx wrangler r2 bucket create aetherium-files # ファイル → R2
```

#### オプション 2：ローカル（データ 100% ローカル）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
cp config/lite.config.yaml config/config.yaml
pnpm install
pnpm dev
```

#### オプション 3：セルフホスト（Docker）

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
docker compose up -d
```

### 📱 iPhone セットアップ

1. Safari でデプロイ URL を開く
2. **共有** ボタンをタップ
3. **ホーム画面に追加** をタップ
4. 完了——フルスクリーンアプリ、ジェスチャー/通知/オフライン対応

### 🏗️ アーキテクチャ

```
┌──────────────────────────────────────────────────┐
│            iPhone PWA · Web · Desktop             │
├──────────────────────────────────────────────────┤
│  チャット · キャラクター · ソーシャル · ゲーム化    │
│  ワールド構築 · ストーリー · RPG · プラグイン       │
├──────────────────────────────────────────────────┤
│  三層メモリ │ マルチモデルゲートウェイ              │
│  マルチモーダル（画像/音声/Live2D/BGM）            │
├──────────────────────────────────────────────────┤
│  プラットフォームアダプタ層（Adapter パターン）      │
│  D1 / SQLite / PostgreSQL                         │
│  R2 / ローカル FS / S3                             │
│  Vectorize / sqlite-vec / pgvector                │
├──────────────────────────────────────────────────┤
│  Cloudflare（無料）│ セルフホスト │ ローカル        │
└──────────────────────────────────────────────────┘
```

### 📂 プロジェクト構造

```
Aetherium/
├── packages/
│   ├── core/            # ビジネスロジック（メモリ/ゲートウェイ/キャラクター/RPG/ストーリー）
│   ├── platform/        # プラットフォームアダプタ（D1/SQLite/PG · R2/ローカル/S3）
│   ├── ui/              # デザインシステム（コンポーネント/モーション/パーティクル/i18n）
│   └── shared/          # 共有ユーティリティ & 型
├── apps/
│   ├── web/             # React PWA メインアプリ
│   ├── worker/          # Cloudflare Workers バックエンド
│   └── server/          # セルフホスト Node.js バックエンド
├── config/              # cloudflare / selfhosted / lite 設定
├── docker/              # Docker 一括デプロイ
├── docs/                # ドキュメント
└── tests/               # テスト
```

### 🤝 貢献

貢献をお待ちしています！ [CONTRIBUTING.md](CONTRIBUTING.md) をお読みください。

- 🐛 バグ報告 → [Issues](https://github.com/QiuQiuNi888/Aetherium/issues)
- 💡 機能リクエスト → [Discussions](https://github.com/QiuQiuNi888/Aetherium/discussions)
- 🔧 PR 送信 → Fork & Pull Request

### 📜 ライセンス

本プロジェクトは [AGPL v3](LICENSE) ライセンスで公開されています。

**可能なこと：**
- ✅ 自由に使用・変更・プライベートデプロイ
- ✅ 公開デプロイ（下記の義務を遵守）
- ✅ 商用利用（AGPL v3 に従い）

**必須事項：**
- 📌 出典の保持（コピーライトヘッダー + リンク）
- 📌 公開デプロイの場合、**変更したソースコードを公開**
- 📌 派生プロジェクトも AGPL v3 を採用

**推奨帰属表記：**
> Powered by [Aetherium](https://github.com/QiuQiuNi888/Aetherium), licensed under AGPL v3.

---

<a name="한국어"></a>

# 🇰🇷 한국어

## Aetherium이란?

**Aetherium**은 무료 오픈 소스 AI 롤플레이 및 인터랙티브 스토리텔링 플랫폼입니다. AI 캐릭터를 만들고, 몰입감 있는 대화를 나누고, 분기 스토리를 진행하고, 관계를 키우고, 무한한 세계를 탐험하세요 — **모든 데이터는 당신의 손에 있습니다**.

> 단순한 "AI 채팅 래퍼"가 아닙니다. Aetherium은 **완전한 롤플레이 엔진 + 소셜 창작 플랫폼**으로, 깊이, 자유, 몰입감을 위해 구축되었습니다.

### 🌟 Aetherium을 선택하는 이유

| | SillyTavern | Janitor AI | **Aetherium** |
|---|---|---|---|
| 오픈 소스 | ✅ AGPL | ❌ | ✅ **AGPL v3** |
| 배포 방식 | 로컬 전용 | 클라우드 SaaS 전용 | **3가지 선택** (클라우드/셀프호스트/로컬) |
| 학습 곡선 | 가파름 | 쉬움 | **쉬움 → 전문가 (점진적)** |
| 메모리 시스템 | WorldInfo | Chat Memory | **삼중 메모리 엔진** |
| RPG 시스템 | 기본 | 없음 | **완전 사용자 정의 스탯** |
| 스토리 | 없음 | 없음 | **분기 + 세이브/로드 + 멀티 엔딩** |
| 기능 토글 | 제한적 | 없음 | **370+ 기능 모두 토글 가능** |
| 소셜/그룹 채팅 | 없음 | 부분적 | **그룹 채팅 + 협동 스토리** |
| 출력 패널 | 없음 | 없음 | **호감도/내면 모노로그/스탯 시각화** |
| iPhone 경험 | 반응형 웹 | 앱 있음 | **PWA 심층 최적화** |
| 데이터 주권 | ✅ 로컬 | ❌ 플랫폼 소유 | ✅ **SQLite 원클릭 내보내기** |
| 비용 | 무료 | 무료+유료 | **완전 무료, BYO API** |

### ✨ 주요 기능

#### 🧠 삼중 메모리 엔진
AI 롤플레이의 최대痛点 — "AI가 10장 전 이야기를 잊어버린다" — 해결.
- **단기**: 롤링 컨텍스트 + 자동 요약, 대화는 매끄럽게
- **중기**: 핵심 사실 추출 (이름/관계/약속/아이템/감정 변화)
- **장기**: 벡터 검색 + WorldBook 트리거 활성화, 100+ 장에서도 기억 유지
- **메모리 패널**: AI의 기억을 시각화/편집/잠금
- **AI 선호 학습**: 대화할수록 이해가 깊어짐 (해제 가능)

#### 🤖 멀티 모델 게이트웨이 (BYO API)
API 키를 직접 가져오세요 — 구독료 없음, 락인 없음.
- OpenAI · Claude · Gemini · DeepSeek · Qwen · Llama · Mistral · Ollama · KoboldAI · OpenRouter
- 사용자 정의 OpenAI 호환 엔드포인트
- 모델 능력 태그 (긴 컨텍스트 / 롤플레이 친화적 / 저렴 / 빠름 / 창작)
- 모델 프리셋 번들 (샘플링 파라미터 + 시스템 프롬프트 + 캐릭터 어댑터)
- 장면/비용/속도별 자동 라우팅
- A/B 모델 비교
- Token 사용량 추적 + 비용 환산

#### 📊 통합 출력 패널 (업계 최초)
모든 AI 응답을 구조화된 블록으로 분석하고 시각화:
```
┌────────────────────────────────────┐
│  💗 호감도  ████████░░ 78 (+5)       │
│     ↳ 이유: "다정한 말을 해줬어요"   │
│  😊 감정: 행복 (80%)                │
│  📍 장면: 카페 · 저녁 · 비           │
│  📊 스탯: STR+1 | CHA+2             │
│  🧠 메모리: "사용자가 라떼를 좋아함"  │
│  💭 내면 모노로그: "오늘 왜 이렇게     │
│     다정하지..."                     │
└────────────────────────────────────┘
```
- 내면 모노로그 표시 (기울임/인용/오버레이/패널/숨김)
- 호감도 변화 + 이유
- 스탯 변화 + 진행률 바
- 장면 정보 (장소/시간/날씨/분위기)
- 메모리 업데이트 알림
- **모든 요소를 개별적으로 토글 가능**

#### 🎲 커스텀 RPG 시스템
- **사용자 정의 스탯**: 힘/매력/골드/명성/SAN 값…… 원하는 대로 정의
- **스탯 템플릿**: DND / JRPG / 모던 / 커스텀
- **변화 메커니즘** (모두 토글 가능): AI 스토리 추론 / 수동 / 주사위 판정 / 퀘스트 보상 / 호감도 연동 / 이벤트 트리거
- 배낭, 퀘스트 시스템, 주사위, 턴제 전투, DM 모드
- 파티 관리, NPC 제어, 다중 캐릭터 조정

#### 📖 스토리라인 엔진
- 메인/사이드 퀘스트 진행 + 트리거
- AI 생성 분기 선택 (2-3 선택지)
- 인터랙티브 스토리 트리 (탐색/점프/백트래킹)
- 원하는 지점에서 세이브/로드
- 멀티 엔딩 추적 + 수집률
- 장면 전환 (시간/날씨/장소/분위기)
- 스크립트 내보내기 (Markdown / EPUB / PDF)

#### 🎛️ 모든 기능 토글 가능
370+ 기능, 모두 ON/OFF 가능.
- 3계층 오버라이드: **글로벌 → 세션 → 캐릭터**
- 퓨어 모드 프리셋: 전체 / 채팅 전용 / 소설 / TTRPG / 미니멀 / 프라이버시

#### 📱 iPhone 우선 PWA
- 홈 화면 추가 → 전체 화면 앱 경험
- 스와이프 제스처 (답장/삭제/메뉴/좋아요)
- 햅틱 피드백
- Face ID / Touch ID 잠금
- 백그라운드 오디오 (TTS/음성 통화)
- Service Worker 오프라인 지원
- 위젯 (체크인/호감도/최근 채팅)
- 다크 모드/다이내믹 타입/저전력 모드
- 콜드 스타트 < 1.5s · 60fps 애니메이션 · < 150MB 메모리

#### 🎨 프리미엄 UI
- **3가지 테마**: 다크 나이트 (기본) / 브라이트 / 커스텀 테마 에디터
- **5개 언어**: English · 简体中文 · 繁體中文 · 日本語 · 한국어
- **20+ 의미 있는 애니메이션**: 메시지 입장/호감도 플로트/업적 해제/장면 전환/스토리 분기 전개……
- **9가지 파티클 효과**: 불꽃/눈/비/별/하트/반딧불/낙엽/벚꽃/다크 파티클
- **글래스모피즘** 디자인
- **8개 반응형 브레이크포인트** (320px → 1920px+)

#### 🔒 당신의 데이터
- **로컬 우선**: SQLite 파일이 당신의 기기에
- **원클릭 내보내기**: 전체 데이터 → 표준 SQLite 파일
- **투명 로그**: AI에게 전송되는 전체 프롬프트 확인
- **원클릭 삭제**: 언제든 모든 데이터 삭제
- **익명 모드**: 계정 없이 사용 가능

#### 🌍 무료 & 오픈 소스
- AGPL v3 라이선스
- 등록 불필요, 무료, 추적 없음
- 셀프호스트/수정/배포 — 자유 보장

### 🚀 빠른 시작

#### 옵션 1: Cloudflare (추천 — 무료, 항상 온라인)

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
pnpm install

npx wrangler pages deploy ./apps/web/dist    # 프론트엔드 → Pages
npx wrangler deploy                           # 백엔드 → Workers
npx wrangler d1 create aetherium-db           # DB → D1
npx wrangler r2 bucket create aetherium-files # 파일 → R2
```

#### 옵션 2: 로컬 (데이터 100% 내 컴퓨터)

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
cp config/lite.config.yaml config/config.yaml
pnpm install
pnpm dev
```

#### 옵션 3: 셀프호스트 (Docker)

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
docker compose up -d
```

### 📱 iPhone 설정

1. Safari에서 배포 URL 열기
2. **공유** 버튼 탭
3. **홈 화면에 추가** 탭
4. 완료 — 전체 화면 앱, 제스처/알림/오프라인 지원

### 🏗️ 아키텍처

```
┌──────────────────────────────────────────────────┐
│            iPhone PWA · Web · Desktop             │
├──────────────────────────────────────────────────┤
│  채팅 · 캐릭터 · 소셜 · 게임화                      │
│  월드 빌딩 · 스토리 · RPG · 플러그인                │
├──────────────────────────────────────────────────┤
│  삼중 메모리 │ 멀티 모델 게이트웨이                  │
│  멀티모달 (이미지/음성/Live2D/BGM)                  │
├──────────────────────────────────────────────────┤
│  플랫폼 어댑터 레이어 (Adapter 패턴)                │
│  D1 / SQLite / PostgreSQL                         │
│  R2 / 로컬 FS / S3                                 │
│  Vectorize / sqlite-vec / pgvector                │
├──────────────────────────────────────────────────┤
│  Cloudflare (무료) │ 셀프호스트 │ 로컬              │
└──────────────────────────────────────────────────┘
```

### 📂 프로젝트 구조

```
Aetherium/
├── packages/
│   ├── core/            # 비즈니스 로직 (메모리/게이트웨이/캐릭터/RPG/스토리)
│   ├── platform/        # 플랫폼 어댑터 (D1/SQLite/PG · R2/로컬/S3)
│   ├── ui/              # 디자인 시스템 (컴포넌트/모션/파티클/i18n)
│   └── shared/          # 공유 유틸리티 & 타입
├── apps/
│   ├── web/             # React PWA 메인 앱
│   ├── worker/          # Cloudflare Workers 백엔드
│   └── server/          # 셀프호스트 Node.js 백엔드
├── config/              # cloudflare / selfhosted / lite 설정
├── docker/              # Docker 원클릭 배포
├── docs/                # 문서
└── tests/               # 테스트
```

### 🤝 기여

기여를 환영합니다! [CONTRIBUTING.md](CONTRIBUTING.md)를 읽어주세요.

- 🐛 버그 리포트 → [Issues](https://github.com/QiuQiuNi888/Aetherium/issues)
- 💡 기능 요청 → [Discussions](https://github.com/QiuQiuNi888/Aetherium/discussions)
- 🔧 PR 제출 → Fork & Pull Request

### 📜 라이선스

이 프로젝트는 [AGPL v3](LICENSE) 라이선스로 공개됩니다.

**가능한 것:**
- ✅ 자유로운 사용/수정/사설 배포
- ✅ 공개 배포 (아래 의무 준수)
- ✅ 상업적 이용 (AGPL v3 준수)

**필수 사항:**
- 📌 출처 표기 (저작권 헤더 + 링크)
- 📌 공개 배포 시 **수정된 소스 코드 공개**
- 📌 파생 프로젝트도 AGPL v3 채택

**권장 출처 표기:**
> Powered by [Aetherium](https://github.com/QiuQiuNi888/Aetherium), licensed under AGPL v3.

---

<div align="center">

## 🌟 Star History

[![Star History Chart](https://api.star-history.com/svg?repos=QiuQiuNi888/Aetherium&type=Date)](https://star-history.com/#QiuQiuNi888/Aetherium&Date)

---

**Built with ❤️ by the Aetherium community**

*Opening worlds. Telling stories. Remembering everything.*

[![AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)

</div>