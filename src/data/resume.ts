// Single source of truth for all resume data.
// Imported by: Experience.tsx, Education.tsx, Skills.tsx, resume.astro, and
// the build-time PDF at /assets/resume.pdf (lib/resumePdf.tsx), so the page
// and the download can never disagree.

// Header and summary shared by /resume and the PDF.
export const resumeProfile = {
  title: 'Software Engineer',
  summary:
    'Software Engineer with expertise in Python, FastAPI, and backend systems. Contributing to the ' +
    'Galaxy Project at the University of Freiburg. Background in Mechatronics from Deggendorf Institute of Technology. ' +
    'Passionate about clean code, open-source, and building reliable systems.',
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
    description: [
      'Galaxy Europe team: backend and infrastructure for usegalaxy.eu, a free, publicly funded research platform (de.NBI, ELIXIR).',
      'Brought AI tools to usegalaxy.eu (ChatGPT, FLUX, WhisperX, LLM Hub, a RAG retriever) and keep the hosted models up to date.',
      'Added credential and secret handling for Galaxy tools; built automation that keeps tools in sync with upstream.',
      'Cleaned up CI with GitHub Actions; open-source contributions across 10+ repositories (FastAPI, Pydantic).',
    ],
  },
  {
    role: "Master's Thesis & Student Assistant (Software)",
    company: 'Fraunhofer IIS',
    location: 'Deggendorf, Germany',
    period: 'Feb 2023 – Feb 2024',
    dateStart: '2023-02',
    dateEnd: '2024-02',
    description: [
      'Developed automatic CT scan system using Python and ROS for industrial metrology.',
      'Engineered automated control systems for metrology hardware.',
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
      'Designed IoT and embedded systems projects.',
      'Authored technical content on IoT and embedded systems topics.',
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
      'Websites (PHP, JavaScript, WordPress) and hybrid Android apps (Cordova).',
      'Arduino and Raspberry Pi devices: heart rate monitor, GPS tracker, and smart home systems.',
      'End-to-end hardware/software solutions for clients.',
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
