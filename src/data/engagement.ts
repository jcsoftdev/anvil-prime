export interface Step {
  title: string;
  description: string;
}

export interface Commitment {
  value: string;
  label: string;
}

export interface Question {
  question: string;
  answer: string;
}

export const steps: Step[] = [
  {
    title: 'Architecture review',
    description:
      "A 45-minute call at no cost. We'll tell you honestly whether we're the right partner, and who to call if we aren't.",
  },
  {
    title: 'A pod scoped to the work',
    description:
      'We define the engagement and assemble senior LATAM engineers around it, with clear ownership of what gets delivered.',
  },
  {
    title: 'First working commit',
    description:
      'In under 48 hours. We start shipping in the first sprint, without a lengthy onboarding.',
  },
];

export const commitments: Commitment[] = [
  { value: '100%', label: 'senior engineers, with no juniors or subcontractors on client work' },
  { value: '10+', label: 'years of engineering experience on average' },
  { value: '<48h', label: 'to the first working commit' },
  { value: '8h+', label: 'of overlap with your U.S. workday, every day' },
];

export const questions: Question[] = [
  {
    question: 'Where are your engineers, and what hours do they work?',
    answer:
      'Our pods are based in Latin America and align with U.S. business hours, with more than eight hours of overlap every day. You get answers in real time, not the next morning.',
  },
  {
    question: 'Who will actually work on my project?',
    answer:
      "Senior engineers only. We don't put juniors or subcontractors on client work, and our engineers average more than ten years of experience.",
  },
  {
    question: 'How soon can you start?',
    answer:
      'You see a first working commit in under 48 hours. We start shipping in the first sprint instead of spending weeks on onboarding.',
  },
  {
    question: 'What kind of work do you take on?',
    answer:
      'Modern data platforms, backend APIs, frontend applications, analytics pipelines, and AI-ready workflows, either as a new system or alongside the one you already run.',
  },
  {
    question: 'Can you work in regulated industries?',
    answer:
      'Yes. We launched a HIPAA-compliant patient portal for a healthcare network, and we design systems for PCI-DSS and SOC 2 environments.',
  },
  {
    question: 'What happens after I contact you?',
    answer:
      "We reply within one business day. Most engagements begin with a 45-minute architecture review at no cost, where we look at your system and tell you whether we're the right fit.",
  },
];
