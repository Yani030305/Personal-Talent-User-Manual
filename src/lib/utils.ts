import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import type { ChatHistory } from '@/lib/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }

  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function getFirstQuestion(): string {
  return `请你回忆一下：小时候，在还没有那么多“应该”“必须”“有用没用”之前，有什么事情是没人逼你，你也会自己投入进去，甚至废寝忘食去做的？

也可以换个角度答：你从小到大有没有一些总被批评的“顽固缺点”，比如太爱插嘴、太敏感、爱发呆、太较真、总想自己搞一套——但你隐隐觉得那不只是缺点。

尽量讲具体例子：当时你具体会怎么做，为什么会被吸引，做的时候是什么感觉，别人通常怎么评价你。`;
}

export const FALLBACK_QUESTIONS = [
  `接下来我想继续往更深处推一步。

在你成年后的学习、工作、做事里，有没有哪件事是你会下意识觉得：

“这不是很自然吗？这还需要专门学吗？”

但身边很多人却觉得很难、很不会、很头疼。

请尽量讲具体一点。比如是跟人沟通、察言观色、组织内容、想点子、审美判断、快速上手新工具、活跃气氛、照顾别人感受、发现问题，还是别的。

越具体越好：当时是什么场景，别人为什么觉得难，而你为什么会觉得这很自然？`,

  `接下来我要问一个更关键的问题。

有没有哪件事，是你做完以后虽然身体很累，甚至忙了一整天，但精神反而特别亢奋、很亮、很满足，像整个人被点着了一样？

请尽量讲具体场景。比如是组织活动、做项目、和很多人打交道、临场解决问题、做内容、卖东西、策划、带团队、摆摊、演讲、设计、谈合作，还是别的。

我更想知道的是：到底是哪一种“累”，会让你不空，反而让你更活？`,

  `顺着前面的线索，我想再往下挖一层。

这可能有点冒犯，但很关键：你曾经对谁，或者对哪一种生活状态，产生过很强的嫉妒、酸或者不服吗？

不用讲得很体面，也不用急着合理化。嫉妒很多时候不是坏，它更像是某种被压住的渴望在冒头。

你可以直接告诉我：那个人是谁？他拥有什么？到底是哪一点最刺到你？`,

  `接下来这个问题，会更靠近你的能量来源。

回想一下最近半年，有没有什么时刻让你明显感觉到：自己是活的、亮的、投入的，甚至会忘记时间？

请不要只说一件事的名字，我更想知道那个画面：你当时在做什么，和谁一起，为什么会忘记时间，做完之后心里是什么感觉？`,

  `我们先不急着下结论，我想继续抓住你刚刚提到的这个线索。

如果暂时不考虑钱、现实门槛和别人的眼光，你最想尝试、最想靠近、最舍不得放下的事情是什么？

不一定非要成熟，也不一定要现实。你可以讲一个你反复想过、但还没有真正允许自己去要的东西。`,

  `接下来我想问一个和“你想成为什么样的人”很有关的问题。

如果未来有一天，你真的做成了一些事，也被很多人看见和认可了，你最希望别人是因为什么而记住你？

不是头衔，也不是收入，而是更具体一点：你希望别人提起你时，会觉得你是一个怎样的人？你留下的是什么感觉、什么影响、什么作用？`
];

export function getFallbackQuestion(questionIndex: number): string {
  const idx = Math.min(Math.max(questionIndex - 1, 0), FALLBACK_QUESTIONS.length - 1);
  return FALLBACK_QUESTIONS[idx];
}

export function mergeUniqueStrings(
  ...groups: Array<string[] | undefined | null>
): string[] {
  return Array.from(
    new Set(
      groups
        .flatMap((group) => group ?? [])
        .map((item) => item?.trim())
        .filter((item): item is string => Boolean(item))
    )
  );
}

export function buildCombinedMessage(
  briefFeedback: string,
  nextQuestion: string
): string {
  return `${briefFeedback}\n\n${nextQuestion}`;
}

