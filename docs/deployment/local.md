# 本地开发部署（Lite）

## 快速开始

```bash
pnpm install
pnpm dev
```

前端：http://localhost:5173
后端：进程内运行（inline 队列 + 内存缓存 + SQLite）

## 配置

使用 `config/lite.config.yaml`：
- 一切本地运行，无需云服务
- 数据存于 `./data/app.db`
- 适合个人使用与开发调试

## BYO API

在设置页填入你自己的模型密钥：
- OpenAI / Claude / DeepSeek / OpenRouter 等
- 或本地 Ollama / KoboldAI（无需密钥）
