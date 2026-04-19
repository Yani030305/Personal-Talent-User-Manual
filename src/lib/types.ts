export interface Session {
  id: string;
  user_id?: string;
  nickname?: string;
  status: 'in_progress' | 'completed';
  current_question_index: number;
  covered_topics: string[];
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  session_id: string;
  role: 'user' | 'assistant';
  content: string;
  question_index: number;
  created_at: string;
}

export interface TalentDimension {
  title: string;
  description: string;
  manifestation: string;
  strength: string;
  shadow: string;
}

export interface EnergyMap {
  recharge_from: string[];
  drain_from: string[];
  ideal_environment: string[];
  warning_signs: string[];
}

export interface ShadowPattern {
  title: string;
  description: string;
}

export interface CareerAdvice {
  suitable_roles: string[];
  suitable_environment: string[];
  not_suitable_environment: string[];
  next_growth_focus: string[];
}

export interface Report {
  id: string;
  session_id: string;
  summary_tagline: string;
  short_summary: string;
  full_manual_markdown: string;
  structured_json: {
    title: string;
    summary_tagline: string;
    short_summary: string;
    talent_dimensions: TalentDimension[];
    energy_map: EnergyMap;
    shadow_patterns: ShadowPattern[];
    career_advice: CareerAdvice;
    action_suggestions: string[];
    full_manual_markdown: string;
  };
  share_slug: string;
  created_at: string;
}

export interface AIResponse {
  brief_feedback: string;
  next_question: string;
  combined_message: string;
  covered_topics: string[];
  detected_signals: {
    traits: string[];
    risks: string[];
    energy_clues: string[];
  };
  should_continue: boolean;
  question_index: number;
}

export interface FinalReportResponse {
  title: string;
  summary_tagline: string;
  short_summary: string;
  talent_dimensions: TalentDimension[];
  energy_map: EnergyMap;
  shadow_patterns: ShadowPattern[];
  career_advice: CareerAdvice;
  action_suggestions: string[];
  full_manual_markdown: string;
}

export interface DialogueTurn {
  question_index: number;
  question: string;
  answer: string;
  brief_feedback?: string;
}

export interface ChatHistory {
  dialogue_turns: DialogueTurn[];
  covered_topics: string[];
}

export interface ReportFeedbackPayload {
  session_id: string;
  rating: number;
  suggestion?: string;
}