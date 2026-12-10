import { Project, Service, ProcessStep, Testimonial, ProjectTypeOption, FeatureAddon, TimelineOption } from '../types';

export const SITE_METRICS = [
  { value: '99.98%', label: 'Uptime & Reliability' },
  { value: '42+', label: 'Delivered Projects' },
  { value: '<400ms', label: 'Median First Contentful Paint' },
  { value: '100%', label: 'On-time Milestones' },
];

export const PROJECTS: Project[] = [
  {
    id: 'pulse-analytics',
    title: 'Pulse Horizon',
    tagline: 'High-frequency telemetry & financial dashboard for modern distributed teams',
    category: 'web-apps',
    categoryLabel: 'Web Application',
    year: '2025',
    client: 'Horizon Systems',
    summary: 'A sub-second financial telemetry visualizer capable of streaming 25,000 updates/sec with fluid canvas rendering and zero UI thread stutter.',
    challenge: 'Previous tooling experienced UI freezes and memory leaks when rendering live market depth charts over prolonged operating shifts.',
    solution: 'Designed an offscreen canvas rendering pipeline, custom virtualized data windows, and clean modular state synchronizers.',
    impact: [
      'Reduced memory footprint by 64% during sustained 8-hour sessions',
      'P99 render latency improved from 280ms down to 14ms',
      'Adopted across 1,800 active financial trading desks'
    ],
    technologies: ['React 19', 'TypeScript', 'Tailwind CSS', 'Web Workers', 'Canvas API'],
    accentColor: '#3b82f6',
    featured: true,
    metrics: [
      { label: 'Render Latency', value: '14ms' },
      { label: 'Live Data Streams', value: '25k/sec' },
      { label: 'Memory Reduced', value: '-64%' }
    ]
  },
  {
    id: 'strata-design-system',
    title: 'Strata System',
    tagline: 'Enterprise design system & component library powering 14 core products',
    category: 'design-systems',
    categoryLabel: 'Design System',
    year: '2025',
    client: 'Strata Cloud',
    summary: 'A multi-brand design tokens architecture and 60+ accessible React components featuring WCAG AAA compliance and zero-runtime style bundling.',
    challenge: 'Engineering teams suffered from brand inconsistencies, duplicate component builds, and inconsistent keyboard accessibility.',
    solution: 'Engineered a unified design token compiler, automated accessibility regression testing, and comprehensive interactive documentation.',
    impact: [
      'Accelerated feature development velocity by 3.2x across product teams',
      '100% WCAG 2.2 AA/AAA compliance verified by third-party audit',
      'Cut CSS bundle size by 48% across primary applications'
    ],
    technologies: ['React', 'TypeScript', 'Tailwind CSS', 'Radix Primitives', 'Storybook'],
    accentColor: '#10b981',
    featured: true,
    metrics: [
      { label: 'Core Components', value: '64' },
      { label: 'Velocity Increase', value: '3.2x' },
      { label: 'WCAG Rating', value: 'AAA' }
    ]
  },
  {
    id: 'aeroflux-spatial',
    title: 'AeroFlux Core',
    tagline: 'Interactive real-time 3D flight corridor visualizer and simulator',
    category: 'interactive',
    categoryLabel: 'Interactive Systems',
    year: '2024',
    client: 'AeroDynamics Lab',
    summary: 'A high-fidelity spatial telemetry viewer mapping autonomous drone trajectories in complex metropolitan architectures.',
    challenge: 'Visualizing thousands of overlapping geospatial flight corridors in real-time in standard desktop browsers without plugin installs.',
    solution: 'Built WebGL-optimized point clouds, custom shaders for altitude heatmaps, and asynchronous route collision detection routines.',
    impact: [
      'Achieved steady 60 FPS across standard integrated GPU laptops',
      'Zero reported rendering crashes over 50,000 simulated flight hours',
      'Won Site of the Day recognition in digital engineering'
    ],
    technologies: ['Three.js', 'WebGL', 'TypeScript', 'GLSL Shaders', 'Vite'],
    accentColor: '#8b5cf6',
    featured: true,
    metrics: [
      { label: 'Frame Rate', value: '60 FPS' },
      { label: 'Simulated Paths', value: '12,000' },
      { label: 'Crash Rate', value: '0.00%' }
    ]
  },
  {
    id: 'nexus-workspace',
    title: 'Nexus Platform',
    tagline: 'Collaborative knowledge workspace with real-time markdown blocks',
    category: 'platforms',
    categoryLabel: 'Digital Platform',
    year: '2025',
    client: 'Nexus Labs',
    summary: 'An all-in-one documentation and engineering workspace with block-based collaborative editing and sub-millisecond local search.',
    challenge: 'Existing collaborative wiki tools suffered from slow indexing, sluggish search, and complex multi-author conflicts.',
    solution: 'Implemented client-side indexers using WebAssembly, operational transformation sync, and keyboard-first command palettes.',
    impact: [
      'Instant search index across 100k+ documents in under 5ms',
      '99.99% successful conflict resolution on simultaneous edits',
      'Adopted by 45,000 monthly active remote knowledge workers'
    ],
    technologies: ['React', 'TypeScript', 'IndexedDB', 'Tailwind CSS', 'Lucide'],
    accentColor: '#f59e0b',
    featured: true,
    metrics: [
      { label: 'Search Index Time', value: '<5ms' },
      { label: 'Active Teams', value: '45k' },
      { label: 'Sync Conflict Rate', value: '<0.01%' }
    ]
  },
  {
    id: 'chrono-commerce',
    title: 'Chrono Atelier',
    tagline: 'Ultra-fast headless luxury horology boutique and customizer',
    category: 'web-apps',
    categoryLabel: 'Web Application',
    year: '2024',
    client: 'Chrono Watches',
    summary: 'A bespoke e-commerce experience with dynamic 3D timepiece configuration, instant checkout transitions, and real-time inventory synchronization.',
    challenge: 'Legacy storefront experienced 4.2-second load times resulting in high bounce rates among mobile luxury buyers.',
    solution: 'Constructed an edge-rendered headless storefront with micro-interactions, responsive asset compression, and instant predictive prefetching.',
    impact: [
      'Conversion rate rose by +78% within 90 days of rollout',
      'Perfect 100/100 Lighthouse performance score on mobile devices',
      'Average page transition time dropped below 90ms'
    ],
    technologies: ['React', 'Next-gen CSS', 'TypeScript', 'Motion', 'Stripe API'],
    accentColor: '#ec4899',
    featured: false,
    metrics: [
      { label: 'Lighthouse Score', value: '100' },
      { label: 'Conversion Lift', value: '+78%' },
      { label: 'Transition Speed', value: '88ms' }
    ]
  },
  {
    id: 'synthetix-audio',
    title: 'Synthetix Web Studio',
    tagline: 'Browser-based digital audio workstation with Web Audio API synthesis',
    category: 'interactive',
    categoryLabel: 'Interactive Systems',
    year: '2024',
    client: 'SoundLab Collective',
    summary: 'An experimental polyphonic synthesizer and step sequencer engineered entirely in modern web standards.',
    challenge: 'Maintaining microsecond-accurate audio scheduling while simultaneously driving reactive visual spectrum analyzers.',
    solution: 'Decoupled audio synthesis threads using AudioWorklet nodes and synchronized canvas frame updates via shared array buffers.',
    impact: [
      'Zero audio buffer underruns across heavy 16-track polyphony',
      'Used by 12,000 electronic music producers and sound designers',
      'Nominated for Web Standards Innovation Award'
    ],
    technologies: ['Web Audio API', 'AudioWorklet', 'TypeScript', 'Canvas', 'Tailwind'],
    accentColor: '#06b6d4',
    featured: false,
    metrics: [
      { label: 'Track Count', value: '16' },
      { label: 'Buffer Underruns', value: '0' },
      { label: 'Audio Latency', value: '4.8ms' }
    ]
  }
];

