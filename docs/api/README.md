# API 参考

## 认证

所有请求携带 `Authorization: Bearer <token>`（匿名会话或注册账号）。

## 端点（P0-P5 规划）

### 认证
- `POST /api/auth/anonymous` — 匿名会话
- `POST /api/auth/register` — 注册
- `POST /api/auth/login` — 登录
- `POST /api/auth/nsfw/unlock` — NSFW 解锁（管理员密钥）

### 对话
- `GET /api/sessions` — 会话列表
- `POST /api/sessions` — 创建会话
- `POST /api/sessions/:id/messages` — 发送消息（SSE 流式）
- `POST /api/sessions/:id/messages/:msgId/regenerate` — 重新生成

### 角色
- `GET /api/characters` — 角色列表
- `POST /api/characters` — 创建角色
- `POST /api/characters/import` — 导入（ST/Janitor/CAI 卡）

### 网关
- `GET /api/gateway/models` — 可用模型
- `POST /api/gateway/test` — 测试连接
- `GET /api/gateway/usage` — Token 用量

### 数据
- `GET /api/export?format=sqlite|json|markdown` — 一键导出
- `DELETE /api/data/clear?scope=...` — 一键清除

## SSE 流式格式

```
data: {"type":"delta","text":"你"}
data: {"type":"delta","text":"好"}
data: {"type":"done","usage":{"promptTokens":10,"completionTokens":5,"totalTokens":15}}
```
