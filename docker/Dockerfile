# Aetherium 自托管镜像
FROM node:20-alpine AS builder
WORKDIR /app
COPY package.json pnpm-workspace.yaml ./
COPY packages ./packages
COPY apps ./apps
COPY tsconfig.base.json turbo.json ./
RUN corepack enable && pnpm install --frozen-lockfile || pnpm install
RUN pnpm build

FROM node:20-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app /app
RUN mkdir -p /app/data /app/uploads
EXPOSE 3000
CMD ["node", "apps/server/dist/index.js"]
