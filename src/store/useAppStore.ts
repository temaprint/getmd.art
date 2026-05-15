import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ExtractionOption, ModelTarget, ExtractionResult, URLPreview, LibraryItem } from '@/types';

type Theme = 'light' | 'dark' | 'system';

export function applyTheme(theme: Theme) {
  const isDark =
    theme === 'dark' ||
    (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', isDark);
}

interface AppStore {
  // Theme
  theme: Theme;

  // Current workflow state
  currentStep: number;
  url: string;
  urlPreview: URLPreview | null;
  selectedOptions: ExtractionOption[];
  modelTarget: ModelTarget;
  isGenerating: boolean;
  extractionResult: ExtractionResult | null;
  generatedMarkdown: string;
  error: string | null;

  // Library
  library: LibraryItem[];

  // Actions
  setTheme: (theme: Theme) => void;
  setStep: (step: number) => void;
  setUrl: (url: string) => void;
  setUrlPreview: (preview: URLPreview | null) => void;
  toggleOption: (option: ExtractionOption) => void;
  setModelTarget: (target: ModelTarget) => void;
  setGenerating: (generating: boolean) => void;
  setExtractionResult: (result: ExtractionResult | null) => void;
  setGeneratedMarkdown: (markdown: string) => void;
  setError: (error: string | null) => void;
  resetWorkflow: () => void;

  // Library actions
  saveToLibrary: (item: Omit<LibraryItem, 'id' | 'createdAt'>) => void;
  removeFromLibrary: (id: string) => void;
  toggleFavorite: (id: string) => void;
  searchLibrary: (query: string) => LibraryItem[];
}

const initialState = {
  theme: 'system' as Theme,
  currentStep: 0,
  url: '',
  urlPreview: null,
  selectedOptions: ['full'] as ExtractionOption[],
  modelTarget: 'universal' as ModelTarget,
  isGenerating: false,
  extractionResult: null,
  generatedMarkdown: '',
  error: null,
  library: [],
};

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      setTheme: (theme) => {
        set({ theme });
        applyTheme(theme);
      },
      setStep: (step) => set({ currentStep: step }),
      setUrl: (url) => set({ url }),
      setUrlPreview: (preview) => set({ urlPreview: preview }),
      toggleOption: (option) =>
        set((state) => {
          if (option === 'full') {
            return { selectedOptions: ['full'] };
          }
          const filtered = state.selectedOptions.filter((o) => o !== 'full');
          if (filtered.includes(option)) {
            const removed = filtered.filter((o) => o !== option);
            return { selectedOptions: removed.length === 0 ? ['full'] : removed };
          }
          return { selectedOptions: [...filtered, option] };
        }),
      setModelTarget: (target) => set({ modelTarget: target }),
      setGenerating: (generating) => set({ isGenerating: generating }),
      setExtractionResult: (result) => set({ extractionResult: result }),
      setGeneratedMarkdown: (markdown) => set({ generatedMarkdown: markdown }),
      setError: (error) => set({ error }),
      resetWorkflow: () =>
        set({
          currentStep: 0,
          url: '',
          urlPreview: null,
          selectedOptions: ['full'],
          modelTarget: 'universal',
          isGenerating: false,
          extractionResult: null,
          generatedMarkdown: '',
          error: null,
        }),

      saveToLibrary: (item) =>
        set((state) => ({
          library: [
            {
              ...item,
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
            },
            ...state.library,
          ],
        })),
      removeFromLibrary: (id) =>
        set((state) => ({
          library: state.library.filter((item) => item.id !== id),
        })),
      toggleFavorite: (id) =>
        set((state) => ({
          library: state.library.map((item) =>
            item.id === id ? { ...item, favorite: !item.favorite } : item
          ),
        })),
      searchLibrary: (query) => {
        const lower = query.toLowerCase();
        return get().library.filter(
          (item) =>
            item.url.toLowerCase().includes(lower) ||
            item.title.toLowerCase().includes(lower) ||
            item.tags.some((tag) => tag.toLowerCase().includes(lower))
        );
      },
    }),
    {
      name: 'getmd-art-store',
      partialize: (state) => ({ library: state.library, theme: state.theme }),
    }
  )
);
