// Single source of truth for all resume data.
// Imported by: Experience.tsx, Education.tsx, Skills.tsx, resume.astro, and
// the build-time PDF at /assets/resume.pdf (lib/resumePdf.tsx), so the page
// and the download never disagree on a fact. The PDF is a one-page selection:
// it groups the home page's skill categories, shows three publications and
// adds the openSource picks, while /resume shows everything.

// Header and summary shared by /resume and the PDF.
// Every figure here is checked against a public source; keep it that way.
// - 93.3M jobs: "Jobs by Server (2025)", galaxyproject.org/news/2025-12-22-galaxy-2025-year-in-review/
// - 400+ PRs / 45 repos: GitHub search `is:pr author:arash77 is:merged is:public -user:arash77`
//   (442 PRs in 45 repositories on 2026-12-01; both only grow).
export const resumeProfile = {
  title: 'Software Engineer',
  // Under the name on the PDF; same wording as the home page hero.
  headline: 'Software Engineer · Backend, Infrastructure & AI Tools',
  summary:
    'Software engineer on the Galaxy Europe team at the University of Freiburg, building backend services, ' +
    'infrastructure and AI tooling for usegalaxy.eu, the busiest public Galaxy server (93M+ jobs in 2025). ' +
    'Works mainly in Python (FastAPI, Pydantic), Docker and GitHub Actions; 400+ merged pull requests across 45+ ' +
    'open-source repositories.',
  orcid: 'https://orcid.org/0009-0006-2228-8123',
};

export interface ExperienceItem {
  role: string;
  company: string;
  location: string;
  period: string;
  dateStart: string; // ISO 8601 for <time datetime="">
  dateEnd: string | null; // null = present
  current?: boolean;
  /** Team or department, shown after the company on the PDF. */
  team?: string;
  description: string[];
}

export const experiences: ExperienceItem[] = [
  {
    role: 'Software Engineer',
    company: 'University of Freiburg',
    location: 'Freiburg, Germany',
    period: 'Apr 2024 – Present',
    dateStart: '2024-04',
    dateEnd: null,
    current: true,
    team: 'Galaxy Europe',
    description: [
      'Develop backend services and infrastructure for usegalaxy.eu, the busiest public Galaxy server (93M+ jobs in 2025).',
      'Brought five AI tools to usegalaxy.eu (ChatGPT, FLUX, WhisperX, LLM Hub and a RAG retriever) and keep the hosted models current; gave a 2025 talk on serving locally hosted LLMs with Galaxy.',
      'Added credential and secret handling for Galaxy tools and automated syncing of installed tools with upstream.',
      'Hardened GitHub Actions pipelines against untrusted pull requests with least-privilege tokens and isolated jobs.',
    ],
  },
  {
    role: "Master's Thesis & Student Assistant (Software)",
    company: 'Fraunhofer IIS',
    location: 'Deggendorf, Germany',
    period: 'Feb 2023 – Feb 2024',
    dateStart: '2023-02',
    dateEnd: '2024-02',
    team: 'Application Center CT in Metrology',
    description: [
      "Built an automatic CT scanning system in Python and ROS for industrial metrology as a master's thesis, including control of the metrology hardware, then continued on it as a student assistant.",
    ],
  },
  {
    role: 'Working Student – IoT & Embedded Systems',
    company: 'Daneshjookit & DigiSpark',
    location: 'Remote',
    period: 'Oct 2017 – Jan 2021',
    dateStart: '2017-10',
    dateEnd: '2021-01',
    description: [
      'Designed IoT and embedded-systems projects and wrote technical articles on them for digispark.ir.',
    ],
  },
  {
    role: 'Freelance Developer',
    company: 'Freelance',
    location: 'Remote',
    period: 'Jan 2013 – Sep 2017',
    dateStart: '2013-01',
    dateEnd: '2017-09',
    description: [
      'Built websites (PHP, JavaScript, WordPress), Cordova Android apps and Arduino and Raspberry Pi devices for clients.',
    ],
  },
];

// ─────────────────────────────────────────────────────────────

export interface EducationItem {
  degree: string;
  field: string;
  institution: string;
  location: string;
  period: string;
  dateStart: string;
  dateEnd: string;
  note?: string;
  description?: string;
}

export const education: EducationItem[] = [
  {
    degree: 'Master of Engineering',
    field: 'Mechatronic and Cyber-Physical Systems',
    institution: 'Deggendorf Institute of Technology',
    location: 'Deggendorf, Germany',
    period: 'Oct 2021 – Mar 2024',
    dateStart: '2021-10',
    dateEnd: '2024-03',
    note: 'Thesis: Automatic CT Scan System with ROS & Python',
    description:
      'Focused on robotics, embedded systems, and industrial automation. Thesis on automatic CT scan system using ROS and Python for Fraunhofer.',
  },
  {
    degree: 'Bachelor of Science',
    field: 'Mechanical Engineering',
    institution: 'University of Kashan',
    location: 'Kashan, Iran',
    period: 'Sep 2016 – Feb 2021',
    dateStart: '2016-09',
    dateEnd: '2021-02',
    description:
      'Strong foundation in engineering principles, CAD/CAM, thermodynamics, and manufacturing processes.',
  },
];

