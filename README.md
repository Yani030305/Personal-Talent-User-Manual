# 个人职业天赋说明书

一个更懂你的、完全不同的 AI 个性化天赋挖掘网页应用。

## 产品特点

- 🎯 **智能动态题库** - 题目由 AI 基于对话历史智能生成，每个人的问题都不同
- 💬 **专业咨询师体验** - 用户体验像在和专业的生涯咨询师深度聊天
- ✨ **专属天赋说明书** - 最终输出一份结构化、适合截图分享的详细报告
- 💾 **自动保存** - 本地和云端双重保存，支持随时回来继续
- 🔗 **分享功能** - 生成可分享的报告链接
- 📊 **数据可视化** - 天赋特质的可视化展示

## 技术栈

- **前端框架**: Next.js 14 (App Router)
- **语言**: TypeScript
- **样式**: Tailwind CSS + shadcn/ui
- **AI 模型**: DeepSeek API (推荐) / OpenAI API (替代)
- **数据存储**: 
  - 本地存储: localStorage (基础)
  - 云端存储: Supabase (推荐，用于数据持久化)
- **部署**: Vercel / Netlify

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
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-chat

# 或者使用 OpenAI（替代方案）
# OPENAI_API_KEY=your_openai_api_key

# Supabase 配置（推荐用于数据持久化）
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

### 3. 数据库设置（可选但推荐）

如果使用 Supabase 进行数据持久化，请执行 `supabase/schema.sql` 中的 SQL 脚本创建必要的表结构。

### 4. 运行开发服务器

```bash
npm run dev
```

打开 [http://localhost:3000](http://localhost:3000) 查看效果。

## 项目结构

```
src/
├── app/
│   ├── api/
│   │   ├── chat/route.ts                  # AI 对话 API
│   │   ├── generate-report/route.ts        # 报告生成 API
│   │   ├── save-chat-history/route.ts      # 保存聊天历史到 Supabase
│   │   ├── save-report/route.ts            # 保存报告到 Supabase
│   │   └── report-feedback/route.ts        # 报告反馈 API
│   ├── page.tsx                           # 首页
│   ├── intro/page.tsx                     # 引导页
│   ├── quiz/page.tsx                      # 问答页
│   └── result/page.tsx                    # 结果页
├── components/
│   └── ui/                                # UI 组件
│       ├── button.tsx
│       ├── card.tsx
│       ├── progress.tsx
│       └── textarea.tsx
└── lib/
    ├── supabase.ts                        # Supabase 客户端
    ├── supabase-admin.ts                  # Supabase 管理员客户端
    ├── types.ts                           # TypeScript 类型定义
    └── utils.ts                           # 工具函数和 AI Prompt
```

## 核心功能

### 1. 智能问答系统
- 基于 DeepSeek/OpenAI API 生成个性化问题
- 每轮对话后生成专业的反馈和下一个问题
- 支持 10 轮深度对话

### 2. 天赋分析报告
- 基于完整对话历史生成详细报告
- 包含天赋特质、成长建议、行动方案等
- 支持导出和分享

### 3. 数据持久化
- 本地存储确保数据不丢失
- Supabase 云端存储支持多设备同步
- 支持历史报告查看

### 4. 用户体验
- 响应式设计，支持移动端和桌面端
- 流畅的动画和过渡效果
- 专业的咨询师风格界面

## AI 系统设计

核心的 AI 咨询师 Prompt 定义在 `src/lib/utils.ts` 中，包含：

- **角色设定**: 资深生涯咨询师
- **必须覆盖的主题**:
  - 早期兴趣和投入点
  - 自然优势和自我忽视的能力
  - 情绪能量来源
  - 价值观和意义感
- **对话原则**: 温和、深入、具体、有洞察力

## 部署说明

### Vercel 部署
1. 连接 GitHub 仓库
2. 配置环境变量
3. 一键部署

### 自托管部署
1. 构建项目: `npm run build`
2. 启动服务: `npm start`

## 使用指南

1. **开始分析**: 访问首页，点击"开始分析"
2. **填写问卷**: 回答 AI 生成的问题，每轮一个问题
3. **查看报告**: 完成所有问题后，系统生成详细的天赋说明书
4. **分享结果**: 复制报告链接分享给朋友
5. **提供反馈**: 对报告质量进行评价

## 注意事项

- 建议使用 Chrome 或 Edge 浏览器以获得最佳体验
- 每次对话需要 10-30 秒的 AI 处理时间
- 确保网络连接稳定以获得最佳体验
- 免费版 API 可能有速率限制

## 常见问题

**Q: 数据安全吗？**
A: 本地数据存储在浏览器中，云端数据存储在 Supabase 安全数据库中。

**Q: 可以重新开始分析吗？**
A: 是的，清除浏览器缓存或点击"重新开始"按钮即可。

**Q: 报告生成需要多长时间？**
A: 通常需要 30-60 秒，取决于对话长度和网络速度。

## 开发贡献

欢迎提交 Issue 和 Pull Request！

### 开发流程
1. Fork 仓库
2. 创建特性分支
3. 提交更改
4. 推送分支
5. 打开 Pull Request

## License

MIT