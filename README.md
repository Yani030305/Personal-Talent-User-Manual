# 个人职业天赋说明书

一个更懂你的、完全不同的 AI 个性化天赋挖掘网页应用。

## 产品特点

- 🎯 **不是固定题库** - 题目由 AI 智能生成，每个人的问题都不同
- 💬 **一对一深度访谈** - 用户体验像在和专业的生涯咨询师聊天
- ✨ **专属天赋说明书** - 最终输出一份结构化、适合截图分享的报告
- 💾 **本地自动保存** - 支持随时回来继续

## 技术栈

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- DeepSeek / OpenAI API
- Supabase (可选，用于数据持久化)

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`，并填入你的 API 密钥：

```env
# DeepSeek 配置（推荐）
DEEPSEEK_API_KEY=your_deepseek_api_key
DEEPSEEK_BASE_URL=https://api.deepseek.com/v1
DEEPSEEK_MODEL=deepseek-chat

# 或者使用 OpenAI（替代方案）
# OPENAI_API_KEY=your_openai_api_key

# 可选：Supabase 配置
# NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
# NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. 运行开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 项目结构

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts          # AI 对话 API
│   │   └── generate-report/route.ts  # 报告生成 API
│   ├── page.tsx                   # 首页
│   ├── intro/page.tsx             # 引导页
│   ├── quiz/page.tsx              # 问答页
│   └── result/page.tsx            # 结果页
├── components/
│   └── ui/                        # UI 组件
│       ├── button.tsx
│       ├── card.tsx
│       ├── progress.tsx
│       └── textarea.tsx
└── lib/
    ├── types.ts                   # TypeScript 类型定义
    └── utils.ts                   # 工具函数和 AI Prompt
```

## 数据库（可选）

如果需要使用 Supabase 持久化数据，请执行 `supabase/schema.sql` 中的 SQL 脚本。

## AI Prompt

核心的 AI 咨询师 Prompt 定义在 `src/lib/utils.ts` 中，包含：

- 角色设定
- 4 个必须覆盖的主题
- 对话原则

## 注意事项

- 当前版本主要使用 localStorage 进行数据存储
- 如果没有配置 API 密钥，会使用模拟数据
- 建议在生产环境中配置 Supabase 进行数据持久化

## License

MIT