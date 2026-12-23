# 插件开发指南

## 插件清单（PluginManifest）

```typescript
{
  name: '我的插件',
  version: '1.0.0',
  description: '示例',
  author: 'you',
  hooks: ['onMessageReceive'],
  permissions: ['fields'],   // kv / prompt / fields
  scriptType: 'js',
  script: `...`,
  enabled: true,
}
```

## 可用 Hook

| Hook | 时机 | 可改写 |
|------|------|--------|
| onMessageSend | 用户发送前 | content |
| onMessageReceive | AI 回复后 | fields（结构化输出） |
| onSessionCreate | 会话创建 | - |
| onCharacterCreate | 角色创建 | - |
| onAchievementUnlocked | 成就解锁 | - |
| onTimerTick | 定时器 | - |

## 白名单工具（沙箱）

```typescript
api.registerHook('onMessageReceive', async (ctx) => {
  ctx.tools.setField('myField', 'value');   // 进入统一输出面板
  ctx.tools.appendPrompt('额外提示词');       // 追加系统提示
  await ctx.tools.kv.set('key', 'value');   // 插件私有 KV
  ctx.tools.log('debug message');
  return { fields: { another: 1 } };
});
```

## 沙箱原则

- 插件无法访问 fetch / 数据库 / 全局对象
- 只能通过注册的 Hook + 白名单工具交互
- 单个插件失败不影响其他插件
