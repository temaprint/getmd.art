'use client';

import { useAppStore } from '@/store/useAppStore';
import type { ExtractionOption, ModelTarget } from '@/types';

const EXTRACTION_OPTIONS: { id: ExtractionOption; label: string; description: string; icon: React.ReactNode; color: string; pro?: boolean }[] = [
  {
    id: 'colors-typography',
    label: 'Colors & Typography',
    description: 'Palette, fonts, scale, styles',
    color: 'from-brand-400 to-brand-600',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
  },
  {
    id: 'ui-components',
    label: 'UI Components',
    description: 'Buttons, cards, modals, nav',
    color: 'from-accent-cyan to-brand-500',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>,
  },
  {
    id: 'layout-system',
    label: 'Layout System',
    description: 'Grid, flex, breakpoints',
    color: 'from-accent-lime to-accent-cyan',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="9" x2="9" y2="21"/></svg>,
  },
  {
    id: 'sections',
    label: 'Sections',
    description: 'Hero, pricing, forms, footer',
    color: 'from-accent-orange to-accent-pink',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/></svg>,
  },
  {
    id: 'ux-patterns',
    label: 'UX Patterns',
    description: 'Interactions, flows, behaviors',
    color: 'from-accent-pink to-brand-500',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M12 1v6m0 6v6m8.66-15-5.2 3m-6.92 4-5.2 3M22.66 19l-5.2-3m-6.92-4-5.2-3"/></svg>,
  },
  {
    id: 'copywriting-tone',
    label: 'Copywriting Tone',
    description: 'Voice, messaging, content',
    color: 'from-brand-500 to-accent-cyan',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>,
  },
  {
    id: 'art-direction',
    label: 'Art Direction',
    description: 'Mood, tone, personality, soul',
    color: 'from-accent-pink via-brand-500 to-accent-cyan',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    ),
    pro: true,
  },
  {
    id: 'full',
    label: 'Full Extraction',
    description: 'Everything above, all-in-one',
    color: 'from-accent-lime via-accent-cyan via-brand-500 to-accent-pink',
    icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
  },
];

const MODEL_TARGETS: { id: ModelTarget; label: string; emoji: string }[] = [
  { id: 'universal', label: 'Universal', emoji: '🌐' },
  { id: 'claude', label: 'Claude', emoji: '🟠' },
  { id: 'chatgpt', label: 'ChatGPT', emoji: '🟢' },
  { id: 'cursor', label: 'Cursor', emoji: '🔵' },
];

export default function ExtractionPanel() {
  const { selectedOptions, toggleOption, modelTarget, setModelTarget, urlPreview, setStep } = useAppStore();

  if (!urlPreview) return null;

  return (
    <div className="animate-slide-up w-full max-w-2xl space-y-8">
      <div className="space-y-2 text-center">
        <h2 className="text-2xl font-bold text-text-primary">
          What to <span className="gradient-text-brand">extract</span>?
        </h2>
        <p className="text-sm text-text-secondary">Pick what you need. Or go wild and grab everything.</p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 stagger-children">
        {EXTRACTION_OPTIONS.map((opt) => {
          const isSelected = selectedOptions.includes(opt.id);
          return (
            <button
              key={opt.id}
              onClick={() => toggleOption(opt.id)}
              className={`card-hover group relative flex items-start gap-3 rounded-2xl border-2 p-4 text-left transition-all ${
                isSelected
                  ? 'border-brand-400/60 bg-gradient-to-br from-brand-50/80 to-accent-pink/5 shadow-md shadow-brand-500/10 dark:from-brand-500/10 dark:to-accent-pink/5'
                  : 'border-border hover:border-brand-300/50 hover:bg-surface-muted/50'
              }`}
            >
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all duration-300 ${
                isSelected
                  ? `bg-gradient-to-br ${opt.color} text-white shadow-lg shadow-brand-500/20`
                  : 'bg-surface-muted text-text-tertiary group-hover:text-text-secondary'
              }`}>
                {opt.icon}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-text-primary">{opt.label}</span>
                  {opt.pro && (
                    <span className="animate-gradient rounded-full bg-gradient-to-r from-accent-pink via-brand-500 to-accent-cyan px-2 py-0.5 text-[9px] font-black uppercase tracking-widest text-white">
                      Pro
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-text-tertiary">{opt.description}</p>
              </div>
              <div className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border-2 transition-all duration-300 ${
                isSelected
                  ? 'border-brand-500 bg-gradient-to-br from-brand-500 to-accent-pink scale-110'
                  : 'border-border group-hover:border-brand-300'
              }`}>
                {isSelected && (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-text-secondary">Target AI Model</h3>
        <div className="flex flex-wrap gap-2">
          {MODEL_TARGETS.map((target) => (
            <button
              key={target.id}
              onClick={() => setModelTarget(target.id)}
              className={`flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-medium transition-all duration-300 ${
                modelTarget === target.id
                  ? 'border-brand-400/60 bg-gradient-to-r from-brand-50 to-accent-pink/5 text-brand-600 shadow-sm shadow-brand-500/10 dark:from-brand-500/10 dark:to-accent-pink/5 dark:text-brand-300'
                  : 'border-border text-text-secondary hover:border-brand-300/50 hover:text-text-primary'
              }`}
            >
              <span>{target.emoji}</span>
              {target.label}
            </button>
          ))}
        </div>
      </div>

      <button
        onClick={() => setStep(2)}
        className="btn-neon group flex h-14 w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-brand-500 via-brand-600 to-accent-pink text-sm font-bold text-white shadow-xl shadow-brand-500/25"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-hover:rotate-180 duration-500">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M2 12l10 5 10-5" />
        </svg>
        Generate DESIGN.md
        <span className="text-white/60">&rarr;</span>
      </button>
    </div>
  );
}
