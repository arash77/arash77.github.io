// The downloadable resumes, rendered at build time from the same data as
// /resume: English at /assets/resume.pdf and German at /assets/lebenslauf.pdf
// (see src/pages/assets/). Facts live in src/data/resume.ts (German text in
// its `de` fields) and conferences.json, updated monthly from ORCID; this
// file only selects and lays them out, plus the labels in `ui` below.
//
// Design rules, from recruiter eye-tracking and ATS parsing guidance:
// - One column of real text. Rows only ever pair a left text with a
//   right-aligned date or place, which parsers read in order.
// - No letter-spacing or small caps: they break text extraction ("ENGiNEER").
// - Job title first and bold, then company, then dates on the same line --
//   titles, companies and dates are what a recruiter's first pass reads.
// - Skills as "Category: a, b, c" with no self-rated levels.
// - One A4 page; publications and open source are a short selection that
//   links to the full record.
// - Nothing important in the footer: ATS parsers drop footers.
//
// Never a phone number, photo or home address: this file is public.
import { resolve } from 'path';
import { Document, Font, Link, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import {
  conferences,
  education,
  experiences,
  languages,
  openSource,
  openSourceAlso,
  openSourceAlsoDe,
  resumeProfile,
  skillCategories,
  skillNamesDe,
} from '@/data/resume';
import { SITE } from '@/lib/utils';

Font.register({
  family: 'Inter',
  fonts: [
    { src: resolve('src/assets/fonts/Inter-Regular.otf'), fontWeight: 400 },
    { src: resolve('src/assets/fonts/Inter-SemiBold.otf'), fontWeight: 600 },
  ],
});
// No hyphenation: a split "usegalaxy.eu" or DOI reads as a typo.
Font.registerHyphenationCallback((word) => [word]);

const ink = '#111827';
const body = '#374151';
const muted = '#6b7280';
const accent = '#0f766e'; // the site's teal, dark enough for print
const rule = '#d1d5db';

// Line height goes on each wrapping Text as an absolute "NNpt" string. In
// @react-pdf/renderer 4.9 a unitless multiplier is misapplied (1.35 roughly
// doubles the gap), and any lineHeight on the Page silently drops the
// render-prop page number in the footer.
const lh = (fontSize: number) => `${(fontSize * 1.34).toFixed(1)}pt`;

const s = StyleSheet.create({
  page: { fontFamily: 'Inter', fontSize: 8.8, color: body, paddingTop: 30, paddingBottom: 34, paddingHorizontal: 44 },

  header: { paddingBottom: 8, borderBottomWidth: 1.5, borderBottomColor: accent, marginBottom: 2 },
  name: { fontSize: 22, fontWeight: 600, color: ink, lineHeight: '26pt' },
  headline: { fontSize: 10.5, color: accent, marginTop: 2, lineHeight: lh(10.5) },
  contacts: { fontSize: 8.5, color: muted, marginTop: 5, lineHeight: lh(8.5) },
  contactLink: { color: muted, textDecoration: 'none' },

  section: { marginTop: 8 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 5 },
  sectionMark: { width: 3, height: 10, backgroundColor: accent, marginRight: 6 },
  sectionTitle: { fontSize: 11, fontWeight: 600, color: ink },
  sectionRule: { flexGrow: 1, height: 0.6, backgroundColor: rule, marginLeft: 8 },

  paragraph: { lineHeight: lh(9) },

  skillRow: { flexDirection: 'row', marginBottom: 1.5 },
  skillLabel: { width: 122, fontWeight: 600, color: ink, lineHeight: lh(9) },
  skillValue: { flex: 1, lineHeight: lh(9) },

  entry: { marginBottom: 6 },
  row: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { flex: 1, paddingRight: 10, fontSize: 10, fontWeight: 600, color: ink, lineHeight: lh(10) },
  orgInline: { fontSize: 8.8, fontWeight: 400, color: accent },
  org: { flex: 1, paddingRight: 10, color: accent, lineHeight: lh(9) },
  date: { fontSize: 8.5, color: ink, lineHeight: lh(10) },
  place: { fontSize: 8.5, color: muted, lineHeight: lh(9) },
  bullet: { flexDirection: 'row', marginTop: 2 },
  bulletDot: { width: 9, color: accent, lineHeight: lh(9) },
  bulletText: { flex: 1, lineHeight: lh(9) },

  item: { marginBottom: 3, lineHeight: lh(9) },
  itemName: { fontWeight: 600, color: ink },
  link: { color: accent, textDecoration: 'none' },
  more: { marginTop: 1, fontSize: 8.5, color: muted, lineHeight: lh(8.5) },

  footerLeft: { position: 'absolute', bottom: 20, left: 44, fontSize: 7.5, color: muted },
  footerRight: { position: 'absolute', bottom: 20, right: 44, width: 60, textAlign: 'right', fontSize: 7.5, color: muted },
});

export type ResumeLang = 'en' | 'de';

// Section labels and the few phrases not in resume.ts. German headings follow
// the usual German CV (Lebenslauf) names, so a German ATS maps them too.
const ui = {
  en: {
    docTitle: 'Resume',
    summary: 'Summary',
    skills: 'Skills',
    spoken: 'Spoken Languages',
    experience: 'Experience',
    openSource: 'Open Source',
    alsoMerged: 'Also merged to',
    allProjects: 'All projects',
    education: 'Education',
    publications: 'Publications & Presentations',
    fullList: 'Full list on ORCID',
    coAuthor: 'co-author',
    present: 'Present',
    generated: 'Generated',
    location: SITE.location,
    pubTypes: {} as Record<string, string>,
  },
  de: {
    docTitle: 'Lebenslauf',
    summary: 'Profil',
    skills: 'Kenntnisse',
    spoken: 'Sprachen',
    experience: 'Berufserfahrung',
    openSource: 'Open Source',
    alsoMerged: 'Weitere Beiträge zu',
    allProjects: 'Alle Projekte',
    education: 'Ausbildung',
    publications: 'Publikationen & Vorträge',
    fullList: 'Vollständige Liste auf ORCID',
    coAuthor: 'mit Koautoren',
    present: 'heute',
    generated: 'Stand:',
    location: SITE.location.replace('Germany', 'Deutschland'),
    pubTypes: { Paper: 'Fachartikel', Presentation: 'Vortrag', Poster: 'Poster' } as Record<string, string>,
  },
};

// German CVs date entries as MM/YYYY ("04/2024 – heute"), built from the ISO
// dates so they can never disagree with the English period.
const monthYear = (iso: string) => `${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
const periodDe = (start: string, end: string | null) =>
  `${monthYear(start)} – ${end ? monthYear(end) : ui.de.present}`;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      {/* minPresenceAhead keeps a heading from being stranded at a page foot. */}
      <View style={s.sectionHead} wrap={false} minPresenceAhead={60}>
        <View style={s.sectionMark} />
        <Text style={s.sectionTitle}>{title}</Text>
        <View style={s.sectionRule} />
      </View>
      {children}
    </View>
  );
}

/** Role or degree with its date, then organisation with its place. */
function EntryHead({ title, date, org, place }: { title: string; date: string; org: string; place: string }) {
  return (
    <>
      <View style={s.row}>
        <Text style={s.title}>{title}</Text>
        <Text style={s.date}>{date}</Text>
      </View>
      <View style={s.row}>
        <Text style={s.org}>{org}</Text>
        <Text style={s.place}>{place}</Text>
      </View>
    </>
  );
}

// The home page's six skill categories, merged pairwise so the PDF spends
// four lines on them. A category not listed here (renamed or new) gets a row
// of its own, under its English title, rather than failing the build or
// dropping out -- add it here to give it a German label.
const skillGroups: { label: Record<ResumeLang, string>; from: string[] }[] = [
  { label: { en: 'Languages & Frameworks', de: 'Programmierung' }, from: ['Programming Languages', 'Backend Frameworks'] },
  { label: { en: 'Data & Infrastructure', de: 'Daten & Infrastruktur' }, from: ['Databases & Caching', 'Infrastructure & DevOps'] },
  { label: { en: 'Testing & Tooling', de: 'Testing & Tooling' }, from: ['Testing & Tooling'] },
  { label: { en: 'Domains', de: 'Fachgebiete' }, from: ['Core Domains'] },
];
const groupedSkills = (lang: ResumeLang) =>
  [
    ...skillGroups.map(({ label, from }) => ({
      label: label[lang],
      skills: from.flatMap((title) => skillCategories.find((c) => c.title === title)?.skills ?? []),
    })),
    ...skillCategories
      .filter((c) => !skillGroups.some((g) => g.from.includes(c.title)))
      .map((c) => ({ label: c.title, skills: c.skills })),
  ]
    .filter((g) => g.skills.length > 0)
    .map((g) => ({ ...g, skills: lang === 'de' ? g.skills.map((n) => skillNamesDe[n] ?? n) : g.skills }));

// Standard abbreviations keep each degree on one line.
const degreeShort: Record<string, string> = {
  'Master of Engineering': 'M.Eng.',
  'Bachelor of Science': 'B.Sc.',
};

const bareUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

// Papers before talks before posters, newest first within each (conferences.json
// is already newest first and sort is stable), so new talks never push the
// peer-reviewed paper out. Software releases are left to ORCID.
const typeRank = (types: string[]) =>
  Math.min(...types.map((t) => ({ Paper: 0, Presentation: 1, Poster: 2 })[t] ?? 3));
const selectedPublications = conferences
  .filter((c) => !c.types.every((t) => t === 'Software'))
  .sort((a, b) => typeRank(a.types) - typeRank(b.types))
  .slice(0, 3);

function ResumeDocument({ lang, generatedOn }: { lang: ResumeLang; generatedOn: Date }) {
  const t = ui[lang];
  const de = lang === 'de';
  const profile = de ? resumeProfile.de : resumeProfile;
  const jobs = experiences.map((exp) => {
    // One German bullet per English bullet, or the build fails -- both PDFs,
    // since they render from the same list: a missing translation must not
    // quietly ship a shorter German resume.
    if (exp.de.description.length !== exp.description.length) {
      throw new Error(`resume.ts: ${exp.company} (${exp.dateStart}) has ${exp.description.length} English bullets but ${exp.de.description.length} German`);
    }
    const company = de ? (exp.de.company ?? exp.company) : exp.company;
    const team = de ? (exp.de.team ?? exp.team) : exp.team;
    return {
      key: `${exp.company}-${exp.dateStart}`,
      title: de ? exp.de.role : exp.role,
      date: de ? periodDe(exp.dateStart, exp.dateEnd) : exp.period,
      org: team ? `${company} · ${team}` : company,
      place: de ? exp.de.location : exp.location,
      bullets: de ? exp.de.description : exp.description,
    };
  });
  const locale = de ? 'de-DE' : 'en-US';

  const contacts: { label: string; href?: string }[] = [
    { label: t.location },
    { label: SITE.email, href: `mailto:${SITE.email}` },
    { label: bareUrl(SITE.url), href: SITE.url },
    { label: bareUrl(SITE.github), href: SITE.github },
    { label: bareUrl(SITE.linkedin), href: SITE.linkedin },
  ];

  return (
    <Document
      title={`${SITE.name} – ${t.docTitle}`}
      author={SITE.name}
      subject={profile.headline}
      keywords={groupedSkills(lang).flatMap((g) => g.skills).join(', ')}
      creator={SITE.url}
      producer={SITE.url}
      language={lang}
    >
      <Page size="A4" style={s.page}>
        <Text style={s.footerLeft} fixed>
          {t.generated} {generatedOn.toLocaleDateString(locale, { month: 'long', year: 'numeric', timeZone: 'UTC' })}
          {'  ·  '}
          {bareUrl(SITE.url)}/resume
        </Text>
        <Text
          style={s.footerRight}
          fixed
          render={({ pageNumber, totalPages }) => (totalPages > 1 ? `${pageNumber} / ${totalPages}` : '')}
        />

        <View style={s.header}>
          <Text style={s.name}>{SITE.name}</Text>
          <Text style={s.headline}>{profile.headline}</Text>
          <Text style={s.contacts}>
            {contacts.map((c, i) => (
              <Text key={c.label}>
                {i > 0 ? '  ·  ' : ''}
                {c.href ? <Link src={c.href} style={s.contactLink}>{c.label}</Link> : c.label}
              </Text>
            ))}
          </Text>
        </View>

        <Section title={t.summary}>
          <Text style={s.paragraph}>{profile.summary}</Text>
        </Section>

        <Section title={t.skills}>
          {groupedSkills(lang).map(({ label, skills }) => (
            <View key={label} style={s.skillRow}>
              <Text style={s.skillLabel}>{label}</Text>
              <Text style={s.skillValue}>{skills.join(', ')}</Text>
            </View>
          ))}
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>{t.spoken}</Text>
            <Text style={s.skillValue}>
              {languages.map((l) => (de ? `${l.de.name} (${l.de.label}, ${l.cefr})` : `${l.name} (${l.label}, ${l.cefr})`)).join(', ')}
            </Text>
          </View>
        </Section>

        <Section title={t.experience}>
          {jobs.map((job) => (
            <View key={job.key} style={s.entry} wrap={false}>
              <EntryHead title={job.title} date={job.date} org={job.org} place={job.place} />
              {job.bullets.map((item) => (
                <View key={item} style={s.bullet}>
                  <Text style={s.bulletDot}>•</Text>
                  <Text style={s.bulletText}>{item}</Text>
                </View>
              ))}
            </View>
          ))}
        </Section>

        <Section title={t.openSource}>
          {openSource.map((p) => (
            <Text key={p.name} style={s.item}>
              <Link src={p.url} style={[s.link, s.itemName]}>{p.name}</Link>
              {': '}
              {de ? p.descriptionDe : p.description}
            </Text>
          ))}
          <Text style={s.item}>
            <Text style={s.itemName}>{t.alsoMerged}</Text>
            {': '}
            {de ? openSourceAlsoDe : openSourceAlso}. {t.allProjects}:{' '}
            <Link src={`${SITE.url}/projects/`} style={s.link}>{bareUrl(SITE.url)}/projects</Link>
          </Text>
        </Section>

        <Section title={t.education}>
          {education.map((edu) => (
            <View key={edu.institution} style={s.entry} wrap={false}>
              {/* One line per degree: the institution sits on the title row. */}
              <View style={s.row}>
                <Text style={s.title}>
                  {degreeShort[edu.degree] ?? edu.degree}
                  {de ? ` ${edu.de.field}` : ` in ${edu.field}`}
                  <Text style={s.orgInline}>{'  ·  '}{de ? edu.de.institution : edu.institution}</Text>
                </Text>
                <Text style={s.date}>{de ? periodDe(edu.dateStart, edu.dateEnd) : edu.period}</Text>
              </View>
            </View>
          ))}
        </Section>

        {selectedPublications.length > 0 && (
          <Section title={t.publications}>
            {selectedPublications.map((pub) => (
              <Text key={pub.title} style={s.item}>
                {/* The title links to the DOI: a printed DOI wraps badly and adds a line. */}
                {pub.dois[0] ? (
                  <Link src={pub.dois[0].href} style={[s.link, s.itemName]}>{pub.title}</Link>
                ) : (
                  <Text style={s.itemName}>{pub.title}</Text>
                )}
                {' · '}
                {pub.types.map((type) => t.pubTypes[type] ?? type).join(' & ')}
                {/^\d{4}$/.test(pub.year) ? `, ${pub.year}` : ''}
                {pub.contributors.length > 1 ? `, ${t.coAuthor}` : ''}
              </Text>
            ))}
            <Text style={s.more}>
              {t.fullList}: <Link src={resumeProfile.orcid} style={s.link}>{bareUrl(resumeProfile.orcid)}</Link>
            </Text>
          </Section>
        )}
      </Page>
    </Document>
  );
}

export function renderResumePdf(lang: ResumeLang = 'en', generatedOn = new Date()): Promise<Buffer> {
  return renderToBuffer(<ResumeDocument lang={lang} generatedOn={generatedOn} />);
}
