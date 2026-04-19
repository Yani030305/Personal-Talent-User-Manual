import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import type { FinalReportResponse } from '@/lib/types';

function createShareSlug() {
  return `report-${crypto.randomUUID().slice(0, 8)}`;
}

export async function POST(request: Request) {
  try {
    const { sessionId, report } = (await request.json()) as {
      sessionId: string;
      report: FinalReportResponse;
    };

    if (!sessionId) {
      return NextResponse.json(
        { error: 'MISSING_SESSION_ID' },
        { status: 400 }
      );
    }

    if (!report || !report.title || !report.summary_tagline) {
      return NextResponse.json(
        { error: 'INVALID_REPORT_PAYLOAD' },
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

    // delete old report
    const { error: deleteError } = await supabase
      .from('reports')
      .delete()
      .eq('session_id', sessionId);

    if (deleteError) {
      console.error('Delete old report error:', deleteError);
      return NextResponse.json(
        { error: 'DELETE_REPORT_FAILED', detail: deleteError.message },
        { status: 500 }
      );
    }

    const shareSlug = createShareSlug();

    const { error: insertError } = await supabase.from('reports').insert({
      session_id: sessionId,
      summary_tagline: report.summary_tagline,
      short_summary: report.short_summary,
      full_manual_markdown: report.full_manual_markdown || '',
      structured_json: report,
      share_slug: shareSlug,
    });

    if (insertError) {
      console.error('Insert report error:', insertError);
      return NextResponse.json(
        { error: 'INSERT_REPORT_FAILED', detail: insertError.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      sessionId,
      shareSlug,
    });
  } catch (error) {
    console.error('save-report error:', error);
    return NextResponse.json(
      {
        error: 'SAVE_REPORT_FAILED',
        detail: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}