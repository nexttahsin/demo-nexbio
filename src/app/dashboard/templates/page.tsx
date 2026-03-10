'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useUserStore } from '@/store/use-user-store';
import { usePortfolioStore } from '@/store/use-portfolio-store';
import { TEMPLATE_CATEGORIES } from '@/lib/constants';
import type { Template } from '@/lib/types';
import { LoadingSpinner } from '@/components/ui/loading';

export default function TemplatesPage() {
  const router = useRouter();
  const { user } = useUserStore();
  const { setPreviewHtml } = usePortfolioStore();
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');

  useEffect(() => {
    async function loadTemplates() {
      const supabase = createClient();
      const { data } = await supabase
        .from('templates')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false });

      if (data) {
        setTemplates(data);
      }
      setIsLoading(false);
    }

    loadTemplates();
  }, []);

  function handleUseTemplate(template: Template) {
    if (template.is_premium && user?.plan !== 'pro') {
      router.push('/dashboard/upgrade');
      return;
    }

    setPreviewHtml(template.template_html);
    router.push('/dashboard/editor');
  }

  const filteredTemplates =
    activeCategory === 'all'
      ? templates
      : templates.filter((t) => t.category === activeCategory);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Templates</h1>
        <p className="text-muted mt-1 text-sm">
          Choose a template to start with, then customize it with AI.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {TEMPLATE_CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category)}
            className={`px-4 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
              activeCategory === category
                ? 'bg-white text-black'
                : 'bg-card border border-border text-muted hover:text-white'
            }`}
          >
            {category.charAt(0).toUpperCase() + category.slice(1)}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" />
        </div>
      ) : filteredTemplates.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted">No templates available yet.</p>
          <p className="text-muted text-sm mt-1">
            Go to the editor and describe yourself to generate a portfolio from scratch.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTemplates.map((template) => (
            <div key={template.id} className="card group">
              <div className="aspect-video bg-background rounded-lg mb-4 overflow-hidden border border-border">
                {template.preview_url ? (
                  <img
                    src={template.preview_url}
                    alt={template.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-2xl text-muted">❖</span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-sm">{template.name}</h3>
                  <p className="text-muted text-xs capitalize">
                    {template.category}
                    {template.is_premium && (
                      <span className="ml-2 text-white/60">PRO</span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => handleUseTemplate(template)}
                  className="btn-secondary text-xs py-1.5 px-3"
                >
                  Use
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
