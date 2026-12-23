/**
 * AI Roleplay Platform - 自托管 Server 入口
 * Copyright (C) 2026 LobeHub
 * SPDX-License-Identifier: AGPL-3.0-or-later
 * Source: https://github.com/QiuQiuNi888/Aetherium
 *
 * Express 应用：REST + SSE。IO 密集型设计——CPU 计算极轻。
 */

import express from 'express';
import { apiRouter } from './routes';
import { errorHandler } from './middleware';
import { loadConfig } from './config';
import { getServices, closeServices } from './services';

async function main(): Promise<void> {
  const config = await loadConfig();
  await getServices(); // 预热：建库 + 迁移

  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // CORS（前端本地开发）
  app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', req.headers.origin ?? '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  // 静态文件（上传目录）
  app.use('/uploads', express.static(config.storage.path ?? './uploads'));

  // API 路由
  app.use('/api', apiRouter);

  // 统一错误处理
  app.use(errorHandler);

  const port = config.server.port ?? 3000;
  const server = app.listen(port, () => {
    console.log(`[server] Aetherium 自托管后端启动: http://localhost:${port}`);
    console.log(`[server] 平台: ${config.platform} · 健康检查: http://localhost:${port}/api/system/health`);
  });

  // 优雅退出
  const shutdown = async (): Promise<void> => {
    console.log('[server] 正在关闭…');
    server.close();
    await closeServices();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((err) => {
  console.error('[server] 启动失败:', err);
  process.exit(1);
});
