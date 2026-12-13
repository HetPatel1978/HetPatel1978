// Single source for identity, links and navigation (SPEC.md › Content Model).
// Never add a phone number here.

export const site = {
  name: 'Het A Patel',
  shortName: 'het.patel',
  role: 'AI/ML Engineer',
  focus: 'agents, LLM systems, computer vision',
  availability: 'Open to full-time AI/ML Engineer roles from January 2027',
  url: 'https://hetapatel.com',
  email: 'hetp2030@gmail.com',
  resume: '/resume.pdf',
  links: {
    github: 'https://github.com/HetPatel1978',
    linkedin: 'https://www.linkedin.com/in/hetpatel093',
    medium: 'https://medium.com/@hetp2030',
  },
} as const;

export interface NavItem {
  href: string;
  label: string;
}

export const nav: readonly NavItem[] = [
  { href: '/', label: 'home' },
  { href: '/about', label: 'about' },
  { href: '/experience', label: 'experience' },
  { href: '/projects', label: 'projects' },
  { href: '/research', label: 'research' },
  { href: '/writing', label: 'writing' },
  { href: '/contact', label: 'contact' },
];

/** True when `href` is the current page. Treats `/about` and `/about/` the same. */
export function isCurrent(href: string, pathname: string): boolean {
  const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);
  return norm(href) === norm(pathname);
}
