import { createClient } from '@/lib/supabase/server';
import { sanitizeHtmlServer } from '@/lib/sanitize';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { PortfolioViewTracker } from './view-tracker';

interface Props {
  params: { username: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createClient();

  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('meta_title, meta_description, username')
    .eq('username', params.username)
    .eq('is_published', true)
    .single();

  if (!portfolio) {
    return { title: 'Not Found' };
  }

  return {
    title: portfolio.meta_title || `${params.username} - NEXBIO`,
    description:
      portfolio.meta_description ||
      `View ${params.username}'s portfolio on NEXBIO`,
  };
}

export default async function PortfolioPage({ params }: Props) {
  const supabase = createClient();

  const { data: portfolio } = await supabase
    .from('portfolios')
    .select('id, page_html, username, is_published')
    .eq('username', params.username)
    .eq('is_published', true)
    .single();

  if (!portfolio || !portfolio.page_html) {
    notFound();
  }

  const sanitizedHtml = sanitizeHtmlServer(portfolio.page_html);

  return (
    <>
      <PortfolioViewTracker portfolioId={portfolio.id} />
      <div
        dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        style={{ minHeight: '100vh' }}
      />
    </>
  );
}
