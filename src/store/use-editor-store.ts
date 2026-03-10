import { create } from 'zustand';

interface EditorState {
  prompt: string;
  history: string[];
  setPrompt: (prompt: string) => void;
  addToHistory: (prompt: string) => void;
  clearPrompt: () => void;
}

export const useEditorStore = create<EditorState>((set) => ({
  prompt: '',
  history: [],
  setPrompt: (prompt) => set({ prompt }),
  addToHistory: (prompt) =>
    set((state) => ({ history: [prompt, ...state.history].slice(0, 50) })),
  clearPrompt: () => set({ prompt: '' }),
}));
