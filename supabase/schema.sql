-- 创建 sessions 表
CREATE TABLE IF NOT EXISTS sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id),
  nickname TEXT,
  status TEXT DEFAULT 'in_progress',
  current_question_index INTEGER DEFAULT 1,
  covered_topics TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建 messages 表
CREATE TABLE IF NOT EXISTS messages (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  content TEXT NOT NULL,
  question_index INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建 reports 表
CREATE TABLE IF NOT EXISTS reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id UUID REFERENCES sessions(id) ON DELETE CASCADE,
  summary_tagline TEXT,
  short_summary TEXT,
  full_manual_markdown TEXT,
  structured_json JSONB,
  share_slug TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages(session_id);
CREATE INDEX IF NOT EXISTS idx_reports_session_id ON reports(session_id);
CREATE INDEX IF NOT EXISTS idx_reports_share_slug ON reports(share_slug);

-- 启用行级安全策略
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- 创建策略（允许所有人读写，实际使用时应该更严格）
CREATE POLICY "Enable all access for sessions"
  ON sessions
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable all access for messages"
  ON messages
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable all access for reports"
  ON reports
  FOR ALL
  USING (true)
  WITH CHECK (true);