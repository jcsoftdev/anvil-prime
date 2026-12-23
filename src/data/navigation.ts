import { industries } from './industries';
import { services } from './services';

export interface NavChild {
  label: string;
  href: string;
  description: string;
}

export interface NavLink {
  label: string;
  href: string;
  overviewLabel?: string;
  children?: NavChild[];
}

export const navLinks: NavLink[] = [
  {
    label: 'Services',
    href: '/services',
    overviewLabel: 'All services',
    children: services.map(({ slug, name, tagline }) => ({
      label: name,
      href: `/services/${slug}`,
      description: tagline,
    })),
  },
  {
    label: 'Industries',
    href: '/industries',
    overviewLabel: 'All industries',
    children: industries.map(({ slug, name, description }) => ({
      label: name,
      href: `/industries/${slug}`,
      description,
    })),
  },
  { label: 'Case studies', href: '/case-studies' },
  { label: 'Insights', href: '/insights' },
  { label: 'About', href: '/about' },
  { label: 'Careers', href: '/careers' },
];

export const ctaLink = { label: 'Book a review', href: '/contact' };
