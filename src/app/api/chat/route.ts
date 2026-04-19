import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { AIResponse, ChatHistory } from '@/lib/types';
import {
  buildChatSystemPrompt,
  buildCombinedMessage,
  formatHistoryForPrompt,
  getFallbackQuestion,
  mergeUniqueStrings,
} from '@/lib/utils';

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
  baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
  dangerouslyAllowBrowser: false,
});

function generateFallbackFeedback(userAnswer: string): string {
  const answerLength = userAnswer.length;
  const hasDetails =
    userAnswer.includes('比如') ||
    userAnswer.includes('例如') ||
    userAnswer.includes('记得') ||
    userAnswer.includes('有一次');
  const hasEmotion =
    userAnswer.includes('感觉') ||
    userAnswer.includes('开心') ||
    userAnswer.includes('累') ||
    userAnswer.includes('兴奋') ||
    userAnswer.includes('嫉妒');
  const hasSelfReflection =
    userAnswer.includes('我觉得') ||
    userAnswer.includes('我一直') ||
    userAnswer.includes('其实');

  let firstLine = '你讲得很真实。';
  if (answerLength > 300) {
    firstLine = '你讲得特别详细，这几个细节都很关键。';
  } else if (hasDetails) {
    firstLine = '你这个例子很有画面感，一下子就能看到很多线索。';
  } else if (hasEmotion) {
    firstLine = '你提到的这些感受很重要，它们不是表面上的小情绪。';
  } else if (hasSelfReflection) {
    firstLine = '你能这样坦诚地看自己，这本身就很珍贵。';
  }

  const secondLine =
    '很多人以为自己只是在讲一件事，但其实一个人反复提到的选择、在意的点和自然流露的情绪，往往已经在暴露他的底层模式了。我们先不急着下结论，继续顺着这些线索往下走，通常会慢慢看到更清楚的东西。';

  return `${firstLine}\n\n${secondLine}`;
}

function normalizeTwoParagraphFeedback(
  feedback: string | undefined,
  currentAnswer: string
): string {
  const fallback = generateFallbackFeedback(currentAnswer);
  if (!feedback?.trim()) return fallback;

  const parts = feedback.split('\n\n').filter(Boolean);
  if (parts.length >= 2) return feedback.trim();

  const fallbackParts = fallback.split('\n\n');
  return `${parts[0] || fallbackParts[0]}\n\n${fallbackParts[1]}`;
}

export async function POST(request: Request) {
  try {
    const {
      chat_history,
      current_question,
      current_answer,
      question_index = 1,
    } = await request.json();

    const history: ChatHistory = chat_history || {
      dialogue_turns: [],
      covered_topics: [],
    };

    const historyText = formatHistoryForPrompt(
      history,
      current_question,
      current_answer
    );

    const systemPrompt = buildChatSystemPrompt({
      questionIndex: question_index,
      coveredTopics: history.covered_topics,
      historyText,
    });

    try {
      const response = await Promise.race([
        deepseek.chat.completions.create({
          model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
          messages: [{ role: 'system', content: systemPrompt }],
          temperature: 0.8,
          response_format: { type: 'json_object' },
        }),
        new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('AI response timeout')), 45000)
        ),
      ]);

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from AI');
      }

      const aiResponse = JSON.parse(content) as Partial<AIResponse>;

      const briefFeedback = normalizeTwoParagraphFeedback(
        aiResponse.brief_feedback,
        current_answer
      );

      const nextQuestion =
        aiResponse.next_question?.trim() || getFallbackQuestion(question_index);

      const mergedTopics = mergeUniqueStrings(
        history.covered_topics,
        aiResponse.covered_topics
      );

      const finalResponse: AIResponse = {
        brief_feedback: briefFeedback,
        next_question: nextQuestion,
        combined_message:
          aiResponse.combined_message?.trim() ||
          buildCombinedMessage(briefFeedback, nextQuestion),
        covered_topics: mergedTopics,
        detected_signals: {
          traits: aiResponse.detected_signals?.traits || [],
          risks: aiResponse.detected_signals?.risks || [],
          energy_clues: aiResponse.detected_signals?.energy_clues || [],
        },
        should_continue:
          typeof aiResponse.should_continue === 'boolean'
            ? aiResponse.should_continue
            : question_index < 10,
        question_index:
          aiResponse.question_index && aiResponse.question_index > question_index
            ? aiResponse.question_index
            : question_index + 1,
      };

      return NextResponse.json(finalResponse);
    } catch (aiError) {
      console.error('AI failed, using backend fallback:', aiError);

      const fallbackFeedback = generateFallbackFeedback(current_answer);
      const fallbackNextQuestion = getFallbackQuestion(question_index);

      const fallbackResponse: AIResponse = {
        brief_feedback: fallbackFeedback,
        next_question: fallbackNextQuestion,
        combined_message: buildCombinedMessage(
          fallbackFeedback,
          fallbackNextQuestion
        ),
        covered_topics: history.covered_topics || [],
        detected_signals: {
          traits: [],
          risks: [],
          energy_clues: [],
        },
        should_continue: question_index < 10,
        question_index: question_index + 1,
      };

      return NextResponse.json(fallbackResponse);
    }
  } catch (error) {
    console.error('Chat API error:', error);

    return NextResponse.json(
      {
        brief_feedback:
          '刚刚那段内容我已经接住了。\n\n这次连接有点不稳定，但不是你的问题。你刚刚写下来的内容并不会白费，我们可以从这一题继续，等你准备好后再试一次。',
        next_question: '',
        combined_message:
          '刚刚那段内容我已经接住了。\n\n这次连接有点不稳定，但不是你的问题。你刚刚写下来的内容并不会白费，我们可以从这一题继续，等你准备好后再试一次。',
        covered_topics: [],
        detected_signals: {
          traits: [],
          risks: [],
          energy_clues: [],
        },
        should_continue: true,
        question_index: 1,
      } as AIResponse,
      { status: 500 }
    );
  }
}