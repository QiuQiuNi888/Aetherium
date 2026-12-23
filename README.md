<div align="center">

# 🤝 Contributing to Aetherium

**Thank you for your interest in contributing to Aetherium! 🎉**

[English](#english) · [简体中文](#简体中文) · [繁體中文](#繁體中文) · [日本語](#日本語) · [한국어](#한국어)

</div>

---

<a name="english"></a>

# 🇬🇧 English

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [How to Contribute](#how-to-contribute)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Where to Make Changes](#where-to-make-changes)
- [Coding Standards](#coding-standards)
- [Commit Message Guidelines](#commit-message-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Feature Requests](#feature-requests)
- [Reporting Bugs](#reporting-bugs)
- [Translation / i18n](#translation--i18n)
- [Plugin Development](#plugin-development)
- [License](#license)

---

## Code of Conduct

- Be respectful and constructive
- Welcome newcomers and help them get started
- Focus on what is best for the community and the project
- Show empathy towards other community members
- No harassment, discrimination, or personal attacks

---

## How to Contribute

There are many ways to contribute:

| Type | How |
|------|-----|
| 🐛 **Bug Reports** | Open an [Issue](https://github.com/QiuQiuNi888/Aetherium/issues) |
| 💡 **Feature Requests** | Open a [Discussion](https://github.com/QiuQiuNi888/Aetherium/discussions) |
| 🔧 **Code Contributions** | Fork → Branch → PR |
| 📖 **Documentation** | Improve docs / README / comments |
| 🌍 **Translations** | Help translate to more languages |
| 🎨 **UI/UX** | Improve design, animations, accessibility |
| 🧪 **Testing** | Write tests, report edge cases |
| 💬 **Community** | Answer questions, help others |

---

## Development Setup

### Prerequisites

| Tool | Version | Purpose |
|------|---------|---------|
| **Node.js** | ≥ 20 | Runtime |
| **pnpm** | ≥ 9 | Package manager |
| **Git** | Latest | Version control |
| **Wrangler** | Latest | Cloudflare CLI (optional) |
| **Docker** | Latest | Self-hosted testing (optional) |

### Getting Started

```bash
# 1. Fork the repository on GitHub

# 2. Clone your fork
git clone https://github.com/YOUR_USERNAME/Aetherium.git
cd Aetherium

# 3. Add upstream remote
git remote add upstream https://github.com/QiuQiuNi888/Aetherium.git

# 4. Install dependencies
pnpm install

# 5. Copy config
cp config/lite.config.yaml config/config.yaml

# 6. Start development server
pnpm dev
# → http://localhost:3000

# 7. Run tests
pnpm test

# 8. Run linter
pnpm lint

# 9. Type check
pnpm typecheck
```

### Running with Cloudflare

```bash
npm install -g wrangler
pnpm dev:cf       # Local Cloudflare environment
pnpm deploy:cf    # Deploy for testing
```

### Running with Docker

```bash
docker compose up -d
# → http://localhost:3000
```

---

## Project Structure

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
├── config/              # cloudflare / selfhosted / lite configs
├── docker/              # Docker deployment
├── docs/                # Documentation (user/dev/API/deployment)
└── tests/               # Tests (unit/integration/e2e)
```

---

## Where to Make Changes

| Change Type | Directory |
|------------|-----------|
| Business logic / AI features | `packages/core/` |
| Database / storage / platform | `packages/platform/` |
| UI components / design tokens | `packages/ui/` |
| Pages / routes / PWA | `apps/web/` |
| API endpoints / auth | `apps/worker/` or `apps/server/` |
| Configuration / feature flags | `config/` |
| Documentation | `docs/` |
| Tests | `tests/` |

---

## Coding Standards

### TypeScript

- **Strict mode** enabled — all code must type-check
- No `any` — use `unknown` and type guards
- Export types alongside implementations
- Use interfaces for all adapter contracts

```typescript
// ✅ Good
interface MemoryEntry {
  id: string;
  content: string;
  embedding: number[];
  createdAt: Date;
}

// ❌ Bad
const memory: any = { ... };
```

### React

- Function components only (no class components)
- Custom hooks for reusable logic
- Prefer composition over inheritance
- Use Zustand for state management
- Use React Query for server state

```typescript
// ✅ Good
function CharacterCard({ character }: { character: Character }) {
  return (
    <div className="rounded-[20px] bg-surface p-6">
      <h3>{character.name}</h3>
    </div>
  );
}
```

### CSS / Styling

- **Tailwind CSS** for all styling
- Use design tokens from `packages/ui/tokens/`
- No inline styles unless absolutely necessary
- Follow the 8 breakpoints (320px → 1920px+)
- Support dark / light / custom themes

### General

- **2 spaces** for indentation
- **Single quotes** for strings
- **Semicolons** required
- **Trailing commas** (ES5 style)
- **Max line length**: 120 characters
- Comments in **English**
- New features must have **feature flags**

---

## Commit Message Guidelines

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

### Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(memory): add vector retrieval for long-term memory` |
| `fix` | Bug fix | `fix(chat): resolve streaming response not stopping` |
| `docs` | Documentation | `docs(readme): update quick start guide` |
| `style` | Code style (no logic change) | `style(ui): fix button border radius` |
| `refactor` | Code refactoring | `refactor(gateway): extract adapter interface` |
| `test` | Adding tests | `test(memory): add unit tests for fact extraction` |
| `chore` | Build / CI / deps | `chore(deps): update framer-motion to v11` |
| `perf` | Performance | `perf(chat): optimize message list rendering` |

### Scopes

`memory` · `gateway` · `character` · `chat` · `story` · `rpg` · `world` · `social` · `gamification` · `ui` · `auth` · `admin` · `plugin` · `platform` · `config` · `docs` · `tests`

### Examples

```
feat(rpg): add custom stat template system
fix(pwa): correct safe area padding on iPhone 15 Pro
feat(output-panel): add inner monologue display toggle
fix(memory): resolve fact extraction not triggering for short messages
docs(deployment): add Cloudflare Workers deployment guide
```

---

## Pull Request Process

### Before Submitting

- [ ] Code compiles without errors (`pnpm build`)
- [ ] All tests pass (`pnpm test`)
- [ ] Linter passes (`pnpm lint`)
- [ ] TypeScript strict mode passes (`pnpm typecheck`)
- [ ] No console.log left in code
- [ ] Feature flag added (if new feature)
- [ ] Responsive on mobile (at least iPhone SE)
- [ ] Dark / light theme both work

### PR Title

Follow the commit message format:
```
feat(memory): add triple-track memory visualization panel
```

### PR Description Template

```markdown
## Description
<!-- Brief description of what this PR does -->

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Documentation
- [ ] Refactoring
- [ ] Performance
- [ ] Other: ___

## Related Issues
<!-- Link related issues: Fixes #123 -->

## Screenshots / Videos
<!-- If UI changes, add screenshots or screen recordings -->

## Testing
<!-- How did you test this? -->

## Checklist
- [ ] Code follows project coding standards
- [ ] Self-review completed
- [ ] Tests added/updated
- [ ] Documentation updated (if needed)
- [ ] Feature flag added (if new feature)
```

### Review Process

1. **Automated checks** must pass (CI/CD)
2. **At least 1 maintainer** review required
3. Address all review comments
4. **Squash and merge** will be used
5. Delete branch after merge

---

## Issue Guidelines

### Bug Report Template

```markdown
**Describe the bug**
<!-- Clear description -->

**To reproduce**
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
<!-- What should happen -->

**Screenshots**
<!-- If applicable -->

**Environment**
- Device: [e.g., iPhone 15 Pro, MacBook Air M2]
- Browser: [e.g., Safari 17, Chrome 120]
- OS: [e.g., iOS 17.2, macOS 14.2]
- Deployment: [Cloudflare / Self-hosted / Local]
- Model: [e.g., GPT-4o, Claude 3.5]
```

---

## Feature Requests

### Template

```markdown
**Is your feature request related to a problem?**
<!-- Description -->

**Describe the solution you'd like**
<!-- Clear description -->

**Describe alternatives you've considered**
<!-- Other solutions -->

**Additional context**
<!-- Screenshots, mockups, references -->
```

---

## Translation / i18n

We support 5 languages: English · Simplified Chinese · Traditional Chinese · Japanese · Korean

### How to Contribute Translations

1. Translation files are in `packages/ui/i18n/`
2. Each language has its own directory:
   ```
   packages/ui/i18n/
   ├── en/          # English
   ├── zh-CN/       # Simplified Chinese
   ├── zh-TW/       # Traditional Chinese
   ├── ja/          # Japanese
   └── ko/          # Korean
   ```
3. Edit the `.json` files in the target language directory
4. Keep keys consistent across all languages
5. Test by switching language in the app

### Adding a New Language

1. Create a new directory under `packages/ui/i18n/`
2. Copy all `.json` files from `en/`
3. Translate each value (keep keys unchanged)
4. Register the language in `packages/ui/i18n/index.ts`
5. Test the layout (some languages need font/spacing adjustments)

---

## Plugin Development

See [docs/developer/plugin-api.md](docs/developer/plugin-api.md) for the full plugin API.

### Quick Plugin Structure

```
my-plugin/
├── package.json
├── manifest.json        # Plugin metadata
├── src/
│   ├── index.ts         # Entry point
│   └── ...
└── README.md
```

### Plugin Manifest

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "A plugin for Aetherium",
  "author": "Your Name",
  "license": "AGPL-3.0-or-later",
  "aetherium": {
    "minVersion": "0.1.0",
    "permissions": ["memory", "chat"],
    "features": ["custom-panel"]
  }
}
```

---

## License

By contributing to Aetherium, you agree that your contributions will be licensed under the [AGPL v3](LICENSE) license.

**Every source file must include:**

```typescript
/**
 * Aetherium - [Module Name]
 * Copyright (C) 2026 [Your Name]
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */
```

---

### Thank You! 🎉

Every contribution — no matter how small — makes Aetherium better. We appreciate your time and effort!

---

<a name="简体中文"></a>

# 🇨🇳 简体中文

## 📋 目录

- [行为准则](#行为准则)
- [如何贡献](#如何贡献)
- [开发环境](#开发环境)
- [项目结构](#项目结构)
- [在哪里修改代码](#在哪里修改代码)
- [代码规范](#代码规范)
- [提交信息规范](#提交信息规范)
- [Pull Request 流程](#pull-request-流程)
- [Issue 指南](#issue-指南)
- [功能建议](#功能建议)
- [报告 Bug](#报告-bug)
- [翻译 / 多语言](#翻译--多语言)
- [插件开发](#插件开发)
- [贡献协议](#贡献协议)

---

## 行为准则

- 保持尊重和建设性态度
- 欢迎新人并帮助他们上手
- 聚焦于对社区和项目最有利的方向
- 对其他社区成员展现同理心
- 禁止骚扰、歧视或人身攻击

---

## 如何贡献

贡献方式有很多种：

| 类型 | 方式 |
|------|------|
| 🐛 **报告 Bug** | 提交 [Issue](https://github.com/QiuQiuNi888/Aetherium/issues) |
| 💡 **功能建议** | 提交 [Discussion](https://github.com/QiuQiuNi888/Aetherium/discussions) |
| 🔧 **代码贡献** | Fork → 建分支 → 提 PR |
| 📖 **文档** | 完善文档 / README / 注释 |
| 🌍 **翻译** | 帮助翻译更多语言 |
| 🎨 **UI/UX** | 改进设计、动效、无障碍 |
| 🧪 **测试** | 编写测试、发现边界情况 |
| 💬 **社区** | 回答问题、帮助他人 |

---

## 开发环境

### 前置要求

| 工具 | 版本 | 用途 |
|------|------|------|
| **Node.js** | ≥ 20 | 运行时 |
| **pnpm** | ≥ 9 | 包管理器 |
| **Git** | 最新版 | 版本控制 |
| **Wrangler** | 最新版 | Cloudflare CLI（可选） |
| **Docker** | 最新版 | 自托管测试（可选） |

### 开始开发

```bash
# 1. 在 GitHub 上 Fork 仓库

# 2. 克隆你的 Fork
git clone https://github.com/YOUR_USERNAME/Aetherium.git
cd Aetherium

# 3. 添加上游远程仓库
git remote add upstream https://github.com/QiuQiuNi888/Aetherium.git

# 4. 安装依赖
pnpm install

# 5. 复制配置文件
cp config/lite.config.yaml config/config.yaml

# 6. 启动开发服务器
pnpm dev
# → http://localhost:3000

# 7. 运行测试
pnpm test

# 8. 代码检查
pnpm lint

# 9. 类型检查
pnpm typecheck
```

### 使用 Cloudflare 运行

```bash
npm install -g wrangler
pnpm dev:cf       # 本地 Cloudflare 环境
pnpm deploy:cf    # 部署测试
```

### 使用 Docker 运行

```bash
docker compose up -d
# → http://localhost:3000
```

---

## 项目结构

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
├── docker/              # Docker 部署
├── docs/                # 文档（用户/开发/API/部署）
└── tests/               # 测试（单测/集成/E2E）
```

---

## 在哪里修改代码

| 修改类型 | 目录 |
|---------|------|
| 业务逻辑 / AI 功能 | `packages/core/` |
| 数据库存储 / 平台适配 | `packages/platform/` |
| UI 组件 / 设计 Token | `packages/ui/` |
| 页面 / 路由 / PWA | `apps/web/` |
| API 接口 / 认证 | `apps/worker/` 或 `apps/server/` |
| 配置 / 功能开关 | `config/` |
| 文档 | `docs/` |
| 测试 | `tests/` |

---

## 代码规范

### TypeScript

- **严格模式**已启用——所有代码必须通过类型检查
- 禁止使用 `any`——用 `unknown` + 类型守卫代替
- 类型定义与实现一起导出
- 所有适配器契约必须使用接口（interface）

```typescript
// ✅ 正确
interface MemoryEntry {
  id: string;
  content: string;
  embedding: number[];
  createdAt: Date;
}

// ❌ 错误
const memory: any = { ... };
```

### React

- 只使用函数组件（不使用类组件）
- 可复用逻辑封装为自定义 Hook
- 优先使用组合而非继承
- 状态管理使用 Zustand
- 服务端状态使用 React Query

```typescript
// ✅ 正确
function CharacterCard({ character }: { character: Character }) {
  return (
    <div className="rounded-[20px] bg-surface p-6">
      <h3>{character.name}</h3>
    </div>
  );
}
```

### CSS / 样式

- 所有样式使用 **Tailwind CSS**
- 使用 `packages/ui/tokens/` 中的设计 Token
- 非必要不使用内联样式
- 遵循 8 个响应式断点（320px → 1920px+）
- 必须支持 暗色 / 亮色 / 自定义 主题

### 通用规范

- **2 空格**缩进
- 字符串使用**单引号**
- **必须**使用分号
- **尾随逗号**（ES5 风格）
- **最大行长**：120 字符
- 注释使用**英文**
- 新功能**必须**添加功能开关

---

## 提交信息规范

使用 [Conventional Commits](https://www.conventionalcommits.org/)：

```
<类型>(<范围>): <描述>

[可选正文]

[可选脚注]
```

### 类型

| 类型 | 说明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(memory): 添加长期记忆向量检索` |
| `fix` | Bug 修复 | `fix(chat): 修复流式回复无法停止的问题` |
| `docs` | 文档 | `docs(readme): 更新快速开始指南` |
| `style` | 代码格式（不影响逻辑） | `style(ui): 修复按钮圆角` |
| `refactor` | 重构 | `refactor(gateway): 提取适配器接口` |
| `test` | 测试 | `test(memory): 添加事实抽取单元测试` |
| `chore` | 构建/CI/依赖 | `chore(deps): 更新 framer-motion 至 v11` |
| `perf` | 性能 | `perf(chat): 优化消息列表渲染` |

### 范围

`memory` · `gateway` · `character` · `chat` · `story` · `rpg` · `world` · `social` · `gamification` · `ui` · `auth` · `admin` · `plugin` · `platform` · `config` · `docs` · `tests`

### 示例

```
feat(rpg): 添加自定义属性模板系统
fix(pwa): 修复 iPhone 15 Pro 安全区域间距
feat(output-panel): 添加内心 OS 显示开关
fix(memory): 修复短消息未触发事实抽取的问题
docs(deployment): 添加 Cloudflare Workers 部署指南
```

---

## Pull Request 流程

### 提交前检查

- [ ] 代码编译无错误（`pnpm build`）
- [ ] 测试全部通过（`pnpm test`）
- [ ] Lint 通过（`pnpm lint`）
- [ ] TypeScript 严格模式通过（`pnpm typecheck`）
- [ ] 代码中无 console.log
- [ ] 新功能有功能开关
- [ ] 移动端响应式正常（至少 iPhone SE）
- [ ] 暗色/亮色主题均正常

### PR 标题

使用提交信息格式：
```
feat(memory): 添加三轨记忆可视化面板
```

### PR 描述模板

```markdown
## 描述
<!-- 简要描述此 PR 的内容 -->

## 修改类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 文档
- [ ] 重构
- [ ] 性能优化
- [ ] 其他：___

## 关联 Issue
<!-- 关联 Issue 链接：Fixes #123 -->

## 截图 / 视频
<!-- 如有 UI 变更，请添加截图或录屏 -->

## 测试
<!-- 你是如何测试的？ -->

## 检查清单
- [ ] 代码符合项目编码规范
- [ ] 已完成自我审查
- [ ] 测试已添加/更新
- [ ] 文档已更新（如需要）
- [ ] 功能开关已添加（如新功能）
```

### 审查流程

1. **自动化检查**必须通过（CI/CD）
2. 至少 **1 位维护者**审查通过
3. 处理所有审查意见
4. 使用 **Squash and Merge** 合并
5. 合并后删除分支

---

## Issue 指南

### Bug 报告模板

```markdown
**描述 Bug**
<!-- 清晰的描述 -->

**复现步骤**
1. 进入 '...'
2. 点击 '...'
3. 看到错误

**期望行为**
<!-- 应该发生什么 -->

**截图**
<!-- 如适用 -->

**环境信息**
- 设备：[如 iPhone 15 Pro、MacBook Air M2]
- 浏览器：[如 Safari 17、Chrome 120]
- 操作系统：[如 iOS 17.2、macOS 14.2]
- 部署方式：[Cloudflare / 自托管 / 本地]
- 模型：[如 GPT-4o、Claude 3.5]
```

---

## 功能建议

### 模板

```markdown
**你的功能建议是否与某个问题相关？**
<!-- 描述 -->

**描述你期望的解决方案**
<!-- 清晰的描述 -->

**你考虑过哪些替代方案？**
<!-- 其他方案 -->

**补充信息**
<!-- 截图、原型图、参考资料 -->
```

---

## 翻译 / 多语言

我们支持 5 种语言：English · 简体中文 · 繁體中文 · 日本語 · 한국어

### 如何贡献翻译

1. 翻译文件在 `packages/ui/i18n/` 目录
2. 每种语言有自己的目录：
   ```
   packages/ui/i18n/
   ├── en/          # English
   ├── zh-CN/       # 简体中文
   ├── zh-TW/       # 繁體中文
   ├── ja/          # 日本語
   └── ko/          # 한국어
   ```
3. 编辑目标语言目录下的 `.json` 文件
4. 所有语言的键（key）必须保持一致
5. 在应用中切换语言进行测试

### 添加新语言

1. 在 `packages/ui/i18n/` 下创建新目录
2. 复制 `en/` 下的所有 `.json` 文件
3. 翻译每个值（键不变）
4. 在 `packages/ui/i18n/index.ts` 中注册语言
5. 测试布局（某些语言需要调整字体/间距）

---

## 插件开发

完整插件 API 请参阅 [docs/developer/plugin-api.md](docs/developer/plugin-api.md)。

### 插件结构

```
my-plugin/
├── package.json
├── manifest.json        # 插件元数据
├── src/
│   ├── index.ts         # 入口文件
│   └── ...
└── README.md
```

### 插件清单

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "A plugin for Aetherium",
  "author": "Your Name",
  "license": "AGPL-3.0-or-later",
  "aetherium": {
    "minVersion": "0.1.0",
    "permissions": ["memory", "chat"],
    "features": ["custom-panel"]
  }
}
```

---

## 贡献协议

向 Aetherium 贡献代码，即表示你同意你的贡献以 [AGPL v3](LICENSE) 协议授权。

**每个源文件必须包含：**

```typescript
/**
 * Aetherium - [模块名称]
 * Copyright (C) 2026 [你的名字]
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */
```

---

### 感谢！🎉

每一份贡献——无论大小——都让 Aetherium 变得更好。感谢你的时间和努力！

---

<a name="繁體中文"></a>

# 🇹🇼 繁體中文

## 📋 目錄

- [行為準則](#行為準則)
- [如何貢獻](#如何貢獻)
- [開發環境](#開發環境)
- [專案結構](#專案結構)
- [在哪裡修改程式碼](#在哪裡修改程式碼)
- [程式碼規範](#程式碼規範)
- [提交訊息規範](#提交訊息規範)
- [Pull Request 流程](#pull-request-流程)
- [Issue 指南](#issue-指南)
- [功能建議](#功能建議)
- [報告 Bug](#報告-bug)
- [翻譯 / 多語言](#翻譯--多語言)
- [外掛開發](#外掛開發)
- [貢獻協議](#貢獻協議)

---

## 行為準則

- 保持尊重和建設性態度
- 歡迎新人並幫助他們上手
- 聚焦於對社群和專案最有利的方向
- 對其他社群成員展現同理心
- 禁止騷擾、歧視或人身攻擊

---

## 如何貢獻

貢獻方式有很多種：

| 類型 | 方式 |
|------|------|
| 🐛 **報告 Bug** | 提交 [Issue](https://github.com/QiuQiuNi888/Aetherium/issues) |
| 💡 **功能建議** | 提交 [Discussion](https://github.com/QiuQiuNi888/Aetherium/discussions) |
| 🔧 **程式碼貢獻** | Fork → 建分支 → 提 PR |
| 📖 **文檔** | 完善文檔 / README / 註釋 |
| 🌍 **翻譯** | 幫助翻譯更多語言 |
| 🎨 **UI/UX** | 改進設計、動效、無障礙 |
| 🧪 **測試** | 編寫測試、發現邊界情況 |
| 💬 **社群** | 回答問題、幫助他人 |

---

## 開發環境

### 前置要求

| 工具 | 版本 | 用途 |
|------|------|------|
| **Node.js** | ≥ 20 | 執行環境 |
| **pnpm** | ≥ 9 | 套件管理器 |
| **Git** | 最新版 | 版本控制 |
| **Wrangler** | 最新版 | Cloudflare CLI（可選） |
| **Docker** | 最新版 | 自託管測試（可選） |

### 開始開發

```bash
# 1. 在 GitHub 上 Fork 儲存庫

# 2. 複製你的 Fork
git clone https://github.com/YOUR_USERNAME/Aetherium.git
cd Aetherium

# 3. 新增上游遠端儲存庫
git remote add upstream https://github.com/QiuQiuNi888/Aetherium.git

# 4. 安裝依賴
pnpm install

# 5. 複製設定檔
cp config/lite.config.yaml config/config.yaml

# 6. 啟動開發伺服器
pnpm dev
# → http://localhost:3000

# 7. 執行測試
pnpm test

# 8. 程式碼檢查
pnpm lint

# 9. 型別檢查
pnpm typecheck
```

### 使用 Cloudflare 執行

```bash
npm install -g wrangler
pnpm dev:cf       # 本地 Cloudflare 環境
pnpm deploy:cf    # 部署測試
```

### 使用 Docker 執行

```bash
docker compose up -d
# → http://localhost:3000
```

---

## 專案結構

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
├── docker/              # Docker 部署
├── docs/                # 文檔（用戶/開發/API/部署）
└── tests/               # 測試（單元/整合/E2E）
```

---

## 在哪裡修改程式碼

| 修改類型 | 目錄 |
|---------|------|
| 業務邏輯 / AI 功能 | `packages/core/` |
| 資料庫儲存 / 平台適配 | `packages/platform/` |
| UI 元件 / 設計 Token | `packages/ui/` |
| 頁面 / 路由 / PWA | `apps/web/` |
| API 介面 / 認證 | `apps/worker/` 或 `apps/server/` |
| 設定 / 功能開關 | `config/` |
| 文檔 | `docs/` |
| 測試 | `tests/` |

---

## 程式碼規範

### TypeScript

- **嚴格模式**已啟用——所有程式碼必須通過型別檢查
- 禁止使用 `any`——用 `unknown` + 型別守衛代替
- 型別定義與實作一起匯出
- 所有適配器契約必須使用介面（interface）

```typescript
// ✅ 正確
interface MemoryEntry {
  id: string;
  content: string;
  embedding: number[];
  createdAt: Date;
}

// ❌ 錯誤
const memory: any = { ... };
```

### React

- 只使用函式元件（不使用類別元件）
- 可重複使用邏輯封裝為自訂 Hook
- 優先使用組合而非繼承
- 狀態管理使用 Zustand
- 伺服器端狀態使用 React Query

```typescript
// ✅ 正確
function CharacterCard({ character }: { character: Character }) {
  return (
    <div className="rounded-[20px] bg-surface p-6">
      <h3>{character.name}</h3>
    </div>
  );
}
```

### CSS / 樣式

- 所有樣式使用 **Tailwind CSS**
- 使用 `packages/ui/tokens/` 中的設計 Token
- 非必要不使用內聯樣式
- 遵循 8 個響應式斷點（320px → 1920px+）
- 必須支援 暗色 / 亮色 / 自定義 主題

### 通用規範

- **2 空格**縮排
- 字串使用**單引號**
- **必須**使用分號
- **尾隨逗號**（ES5 風格）
- **最大行長**：120 字元
- 註釋使用**英文**
- 新功能**必須**添加功能開關

---

## 提交訊息規範

使用 [Conventional Commits](https://www.conventionalcommits.org/)：

```
<類型>(<範圍>): <描述>

[可選正文]

[可選腳注]
```

### 類型

| 類型 | 說明 | 示例 |
|------|------|------|
| `feat` | 新功能 | `feat(memory): 新增長期記憶向量檢索` |
| `fix` | Bug 修復 | `fix(chat): 修復流式回覆無法停止的問題` |
| `docs` | 文檔 | `docs(readme): 更新快速開始指南` |
| `style` | 程式碼格式 | `style(ui): 修復按鈕圓角` |
| `refactor` | 重構 | `refactor(gateway): 提取適配器介面` |
| `test` | 測試 | `test(memory): 新增事實抽取單元測試` |
| `chore` | 建構/CI/依賴 | `chore(deps): 更新 framer-motion 至 v11` |
| `perf` | 效能 | `perf(chat): 最佳化訊息列表渲染` |

### 範圍

`memory` · `gateway` · `character` · `chat` · `story` · `rpg` · `world` · `social` · `gamification` · `ui` · `auth` · `admin` · `plugin` · `platform` · `config` · `docs` · `tests`

### 示例

```
feat(rpg): 新增自定義屬性模板系統
fix(pwa): 修復 iPhone 15 Pro 安全區域間距
feat(output-panel): 新增內心 OS 顯示開關
fix(memory): 修復短訊息未觸發事實抽取的問題
docs(deployment): 新增 Cloudflare Workers 部署指南
```

---

## Pull Request 流程

### 提交前檢查

- [ ] 程式碼編譯無錯誤（`pnpm build`）
- [ ] 測試全部通過（`pnpm test`）
- [ ] Lint 通過（`pnpm lint`）
- [ ] TypeScript 嚴格模式通過（`pnpm typecheck`）
- [ ] 程式碼中無 console.log
- [ ] 新功能有功能開關
- [ ] 行動端響應式正常（至少 iPhone SE）
- [ ] 暗色/亮色主題均正常

### PR 標題

使用提交訊息格式：
```
feat(memory): 新增三軌記憶可視化面板
```

### PR 描述模板

```markdown
## 描述
<!-- 簡要描述此 PR 的內容 -->

## 修改類型
- [ ] Bug 修復
- [ ] 新功能
- [ ] 文檔
- [ ] 重構
- [ ] 效能最佳化
- [ ] 其他：___

## 關聯 Issue
<!-- 關聯 Issue 連結：Fixes #123 -->

## 截圖 / 影片
<!-- 如有 UI 變更，請新增截圖或錄影 -->

## 測試
<!-- 你是如何測試的？ -->

## 檢查清單
- [ ] 程式碼符合專案編碼規範
- [ ] 已完成自我審查
- [ ] 測試已新增/更新
- [ ] 文檔已更新（如需要）
- [ ] 功能開關已新增（如新功能）
```

### 審查流程

1. **自動化檢查**必須通過（CI/CD）
2. 至少 **1 位維護者**審查通過
3. 處理所有審查意見
4. 使用 **Squash and Merge** 合併
5. 合併後刪除分支

---

## Issue 指南

### Bug 報告模板

```markdown
**描述 Bug**
<!-- 清晰的描述 -->

**重現步驟**
1. 進入 '...'
2. 點擊 '...'
3. 看到錯誤

**期望行為**
<!-- 應該發生什麼 -->

**截圖**
<!-- 如適用 -->

**環境資訊**
- 設備：[如 iPhone 15 Pro、MacBook Air M2]
- 瀏覽器：[如 Safari 17、Chrome 120]
- 作業系統：[如 iOS 17.2、macOS 14.2]
- 部署方式：[Cloudflare / 自託管 / 本地]
- 模型：[如 GPT-4o、Claude 3.5]
```

---

## 功能建議

### 模板

```markdown
**你的功能建議是否與某個問題相關？**
<!-- 描述 -->

**描述你期望的解決方案**
<!-- 清晰的描述 -->

**你考慮過哪些替代方案？**
<!-- 其他方案 -->

**補充資訊**
<!-- 截圖、原型圖、參考資料 -->
```

---

## 翻譯 / 多語言

我們支援 5 種語言：English · 简体中文 · 繁體中文 · 日本語 · 한국어

### 如何貢獻翻譯

1. 翻譯檔案在 `packages/ui/i18n/` 目錄
2. 每種語言有自己的目錄：
   ```
   packages/ui/i18n/
   ├── en/          # English
   ├── zh-CN/       # 简体中文
   ├── zh-TW/       # 繁體中文
   ├── ja/          # 日本語
   └── ko/          # 한국어
   ```
3. 編輯目標語言目錄下的 `.json` 檔案
4. 所有語言的鍵（key）必須保持一致
5. 在應用中切換語言進行測試

### 新增新語言

1. 在 `packages/ui/i18n/` 下建立新目錄
2. 複製 `en/` 下的所有 `.json` 檔案
3. 翻譯每個值（鍵不變）
4. 在 `packages/ui/i18n/index.ts` 中註冊語言
5. 測試佈局（某些語言需要調整字體/間距）

---

## 外掛開發

完整外掛 API 請參閱 [docs/developer/plugin-api.md](docs/developer/plugin-api.md)。

### 外掛結構

```
my-plugin/
├── package.json
├── manifest.json        # 外掛元數據
├── src/
│   ├── index.ts         # 入口檔案
│   └── ...
└── README.md
```

### 外掛清單

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "A plugin for Aetherium",
  "author": "Your Name",
  "license": "AGPL-3.0-or-later",
  "aetherium": {
    "minVersion": "0.1.0",
    "permissions": ["memory", "chat"],
    "features": ["custom-panel"]
  }
}
```

---

## 貢獻協議

向 Aetherium 貢獻程式碼，即表示你同意你的貢獻以 [AGPL v3](LICENSE) 協議授權。

**每個原始碼檔案必須包含：**

```typescript
/**
 * Aetherium - [模組名稱]
 * Copyright (C) 2026 [你的名字]
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */
```

---

### 感謝！🎉

每一份貢獻——無論大小——都讓 Aetherium 變得更好。感謝你的時間和努力！

---

<a name="日本語"></a>

# 🇯🇵 日本語

## 📋 目次

- [行動規範](#行動規範)
- [貢献方法](#貢献方法)
- [開発環境](#開発環境)
- [プロジェクト構造](#プロジェクト構造)
- [どこを修正するか](#どこを修正するか)
- [コーディング規約](#コーディング規約)
- [コミットメッセージ規約](#コミットメッセージ規約)
- [Pull Request プロセス](#pull-request-プロセス)
- [Issue ガイドライン](#issue-ガイドライン)
- [機能リクエスト](#機能リクエスト)
- [バグ報告](#バグ報告)
- [翻訳 / 多言語](#翻訳--多言語)
- [プラグイン開発](#プラグイン開発)
- [ライセンス](#ライセンス)

---

## 行動規範

- 尊重と建設的な態度を保つ
- 新規参入者を歓迎し、スタートを支援する
- コミュニティとプロジェクトの最善に焦点を当てる
- 他のコミュニティメンバーに共感を示す
- 嫌がらせ、差別、個人攻撃は禁止

---

## 貢献方法

貢献には多くの方法があります：

| 種類 | 方法 |
|------|------|
| 🐛 **バグ報告** | [Issue](https://github.com/QiuQiuNi888/Aetherium/issues) を作成 |
| 💡 **機能リクエスト** | [Discussion](https://github.com/QiuQiuNi888/Aetherium/discussions) を作成 |
| 🔧 **コード貢献** | Fork → ブランチ作成 → PR |
| 📖 **ドキュメント** | ドキュメント / README / コメントの改善 |
| 🌍 **翻訳** | 多言語翻訳の支援 |
| 🎨 **UI/UX** | デザイン、アニメーション、アクセシビリティの改善 |
| 🧪 **テスト** | テストの作成、エッジケースの報告 |
| 💬 **コミュニティ** | 質問への回答、他者の支援 |

---

## 開発環境

### 前提条件

| ツール | バージョン | 用途 |
|--------|-----------|------|
| **Node.js** | ≥ 20 | ランタイム |
| **pnpm** | ≥ 9 | パッケージマネージャー |
| **Git** | 最新版 | バージョン管理 |
| **Wrangler** | 最新版 | Cloudflare CLI（オプション） |
| **Docker** | 最新版 | セルフホストテスト（オプション） |

### はじめに

```bash
# 1. GitHub でリポジトリを Fork

# 2. Fork をクローン
git clone https://github.com/YOUR_USERNAME/Aetherium.git
cd Aetherium

# 3. アップストリームリモートを追加
git remote add upstream https://github.com/QiuQiuNi888/Aetherium.git

# 4. 依存関係をインストール
pnpm install

# 5. 設定ファイルをコピー
cp config/lite.config.yaml config/config.yaml

# 6. 開発サーバーを起動
pnpm dev
# → http://localhost:3000

# 7. テストを実行
pnpm test

# 8. Linter を実行
pnpm lint

# 9. 型チェック
pnpm typecheck
```

### Cloudflare で実行

```bash
npm install -g wrangler
pnpm dev:cf       # ローカル Cloudflare 環境
pnpm deploy:cf    # デプロイテスト
```

### Docker で実行

```bash
docker compose up -d
# → http://localhost:3000
```

---

## プロジェクト構造

```
Aetherium/
├── packages/
│   ├── core/            # ビジネスロジック（メモリ/ゲートウェイ/キャラクター/チャット/RPG/ストーリー）
│   ├── platform/        # プラットフォームアダプタ（D1/SQLite/PG · R2/ローカル/S3）
│   ├── ui/              # デザインシステム（コンポーネント/モーション/パーティクル/i18n）
│   └── shared/          # 共有ユーティリティ & 型
├── apps/
│   ├── web/             # React PWA メインアプリ
│   ├── worker/          # Cloudflare Workers バックエンド
│   └── server/          # セルフホスト Node.js バックエンド
├── config/              # cloudflare / selfhosted / lite 設定
├── docker/              # Docker デプロイメント
├── docs/                # ドキュメント（ユーザー/開発者/API/デプロイ）
└── tests/               # テスト（ユニット/統合/E2E）
```

---

## どこを修正するか

| 変更種別 | ディレクトリ |
|---------|-------------|
| ビジネスロジック / AI 機能 | `packages/core/` |
| データベース / ストレージ / プラットフォーム | `packages/platform/` |
| UI コンポーネント / デザイントークン | `packages/ui/` |
| ページ / ルーティング / PWA | `apps/web/` |
| API エンドポイント / 認証 | `apps/worker/` または `apps/server/` |
| 設定 / 機能トグル | `config/` |
| ドキュメント | `docs/` |
| テスト | `tests/` |

---

## コーディング規約

### TypeScript

- **厳格モード**が有効——すべてのコードは型チェックを通過する必要がある
- `any` 禁止——`unknown` + 型ガードを使用
- 型定義は実装と一緒にエクスポート
- すべてのアダプタ契約にはインターフェースを使用

```typescript
// ✅ 正しい
interface MemoryEntry {
  id: string;
  content: string;
  embedding: number[];
  createdAt: Date;
}

// ❌ 誤り
const memory: any = { ... };
```

### React

- 関数コンポーネントのみ（クラスコンポーネント禁止）
- 再利用可能なロジックはカスタムフックに
- 継承よりもコンポジションを優先
- 状態管理は Zustand
- サーバー状態は React Query

```typescript
// ✅ 正しい
function CharacterCard({ character }: { character: Character }) {
  return (
    <div className="rounded-[20px] bg-surface p-6">
      <h3>{character.name}</h3>
    </div>
  );
}
```

### CSS / スタイリング

- すべてのスタイルは **Tailwind CSS**
- `packages/ui/tokens/` のデザイントークンを使用
- インラインスタイルは最小限に
- 8 つのレスポンシブブレークポイント（320px → 1920px+）
- ダーク / ライト / カスタム テーマをサポート

### 汎用規約

- **2 スペース**インデント
- 文字列は**シングルクォート**
- **セミコロン**必須
- **トレイリングカンマ**（ES5 スタイル）
- **最大行長**：120 文字
- コメントは**英語**
- 新機能には**機能トグル**が必須

---

## コミットメッセージ規約

[Conventional Commits](https://www.conventionalcommits.org/) に従います：

```
<タイプ>(<スコープ>): <説明>

[オプション本文]

[オプションフッター]
```

### タイプ

| タイプ | 説明 | 例 |
|--------|------|-----|
| `feat` | 新機能 | `feat(memory): 長期メモリのベクトル検索を追加` |
| `fix` | バグ修正 | `fix(chat): ストリーミング応答が停止しない問題を修正` |
| `docs` | ドキュメント | `docs(readme): クイックスタートガイドを更新` |
| `style` | コードスタイル | `style(ui): ボタンの角丸を修正` |
| `refactor` | リファクタリング | `refactor(gateway): アダプタインターフェースを抽出` |
| `test` | テスト | `test(memory): 事実抽出のユニットテストを追加` |
| `chore` | ビルド / CI / 依存 | `chore(deps): framer-motion を v11 に更新` |
| `perf` | パフォーマンス | `perf(chat): メッセージリストのレンダリングを最適化` |

### スコープ

`memory` · `gateway` · `character` · `chat` · `story` · `rpg` · `world` · `social` · `gamification` · `ui` · `auth` · `admin` · `plugin` · `platform` · `config` · `docs` · `tests`

### 例

```
feat(rpg): カスタムステータステンプレートシステムを追加
fix(pwa): iPhone 15 Pro のセーフエリアパディングを修正
feat(output-panel): 内面モノローグ表示トグルを追加
fix(memory): 短いメッセージで事実抽出が発動しない問題を修正
docs(deployment): Cloudflare Workers デプロイガイドを追加
```

---

## Pull Request プロセス

### 提出前チェックリスト

- [ ] コンパイルエラーなし（`pnpm build`）
- [ ] すべてのテスト合格（`pnpm test`）
- [ ] Linter 合格（`pnpm lint`）
- [ ] TypeScript 厳格モード合格（`pnpm typecheck`）
- [ ] コードに console.log なし
- [ ] 機能トグル追加済み（新機能の場合）
- [ ] モバイル対応（最低 iPhone SE）
- [ ] ダーク / ライトテーマ両方動作

### PR タイトル

コミットメッセージ形式：
```
feat(memory): 三層メモリ可視化パネルを追加
```

### PR 説明テンプレート

```markdown
## 説明
<!-- この PR の内容の簡単な説明 -->

## 変更種別
- [ ] バグ修正
- [ ] 新機能
- [ ] ドキュメント
- [ ] リファクタリング
- [ ] パフォーマンス
- [ ] その他：___

## 関連 Issue
<!-- 関連 Issue リンク：Fixes #123 -->

## スクリーンショット / 動画
<!-- UI 変更の場合、スクリーンショットや画面録画を追加 -->

## テスト
<!-- どのようにテストしましたか？ -->

## チェックリスト
- [ ] コードがプロジェクトのコーディング規約に準拠
- [ ] セルフレビュー完了
- [ ] テスト追加/更新済み
- [ ] ドキュメント更新済み（必要な場合）
- [ ] 機能トグル追加済み（新機能の場合）
```

### レビュープロセス

1. **自動チェック**が合格すること（CI/CD）
2. 最低 **1 名のメンテナー**のレビューが必要
3. すべてのレビューコメントに対応
4. **Squash and Merge** を使用
5. マージ後にブランチを削除

---

## Issue ガイドライン

### バグ報告テンプレート

```markdown
**バグの説明**
<!-- 明確な説明 -->

**再現手順**
1. '...' に移動
2. '...' をクリック
3. エラーが表示される

**期待される動作**
<!-- 何が起こるべきか -->

**スクリーンショット**
<!-- 該当する場合 -->

**環境情報**
- デバイス：[例：iPhone 15 Pro、MacBook Air M2]
- ブラウザ：[例：Safari 17、Chrome 120]
- OS：[例：iOS 17.2、macOS 14.2]
- デプロイ方法：[Cloudflare / セルフホスト / ローカル]
- モデル：[例：GPT-4o、Claude 3.5]
```

---

## 機能リクエスト

### テンプレート

```markdown
**機能リクエストは特定の問題に関連していますか？**
<!-- 説明 -->

**期待する解決策**
<!-- 明確な説明 -->

**検討した代替案**
<!-- その他の解決策 -->

**追加情報**
<!-- スクリーンショット、モックアップ、参考資料 -->
```

---

## 翻訳 / 多言語

5 言語をサポート：English · 简体中文 · 繁體中文 · 日本語 · 한국어

### 翻訳の貢献方法

1. 翻訳ファイルは `packages/ui/i18n/` にあります
2. 各言語に独自のディレクトリ：
   ```
   packages/ui/i18n/
   ├── en/          # English
   ├── zh-CN/       # 简体中文
   ├── zh-TW/       # 繁體中文
   ├── ja/          # 日本語
   └── ko/          # 한국어
   ```
3. 対象言語のディレクトリ内の `.json` ファイルを編集
4. キーはすべての言語で一貫させる
5. アプリ内で言語を切り替えてテスト

### 新しい言語の追加

1. `packages/ui/i18n/` に新しいディレクトリを作成
2. `en/` のすべての `.json` ファイルをコピー
3. 各値を翻訳（キーは変更しない）
4. `packages/ui/i18n/index.ts` で言語を登録
5. レイアウトをテスト（一部の言語はフォント/余白の調整が必要）

---

## プラグイン開発

完全なプラグイン API は [docs/developer/plugin-api.md](docs/developer/plugin-api.md) を参照。

### プラグイン構造

```
my-plugin/
├── package.json
├── manifest.json        # プラグインメタデータ
├── src/
│   ├── index.ts         # エントリーポイント
│   └── ...
└── README.md
```

### プラグインマニフェスト

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "A plugin for Aetherium",
  "author": "Your Name",
  "license": "AGPL-3.0-or-later",
  "aetherium": {
    "minVersion": "0.1.0",
    "permissions": ["memory", "chat"],
    "features": ["custom-panel"]
  }
}
```

---

## ライセンス

Aetherium への貢献は、[AGPL v3](LICENSE) ライセンスで許諾されることに同意するものとします。

**すべてのソースファイルに以下を含める必要があります：**

```typescript
/**
 * Aetherium - [モジュール名]
 * Copyright (C) 2026 [あなたの名前]
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */
```

---

### ありがとうございます！🎉

すべての貢献は——大小を問わず——Aetherium をより良くします。ご協力に感謝いたします！

---

<a name="한국어"></a>

# 🇰🇷 한국어

## 📋 목차

- [행동 강령](#행동-강령)
- [기여 방법](#기여-방법)
- [개발 환경](#개발-환경)
- [프로젝트 구조](#프로젝트-구조)
- [어디를 수정할까](#어디를-수정할까)
- [코딩 규약](#코딩-규약)
- [커밋 메시지 규약](#커밋-메시지-규약)
- [Pull Request 프로세스](#pull-request-프로세스)
- [Issue 가이드라인](#issue-가이드라인)
- [기능 요청](#기능-요청)
- [버그 리포트](#버그-리포트)
- [번역 / 다국어](#번역--다국어)
- [플러그인 개발](#플러그인-개발)
- [라이선스](#라이선스)

---

## 행동 강령

- 존중과 건설적인 태도를 유지
- 신규 참여자를 환영하고 시작을 지원
- 커뮤니티와 프로젝트의 최선에 집중
- 다른 커뮤니티 구성원에게 공감을 표현
- 괴롭힘, 차별, 인신 공격 금지

---

## 기여 방법

기여 방법은 다양합니다:

| 유형 | 방법 |
|------|------|
| 🐛 **버그 리포트** | [Issue](https://github.com/QiuQiuNi888/Aetherium/issues) 생성 |
| 💡 **기능 요청** | [Discussion](https://github.com/QiuQiuNi888/Aetherium/discussions) 생성 |
| 🔧 **코드 기여** | Fork → 브랜치 생성 → PR |
| 📖 **문서** | 문서 / README / 주석 개선 |
| 🌍 **번역** | 다국어 번역 지원 |
| 🎨 **UI/UX** | 디자인, 애니메이션, 접근성 개선 |
| 🧪 **테스트** | 테스트 작성, 엣지 케이스 보고 |
| 💬 **커뮤니티** | 질문 답변, 타인 지원 |

---

## 개발 환경

### 사전 요구 사항

| 도구 | 버전 | 용도 |
|------|------|------|
| **Node.js** | ≥ 20 | 런타임 |
| **pnpm** | ≥ 9 | 패키지 관리자 |
| **Git** | 최신 | 버전 관리 |
| **Wrangler** | 최신 | Cloudflare CLI (선택) |
| **Docker** | 최신 | 셀프호스트 테스트 (선택) |

### 시작하기

```bash
# 1. GitHub에서 리포지토리 Fork

# 2. Fork 클론
git clone https://github.com/YOUR_USERNAME/Aetherium.git
cd Aetherium

# 3. 업스트림 리모트 추가
git remote add upstream https://github.com/QiuQiuNi888/Aetherium.git

# 4. 의존성 설치
pnpm install

# 5. 설정 파일 복사
cp config/lite.config.yaml config/config.yaml

# 6. 개발 서버 시작
pnpm dev
# → http://localhost:3000

# 7. 테스트 실행
pnpm test

# 8. 린터 실행
pnpm lint

# 9. 타입 검사
pnpm typecheck
```

### Cloudflare로 실행

```bash
npm install -g wrangler
pnpm dev:cf       # 로컬 Cloudflare 환경
pnpm deploy:cf    # 배포 테스트
```

### Docker로 실행

```bash
docker compose up -d
# → http://localhost:3000
```

---

## 프로젝트 구조

```
Aetherium/
├── packages/
│   ├── core/            # 비즈니스 로직 (메모리/게이트웨이/캐릭터/채팅/RPG/스토리)
│   ├── platform/        # 플랫폼 어댑터 (D1/SQLite/PG · R2/로컬/S3)
│   ├── ui/              # 디자인 시스템 (컴포넌트/모션/파티클/i18n)
│   └── shared/          # 공유 유틸리티 & 타입
├── apps/
│   ├── web/             # React PWA 메인 앱
│   ├── worker/          # Cloudflare Workers 백엔드
│   └── server/          # 셀프호스트 Node.js 백엔드
├── config/              # cloudflare / selfhosted / lite 설정
├── docker/              # Docker 배포
├── docs/                # 문서 (사용자/개발/API/배포)
└── tests/               # 테스트 (단위/통합/E2E)
```

---

## 어디를 수정할까

| 변경 유형 | 디렉토리 |
|----------|---------|
| 비즈니스 로직 / AI 기능 | `packages/core/` |
| 데이터베이스 / 스토리지 / 플랫폼 | `packages/platform/` |
| UI 컴포넌트 / 디자인 토큰 | `packages/ui/` |
| 페이지 / 라우팅 / PWA | `apps/web/` |
| API 엔드포인트 / 인증 | `apps/worker/` 또는 `apps/server/` |
| 설정 / 기능 토글 | `config/` |
| 문서 | `docs/` |
| 테스트 | `tests/` |

---

## 코딩 규약

### TypeScript

- **엄격 모드** 활성화 — 모든 코드는 타입 검사를 통과해야 함
- `any` 금지 — `unknown` + 타입 가드 사용
- 타입 정의는 구현과 함께 export
- 모든 어댑터 계약에는 인터페이스 사용

```typescript
// ✅ 올바름
interface MemoryEntry {
  id: string;
  content: string;
  embedding: number[];
  createdAt: Date;
}

// ❌ 잘못됨
const memory: any = { ... };
```

### React

- 함수 컴포넌트만 사용 (클래스 컴포넌트 금지)
- 재사용 가능한 로직은 커스텀 훅으로
- 상속보다 컴포지션 우선
- 상태 관리는 Zustand
- 서버 상태는 React Query

```typescript
// ✅ 올바름
function CharacterCard({ character }: { character: Character }) {
  return (
    <div className="rounded-[20px] bg-surface p-6">
      <h3>{character.name}</h3>
    </div>
  );
}
```

### CSS / 스타일링

- 모든 스타일은 **Tailwind CSS**
- `packages/ui/tokens/`의 디자인 토큰 사용
- 인라인 스타일은 최소화
- 8개 반응형 브레이크포인트 (320px → 1920px+)
- 다크 / 라이트 / 커스텀 테마 지원

### 일반 규약

- **2 스페이스** 들여쓰기
- 문자열은 **싱글 쿼트**
- **세미콜론** 필수
- **트레일링 콤마** (ES5 스타일)
- **최대 행 길이**: 120자
- 주석은 **영어**로 작성
- 새 기능은 **기능 토글** 필수

---

## 커밋 메시지 규약

[Conventional Commits](https://www.conventionalcommits.org/)를 따릅니다:

```
<유형>(<범위>): <설명>

[선택 본문]

[선택 푸터]
```

### 유형

| 유형 | 설명 | 예시 |
|------|------|------|
| `feat` | 새 기능 | `feat(memory): 장기 메모리 벡터 검색 추가` |
| `fix` | 버그 수정 | `fix(chat): 스트리밍 응답이 멈추지 않는 문제 수정` |
| `docs` | 문서 | `docs(readme): 빠른 시작 가이드 업데이트` |
| `style` | 코드 스타일 | `style(ui): 버튼 테두리 반경 수정` |
| `refactor` | 리팩토링 | `refactor(gateway): 어댑터 인터페이스 추출` |
| `test` | 테스트 | `test(memory): 사실 추출 단위 테스트 추가` |
| `chore` | 빌드 / CI / 의존성 | `chore(deps): framer-motion을 v11로 업데이트` |
| `perf` | 성능 | `perf(chat): 메시지 목록 렌더링 최적화` |

### 범위

`memory` · `gateway` · `character` · `chat` · `story` · `rpg` · `world` · `social` · `gamification` · `ui` · `auth` · `admin` · `plugin` · `platform` · `config` · `docs` · `tests`

### 예시

```
feat(rpg): 커스텀 스탯 템플릿 시스템 추가
fix(pwa): iPhone 15 Pro 세이프 에어리어 패딩 수정
feat(output-panel): 내면 모노로그 표시 토글 추가
fix(memory): 짧은 메시지에서 사실 추출이 작동하지 않는 문제 수정
docs(deployment): Cloudflare Workers 배포 가이드 추가
```

---

## Pull Request 프로세스

### 제출 전 체크리스트

- [ ] 코드 컴파일 오류 없음 (`pnpm build`)
- [ ] 모든 테스트 통과 (`pnpm test`)
- [ ] 린터 통과 (`pnpm lint`)
- [ ] TypeScript 엄격 모드 통과 (`pnpm typecheck`)
- [ ] 코드에 console.log 없음
- [ ] 기능 토글 추가됨 (새 기능인 경우)
- [ ] 모바일 반응형 정상 (최소 iPhone SE)
- [ ] 다크 / 라이트 테마 모두 작동

### PR 제목

커밋 메시지 형식:
```
feat(memory): 삼중 메모리 시각화 패널 추가
```

### PR 설명 템플릿

```markdown
## 설명
<!-- 이 PR의 내용 간략 설명 -->

## 변경 유형
- [ ] 버그 수정
- [ ] 새 기능
- [ ] 문서
- [ ] 리팩토링
- [ ] 성능 최적화
- [ ] 기타: ___

## 관련 Issue
<!-- 관련 Issue 링크: Fixes #123 -->

## 스크린샷 / 동영상
<!-- UI 변경 시 스크린샷이나 화면 녹화 추가 -->

## 테스트
<!-- 어떻게 테스트했나요? -->

## 체크리스트
- [ ] 코드가 프로젝트 코딩 규약 준수
- [ ] 자체 검토 완료
- [ ] 테스트 추가/업데이트됨
- [ ] 문서 업데이트됨 (필요한 경우)
- [ ] 기능 토글 추가됨 (새 기능인 경우)
```

### 검토 프로세스

1. **자동화 검사** 통과 필수 (CI/CD)
2. 최소 **1명의 메인테이너** 검토 필요
3. 모든 검토 의견 처리
4. **Squash and Merge** 사용
5. 병합 후 브랜치 삭제

---

## Issue 가이드라인

### 버그 리포트 템플릿

```markdown
**버그 설명**
<!-- 명확한 설명 -->

**재현 단계**
1. '...'로 이동
2. '...' 클릭
3. 오류 확인

**기대 동작**
<!-- 무엇이 일어나야 하나 -->

**스크린샷**
<!-- 해당하는 경우 -->

**환경 정보**
- 기기: [예: iPhone 15 Pro, MacBook Air M2]
- 브라우저: [예: Safari 17, Chrome 120]
- OS: [예: iOS 17.2, macOS 14.2]
- 배포 방식: [Cloudflare / 셀프호스트 / 로컬]
- 모델: [예: GPT-4o, Claude 3.5]
```

---

## 기능 요청

### 템플릿

```markdown
**기능 요청이 특정 문제와 관련이 있나요?**
<!-- 설명 -->

**원하는 해결책**
<!-- 명확한 설명 -->

**검토한 대안**
<!-- 다른 해결책 -->

**추가 정보**
<!-- 스크린샷, 목업, 참고 자료 -->
```

---

## 번역 / 다국어

5개 언어 지원: English · 简体中文 · 繁體中文 · 日本語 · 한국어

### 번역 기여 방법

1. 번역 파일은 `packages/ui/i18n/`에 있습니다
2. 각 언어마다 디렉토리:
   ```
   packages/ui/i18n/
   ├── en/          # English
   ├── zh-CN/       # 简体中文
   ├── zh-TW/       # 繁體中文
   ├── ja/          # 日本語
   └── ko/          # 한국어
   ```
3. 대상 언어 디렉토리의 `.json` 파일 편집
4. 키는 모든 언어에서 일관성 유지
5. 앱에서 언어를 전환하여 테스트

### 새 언어 추가

1. `packages/ui/i18n/`에 새 디렉토리 생성
2. `en/`의 모든 `.json` 파일 복사
3. 각 값 번역 (키는 변경하지 않음)
4. `packages/ui/i18n/index.ts`에 언어 등록
5. 레이아웃 테스트 (일부 언어는 폰트/간격 조정 필요)

---

## 플러그인 개발

전체 플러그인 API는 [docs/developer/plugin-api.md](docs/developer/plugin-api.md)를 참조하세요.

### 플러그인 구조

```
my-plugin/
├── package.json
├── manifest.json        # 플러그인 메타데이터
├── src/
│   ├── index.ts         # 진입점
│   └── ...
└── README.md
```

### 플러그인 매니페스트

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "A plugin for Aetherium",
  "author": "Your Name",
  "license": "AGPL-3.0-or-later",
  "aetherium": {
    "minVersion": "0.1.0",
    "permissions": ["memory", "chat"],
    "features": ["custom-panel"]
  }
}
```

---

## 라이선스

Aetherium에 기여하면 기여물이 [AGPL v3](LICENSE) 라이선스로 허여되는 것에 동의합니다.

**모든 소스 파일에 다음을 포함해야 합니다:**

```typescript
/**
 * Aetherium - [모듈 이름]
 * Copyright (C) 2026 [당신의 이름]
 *
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 */
```

---

### 감사합니다! 🎉

모든 기여는 — 크기에 상관없이 — Aetherium을 더 좋게 만듭니다. 당신의 시간과 노력에 감사드립니다!

---

<div align="center">

**Thank you for contributing to Aetherium! 🌟**

*Every contribution makes the world a little more magical.*

</div>
