import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import type { FinalReportResponse, ChatHistory } from '@/lib/types';
import { formatHistoryForReport } from '@/lib/utils';

const deepseek = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY || '',
  baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com/v1',
  dangerouslyAllowBrowser: false,
});

function buildLightReportPrompt(historyText: string) {
  return `你现在要基于完整对话，生成一份“轻量稳定版”的《个人天赋使用说明书》。

【完整访谈轨迹】
${historyText}

【总原则】
- 只生成结果页当前真正会展示的结构化内容
- 不要写成长篇大论
- 不要套模板
- 要结合完整问答历史
- 要有命中感，但不要鸡汤
- 不要反复重复同一句判断
- 风格像一个很懂人的咨询师写给来访者的结构化总结

【输出字段要求】

1. title
固定为：你的《个人天赋使用说明书》

2. summary_tagline
- 10~18字
- 一句话标签
- 适合做标题
- 有命中感，不要太空

3. short_summary
- 100~160字
- 高度凝练
- 像总评，不要空泛夸奖

4. talent_dimensions
- 生成 4 个维度
- 每个维度必须结合用户真实回答
- title：4~8字
- description：18~30字
- manifestation：35~60字
- strength：18~35字
- shadow：18~35字

5. energy_map
每项 3~4 条，短句化：
- recharge_from
- drain_from
- ideal_environment
- warning_signs

6. shadow_patterns
- 生成 2 个
- title：4~8字
- description：40~70字

7. career_advice
- suitable_roles：4~6个具体方向
- suitable_environment：3~4条
- not_suitable_environment：3~4条
- next_growth_focus：3~4条

8. action_suggestions
- 4 条
- 每条 18~40字
- 必须具体、可执行，不要鸡汤

9. full_manual_markdown
- 只返回一句非常简短的话
- 不超过 60 字
- 不要生成长文

【非常重要】
- 不要输出长文分析
- 不要生成超过要求长度的字段
- 目标是“更快、更稳地返回结构化结果”

【输出格式】
严格返回 JSON，不要 markdown 代码块，不要附加任何解释。`;
}

export async function POST(request: Request) {
  try {
    const { chat_history } = await request.json();

    const history: ChatHistory = chat_history || {
      dialogue_turns: [],
      covered_topics: [],
    };

    if (!history.dialogue_turns?.length) {
      return NextResponse.json(
        { error: 'EMPTY_CHAT_HISTORY', message: '没有可用于生成报告的答题记录。' },
        { status: 400 }
      );
    }

    const historyText = formatHistoryForReport(history);
    const systemPrompt = buildLightReportPrompt(historyText);

    console.log('generate-report history length:', history.dialogue_turns.length);

    const response = await Promise.race([
      deepseek.chat.completions.create({
        model: process.env.DEEPSEEK_MODEL || 'deepseek-chat',
        messages: [{ role: 'system', content: systemPrompt }],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      }),
      new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('REPORT_GENERATION_TIMEOUT')), 90000)
      ),
    ]);

    const content = response.choices[0]?.message?.content;
    console.log('raw report content:', content);

    if (!content) {
      return NextResponse.json(
        { error: 'EMPTY_MODEL_RESPONSE', message: '模型没有返回报告内容。' },
        { status: 502 }
      );
    }

    let report: FinalReportResponse;
    try {
      report = JSON.parse(content) as FinalReportResponse;
    } catch (parseError) {
      console.error('Report JSON parse error:', parseError);
      return NextResponse.json(
        {
          error: 'INVALID_REPORT_JSON',
          message: '模型返回内容无法解析为结构化报告。',
          raw_content: content,
        },
        { status: 502 }
      );
    }

    const isStructurallyValid =
      !!report?.title &&
      !!report?.summary_tagline &&
      !!report?.short_summary &&
      Array.isArray(report?.talent_dimensions) &&
      Array.isArray(report?.shadow_patterns) &&
      Array.isArray(report?.action_suggestions) &&
      !!report?.career_advice &&
      !!report?.energy_map;

    if (!isStructurallyValid) {
      return NextResponse.json(
        {
          error: 'INVALID_REPORT_STRUCTURE',
          message: '报告字段不完整，未通过结构校验。',
          report,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(report);
  } catch (error) {
    console.error('Report generation error:', error);

    return NextResponse.json(
      {
        error: 'REPORT_GENERATION_FAILED',
        message: error instanceof Error ? error.message : '报告生成失败，请稍后重试。',
      },
      { status: 500 }
    );
  }
}