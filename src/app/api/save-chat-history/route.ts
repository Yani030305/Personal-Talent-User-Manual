import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const { sessionId, chatHistory } = await request.json();

    if (!sessionId) {
      return NextResponse.json(
        { error: 'MISSING_SESSION_ID' },
        { status: 400 }
      );
    }

    if (!chatHistory || !Array.isArray(chatHistory.dialogue_turns)) {
      return NextResponse.json(
        { error: 'INVALID_CHAT_HISTORY' },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return NextResponse.json(
        {
          error: 'MISSING_SUPABASE_ENV',
          detail: 'NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY is missing',
        },
        { status: 500 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // 1. upsert session
    const { error: sessionError } = await supabase.from('sessions').upsert(
      {
        id: sessionId,
        status: 'completed',
        current_question_index: chatHistory.dialogue_turns.length,
        covered_topics: chatHistory.covered_topics || [],
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: 'id',
      }
    );

    if (sessionError) {
      console.error('Session upsert error:', sessionError);
      return NextResponse.json(
        { error: 'SESSION_UPSERT_FAILED', detail: sessionError.message },
        { status: 500 }
      );
    }

    // 2. delete old messages
    const { error: deleteError } = await supabase
      .from('messages')
      .delete()
      .eq('session_id', sessionId);

    if (deleteError) {
      console.error('Delete old messages error:', deleteError);
      return NextResponse.json(
        { error: 'DELETE_MESSAGES_FAILED', detail: deleteError.message },
        { status: 500 }
      );
    }

    // 3. insert fresh messages
    const rows: Array<{
      session_id: string;
      role: string;
      content: string;
      question_index: number;
    }> = [];

    for (const turn of chatHistory.dialogue_turns) {
      rows.push({
        session_id: sessionId,
        role: 'assistant',
        content: turn.question,
        question_index: turn.question_index,
      });

      rows.push({
        session_id: sessionId,
        role: 'user',
        content: turn.answer,
        question_index: turn.question_index,
      });

      if (turn.brief_feedback?.trim()) {
        rows.push({
          session_id: sessionId,
          role: 'assistant',
          content: turn.brief_feedback,
          question_index: turn.question_index,
        });
      }
    }

    if (rows.length > 0) {
      const { error: insertMessagesError } = await supabase
        .from('messages')
        .insert(rows);

      if (insertMessagesError) {
        console.error('Insert messages error:', insertMessagesError);
        return NextResponse.json(
          {
            error: 'INSERT_MESSAGES_FAILED',
            detail: insertMessagesError.message,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      sessionId,
      messageCount: rows.length,
    });
  } catch (error) {
    console.error('save-chat-history error:', error);
    return NextResponse.json(
      {
        error: 'SAVE_CHAT_HISTORY_FAILED',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}