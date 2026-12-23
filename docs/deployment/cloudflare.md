# Cloudflare 全家桶部署指南（主推）

## 前置条件
- Cloudflare 账号（免费版即可起步）
- Wrangler CLI：`npm i -g wrangler` 并 `wrangler login`

## 步骤

### 1. 创建 D1 数据库
```bash
wrangler d1 create aetherium-db
# 记下 database_id，填入 wrangler.toml
```

### 2. 创建 R2 存储桶
```bash
wrangler r2 bucket create aetherium-files
```

### 3. 创建 Vectorize 索引
```bash
wrangler vectorize create aetherium-vectors --dimensions=1536 --metric=cosine
```

### 4. 创建 Queues
```bash
wrangler queues create aetherium-jobs
```

### 5. 创建 KV 命名空间（缓存）
```bash
wrangler kv namespace create CACHE
```

### 6. 部署 Workers 后端
```bash
cd apps/worker
wrangler deploy
```

### 7. 部署 Pages 前端
```bash
cd apps/web
wrangler pages deploy dist --project-name=aetherium
```

## 环境变量
在 Cloudflare Dashboard → Workers → Settings → Variables 中配置：
- `NSFW_ADMIN_KEY`：NSFW 管理员密钥
- `ALLOW_ANONYMOUS`：是否允许匿名模式

## 自定义域名
Workers → Settings → Domains & Routes → Add Custom Domain。
