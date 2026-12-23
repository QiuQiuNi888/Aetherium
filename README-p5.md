# P5 完善 —— 交付清单

## 23. 插件系统
- `packages/core/src/plugin/index.ts`
- 插件 Hook（6 种）/ 白名单工具 / 沙箱 KV / 本地 JS 脚本执行器

## 24. 隐私与数据主权
- `packages/core/src/privacy/index.ts`
- 数据导出（D1 → SQLite/JSON/Markdown）/ 透明日志（PromptLog）/ 一键清除（5 种范围）

## 25. 测试
- `tests/unit/` 5 个测试文件 / 32 个测试用例
- 覆盖：功能开关 / RPG（骰/背包/属性/任务/战斗）/ 游戏化（成就/签到/积分/等级）/ 网关 / 故事线+世界构建
- **全部通过** ✅

## 26. 文档
- `docs/deployment/` — Cloudflare / 自托管 / 本地 三份部署指南
- `docs/developer/` — 架构说明 / 插件开发指南
- `docs/api/` — API 参考（认证/对话/角色/网关/数据/SSE 格式）
- `docs/user/` — 快速上手

## 27. Docker 配置
- `docker/Dockerfile` + `docker/docker-compose.yml`（自托管一键部署）

## 28. Cloudflare 部署配置
- `apps/worker/wrangler.toml`（D1/R2/Vectorize/Queues/KV 绑定）
- `apps/web/wrangler.toml`（Pages 部署）

## 29. 无障碍 + 性能
- `packages/ui/tokens` 已含 reduced-motion 全局降级
- `apps/web/src/styles/global.css` 含 `prefers-reduced-motion` 覆盖
- 安全区适配（env(safe-area-inset-*)）/ 100dvh
