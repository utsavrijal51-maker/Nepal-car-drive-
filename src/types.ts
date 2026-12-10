export type ProjectCategory = 'all' | 'web-apps' | 'design-systems' | 'interactive' | 'platforms';

export interface Project {
  id: string;
  title: string;
  tagline: string;
  category: 'web-apps' | 'design-systems' | 'interactive' | 'platforms';
  categoryLabel: string;
  year: string;
  client: string;
  summary: string;
  challenge: string;
  solution: string;
  impact: string[];
  technologies: string[];
  liveUrl?: string;
  accentColor: string;
  featured: boolean;
  metrics: {
    label: string;
    value: string;
  }[];
}

export interface Service {
  id: string;
  iconName: 'Code' | 'Palette' | 'Cpu' | 'Layers' | 'Sparkles' | 'Terminal';
  title: string;
  description: string;
  deliverables: string[];
  technologies: string[];
  typicalTimeline: string;
}

export interface ProcessStep {
  number: string;
  phase: string;
  title: string;
  description: string;
  deliverables: string[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  metricsHighlight: string;
}

export interface ProjectTypeOption {
  id: string;
  label: string;
  description: string;
  basePrice: number;
  baseDurationWeeks: number;
}

export interface FeatureAddon {
  id: string;
  label: string;
  description: string;
  price: number;
  additionalDays: number;
  recommendedFor?: string[];
}

export interface TimelineOption {
  id: 'standard' | 'accelerated' | 'phased';
  label: string;
  multiplier: number;
  description: string;
}
