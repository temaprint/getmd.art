'use client';

import { Suspense, useCallback, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Header from '@/components/Header';
import URLInput from '@/components/URLInput';
import ExtractionPanel from '@/components/ExtractionPanel';
import OutputPanel from '@/components/OutputPanel';
import LibraryPanel from '@/components/LibraryPanel';
import { useAppStore } from '@/store/useAppStore';

const PublicGallery = dynamic(() => import('@/components/PublicGallery'), {
  ssr: false,
  loading: () => (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {[1, 2, 3].map((i) => (
        <div key={i} className="h-36 animate-pulse rounded-2xl bg-surface-muted" />
      ))}
    </div>
  ),
});

export default function Home() {
  const {
    currentStep,
    urlPreview,
    selectedOptions,
    modelTarget,
    isGenerating,
    generatedMarkdown,
    setGenerating,
    setGeneratedMarkdown,
    setStep,
    setError,
  } = useAppStore();

  const handleGenerate = useCallback(async () => {
    setGenerating(true);
    setError(null);

    try {
      const res = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: urlPreview?.url,
          options: selectedOptions,
          modelTarget,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Extraction failed');
      }

      const data = await res.json();
      setGeneratedMarkdown(data.markdown);
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed');
    } finally {
      setGenerating(false);
    }
  }, [urlPreview, selectedOptions, modelTarget, setGenerating, setGeneratedMarkdown, setStep, setError]);

  // Trigger generation when step advances to 2
  useEffect(() => {
    if (currentStep === 2 && urlPreview && !isGenerating && !generatedMarkdown) {
      handleGenerate();
    }
  }, [currentStep]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <Header />

      <main className="flex flex-1 flex-col items-center px-6 py-12">
        {/* Step 0: URL Input */}
        {currentStep === 0 && (
          <div className="flex flex-1 flex-col items-center justify-center gap-12">
            <URLInput />
          </div>
        )}

        {/* Step 1: Extraction Options */}
        {currentStep === 1 && (
          <div className="flex flex-col items-center gap-10">
            <URLInput />
            <ExtractionPanel />
          </div>
        )}

        {/* Step 2: Generating */}
        {currentStep === 2 && (
          <div className="flex flex-1 flex-col items-center justify-center">
            <OutputPanel />
          </div>
        )}

        {/* Step 3: Results */}
        {currentStep === 3 && (
          <div className="flex flex-1 flex-col items-center py-8">
            <OutputPanel />
          </div>
        )}

        {/* Public Gallery — only show on initial step */}
        {currentStep === 0 && (
          <section className="w-full max-w-5xl pb-8">
            <div className="mb-6 text-center">
              <h2 className="text-xl font-bold text-text-primary">
                Public Designs
              </h2>
              <p className="mt-1 text-sm text-text-secondary">
                Design systems extracted by the community
              </p>
            </div>
            <Suspense fallback={null}>
              <PublicGallery limit={9} />
            </Suspense>
          </section>
        )}
      </main>

      {/* Background decoration — indie gradients */}
      <div className="grain pointer-events-none fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -left-[300px] -top-[200px] h-[700px] w-[700px] rounded-full bg-brand-400/8 blur-[120px] animate-float" />
        <div className="absolute -bottom-[200px] -right-[200px] h-[600px] w-[600px] rounded-full bg-accent-pink/8 blur-[120px] animate-float" style={{ animationDelay: '2s' }} />
        <div className="absolute left-1/2 top-1/3 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-accent-cyan/5 blur-[100px] animate-float" style={{ animationDelay: '4s' }} />
      </div>

      <LibraryPanel />
    </>
  );
}
