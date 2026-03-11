import Link from 'next/link';
import { Navbar } from '@/components/layout/navbar';
import { Footer } from '@/components/layout/footer';
import { createClient } from '@/lib/supabase/server';
import type { Template } from '@/lib/types';

export const revalidate = 60;

export default async function PublicTemplatesPage() {
  const supabase = createClient();

  const { data: templates } = await supabase
    .from('templates')
    .select('id, name, category, preview_url, is_premium')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  return (
    <>
      <Navbar />

      <section className="pt-32 pb-24 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">Templates</h1>
            <p className="text-muted text-lg">
              Start with a professional template and customize it with AI.
            </p>
          </div>

          {templates && templates.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {templates.map((template: Pick<Template, 'id' | 'name' | 'category' | 'preview_url' | 'is_premium'>) => (
                <div key={template.id} className="card">
                  <div className="aspect-video bg-background rounded-lg mb-4 overflow-hidden border border-border">
                    {template.preview_url ? (
                      <img
                        src={template.preview_url}
                        alt={template.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <span className="text-2xl text-muted">&#10070;</span>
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
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16">
              <span className="text-4xl mb-4 block">&#10070;</span>
              <p className="text-muted mb-2">Templates coming soon.</p>
              <p className="text-muted text-sm mb-6">
                In the meantime, describe yourself in the editor and AI will
                generate a unique portfolio for you.
              </p>
              <Link href="/signup" className="btn-primary">
                Get Started
              </Link>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}
