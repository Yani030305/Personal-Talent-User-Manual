'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import html2canvas from 'html2canvas';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Sparkles,
  Heart,
  AlertTriangle,
  Briefcase,
  Lightbulb,
  RefreshCw,
  Copy,
  Check,
  Star,
  Download,
} from 'lucide-react';
import type { FinalReportResponse } from '@/lib/types';

function Loader2({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  );
}

type ReportErrorState = {
  error: string;
  message?: string;
};

export default function ResultPage() {
  const router = useRouter();
  const hasRequestedRef = useRef(false);
  const downloadRef = useRef<HTMLDivElement>(null);

  const [report, setReport] = useState<FinalReportResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [reportError, setReportError] = useState<ReportErrorState | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  const [copied, setCopied] = useState(false);

  const [sessionId, setSessionId] = useState('');
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [suggestion, setSuggestion] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [feedbackLoading, setFeedbackLoading] = useState(false);

  const saveReportToSupabase = async (
    finalSessionId: string,
    finalReport: FinalReportResponse
  ) => {
    try {
      const response = await fetch('/api/save-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: finalSessionId,
          report: finalReport,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        console.error('save-report failed:', data);
        return false;
      }

      return true;
    } catch (error) {
      console.error('save-report request error:', error);
      return false;
    }
  };

  const generateReport = async () => {
    const saved = localStorage.getItem('talentQuizComplete');
    if (!saved) {
      router.push('/');
      return;
    }

    try {
      setIsLoading(true);
      setReportError(null);

      const data = JSON.parse(saved);
      const currentSessionId = data.sessionId || '';
      setSessionId(currentSessionId);

      const response = await fetch('/api/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_history: data.chatHistory }),
      });

      const result = await response.json();

      if (!response.ok) {
        console.error('generate-report failed:', result);
        setReport(null);
        setReportError({
          error: result?.error || 'REPORT_GENERATION_FAILED',
          message: result?.message || '报告生成失败，请重试。',
        });
        return;
      }

      setReport(result);
      setReportError(null);

      await saveReportToSupabase(currentSessionId, result);
    } catch (error) {
      console.error('Generate report request error:', error);
      setReport(null);
      setReportError({
        error: 'REPORT_REQUEST_FAILED',
        message: '网络连接或服务异常，报告暂时生成失败，请重试。',
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (hasRequestedRef.current) return;
    hasRequestedRef.current = true;
    generateReport();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Copy failed:', error);
    }
  };

  const handleRestart = () => {
    localStorage.removeItem('talentQuizComplete');
    localStorage.removeItem('talentQuizDraft');
    router.push('/');
  };

  const handleSubmitFeedback = async () => {
    if (!rating || !sessionId || feedbackSubmitted || feedbackLoading) return;

    try {
      setFeedbackLoading(true);

      const response = await fetch('/api/report-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: sessionId,
          rating,
          suggestion,
        }),
      });

      if (!response.ok) {
        throw new Error('Feedback submit failed');
      }

      setFeedbackSubmitted(true);
    } catch (error) {
      console.error('Feedback submit error:', error);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const handleDownloadLongImage = async () => {
    if (!downloadRef.current || !report) return;

    try {
      setIsDownloading(true);

      const canvas = await html2canvas(downloadRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#f5f3ff',
        scrollY: -window.scrollY,
        windowWidth: document.documentElement.scrollWidth,
      });

      const link = document.createElement('a');
      link.download = `${report.summary_tagline || '天赋报告'}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (error) {
      console.error('Download image failed:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center px-6">
          <Loader2 className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" />
          <p className="text-gray-700 text-lg mb-2">正在生成你的专属报告...</p>
          <p className="text-gray-500 text-sm">
            需要等待约 2 分钟左右，请勿退出页面
          </p>
        </div>
      </div>
    );
  }

  if (reportError) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50 flex items-center justify-center">
        <div className="w-full max-w-xl px-4">
          <Card className="border-0 shadow-xl bg-white/95">
            <CardContent className="p-8 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-red-50 mb-5">
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>

              <h2 className="text-2xl font-bold text-gray-800 mb-3">
                报告生成失败
              </h2>

              <p className="text-gray-600 leading-7 mb-2">
                {reportError.message || '刚刚生成报告时出了点问题。'}
              </p>

              <p className="text-xs text-gray-400 mb-8">
                错误代码：{reportError.error}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={generateReport}
                  className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
                >
                  重新生成报告
                </Button>

                <Button variant="outline" onClick={handleRestart}>
                  重新测试
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-12 max-w-5xl">
        {/* 这里这一整块会被下载成图片，不包含下面的评分区 */}
        <div ref={downloadRef}>
          <div className="text-center mb-12">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full mb-6 shadow-lg">
              <Sparkles className="w-10 h-10 text-white" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
              {report.title}
            </h1>

            <div className="inline-block px-6 py-3 bg-gradient-to-r from-violet-100 to-purple-100 rounded-full mb-6">
              <p className="text-xl text-gray-800 font-medium">
                {report.summary_tagline}
              </p>
            </div>

            <p className="text-lg text-gray-600 max-w-3xl mx-auto leading-8">
              {report.short_summary}
            </p>
          </div>

          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-violet-500" />
                <span>你的天赋维度</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-5">
                {report.talent_dimensions.map((dim, index) => (
                  <Card
                    key={index}
                    className="border-violet-100 bg-gradient-to-br from-violet-50/50 to-purple-50/50 shadow-sm"
                  >
                    <CardContent className="p-5">
                      <h3 className="font-bold text-gray-800 mb-2 text-lg">
                        {dim.title}
                      </h3>
                      <p className="text-sm text-gray-600 mb-4 leading-6">
                        {dim.description}
                      </p>

                      <div className="space-y-3 text-sm leading-6">
                        <p>
                          <span className="text-green-600 font-medium">表现：</span>
                          <span className="text-gray-700">{dim.manifestation}</span>
                        </p>
                        <p>
                          <span className="text-violet-600 font-medium">优势：</span>
                          <span className="text-gray-700">{dim.strength}</span>
                        </p>
                        <p>
                          <span className="text-amber-600 font-medium">阴影：</span>
                          <span className="text-gray-700">{dim.shadow}</span>
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid lg:grid-cols-2 gap-8 mb-8">
            <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Heart className="w-6 h-6 text-pink-500" />
                  <span>能量地图</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h4 className="font-semibold text-green-700 mb-3">让你回血的事</h4>
                  <div className="flex flex-wrap gap-2">
                    {report.energy_map.recharge_from.map((item, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-red-700 mb-3">让你耗电的事</h4>
                  <div className="flex flex-wrap gap-2">
                    {report.energy_map.drain_from.map((item, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-blue-700 mb-3">理想环境</h4>
                  <div className="flex flex-wrap gap-2">
                    {report.energy_map.ideal_environment.map((item, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-semibold text-amber-700 mb-3">状态预警信号</h4>
                  <div className="flex flex-wrap gap-2">
                    {report.energy_map.warning_signs.map((item, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-sm"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-xl bg-white/90 backdrop-blur">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-amber-500" />
                  <span>阴影与卡点</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {report.shadow_patterns.map((pattern, i) => (
                  <div
                    key={i}
                    className="p-4 bg-amber-50 rounded-xl border border-amber-200"
                  >
                    <h4 className="font-semibold text-amber-800 mb-2">
                      {pattern.title}
                    </h4>
                    <p className="text-amber-700 text-sm leading-6">
                      {pattern.description}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur mb-8">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Briefcase className="w-6 h-6 text-blue-500" />
                <span>职业方向建议</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-8">
              <div>
                <h4 className="font-semibold text-gray-700 mb-3">适合的角色方向</h4>
                <div className="flex flex-wrap gap-2">
                  {report.career_advice.suitable_roles.map((role, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700 mb-3">理想工作环境</h4>
                <div className="flex flex-wrap gap-2">
                  {report.career_advice.suitable_environment.map((env, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                    >
                      {env}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700 mb-3">不太适合长期停留的环境</h4>
                <div className="flex flex-wrap gap-2">
                  {report.career_advice.not_suitable_environment.map((env, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-red-100 text-red-700 rounded-full text-sm"
                    >
                      {env}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold text-gray-700 mb-3">下一步成长重点</h4>
                <div className="flex flex-wrap gap-2">
                  {report.career_advice.next_growth_focus.map((item, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-violet-100 text-violet-700 rounded-full text-sm"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-xl bg-white/90 backdrop-blur mb-10">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Lightbulb className="w-6 h-6 text-amber-500" />
                <span>下一步成长建议</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {report.action_suggestions.map((suggestion, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <div className="w-7 h-7 bg-gradient-to-br from-violet-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0 mt-0.5">
                      {i + 1}
                    </div>
                    <p className="text-gray-700 leading-7">{suggestion}</p>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* 评分区：页面显示，但不会出现在下载长图里 */}
        <Card className="border-0 shadow-xl bg-white/90 backdrop-blur mb-10">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Star className="w-6 h-6 text-violet-500" />
              <span>这份报告对你有帮助吗？</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-5 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((item) => {
                const active = item <= (hoverRating || rating);
                return (
                  <button
                    key={item}
                    type="button"
                    onMouseEnter={() => setHoverRating(item)}
                    onMouseLeave={() => setHoverRating(0)}
                    onClick={() => setRating(item)}
                    className="transition-transform hover:scale-110"
                    disabled={feedbackSubmitted}
                  >
                    <Star
                      className={`w-8 h-8 ${
                        active ? 'fill-violet-500 text-violet-500' : 'text-gray-300'
                      }`}
                    />
                  </button>
                );
              })}
            </div>

            <textarea
              value={suggestion}
              onChange={(e) => setSuggestion(e.target.value)}
              placeholder="如果你有建议，欢迎告诉我这份报告哪里最打动你，或者哪里还可以更好。"
              className="w-full min-h-[120px] rounded-xl border border-violet-200 p-4 text-sm leading-7 text-gray-700 outline-none focus:ring-2 focus:ring-violet-300 resize-y"
              disabled={feedbackSubmitted}
            />

            <div className="mt-4 flex items-center justify-between gap-4">
              {feedbackSubmitted ? (
                <p className="text-sm text-green-600 font-medium">感谢你的反馈</p>
              ) : (
                <p className="text-sm text-gray-500">
                  你的建议会帮助我把报告做得更好
                </p>
              )}

              <Button
                onClick={handleSubmitFeedback}
                disabled={!rating || feedbackSubmitted || feedbackLoading}
                className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700"
              >
                {feedbackLoading ? '提交中...' : feedbackSubmitted ? '已提交' : '提交反馈'}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            className="bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 gap-2"
            onClick={handleCopyLink}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? '已复制' : '复制链接'}
          </Button>

          <Button
            variant="outline"
            className="gap-2"
            onClick={handleDownloadLongImage}
            disabled={isDownloading}
          >
            <Download className="w-4 h-4" />
            {isDownloading ? '生成长图中...' : '下载长图'}
          </Button>

          <Button
            variant="ghost"
            className="gap-2"
            onClick={handleRestart}
          >
            <RefreshCw className="w-4 h-4" />
            重新测试
          </Button>
        </div>
      </div>
    </div>
  );
}