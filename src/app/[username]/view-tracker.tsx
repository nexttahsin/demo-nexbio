'use client';

import { useEffect } from 'react';

export function PortfolioViewTracker({
  portfolioId,
}: {
  portfolioId: string;
}) {
  useEffect(() => {
    async function trackView() {
      try {
        await fetch('/api/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            portfolioId,
            userAgent: navigator.userAgent,
            referer: document.referrer || null,
          }),
        });
      } catch {
        // Silently fail - analytics should not block rendering
      }
    }

    trackView();
  }, [portfolioId]);

  return null;
}