export const SERVICES: Service[] = [
  {
    id: 'fullstack-dev',
    iconName: 'Code',
    title: 'Full-Stack Web Engineering',
    description: 'Architecting robust, scalable web platforms built on modern TypeScript, React, and modular serverless or Node architectures.',
    deliverables: [
      'Custom React/TypeScript single page and multi-view applications',
      'Resilient state management and clean API integration',
      'Database schema planning & serverless edge deployments',
      'Rigorous end-to-end type safety and automated testing'
    ],
    technologies: ['React 19', 'TypeScript', 'Node.js', 'PostgreSQL', 'Tailwind CSS'],
    typicalTimeline: '3 to 6 weeks'
  },
  {
    id: 'product-design',
    iconName: 'Palette',
    title: 'UI/UX & Product Design',
    description: 'Transforming complex product workflows into intuitive, beautiful, and accessible user interfaces that drive meaningful engagement.',
    deliverables: [
      'Interactive Figma prototypes and user journey flows',
      'Pixel-accurate visual hierarchy and mathematical spacing systems',
      'Accessibility audit (WCAG AA/AAA compliance)',
      'Design handoff specifications and component documentation'
    ],
    technologies: ['Figma', 'Prototyping', 'Design Tokens', 'Radix UI', 'Tailwind'],
    typicalTimeline: '2 to 4 weeks'
  },
  {
    id: 'design-systems',
    iconName: 'Layers',
    title: 'Design Systems & Tokens',
    description: 'Building unified component architectures that empower multi-developer teams to ship brand-consistent interfaces with high velocity.',
    deliverables: [
      'Centralized design token pipeline (colors, typography, radii, spacing)',
      'Accessible, keyboard-navigable component library',
      'Interactive documentation and living styleguides',
      'Versioned NPM package distribution and migration guides'
    ],
    technologies: ['Storybook', 'Tailwind CSS', 'TypeScript', 'Headless UI'],
    typicalTimeline: '4 to 8 weeks'
  },
  {
    id: 'performance-audit',
    iconName: 'Cpu',
    title: 'Performance & Web Architecture',
    description: 'Deep profiling and optimization of web vitals, bundle sizes, rendering bottlenecks, and critical rendering paths.',
    deliverables: [
      'Core Web Vitals diagnostic report (LCP, INP, CLS)',
      'Bundle footprint reduction & code-splitting architecture',
      'Client-side caching and predictive data prefetching',
      'Lighthouse 95+ score guarantee on target devices'
    ],
    technologies: ['Chrome DevTools', 'Bundle Analyzers', 'Edge Caching', 'Vite'],
    typicalTimeline: '1 to 2 weeks'
  }
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    number: '01',
    phase: 'Discovery',
    title: 'Blueprint & Architecture Alignment',
    description: 'We dissect your objectives, user journeys, data requirements, and technical constraints to build a concrete project scope and architectural blueprint.',
    deliverables: ['Technical specification', 'Scope breakdown & timeline', 'Architecture wireframes']
  },
  {
    number: '02',
    phase: 'Design',
    title: 'Interactive Prototyping & System Rules',
    description: 'Crafting high-contrast visual designs, mathematical spacing hierarchies, and interactive prototypes for key user flows before code is committed.',
    deliverables: ['Figma component library', 'Clickable state prototypes', 'Design token definitions']
  },
  {
    number: '03',
    phase: 'Engineering',
    title: 'Full-Stack Build & Incremental Milestones',
    description: 'Developing strictly type-safe, modular code with continuous preview deployments so you can test features in real-time as they are written.',
    deliverables: ['Clean GitHub repository', 'Live staging environment', 'Comprehensive component suites']
  },
  {
    number: '04',
    phase: 'Optimization',
    title: 'Performance Hardening & Launch',
    description: 'Rigorous cross-device stress testing, accessibility audits, Core Web Vitals profiling, and zero-downtime deployment to production.',
    deliverables: ['Production deployment', 'Lighthouse 95+ audit', 'Handoff documentation & 30-day support']
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    quote: 'The attention to mathematical layout, interaction polish, and raw performance is rare. Our telemetry dashboard load times dropped by 70%, and our engineering team loves the clean codebase.',
    author: 'Elena Rostova',
    role: 'VP of Engineering',
    company: 'Horizon Systems',
    metricsHighlight: '70% faster render speed'
  },
  {
    id: '2',
    quote: 'They transformed our fragmented product suite into a coherent, high-velocity design system. Shipping new features now takes days instead of weeks.',
    author: 'Marcus Vance',
    role: 'Head of Product',
    company: 'Strata Cloud',
    metricsHighlight: '3.2x shipping speed'
  },
  {
    id: '3',
    quote: 'Working together felt like an extension of our own core team. Clear communication, zero guesswork, and delivered ahead of our scheduled investor demo.',
    author: 'Sarah Chen',
    role: 'Co-Founder & CEO',
    company: 'Nexus Platforms',
    metricsHighlight: 'Shipped 1 week early'
  }
];

