import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function POST(request: Request) {
  try {
    const { session_id, rating, suggestion } = await request.json();

    if (!session_id) {
      return NextResponse.json(
        { error: 'MISSING_SESSION_ID' },
        { status: 400 }
      );
    }

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: 'INVALID_RATING' },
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

    const { error } = await supabase.from('report_feedback').insert({
      session_id,
      rating,
      suggestion: suggestion?.trim() || null,
    });

    if (error) {
      console.error('Insert feedback error:', error);
      return NextResponse.json(
        {
          error: 'INSERT_FEEDBACK_FAILED',
          detail: error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: '反馈提交成功',
    });
  } catch (error) {
    console.error('report-feedback error:', error);
    return NextResponse.json(
      {
        error: 'REPORT_FEEDBACK_FAILED',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}