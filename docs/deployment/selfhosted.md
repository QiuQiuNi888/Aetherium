# 自托管部署指南（VPS / Docker）

## Docker Compose 一键部署

```bash
git clone https://github.com/QiuQiuNi888/Aetherium.git
cd Aetherium
docker compose up -d
```

服务将启动：
- 后端 API：http://localhost:3000
- 前端：http://localhost:8080

## 手动部署（Node.js）

```bash
pnpm install
pnpm build
pnpm start
```

使用 `config/selfhosted.config.yaml`：
- 数据库：SQLite（`./data/app.db`）
- 存储：本地文件（`./uploads`）
- 向量：sqlite-vec
- 队列：inline
- 缓存：内存

## 数据备份

```bash
cp ./data/app.db ./backup/app-$(date +%F).db
tar czf ./backup/uploads-$(date +%F).tar.gz ./uploads
```

## 反向代理（Nginx 示例）

```nginx
server {
    listen 80;
    server_name your.domain.com;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```
