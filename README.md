# ✦ Aetherium ✦

**An Open-Source AI Roleplay & Storytelling Platform**

*打开就能玩 · 玩到极致 · 长剧情不崩 · 数据是你的*

[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](https://www.gnu.org/licenses/agpl-3.0.html)
[![Status: Alpha](https://img.shields.io/badge/status-alpha-orange)](https://github.com/QiuQiuNi888/Aetherium)

## 核心设计原则

1. **用户自由度为最高优先级** —— 任何功能必须可关闭（全局 → 会话级 → 角色级三层覆盖）
2. **同一份代码多平台部署** —— Cloudflare 全家桶 / 自托管 / 本地，通过适配器模式 + YAML 配置切换
3. **iPhone（Safari PWA）为最高优先级平台**
4. **功能全量交付** —— 配置决定激活范围，Lite 精简版先行、按里程碑扩充
5. **IO 密集型设计** —— 绝大部分逻辑是「调用 AI API + 等待返回」，CPU 计算极轻

## 当前进度

- ✅ **P0 基础骨架**（Lite 精简版）
  - Monorepo 脚手架（pnpm workspace + Turborepo + TypeScript 严格模式）
  - 平台适配层：database / storage / vector / queue / cache 五套统一接口
  - D1 + SQLite 双实现（事务/savepoint/批量）+ 幂等迁移系统
  - 认证系统：匿名 / 注册（PBKDF2-600k）/ 生日年龄验证 / NSFW 管理员密钥
  - 功能开关：三层覆盖 + 6 种纯净模式预设
  - 配置系统：零依赖 YAML 解析 + cloudflare / selfhosted / lite 三份配置
  - Design Tokens：双主题 / 五语言字体栈 / 8 断点 / 20+ 动效时长
  - React PWA 骨架：主题切换 / 安全区适配 / reduced-motion
- ✅ **P1-1 多模型网关**
  - 11 种提供者（OpenAI / Claude / Gemini / DeepSeek / Qwen / Llama / Mistral / Ollama / Kobold / OpenRouter / 自定义）
  - OpenAI 兼容客户端（SSE 流式 / 中断 / 超时）
  - 模型路由策略（场景路由可关）+ 上下文压缩 + A/B 对比
  - Token 用量统计 / 成本换算 / 告警阈值
  - 模型能力标签（长上下文 / 角色扮演友好 / 中文强 / 便宜 / 快 / 创意）
- ✅ **P2 玩法系统**
  - RPG 自定义属性（DND/日式/现代模板 + 变化机制全可关 + 属性飘字历史）
  - 背包系统（叠加/装备/序列化）
  - 任务系统（主线/支线/日常 + 目标进度 + 自动完成 + 奖励）
  - 掷骰系统（多面/加权/检定/可视化数据）
  - 战斗系统（回合制 + 技能 + 逃跑 + 胜负判定 + 回放日志）
  - 故事线（剧情树 + 分支选择 + 回溯 + 存读档 + 多结局追踪 + 图谱数据）
  - 剧本导出（Markdown / EPUB 结构 / 纯文本，PDF 走 Queues）
  - 世界书（触发词激活 + 优先级 + 版本管理 + 多本叠加 + JSON 导入导出）
  - 时间线（因果链 + 时间旅行回溯 + 平行世界线）
  - 世界线管理（世界变量实时追踪 + 成员权限）
- ✅ **P3 社交与体验**
  - 群组社交（创建/加入/退出/转让/角色管理/批量邀请/群工具开关）
  - 多 AI 协同（AI 主持人/成员管理/发言顺序）
  - 好友系统（申请/接受/拉黑/备注/分组/生日提醒/亲密度/关系链图谱）
  - 多人协作故事（2-4 人/fork 二创/谱系树/说说动态/点赞/评论/转发）
  - 多模态（图像生成网关 A1111/ComfyUI/DALL-E + TTS 多音色情绪 + 语音消息 + 语音克隆可关 + Live2D/BGM 配置）
  - 动效系统（22 种动画事件 + 9 种粒子 + 飘字 + 场景转场 + reduced-motion 无障碍）
  - 五语言排版（简中/繁中/日/韩/英 各自字体栈/日期格式/标点规则/布局适配）
  - iPhone PWA（8 种手势识别 + 触觉反馈 + WebAuthn Face ID + Widget 快照数据）
- ✅ **P4 平台功能**
  - 管理后台（仪表盘统计 + RBAC 四级角色/细粒度权限 + 审计日志）
  - 内容审核（举报/AI 扫描违规词/用户封禁/NSFW 密钥发放验证一次性绑定）
  - 运维（备份请求/告警规则与评估/A-B 实验分流/灰度发布/用户反馈）
  - 游戏化（成就墙/稀有度/签到连击日历/积分赚取消费/等级经验曲线/每日任务/排行榜/限时活动/UGC 激励）
  - 角色市场（发布/评分/收藏/安装/排行/搜索）
  - 创作者（主页/关注/创作激励记账/关注者动态）
  - 主题市场（token 覆盖/背景图/下载排行）
  - 插件市场（本地 JS/Python 插件/沙箱权限声明）
  - Webhook（订阅/事件分发/HMAC-SHA256 签名/指数退避重试）
- ✅ **P5 完善**
  - 插件系统（6 种 Hook / 白名单工具沙箱 / 本地 JS 脚本执行器）
  - 隐私与数据主权（一键导出 D1→SQLite/JSON/Markdown + 透明日志 PromptLog + 一键清除 5 种范围）
  - 测试（Vitest 5 文件 32 用例：功能开关/RPG/游戏化/网关/故事线+世界构建，全部通过）
  - 文档（部署 Cloudflare/自托管/本地 + 开发者架构/插件指南 + API 参考 + 用户快速上手）
  - Docker（Dockerfile + docker-compose 一键自托管）
  - Cloudflare 部署（wrangler.toml：D1/R2/Vectorize/Queues/KV 绑定 + Pages）
  - 无障碍（reduced-motion 全局降级）+ 安全区适配 + 100dvh 性能优化

## 项目结构

```
aetherium/
├── packages/
│   ├── shared/       # 共享类型与工具（唯一的类型真相来源）
│   ├── core/         # 业务逻辑（功能开关 / 配置 / 认证 / 模型网关）
│   ├── platform/     # 平台适配层（接口 + D1/SQLite/内存/inline 实现 + 工厂）
│   └── ui/           # Design Tokens
├── apps/web/         # React PWA 主应用
├── config/           # 三份 YAML 配置
└── scripts/          # 维护脚本
```

## 快速开始

```bash
pnpm install
pnpm typecheck
pnpm build
pnpm dev
```

## 部署

| 目标 | 数据库 | 存储 | 向量 | 队列 | 缓存 |
|------|--------|------|------|------|------|
| Cloudflare（主推） | D1 | R2 | Vectorize | Queues | KV |
| 自托管（Docker） | SQLite | 本地 FS | sqlite-vec | inline | 内存 |
| 本地（Lite） | SQLite | 本地 FS | sqlite-vec | inline | 内存 |

## BYO API（自带模型密钥）

平台不内置模型服务。在设置中填入你自己的 OpenAI / Claude / DeepSeek / OpenRouter 等密钥即可使用。
也支持本地 Ollama / KoboldAI（无需密钥）。

## 数据主权承诺

内置一键导出（D1 → SQLite 文件），用户随时可迁移，无锁定。

---

© 2026 Aetherium · AGPL v3 · Source Code
