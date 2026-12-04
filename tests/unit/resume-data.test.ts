import { describe, it, expect } from 'vitest';
import {
  experiences,
  education,
  skillCategories,
  resumeSkillTiers,
  conferences,
  isSoftwareOnly,
  skillNamesDe,
} from '@/data/resume';
import talkDetails from '@/data/talk-details.json';

describe('experiences', () => {
  it('is non-empty', () => {
    expect(experiences.length).toBeGreaterThan(0);
  });

  it('each entry has role, company, and dateStart', () => {
    for (const exp of experiences) {
      expect(exp.role).toBeTruthy();
      expect(exp.company).toBeTruthy();
      expect(exp.dateStart).toBeTruthy();
    }
  });

  it('has at least one current position (dateEnd is null)', () => {
    const current = experiences.filter((e) => e.dateEnd === null || e.dateEnd === undefined);
    expect(current.length).toBeGreaterThan(0);
  });
});

describe('education', () => {
  it('is non-empty', () => {
    expect(education.length).toBeGreaterThan(0);
  });

  it('each entry has dateStart and dateEnd', () => {
    for (const edu of education) {
      expect(edu.dateStart).toBeTruthy();
      expect(edu.dateEnd).toBeTruthy();
    }
  });

  it('each entry has degree and institution', () => {
    for (const edu of education) {
      expect(edu.degree).toBeTruthy();
      expect(edu.institution).toBeTruthy();
    }
  });
});

describe('skillCategories', () => {
  it('has 5 or more categories', () => {
    expect(skillCategories.length).toBeGreaterThanOrEqual(5);
  });

  it('each category has a title and non-empty skills array', () => {
    for (const cat of skillCategories) {
      expect(cat.title).toBeTruthy();
      expect(cat.skills.length).toBeGreaterThan(0);
    }
  });
});

describe('conferences', () => {
  it('is non-empty', () => {
    expect(conferences.length).toBeGreaterThan(0);
  });

  it('each conference has a valid DOI URL', () => {
    for (const conf of conferences) {
      for (const doi of conf.dois) {
        expect(() => new URL(doi.href)).not.toThrow();
        expect(doi.href).toMatch(/^https?:\/\//);
      }
    }
  });

  it('isSoftwareOnly separates release archives from publications', () => {
    const entry = (types: string[]) => ({ title: 't', year: '2026', types, dois: [], contributors: [] });
    expect(isSoftwareOnly(entry(['Software']))).toBe(true);
    expect(isSoftwareOnly(entry(['Paper']))).toBe(false);
    expect(isSoftwareOnly(entry(['Software', 'Presentation']))).toBe(false);
  });

  it('each conference has a title and year', () => {
    for (const conf of conferences) {
      expect(conf.title).toBeTruthy();
      expect(conf.year).toBeTruthy();
    }
  });
});

describe('talk details', () => {
  // An ORCID title change would otherwise drop the talk details and video without notice.
  it('every detail matches a talk by title', () => {
    const withDetails = conferences.filter((c) => c.event || c.video);
    expect(withDetails).toHaveLength(talkDetails.details.length + talkDetails.extra.length);
  });

  it('every video is an https link', () => {
    for (const c of conferences.filter((c) => c.video)) {
      expect(c.video).toMatch(/^https:\/\//);
    }
  });
});

describe('resumeSkillTiers', () => {
  it('has exactly 3 tiers', () => {
    expect(resumeSkillTiers).toHaveLength(3);
  });

  it('each tier has a name and non-empty skills', () => {
    for (const tier of resumeSkillTiers) {
      expect(tier.tier).toBeTruthy();
      expect(tier.skills.length).toBeGreaterThan(0);
    }
  });
});

describe('German resume text (de fields)', () => {
  it('has one German bullet per English bullet for each experience', () => {
    for (const exp of experiences) {
      expect(exp.de.description, `${exp.company} ${exp.dateStart}`).toHaveLength(exp.description.length);
      expect(exp.de.role).toBeTruthy();
      // An English team name with no German one would leak into the German PDF.
      if (exp.team) expect(exp.de.team, `${exp.company}: de.team`).toBeTruthy();
    }
  });

  it('has no stale keys in skillNamesDe', () => {
    const all = new Set(skillCategories.flatMap((c) => c.skills));
    for (const name of Object.keys(skillNamesDe)) expect(all, name).toContain(name);
  });

  it('names every degree field and institution in German', () => {
    for (const edu of education) {
      expect(edu.de.field).toBeTruthy();
      expect(edu.de.institution).toBeTruthy();
    }
  });
});