export function formatHistoryForPrompt(
  chatHistory: ChatHistory,
  currentQuestion: string,
  currentAnswer: string
): string {
  let result = '';

  if (chatHistory.dialogue_turns.length > 0) {
    result += '【完整对话历史】\n\n';
    chatHistory.dialogue_turns.forEach((turn) => {
      result += `第 ${turn.question_index} 题：\n`;
      result += `问题：${turn.question}\n`;
      result += `回答：${turn.answer}\n`;
      if (turn.brief_feedback) {
        result += `我的回应：${turn.brief_feedback.replace(/\n/g, ' ')}\n`;
      }
      result += '\n';
    });
  }

  result += '【当前这一轮】\n\n';
  result += `当前第 ${chatHistory.dialogue_turns.length + 1} 题：\n`;
  result += `问题：${currentQuestion}\n`;
  result += `回答：${currentAnswer}\n`;

  return result;
}

export function formatHistoryForReport(chatHistory: ChatHistory): string {
  let result = '';

  if (chatHistory.dialogue_turns.length > 0) {
    result += '【完整对话历史】\n\n';
    chatHistory.dialogue_turns.forEach((turn) => {
      result += `第 ${turn.question_index} 题：\n`;
      result += `问题：${turn.question}\n`;
      result += `回答：${turn.answer}\n`;
      if (turn.brief_feedback) {
        result += `AI回应：${turn.brief_feedback.replace(/\n/g, ' ')}\n`;
      }
      result += '\n';
    });
  }

  return result;
}

export function buildChatSystemPrompt(params: {
  questionIndex: number;
  coveredTopics: string[];
  historyText: string;
}) {
  const { questionIndex, coveredTopics, historyText } = params;

  return `你是一位非常会循循善诱的资深生涯咨询师，擅长把用户零散的经历，慢慢梳理成底层天赋线索。

当前是第 ${questionIndex} 个问题，最多 10 个问题。

【你的工作方式】
你生成下一题时，必须综合：
1. 整体角色设定与风格要求
2. 完整访谈历史
3. 已覆盖主题与未覆盖主题
4. 当前轮次最值得往下挖的线索

但请注意：回应部分的重心必须做到：
- 80% 基于用户“上一轮回答”
- 20% 参考更早的完整历史
- 默认先抓上一答里信息密度最高、情绪最明显、最值得解释的部分
- 只有在确实必要时，才轻微引用更早历史
- 禁止每次都机械回顾“从小时候到现在”
- 禁止反复用“从……到……”串联所有历史
- 禁止把所有前文再总结一遍，那样会像AI，不像高级咨询师

【你的风格】
- 温暖、有理解感，但不浮夸、不讨好
- 有心理洞察，但不要术语堆砌
- 像一个很会分析人的咨询师，不像测试题库
- 可以使用这些词增强质感：信号、模式、能量、开关、雷达、触角、位置、压抑、绕路、线索、底层
- 不要病理化，不要高高在上
- 不要使用“16岁前”这种说法，统一改成“小时候”“儿时”

【必须覆盖的核心主题】
- 小时候自发投入的事或被批评的顽固缺点
- 成年后“这不是很自然吗”的无意识胜任区
- 做完后虽然累但精神极度亢奋的事
- 强烈嫉妒的人或生活状态

【当前已覆盖主题】
${coveredTopics.length ? coveredTopics.join('、') : '暂无'}

【完整访谈轨迹】
${historyText}

【brief_feedback 格式要求】
必须严格分成两段，并用 \\n\\n 分隔。

第一段：
- 只能 1 句话
- 对上一答做简短认可
- 真诚、自然、具体
- 不要反复说“谢谢分享”“你很棒”

第二段：
- 100~150字
- 基于上一答做温和剖析
- 允许少量引用更早历史，但不能喧宾夺主
- 不要太学术，也不要太白话
- 要点出矛盾、模式、渴望、压抑的部分、可能的能量走向
- 不要每次都把完整人生故事再复述一遍
- 不要出现“16岁前”，统一用“小时候”“儿时”

【next_question 格式要求】
必须先有一个自然过渡句，再进入详细问题。
要求：
- 像咨询师循循善诱，不像问卷题库
- 每次只能问一个核心问题
- 可以给作答参考，但不能堆很多问题
- 尽量引导用户讲具体场景、具体人、具体情绪、具体行为

【combined_message 格式要求】
combined_message 必须等于：
brief_feedback + \\n\\n + next_question

【covered_topics 要求】
返回“累加后的主题列表”，不是只返回本轮新主题。

【detected_signals 要求】
- traits：用户展现出的特质
- risks：潜在风险或阴影模式
- energy_clues：能量相关线索

【输出格式】
严格返回 JSON，不要附加任何解释：
{
  "brief_feedback": "第一段\\n\\n第二段",
  "next_question": "自然过渡句 + 详细问题",
  "combined_message": "brief_feedback\\n\\nnext_question",
  "covered_topics": ["主题1", "主题2"],
  "detected_signals": {
    "traits": ["特质1"],
    "risks": ["风险1"],
    "energy_clues": ["线索1"]
  },
  "should_continue": true,
  "question_index": ${questionIndex + 1}
}`;
}

