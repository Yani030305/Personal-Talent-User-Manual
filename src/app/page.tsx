'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Brain, Heart, Star } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  const features = [
    {
      icon: <Sparkles className="w-6 h-6 text-violet-500" />,
      title: '不是固定题库',
      description: '每个人的问题都不同，题目由 AI 智能生成'
    },
    {
      icon: <Brain className="w-6 h-6 text-purple-500" />,
      title: '一对一深度访谈',
      description: '像在和专业的生涯咨询师聊天，温柔而有洞察力'
    },
    {
      icon: <Heart className="w-6 h-6 text-pink-500" />,
      title: '发现底层天赋',
      description: '天赋永远不会过期，我们只是要帮你找到它'
    },
    {
      icon: <Star className="w-6 h-6 text-amber-500" />,
      title: '专属天赋说明书',
      description: '结构化的报告，适合保存和分享'
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-violet-100 rounded-full mb-6">
            <Sparkles className="w-4 h-4 text-violet-600" />
            <span className="text-violet-700 text-sm font-medium">发现你的独特天赋</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-bold text-gray-800 mb-4 leading-tight">
            个人职业
            <span className="bg-gradient-to-r from-violet-600 to-purple-600 bg-clip-text text-transparent">
              天赋说明书
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-2">
            一个更懂你的、完全不同的测试
          </p>
          <p className="text-gray-500 mb-8">
            约 8-15 分钟
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white/80 backdrop-blur">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1">{feature.icon}</div>
                  <div>
                    <h3 className="font-semibold text-lg text-gray-800 mb-1">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600">{feature.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="bg-gradient-to-r from-violet-100 to-purple-100 rounded-2xl p-8 mb-12">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              不是选择题，而是 AI 一对一追问
            </h2>
            <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
              我们相信，真正的天赋藏在你的故事里。<br />
              不是在几个选项中勾选，而是通过深度对话，<br />
              让你慢慢发现那个一直都在的自己。
            </p>
            <Button
              size="lg"
              className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-12 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
              onClick={() => router.push('/intro')}
            >
              开始测试
            </Button>
          </div>
        </div>

        <div className="text-center text-gray-500 text-sm">
          <p>你的隐私会被严格保护 · 结果仅供自我探索参考</p>
        </div>
      </div>
    </div>
  );
}