'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { useUserStore } from '@/store/use-user-store';
import { usePortfolioStore } from '@/store/use-portfolio-store';
import { useEditorStore } from '@/store/use-editor-store';
import { LoadingSpinner } from '@/components/ui/loading';

export default function EditorPage() {
  const { user } = useUserStore();
  const {
    portfolio,
    previewHtml,
    isGenerating,
    isSaving,
    isPublishing,
    setPortfolio,
    setPreviewHtml,
    setGenerating,
    setSaving,
    setPublishing,
  } = usePortfolioStore();
  const { prompt, setPrompt, addToHistory, clearPrompt } = useEditorStore();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error'>('success');

  useEffect(() => {
    if (!user) return;

    const supabase = createClient();

    async function loadPortfolio() {
      const { data } = await supabase
        .from('portfolios')
        .select('*')
        .eq('user_id', user!.id)
        .single();

      if (data) {
        setPortfolio(data);
        if (data.page_html) {
          setPreviewHtml(data.page_html);
        }
      }
    }

    loadPortfolio();
  }, [user, setPortfolio, setPreviewHtml]);

  useEffect(() => {
    if (previewHtml && iframeRef.current) {
      const iframe = iframeRef.current;
      const doc = iframe.contentDocument;
      if (doc) {
        doc.open();
        doc.write(previewHtml);
        doc.close();
      }
    }
  }, [previewHtml]);

  function showMessage(text: string, type: 'success' | 'error') {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(''), 3000);
  }

  async function handleGenerate() {
    if (!prompt.trim()) return;

    setGenerating(true);
    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: prompt.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        showMessage(data.error || 'Generation failed', 'error');
        return;
      }

      setPreviewHtml(data.html);
      addToHistory(prompt.trim());
      clearPrompt();
      showMessage('Portfolio generated successfully', 'success');
    } catch {
      showMessage('Failed to generate portfolio', 'error');
    } finally {
      setGenerating(false);
    }
  }

  async function handleModify() {
    if (!prompt.trim() || !previewHtml) return;

    setGenerating(true);
    try {
      const res = await fetch('/api/ai/modify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt.trim(),
          currentHtml: previewHtml,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        showMessage(data.error || 'Modification failed', 'error');
        return;
      }

      setPreviewHtml(data.html);
      addToHistory(prompt.trim());
      clearPrompt();
      showMessage('Portfolio updated successfully', 'success');
    } catch {
      showMessage('Failed to modify portfolio', 'error');
    } finally {
      setGenerating(false);
    }
  }

  async function handleSave() {
    if (!previewHtml || !portfolio) return;

    setSaving(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('portfolios')
        .update({
          page_html: previewHtml,
          meta_title: user?.full_name
            ? `${user.full_name} - Portfolio`
            : 'Portfolio',
        })
        .eq('id', portfolio.id);

      if (error) {
        showMessage('Failed to save', 'error');
        return;
      }

      setPortfolio({ ...portfolio, page_html: previewHtml });
      showMessage('Portfolio saved', 'success');
    } catch {
      showMessage('Failed to save portfolio', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handlePublish() {
    if (!portfolio) return;

    setPublishing(true);
    try {
      const supabase = createClient();

      // Save first if there are unsaved changes
      if (previewHtml && previewHtml !== portfolio.page_html) {
        await supabase
          .from('portfolios')
          .update({ page_html: previewHtml })
          .eq('id', portfolio.id);
      }

      const isPublished = !portfolio.is_published;
      const { error } = await supabase
        .from('portfolios')
        .update({
          is_published: isPublished,
          published_at: isPublished ? new Date().toISOString() : null,
        })
        .eq('id', portfolio.id);

      if (error) {
        showMessage('Failed to update publish status', 'error');
        return;
      }

      setPortfolio({
        ...portfolio,
        is_published: isPublished,
        published_at: isPublished ? new Date().toISOString() : null,
        page_html: previewHtml || portfolio.page_html,
      });

      showMessage(
        isPublished ? 'Portfolio published!' : 'Portfolio unpublished',
        'success'
      );
    } catch {
      showMessage('Failed to update publish status', 'error');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex gap-4">
      {/* Left Panel - AI Controls */}
      <div className="w-96 flex-shrink-0 flex flex-col gap-4">
        <div className="card flex-1 flex flex-col">
          <h2 className="text-lg font-bold mb-4">AI Editor</h2>

          {message && (
            <div
              className={`mb-4 px-3 py-2 rounded-lg text-sm ${
                messageType === 'success'
                  ? 'bg-green-500/10 border border-green-500/20 text-green-400'
                  : 'bg-red-500/10 border border-red-500/20 text-red-400'
              }`}
            >
              {message}
            </div>
          )}

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={
              previewHtml
                ? 'Describe the changes you want to make...\n\nExample: "Change the color scheme to dark blue" or "Add a projects section with 3 cards"'
                : 'Describe yourself and your portfolio...\n\nExample: "I\'m a full-stack developer with 5 years of experience. I work with React, Node.js, and Python. I love building clean, minimal interfaces."'
            }
            className="input-field flex-1 min-h-[200px] resize-none text-sm"
            disabled={isGenerating}
          />

          <div className="flex flex-col gap-2 mt-4">
            {!previewHtml ? (
              <button
                onClick={handleGenerate}
                disabled={isGenerating || !prompt.trim()}
                className="btn-primary flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <LoadingSpinner size="sm" />
                    Generating...
                  </>
                ) : (
                  'Generate Portfolio'
                )}
              </button>
            ) : (
              <>
                <button
                  onClick={handleModify}
                  disabled={isGenerating || !prompt.trim()}
                  className="btn-primary flex items-center justify-center gap-2"
                >
                  {isGenerating ? (
                    <>
                      <LoadingSpinner size="sm" />
                      Applying Changes...
                    </>
                  ) : (
                    'Apply Changes'
                  )}
                </button>
                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || !prompt.trim()}
                  className="btn-secondary flex items-center justify-center gap-2 text-sm"
                >
                  Regenerate from Scratch
                </button>
              </>
            )}
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={handleSave}
            disabled={isSaving || !previewHtml}
            className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm"
          >
            {isSaving ? <LoadingSpinner size="sm" /> : 'Save'}
          </button>
          <button
            onClick={handlePublish}
            disabled={isPublishing || !portfolio?.page_html && !previewHtml}
            className={`flex-1 flex items-center justify-center gap-2 text-sm ${
              portfolio?.is_published ? 'btn-secondary' : 'btn-primary'
            }`}
          >
            {isPublishing ? (
              <LoadingSpinner size="sm" />
            ) : portfolio?.is_published ? (
              'Unpublish'
            ) : (
              'Publish'
            )}
          </button>
        </div>

        {portfolio?.is_published && (
          <a
            href={`/${user?.username}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-center text-muted text-xs hover:text-white transition-colors font-mono"
          >
            nexbio.me/{user?.username} ↗
          </a>
        )}
      </div>

      {/* Right Panel - Live Preview */}
      <div className="flex-1 card p-0 overflow-hidden flex flex-col">
        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
          <h3 className="text-sm font-medium">Live Preview</h3>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
            <div className="w-3 h-3 rounded-full bg-green-500/50" />
          </div>
        </div>

        {previewHtml ? (
          <iframe
            ref={iframeRef}
            className="flex-1 w-full bg-white"
            title="Portfolio Preview"
            sandbox="allow-scripts allow-same-origin"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <span className="text-4xl mb-4 block">✦</span>
              <p className="text-muted text-sm">
                Describe yourself to generate your portfolio
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
