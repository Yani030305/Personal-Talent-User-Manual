'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { ArrowLeft, ArrowRight, Loader2, Star } from 'lucide-react';
import {
  getFirstQuestion,
  generateId,
  mergeUniqueStrings,
} from '@/lib/utils';
import type { AIResponse, DialogueTurn, ChatHistory } from '@/lib/types';

async function saveChatHistoryToSupabase(chatHistory: ChatHistory, sessionId: string) {
  try {
    const response = await fetch('/api/save-chat-history', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sessionId, chatHistory }),
    });
    
    const data = await response.json();
    if (!response.ok) {
      console.error('save-chat-history failed:', data);
      return false;
    }
    console.log('Chat history saved to Supabase:', data);
    return true;
  } catch (error) {
    console.error('save-chat-history request error:', error);
    return false;
  }
}

export default function QuizPage() {
  const router = useRouter();
  const [sessionId, setSessionId] = useState<string>('');
  const [questionIndex, setQuestionIndex] = useState(1);
  const [currentQuestion, setCurrentQuestion] = useState(getFirstQuestion());
  const [answer, setAnswer] = useState('');
  const [chatHistory, setChatHistory] = useState<ChatHistory>({
    dialogue_turns: [],
    covered_topics: [],
  });
  const [briefFeedback, setBriefFeedback] = useState('');
  const [nextQuestionText, setNextQuestionText] = useState('');
  const [combinedMessage, setCombinedMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showTransition, setShowTransition] = useState(false);
  const [thinkingSeconds, setThinkingSeconds] = useState<number | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const maxQuestions = 10;
  const progress = (questionIndex / maxQuestions) * 100;

  useEffect(() => {
    const saved = localStorage.getItem('talentQuizDraft');
    if (saved) {
      const data = JSON.parse(saved);
      setSessionId(data.sessionId || generateId());
      setQuestionIndex(data.questionIndex || 1);
      setCurrentQuestion(data.currentQuestion || getFirstQuestion());
      setAnswer(data.answer || '');
      setChatHistory(
        data.chatHistory || { dialogue_turns: [], covered_topics: [] }
      );
      setBriefFeedback(data.briefFeedback || '');
      setNextQuestionText(data.nextQuestionText || '');
      setCombinedMessage(data.combinedMessage || '');
    } else {
      setSessionId(generateId());
    }
  }, []);

  useEffect(() => {
    if (!sessionId) return;

    const data = {
      sessionId,
      questionIndex,
      currentQuestion,
      answer,
      chatHistory,
      briefFeedback,
      nextQuestionText,
      combinedMessage,
    };

    localStorage.setItem('talentQuizDraft', JSON.stringify(data));
  }, [
    sessionId,
    questionIndex,
    currentQuestion,
    answer,
    chatHistory,
    briefFeedback,
    nextQuestionText,
    combinedMessage,
  ]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [currentQuestion]);

  useEffect(() => {
    if (!isLoading || thinkingSeconds === null) return;
    if (thinkingSeconds <= 0) return;

    const timer = setTimeout(() => {
      setThinkingSeconds((prev) => (prev === null ? null : prev - 1));
    }, 1000);

    return () => clearTimeout(timer);
  }, [isLoading, thinkingSeconds]);

  const handleSubmit = async () => {
    if (!answer.trim() || isLoading) return;

    setIsLoading(true);
    setBriefFeedback('');
    setNextQuestionText('');
    setCombinedMessage('');
    setThinkingSeconds(Math.floor(Math.random() * 6) + 35);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000);

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_history: chatHistory,
          current_question: currentQuestion,
          current_answer: answer,
          question_index: questionIndex,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const data: AIResponse = await response.json();

      if (!response.ok) {
        throw new Error(data?.combined_message || `API error: ${response.status}`);
      }

      setBriefFeedback(data.brief_feedback);
      setNextQuestionText(data.next_question);
      setCombinedMessage(data.combined_message);

      const mergedTopics = mergeUniqueStrings(
        chatHistory.covered_topics,
        data.covered_topics
      );

      if (data.should_continue && questionIndex < maxQuestions) {
        setShowTransition(true);

        const nextQuestionIndex = data.question_index || questionIndex + 1;

        setTimeout(() => {
          const newTurn: DialogueTurn = {
            question_index: questionIndex,
            question: currentQuestion,
            answer,
            brief_feedback: data.brief_feedback,
          };

          setChatHistory((prev) => ({
            dialogue_turns: [...prev.dialogue_turns, newTurn],
            covered_topics: mergeUniqueStrings(prev.covered_topics, mergedTopics),
          }));

          setCurrentQuestion(data.next_question);
          setQuestionIndex(nextQuestionIndex);
          setAnswer('');
          setShowTransition(false);
        }, 1000);
      } else {
        const newTurn: DialogueTurn = {
          question_index: questionIndex,
          question: currentQuestion,
          answer,
          brief_feedback: data.brief_feedback,
        };

        const finalHistory: ChatHistory = {
          dialogue_turns: [...chatHistory.dialogue_turns, newTurn],
          covered_topics: mergedTopics,
        };

        localStorage.setItem(
          'talentQuizComplete',
          JSON.stringify({
            sessionId,
            chatHistory: finalHistory,
          })
        );

        // 保存到 Supabase
        await saveChatHistoryToSupabase(finalHistory, sessionId);

        localStorage.removeItem('talentQuizDraft');
        router.push('/result');
      }
    } catch (error) {
      console.error('Quiz submit error:', error);
      const fallbackText =
        '刚刚那段内容我已经接住了。\n\n这次连接有点不稳定，但不是你的问题。你刚刚写下来的内容还在，我们就从这一题继续。准备好后，再点一次“继续”就可以。';

      setBriefFeedback(fallbackText);
      setNextQuestionText('');
      setCombinedMessage(fallbackText);
    } finally {
      setIsLoading(false);
      setThinkingSeconds(null);
    }
  };

  const handleBack = () => {
    if (questionIndex > 1) {
      router.push('/intro');
    } else {
      router.push('/');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-50 via-white to-purple-50">
      <div className="container mx-auto max-w-3xl px-4 py-8">
        <div className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="text-gray-600 hover:text-gray-800"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回
            </Button>
            <div className="text-sm text-gray-500">
              第 {questionIndex} / {maxQuestions} 问
            </div>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        <Card className="border-0 bg-white/90 shadow-xl backdrop-blur">
          <CardContent className="p-8">
            {combinedMessage ? (
              <div className="mb-8 rounded-xl border border-amber-200 bg-gradient-to-r from-amber-50 via-orange-50 to-violet-50 p-6">
                {briefFeedback && (
                  <div className="whitespace-pre-line text-sm leading-8 text-gray-700">
                    {briefFeedback}
                  </div>
                )}

                {nextQuestionText && (
                  <div className="mt-6 border-t border-amber-200/70 pt-5">
                    <div className="whitespace-pre-line text-[15px] leading-8 text-gray-800 font-semibold">
                      {nextQuestionText}
                    </div>
                  </div>
                )}

                {!nextQuestionText && !briefFeedback && (
                  <div className="whitespace-pre-line text-sm leading-8 text-gray-700">
                    {combinedMessage}
                  </div>
                )}
              </div>
            ) : (
              <div className="mb-8 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 p-6">
                <p className="whitespace-pre-line leading-8 text-gray-700">
                  {currentQuestion}
                </p>
              </div>
            )}

            {!isLoading && (
              <div className="mb-8">
                <label className="mb-3 block font-medium text-gray-700">
                  在这里和我分享一下吧
                </label>
                <Textarea
                  ref={textareaRef}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="在这里写下你的想法……越具体越好，真实的故事最有力量"
                  className="min-h-[220px] resize-y text-base leading-8"
                  disabled={isLoading}
                />
              </div>
            )}

            <div className="flex justify-end">
              <Button
                size="lg"
                className="gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-purple-600 px-8 py-6 text-lg text-white shadow-lg transition-all hover:from-violet-700 hover:to-purple-700 hover:shadow-xl"
                onClick={handleSubmit}
                disabled={!answer.trim() || isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    思考中...
                    {thinkingSeconds !== null && (
                      <span className="ml-1 text-sm font-medium opacity-90">
                        {thinkingSeconds}s
                      </span>
                    )}
                  </>
                ) : (
                  <>
                    继续
                    <ArrowRight className="h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="mt-8 text-center text-sm text-gray-500">
          <p>你的回答会自动保存 · 可以随时回来继续</p>
        </div>

        {showTransition && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-white animate-fade-in">
            <div className="animate-scale-in">
              <Star className="h-32 w-32 text-violet-500" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}