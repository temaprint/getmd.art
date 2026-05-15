// Extraction options the user can select
export type ExtractionOption =
  | 'colors-typography'
  | 'ui-components'
  | 'layout-system'
  | 'sections'
  | 'ux-patterns'
  | 'copywriting-tone'
  | 'art-direction'
  | 'full';

// AI model targets
export type ModelTarget = 'chatgpt' | 'claude' | 'cursor' | 'universal';

// Pricing tiers
export type PricingTier = 'free' | 'pro' | 'enterprise';

// Extraction options config
export interface ExtractionOptionConfig {
  id: ExtractionOption;
  label: string;
  description: string;
  icon: string;
  pro?: boolean;
}

// URL preview data
export interface URLPreview {
  url: string;
  title: string;
  favicon: string;
  description?: string;
}

// Color extraction result
export interface ColorExtraction {
  primary: string[];
  secondary: string[];
  accent: string[];
  backgrounds: string[];
  text: string[];
  gradients: string[];
}

// Typography extraction
export interface TypographyExtraction {
  fonts: Array<{
    family: string;
    weights: number[];
    styles: string[];
    usage: string;
  }>;
  scale: Array<{
    size: string;
    weight: number;
    lineHeight: string;
    usage: string;
  }>;
}

// Component description
export interface ComponentDescription {
  name: string;
  type: string;
  description: string;
  styling: string;
  behavior: string;
}

// Section/block description
export interface SectionDescription {
  type: string; // hero, pricing, form, testimonials, faq, footer, nav, cta, features, about, contact, map
  structure: string;
  fields: string[];
  style: string;
  uxBehavior: string;
}

// Art direction analysis
export interface ArtDirection {
  visualMood: string;
  emotionalTone: string[];
  styleReferences: string[];
  contrastAndRhythm: string;
  useOfSpace: string;
  designPersonality: string;
  summary: string;
}

// AI instructions output
export interface AIInstructions {
  styleRules: string[];
  componentBehavior: string[];
  visualTone: string[];
  recreationPrompt: string;
}

// Full extraction result
export interface ExtractionResult {
  url: string;
  extractedAt: string;
  options: ExtractionOption[];
  modelTarget: ModelTarget;
  designSystem: {
    colors: ColorExtraction;
    typography: TypographyExtraction;
    spacing: string;
    components: ComponentDescription[];
  };
  sections: SectionDescription[];
  uxPatterns: string[];
  copywritingTone: string;
  artDirection: ArtDirection;
  aiInstructions: AIInstructions;
}

// Library item
export interface LibraryItem {
  id: string;
  url: string;
  title: string;
  favicon: string;
  markdown: string;
  extractionOptions: ExtractionOption[];
  modelTarget: ModelTarget;
  createdAt: string;
  favorite: boolean;
  tags: string[];
}

// App state
export interface AppState {
  currentStep: number;
  url: string;
  urlPreview: URLPreview | null;
  selectedOptions: ExtractionOption[];
  modelTarget: ModelTarget;
  isGenerating: boolean;
  extractionResult: ExtractionResult | null;
  generatedMarkdown: string;
  library: LibraryItem[];
  error: string | null;
}
