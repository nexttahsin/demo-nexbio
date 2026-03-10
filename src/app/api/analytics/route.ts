import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// POST - Track a portfolio view
export async function POST(request: Request) {
  try {
    const { portfolioId, userAgent, referer } = await request.json();

    if (!portfolioId) {
      return NextResponse.json(
        { error: 'Portfolio ID is required' },
        { status: 400 }
      );
    }

    const supabase = createClient();

    // Get viewer IP from headers
    const forwarded = request.headers.get('x-forwarded-for');
    const viewerIp = forwarded ? forwarded.split(',')[0].trim() : null;

    await supabase.from('portfolio_views').insert({
      portfolio_id: portfolioId,
      viewer_ip: viewerIp,
      user_agent: userAgent || null,
      referer: referer || null,
    });

    return NextResponse.json({ success: true }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: 'Failed to track view' },
      { status: 500 }
    );
  }
}

// GET - Get analytics for authenticated user's portfolio
export async function GET() {
  try {
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get user's portfolio
    const { data: portfolio } = await supabase
      .from('portfolios')
      .select('id')
      .eq('user_id', user.id)
      .single();

    if (!portfolio) {
      return NextResponse.json({ views: [], totalViews: 0 }, { status: 200 });
    }

    // Get views for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const { data: views } = await supabase
      .from('portfolio_views')
      .select('created_at')
      .eq('portfolio_id', portfolio.id)
      .gte('created_at', thirtyDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    // Get total views
    const { count: totalViews } = await supabase
      .from('portfolio_views')
      .select('*', { count: 'exact', head: true })
      .eq('portfolio_id', portfolio.id);

    // Group views by day
    const dailyViews: Record<string, number> = {};
    views?.forEach((view) => {
      const date = new Date(view.created_at).toISOString().split('T')[0];
      dailyViews[date] = (dailyViews[date] || 0) + 1;
    });

    // Fill in missing days
    const chartData = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      chartData.push({
        date: dateStr,
        views: dailyViews[dateStr] || 0,
      });
    }

    return NextResponse.json(
      {
        chartData,
        totalViews: totalViews || 0,
        todayViews: dailyViews[new Date().toISOString().split('T')[0]] || 0,
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Failed to fetch analytics' },
      { status: 500 }
    );
  }
}
