import { create } from 'zustand';
import type { Portfolio } from '@/lib/types';

interface PortfolioState {
  portfolio: Portfolio | null;
  previewHtml: string | null;
  isGenerating: boolean;
  isSaving: boolean;
  isPublishing: boolean;
  setPortfolio: (portfolio: Portfolio | null) => void;
  setPreviewHtml: (html: string | null) => void;
  setGenerating: (generating: boolean) => void;
  setSaving: (saving: boolean) => void;
  setPublishing: (publishing: boolean) => void;
}

export const usePortfolioStore = create<PortfolioState>((set) => ({
  portfolio: null,
  previewHtml: null,
  isGenerating: false,
  isSaving: false,
  isPublishing: false,
  setPortfolio: (portfolio) => set({ portfolio }),
  setPreviewHtml: (previewHtml) => set({ previewHtml }),
  setGenerating: (isGenerating) => set({ isGenerating }),
  setSaving: (isSaving) => set({ isSaving }),
  setPublishing: (isPublishing) => set({ isPublishing }),
}));
