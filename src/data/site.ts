// Single source for identity, links and navigation (SPEC.md › Content Model).
// Never add a phone number here.

export const site = {
  name: 'Het A Patel',
  shortName: 'het.patel',
  role: 'AI/ML Engineer',
  focus: 'agents, LLM systems, computer vision',
  availability: 'Open to full-time AI/ML Engineer roles from January 2027',
  lede: "M.S. in Artificial Intelligence at Penn State (Dec 2026). I build AI systems people can trust in high-stakes settings: explainable anti-money-laundering investigations, single-camera 3D motion analysis for Parkinson's disease, and multi-agent tools, end to end from model to API to interface.",
  url: 'https://hetapatel.com',
  email: 'hetp2030@gmail.com',
  resume: '/resume.pdf',
  links: {
    github: 'https://github.com/HetPatel1978',
    linkedin: 'https://www.linkedin.com/in/hetpatel093',
    medium: 'https://medium.com/@hetp2030',
  },
} as const;

export interface Education {
  school: string;
  location: string;
  degree: string;
  /** Graduation month, YYYY-MM. */
  end: string;
  detail: string;
}

export const education: readonly Education[] = [
  {
    school: 'The Pennsylvania State University',
    location: 'Greater Philadelphia, PA',
    degree: 'M.S. in Artificial Intelligence',
    end: '2026-12',
    detail: "GPA 3.90/4.00. Chancellor's Scholarship.",
  },
  {
    school: 'Indus University',
    location: 'Ahmedabad, India',
    degree: 'B.Tech in Information Technology',
    end: '2024-05',
    detail: 'GPA 3.80/4.00.',
  },
];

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

/**
 * True when `href` is the current page. With build.format 'file', Astro reports paths like
 * /projects.html and /index.html at build time, so those normalize to /projects and /.
 */
export function isCurrent(href: string, pathname: string): boolean {
  const norm = (p: string) =>
    p
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/(.)\/+$/, '$1') || '/';
  return norm(href) === norm(pathname);
}
