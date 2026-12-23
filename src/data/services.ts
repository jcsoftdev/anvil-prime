import type { ImageMetadata } from 'astro';
import workflowsAiImg from '../assets/images/careers.jpg';
import sdlcAiImg from '../assets/images/hero-consulting.jpg';
import industryAiImg from '../assets/images/service-workflows-ai.jpg';

export interface Capability {
  title: string;
  description: string;
}

export interface Service {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  lede: string;
  seoDescription: string;
  ctaText: string;
  image: ImageMetadata;
  capabilities: Capability[];
}

export const services: Service[] = [
  {
    slug: 'industry-ai',
    name: 'Industry AI',
    tagline: 'Applied AI for your vertical',
    description:
      'Applied AI for industry-specific use cases, built to drive measurable outcomes for enterprises.',
    lede: 'Applied AI built for your vertical, not generic demos repackaged as products.',
    seoDescription:
      'Applied AI solutions for banking, healthcare, media, retail, energy, and technology companies.',
    ctaText: "Tell us your vertical and challenge. We'll scope an engagement in one call.",
    image: industryAiImg,
    capabilities: [
      {
        title: 'Vertical-specific models',
        description:
          'Foundation models fine-tuned on domain data: medical records, financial filings, media metadata.',
      },
      {
        title: 'Domain data pipelines',
        description:
          'ETL and feature engineering pipelines purpose-built for industry data formats and compliance.',
      },
      {
        title: 'Compliance-ready deployments',
        description:
          'AI systems designed for HIPAA, SOC 2, PCI-DSS, and sector-specific regulatory frameworks.',
      },
      {
        title: 'Industry benchmark evaluation',
        description:
          'Continuous evaluation against domain-specific benchmarks to ensure model quality at scale.',
      },
    ],
  },
  {
    slug: 'workflows-ai',
    name: 'Workflows AI',
    tagline: 'Agentic systems at enterprise scale',
    description:
      'Agentic systems that unify workflows and multiply team performance, from ideation to production.',
    lede: 'Agentic systems that unify workflows and multiply team performance, from ideation to production.',
    seoDescription:
      'Building agentic systems that unify workflows and multiply team performance, from ideation to production.',
    ctaText: "Tell us which workflow slows you down. We'll scope an engagement in one call.",
    image: workflowsAiImg,
    capabilities: [
      {
        title: 'Multi-agent orchestration',
        description:
          'Design and deploy coordinated agent networks that reason, delegate, and execute complex multi-step tasks.',
      },
      {
        title: 'Process automation',
        description:
          'Replace manual, repetitive workflows with intelligent agents that adapt to exceptions and edge cases.',
      },
      {
        title: 'Human-in-the-loop design',
        description:
          'Build trust into agentic systems with approval gates, audit trails, and human oversight where it matters.',
      },
      {
        title: 'Enterprise integration',
        description:
          'Connect agents to your existing ERP, CRM, and data systems without ripping out infrastructure.',
      },
    ],
  },
  {
    slug: 'sdlc-ai',
    name: 'SDLC AI',
    tagline: 'AI-native product engineering',
    description:
      'Faster product engineering with agentic pods across the full software development lifecycle.',
    lede: 'Faster product engineering with agentic pods embedded across the full software development lifecycle.',
    seoDescription:
      'Accelerating software product engineering with agentic pods embedded across the full software development lifecycle.',
    ctaText: "Tell us about your SDLC challenge. We'll scope an engagement in one call.",
    image: sdlcAiImg,
    capabilities: [
      {
        title: 'AI-assisted development',
        description:
          'Agentic coding assistants embedded in your dev workflow: full task execution, not just autocomplete.',
      },
      {
        title: 'Automated testing and QA',
        description:
          'AI-generated test suites, regression detection, and continuous quality feedback loops.',
      },
      {
        title: 'Intelligent code review',
        description:
          'Automated review agents that catch security issues, performance regressions, and style violations.',
      },
      {
        title: 'DevOps acceleration',
        description:
          'AI-driven CI/CD optimization, incident response, and deployment risk scoring.',
      },
    ],
  },
];