export const PROJECT_TYPES: ProjectTypeOption[] = [
  {
    id: 'mvp-webapp',
    label: 'MVP Web Application',
    description: 'Focused, full-featured web app with core workflows, clean DB integrations, and high-velocity launch.',
    basePrice: 4200,
    baseDurationWeeks: 3
  },
  {
    id: 'marketing-platform',
    label: 'Editorial / Brand Platform',
    description: 'High-impact digital presence with custom micro-interactions, CMS integration, and SEO optimization.',
    basePrice: 3200,
    baseDurationWeeks: 2
  },
  {
    id: 'design-system-pkg',
    label: 'Design System & Component Kit',
    description: 'Unified token architecture, 40+ accessible React components, and complete Storybook documentation.',
    basePrice: 4800,
    baseDurationWeeks: 4
  },
  {
    id: 'custom-suite',
    label: 'Full Enterprise Platform',
    description: 'Complex multi-tenant workspace with role-based access, real-time collaboration, and integrations.',
    basePrice: 7800,
    baseDurationWeeks: 6
  }
];

export const FEATURE_ADDONS: FeatureAddon[] = [
  {
    id: 'auth-roles',
    label: 'User Auth & Role Permissions',
    description: 'Secure token authentication, passwordless login, and role-based route guard shields.',
    price: 900,
    additionalDays: 4,
    recommendedFor: ['mvp-webapp', 'custom-suite']
  },
  {
    id: 'interactive-3d',
    label: 'Custom 3D / WebGL Visuals',
    description: 'Three.js or Canvas interactive stage with custom shaders and responsive camera interactions.',
    price: 1400,
    additionalDays: 6
  },
  {
    id: 'cms-blog',
    label: 'Headless Content CMS',
    description: 'Dynamic blog, case studies, or documentation editor with instant publishing and live preview.',
    price: 850,
    additionalDays: 3
  },
  {
    id: 'payments-stripe',
    label: 'Stripe Billing & Subscriptions',
    description: 'One-time checkout, tiered customer billing portals, webhooks, and invoice generation.',
    price: 1100,
    additionalDays: 5,
    recommendedFor: ['mvp-webapp', 'custom-suite']
  },
  {
    id: 'perf-audit',
    label: 'Guaranteed 98+ Web Vitals',
    description: 'Deep profiling, image asset optimization, and edge caching architecture for instant FCP.',
    price: 750,
    additionalDays: 3
  }
];

export const TIMELINE_OPTIONS: TimelineOption[] = [
  {
    id: 'standard',
    label: 'Standard Sprint',
    multiplier: 1.0,
    description: 'Balanced cadence with weekly milestone reviews and structured iterations.'
  },
  {
    id: 'accelerated',
    label: 'Accelerated Sprint',
    multiplier: 1.25,
    description: 'Dedicated priority focus with daily standups to ship 35% faster.'
  },
  {
    id: 'phased',
    label: 'Phased Multi-Stage',
    multiplier: 0.95,
    description: 'Staggered release cycles suited for gradual team feedback.'
  }
];
