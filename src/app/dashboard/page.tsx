'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { createClient } from '@/lib/supabase/client';
import { useUserStore } from '@/store/use-user-store';
import { usePortfolioStore } from '@/store/use-portfolio-store';

export default function DashboardPage() {
  const { user } = useUserStore();
  const { portfolio, setPortfolio } = usePortfolioStore();
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    if (!user) return;

    const supabase = createClient();

    async function loadData() {
      // Load portfolio
      const { data: portfolioData } = await supabase
        .from('portfolios')
        .select('*')
        .eq('user_id', user!.id)
        .single();

      if (portfolioData) {
        setPortfolio(portfolioData);
      }

      // Load analytics summary
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const data = await res.json();
        setTotalViews(data.totalViews || 0);
      }
    }

    loadData();
  }, [user, setPortfolio]);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">
          Welcome back{user?.full_name ? `, ${user.full_name}` : ''}
        </h1>
        <p className="text-muted mt-1 text-sm">
          Manage your portfolio and track your analytics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <p className="text-muted text-sm">Status</p>
          <p className="text-xl font-bold mt-1">
            {portfolio?.is_published ? 'Published' : 'Draft'}
          </p>
        </div>
        <div className="card">
          <p className="text-muted text-sm">Total Views</p>
          <p className="text-xl font-bold mt-1">{totalViews}</p>
        </div>
        <div className="card">
          <p className="text-muted text-sm">Your URL</p>
          <p className="text-xl font-bold mt-1 font-mono text-sm truncate">
            nexbio.me/{user?.username}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {!portfolio?.page_html ? (
          <Link href="/dashboard/editor" className="card hover:border-white/20 transition-colors group">
            <div className="flex flex-col items-center justify-center py-8">
              <span className="text-3xl mb-3">✦</span>
              <h3 className="font-medium mb-1">Create Your Portfolio</h3>
              <p className="text-muted text-sm text-center">
                Describe yourself and let AI generate your portfolio
              </p>
            </div>
          </Link>
        ) : (
          <Link href="/dashboard/editor" className="card hover:border-white/20 transition-colors group">
            <div className="flex flex-col items-center justify-center py-8">
              <span className="text-3xl mb-3">✦</span>
              <h3 className="font-medium mb-1">Edit Portfolio</h3>
              <p className="text-muted text-sm text-center">
                Use AI to modify your existing portfolio
              </p>
            </div>
          </Link>
        )}

        <Link href="/dashboard/analytics" className="card hover:border-white/20 transition-colors group">
          <div className="flex flex-col items-center justify-center py-8">
            <span className="text-3xl mb-3">◆</span>
            <h3 className="font-medium mb-1">View Analytics</h3>
            <p className="text-muted text-sm text-center">
              Track your portfolio views and visitors
            </p>
          </div>
        </Link>
      </div>
    </div>
  );
}
