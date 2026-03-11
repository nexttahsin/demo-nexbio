'use client';

import { useEffect, useState } from 'react';
import { useUserStore } from '@/store/use-user-store';
import { LoadingSpinner } from '@/components/ui/loading';

interface AnalyticsData {
  chartData: { date: string; views: number }[];
  totalViews: number;
  todayViews: number;
}

export default function AnalyticsPage() {
  const { user } = useUserStore();
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      const res = await fetch('/api/analytics');
      if (res.ok) {
        const analyticsData = await res.json();
        setData(analyticsData);
      }
      setIsLoading(false);
    }

    loadAnalytics();
  }, []);

  if (isLoading) {
    return (
      <div className="flex justify-center py-12">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  const maxViews = data
    ? Math.max(...data.chartData.map((d) => d.views), 1)
    : 1;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-muted mt-1 text-sm">
          Track your portfolio views and visitor activity.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <p className="text-muted text-sm">Total Views</p>
          <p className="text-3xl font-bold mt-1">{data?.totalViews || 0}</p>
        </div>
        <div className="card">
          <p className="text-muted text-sm">Today</p>
          <p className="text-3xl font-bold mt-1">{data?.todayViews || 0}</p>
        </div>
        <div className="card">
          <p className="text-muted text-sm">Your URL</p>
          <a
            href={`/${user?.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-lg font-mono mt-1 block hover:text-muted transition-colors truncate"
          >
            nexbio.me/{user?.username}
          </a>
        </div>
      </div>

      {/* Simple Bar Chart */}
      <div className="card">
        <h2 className="text-lg font-bold mb-6">Views - Last 30 Days</h2>

        {data && data.chartData.length > 0 ? (
          <div className="flex items-end gap-1 h-48">
            {data.chartData.map((item) => (
              <div
                key={item.date}
                className="flex-1 flex flex-col items-center group relative"
              >
                <div
                  className="w-full bg-white/20 rounded-t hover:bg-white/40 transition-colors cursor-pointer min-h-[2px]"
                  style={{
                    height: `${(item.views / maxViews) * 100}%`,
                  }}
                />
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-card border border-border rounded px-2 py-1 text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                  {item.date}: {item.views} views
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center h-48">
            <p className="text-muted text-sm">No views data yet</p>
          </div>
        )}
      </div>
    </div>
  );
}
