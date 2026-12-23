# 架构说明

## 分层

```
apps/web (React PWA)
    ↓ HTTP/SSE
packages/core (业务逻辑，100% 平台无关)
    ↓ 适配器接口
packages/platform (D1 / SQLite / R2 / Vectorize / Queues / KV)
```

## 核心原则

1. **平台无关**：core 不 import 任何 Cloudflare/Node API，只依赖 platform 的接口
2. **IO 密集**：所有 AI 调用/DB 查询是网络等待，不计入 Workers CPU 时间
3. **重计算走 Queues**：批量摘要/事实抽取/批量向量/剧本导出
4. **功能全可关**：三层覆盖（角色 > 会话 > 全局），YAML 配置决定激活范围

## 模块清单（core/src/）

| 模块 | 职责 |
|------|------|
| gateway | 多模型网关（11 提供者 / SSE / 路由 / 压缩 / A-B / 用量） |
| rpg | 自定义属性 / 背包 / 任务 / 掷骰 / 战斗 / DM |
| story | 剧情树 / 分支 / 存读档 / 多结局 / 导出 |
| world | 世界书 / 时间线 / 世界线 |
| social | 群组 / 多 AI 协同 / 好友 / 协作故事 / 说说 |
| multimodal | 图像生成 / TTS / 语音消息 / 语音克隆 |
| motion | 22 动画 + 9 粒子 + 飘字 + 转场（无障碍可关） |
| i18n | 五语言字体栈/日期/标点/布局 |
| pwa | 手势 / 触觉 / Face ID / Widget |
| gamification | 成就 / 签到 / 积分 / 等级 / 任务 / 排行 / 活动 |
| admin | RBAC / 审计 / 审核 / 运维（告警/实验/灰度） |
| market | 角色市场 / 创作者 / 主题市场 / 插件市场 |
| webhook | 订阅 / HMAC 签名 / 重试 |
| plugin | 插件 Hook / 沙箱 / 本地脚本 |
| privacy | 数据导出 / 透明日志 / 一键清除 |

## 数据流（一次对话）

1. 用户发消息 → `onMessageSend` Hook（插件可改写）
2. 组装上下文（记忆/世界书/属性）→ 模型网关 stream()
3. SSE 流式返回 → `onMessageReceive` Hook（插件可解析结构化输出）
4. 结构化输出 → 统一输出面板（好感度/属性/场景/记忆）
5. 事实抽取 → Queues 异步（不阻塞响应）
