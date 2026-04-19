'use client';

import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MessageSquare, Sparkles, FileDown, ArrowRight } from 'lucide-react';

export default function IntroPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-12 max-w-3xl">
        <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
          <CardContent className="p-8 md:p-12">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full mb-6">
                <Sparkles className="w-8 h-8 text-white" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-4">
                你好，欢迎来到这里
              </h1>
              <p className="text-lg text-gray-600">
                这不是一次测试，而是一场深度对话
              </p>
            </div>

            <div className="space-y-6 mb-10">
              <div className="flex items-start gap-4 p-5 bg-violet-50 rounded-xl">
                <MessageSquare className="w-6 h-6 text-violet-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    每轮只问一个问题
                  </h3>
                  <p className="text-gray-600 text-sm">
                    慢慢来，我们一步一步深入
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 bg-purple-50 rounded-xl">
                <Sparkles className="w-6 h-6 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    10 轮对话
                  </h3>
                  <p className="text-gray-600 text-sm">
                    充分了解你，找到你的独特天赋
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 bg-pink-50 rounded-xl">
                <FileDown className="w-6 h-6 text-pink-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-gray-800 mb-1">
                    专属《天赋使用说明书》
                  </h3>
                  <p className="text-gray-600 text-sm">
                    为你定制的个人成长指南
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-violet-100 to-purple-100 rounded-xl p-6 mb-8">
              <p className="text-gray-700 text-center">
                准备好了吗？让我们从第一个问题开始，
                <br />
                慢慢找到那个闪闪发光的你 ✨
              </p>
            </div>

            <div className="text-center">
              <Button
                size="lg"
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white px-10 py-6 text-lg rounded-xl shadow-lg hover:shadow-xl transition-all gap-2"
                onClick={() => router.push('/quiz')}
              >
                开始第一题
                <ArrowRight className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}