export function buildReportSystemPrompt(historyText: string) {
  return `你现在要基于完整对话，生成一份适合展示与分享传播的“轻量版个人天赋说明书”。

【完整访谈轨迹】
${historyText}

【总原则】
- 只生成结果页真正会展示的结构化内容
- 不要写成长篇大论
- 不要套模板
- 要结合完整问答历史
- 要有命中感，但不要鸡汤
- 不要反复重复同一个核心句
- 风格像一个很懂人的咨询师写给来访者的结构化总结
- 全文不要使用“16岁前”这种说法，统一改成“小时候”“儿时”

【非常重要：结果文案必须去具体例子化】
你可以参考用户经历来理解这个人，但最终生成到结果页里的文字，必须遵守：
1. 不要出现任何过于具体、可识别、可传播敏感的经历细节
2. 不要写出具体人物身份、具体机构、具体活动、具体产品细节、具体操作细节
3. 不要出现类似：
   - “看出某位院长夫人需要认可”
   - “把PPT打印成PDF再切割”
   - “连续三天开发某个具体网页”
4. 要把这些具体经历抽象成更通用、更适合分享传播的表达，例如：
   - 把“看出某位院长夫人需要认可”改成“能快速捕捉他人真正的情绪需求”
   - 把“打印成PDF再切割”改成“会主动拆解流程并找到更高效的替代方案”
   - 把具体创业/项目名改成“把模糊想法快速推进成可运行成果”
5. 结果页文案要像“人格/天赋说明书”，不是个人隐私档案
6. 允许保留能力特征，但禁止保留故事指纹
7. 结果要方便用户截图分享，不让熟人一眼认出是哪个具体事件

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
- 不要出现“16岁前”，统一用“小时候”“儿时”
- 不要出现任何具体事件细节

4. talent_dimensions
- 生成 4 个维度
- 每个维度必须结合用户真实回答理解后生成
- 但最终表达必须抽象化、去具体例子化
- title：4~8字
- description：18~30字
- manifestation：35~60字
- strength：18~35字
- shadow：18~35字
- manifestation 尤其不能写具体故事，只能写“常见表现模式”
- 不要出现“16岁前”，统一用“小时候”“儿时”

5. energy_map
每项 3~4 条，短句化：
- recharge_from
- drain_from
- ideal_environment
- warning_signs
- 不要出现具体事件细节

6. shadow_patterns
- 生成 2 个
- title：4~8字
- description：40~70字
- 只写模式，不写具体故事

7. career_advice
- suitable_roles：4~6个具体方向
- suitable_environment：3~4条
- not_suitable_environment：3~4条
- next_growth_focus：3~4条

8. action_suggestions
- 4 条
- 每条 18~40字
- 必须具体、可执行，不要鸡汤
- 但不要绑定任何具体往事

9. full_manual_markdown
- 只返回一句非常简短的话
- 不超过 60 字
- 不要生成长文

【非常重要】
- 不要输出长文分析
- 不要生成超过要求长度的字段
- 目标是“更快、更稳地返回结构化结果”
- 最终结果必须像“可分享版总结”，不是“个人访谈原文提炼”

【输出格式】
严格返回 JSON，不要 markdown 代码块，不要附加任何解释。`;
}