// ─────────────────────────────────────────────────────────────

export interface SkillCategory {
  title: string;
  color: 'default' | 'secondary' | 'amber' | 'rose' | 'indigo' | 'violet';
  skills: string[];
}

export const skillCategories: SkillCategory[] = [
  {
    title: 'Programming Languages',
    color: 'default',
    skills: ['Python', 'C/C++', 'JavaScript', 'TypeScript', 'Bash'],
  },
  {
    title: 'Backend Frameworks',
    color: 'secondary',
    skills: ['FastAPI', 'Pydantic', 'REST API Design', 'ROS'],
  },
  {
    title: 'Databases & Caching',
    color: 'amber',
    skills: ['PostgreSQL', 'MongoDB', 'SQLite', 'Redis'],
  },
  {
    title: 'Infrastructure & DevOps',
    color: 'rose',
    skills: ['Docker', 'GitHub Actions', 'Linux'],
  },
  {
    title: 'Testing & Tooling',
    color: 'indigo',
    skills: ['PyTest', 'Playwright', 'Selenium', 'MyPy', 'Git'],
  },
  {
    title: 'Core Domains',
    color: 'violet',
    skills: ['AI/LLM Tooling', 'IoT & Embedded Systems', 'Bioinformatics', 'Image Processing'],
  },
];

// ─────────────────────────────────────────────────────────────
// Resume sidebar: tiered skills replacing the animated progress bars (C1).
// Tiers communicate real signal without fake percentages.

export interface SkillTier {
  tier: string;
  skills: string[];
}

export const resumeSkillTiers: SkillTier[] = [
  {
    tier: 'Primary',
    skills: ['Python', 'FastAPI', 'Pydantic', 'Docker', 'GitHub Actions', 'PostgreSQL', 'Git'],
  },
  {
    tier: 'Working Knowledge',
    skills: ['TypeScript', 'JavaScript', 'MongoDB', 'Redis', 'PyTest', 'Linux', 'OpenAI API', 'ROS'],
  },
  {
    tier: 'Familiar',
    skills: ['C/C++', 'SQLite', 'Playwright', 'Selenium', 'MyPy'],
  },
];

// ─────────────────────────────────────────────────────────────

type CefrLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';

export interface Language {
  name: string;
  cefr: CefrLevel;
  label: string;
}

export const languages: Language[] = [
  { name: 'Persian', cefr: 'C2', label: 'Native' },
  { name: 'English', cefr: 'C1', label: 'Professional' },
  { name: 'German', cefr: 'B1', label: 'Intermediate' },
];

// ─────────────────────────────────────────────────────────────

import conferencesData from './conferences.json';

interface Doi {
  label: string;
  href: string;
}

export interface Conference {
  title: string;
  year: string;
  types: string[];
  dois: Doi[];
  contributors: string[];
}

export const conferences: Conference[] = conferencesData as Conference[];

// Shortens long author lists while keeping the site owner visible:
// "A; B; C; et al." or "A; B; ...; Arash Kadkhodaei; et al.".
export const isSiteOwner = (name: string) => name.toLowerCase().includes('arash kadkhodaei');

export function formatContributors(contributors: string[]): string[] {
  if (contributors.length <= 5) return contributors;
  const userIndex = contributors.findIndex(isSiteOwner);
  if (userIndex >= 3) {
    return [...contributors.slice(0, 2), '...', contributors[userIndex], 'et al.'];
  }
  return [...contributors.slice(0, 3), 'et al.'];
}

// ─────────────────────────────────────────────────────────────
// Selected open-source work for the PDF (the full list is /projects).
// Counts are merged PRs by arash77 per repository on 2026-12-01.

export interface OpenSourceItem {
  name: string;
  url: string;
  description: string;
}

export const openSource: OpenSourceItem[] = [
  {
    name: 'Galaxy Social',
    url: 'https://github.com/usegalaxy-eu/galaxy-social',
    description:
      'Built the Galaxy community\'s pull-request-driven publishing tool for Mastodon, Bluesky, LinkedIn and Matrix (75+ merged PRs).',
  },
  {
    name: 'ERGA EAR bot',
    url: 'https://github.com/ERGA-consortium/EARs',
    description:
      'Automated the review of genome assembly reports for the European Reference Genome Atlas: PDF parsing, reviewer assignment and Slack alerts (50+ merged PRs).',
  },
];

// The rest of the selection, as one line.
export const openSourceAlso =
  'Galaxy (48+ PRs), the Galaxy tool-review bot, planemo, gxformat2, the Galaxy Training Material, PyGithub, CCXT and conda-forge';
