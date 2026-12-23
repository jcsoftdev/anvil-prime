import type { ImageMetadata } from 'astro';
import energyImg from '../assets/images/cs-cloud.jpg';
import technologyImg from '../assets/images/hero-cloud.jpg';
import bankingImg from '../assets/images/industry-banking.jpg';
import healthcareImg from '../assets/images/industry-healthcare.jpg';
import mediaImg from '../assets/images/industry-media.jpg';
import retailImg from '../assets/images/industry-retail.jpg';
import type { Capability } from './services';

export interface Industry {
  slug: string;
  name: string;
  description: string;
  lede: string;
  seoTitle: string;
  seoDescription: string;
  image: ImageMetadata;
  relatedCaseStudy?: string;
  solutions: Capability[];
}

export const industries: Industry[] = [
  {
    slug: 'banking-financial-services',
    name: 'Banking, Financial Services & Insurance',
    description:
      'Real-time payments, fraud detection, risk platforms, and compliance-ready data infrastructure.',
    lede: 'From neo-banking infrastructure to document intelligence: AI that meets the compliance bar while moving at startup speed.',
    seoTitle: 'Banking, Financial Services & Insurance AI',
    seoDescription: 'Applied AI for neo-banking, document intelligence, and financial workflows.',
    image: bankingImg,
    relatedCaseStudy: 'ai-ml-platform',
    solutions: [
      {
        title: 'Neo and hybrid banking',
        description:
          'Core banking AI for digital-first banks and traditional institutions building hybrid digital products.',
      },
      {
        title: 'Document intelligence',
        description:
          'Extract, classify, and act on structured and unstructured financial documents: contracts, filings, KYC, and more.',
      },
      {
        title: 'Financial workflows',
        description:
          'Agentic systems for loan origination, underwriting, claims processing, and reconciliation.',
      },
    ],
  },
  {
    slug: 'healthcare-life-sciences',
    name: 'Healthcare & Life Sciences',
    description:
      'Patient platforms, HL7 FHIR integrations, clinical AI, and secure data pipelines for health systems.',
    lede: "AI for the most regulated, most consequential industry, where accuracy and compliance aren't optional.",
    seoTitle: 'Healthcare & Life Sciences AI',
    seoDescription:
      'Applied AI for preventative health, diagnostics, research, and facility operations.',
    image: healthcareImg,
    relatedCaseStudy: 'digital-transformation',
    solutions: [
      {
        title: 'Preventative health',
        description:
          'Risk stratification models that identify high-risk patients before acute events, enabling proactive intervention.',
      },
      {
        title: 'Diagnostics',
        description:
          'AI-assisted diagnostic tools for imaging, lab results, and clinical notes that augment clinician decision-making.',
      },
      {
        title: 'Research and drug discovery',
        description:
          'ML pipelines that accelerate compound screening, trial design, and biomarker identification.',
      },
      {
        title: 'Facility operations',
        description:
          'Intelligent scheduling, capacity management, and supply chain optimization for health systems.',
      },
    ],
  },
  {
    slug: 'media-entertainment',
    name: 'Media & Entertainment',
    description:
      'Content pipelines, streaming infrastructure, ad tech platforms, and high-throughput media workflows.',
    lede: "From content supply chains to audience monetization, we build AI systems that help media companies scale what works and cut what doesn't.",
    seoTitle: 'Media & Entertainment AI',
    seoDescription:
      'Applied AI for media supply chain, content monetization, and audience distribution.',
    image: mediaImg,
    solutions: [
      {
        title: 'Media supply chain',
        description:
          'AI-powered ingest, transcoding, quality control, and distribution workflows for video and audio content at scale.',
      },
      {
        title: 'Content monetization',
        description:
          'Intelligent ad placement, dynamic pricing, and subscription optimization models that maximize revenue per viewer.',
      },
      {
        title: 'Audience distribution',
        description:
          'Recommendation engines and content discovery systems that match the right content to the right audience at the right time.',
      },
    ],
  },
  {
    slug: 'retail-cpg',
    name: 'Retail & CPG',
    description:
      'Supply chain optimization, demand forecasting, omnichannel platforms, and AI-driven personalization.',
    lede: 'AI that turns data from your shelves, supply chain, and customers into a durable competitive edge.',
    seoTitle: 'Retail & CPG AI',
    seoDescription:
      'Applied AI for supply chain optimization, demand forecasting, and omni-channel retail.',
    image: retailImg,
    relatedCaseStudy: 'cloud-migration',
    solutions: [
      {
        title: 'Supply chain optimization',
        description:
          'End-to-end supply chain visibility and AI-driven optimization from procurement to last-mile delivery.',
      },
      {
        title: 'Demand forecasting',
        description:
          'ML models that predict demand at SKU level across channels, reducing overstock and stockouts.',
      },
      {
        title: 'Omnichannel retail',
        description:
          'Unified customer intelligence across e-commerce, in-store, and marketplace channels.',
      },
    ],
  },
  {
    slug: 'energy-utilities',
    name: 'Energy & Utilities',
    description: 'Sensor data pipelines, predictive maintenance, grid analytics, and edge compute.',
    lede: 'Data and AI systems for operations where downtime has a real cost.',
    seoTitle: 'Energy & Utilities AI',
    seoDescription:
      'Sensor data pipelines, predictive maintenance, grid analytics, and edge compute for energy and utilities.',
    image: energyImg,
    solutions: [
      {
        title: 'Sensor data pipelines',
        description:
          'Ingestion and processing for high-volume readings from equipment in the field.',
      },
      {
        title: 'Predictive maintenance',
        description: 'Models that use equipment data to flag maintenance needs.',
      },
      {
        title: 'Grid analytics',
        description: 'Analytics platforms that help operators understand load and performance.',
      },
      {
        title: 'Edge compute',
        description: 'Processing that runs close to the equipment instead of only in the cloud.',
      },
    ],
  },
  {
    slug: 'technology-saas',
    name: 'Technology & SaaS',
    description:
      'Multi-tenant platform engineering, developer tooling, internal platforms, and data infrastructure.',
    lede: 'The platform and data engineering that keeps B2B SaaS products competitive.',
    seoTitle: 'Technology & SaaS Engineering',
    seoDescription:
      'Multi-tenant platform engineering, developer tooling, internal platforms, and data infrastructure for SaaS companies.',
    image: technologyImg,
    solutions: [
      {
        title: 'Multi-tenant platforms',
        description:
          'Architecture and backend services for products that serve many customers from one platform.',
      },
      {
        title: 'Developer tooling',
        description: 'Tools and automation for build, test, and release workflows.',
      },
      {
        title: 'Internal platforms',
        description: 'Shared platforms that product teams use to build and run their services.',
      },
      {
        title: 'Data infrastructure',
        description:
          'The pipelines and storage behind product analytics, reporting, and AI features.',
      },
    ],
  },
];
