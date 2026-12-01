// The downloadable resume (/assets/resume.pdf), rendered at build time from
// the same data as /resume -- see src/pages/assets/resume.pdf.ts. Nothing here
// holds CV text of its own: edit src/data/resume.ts (or let the monthly ORCID
// job update conferences.json) and the next build ships a matching PDF.
//
// Never a phone number or home address: this file is public.
import { resolve } from 'path';
import { Document, Font, Link, Page, StyleSheet, Text, View, renderToBuffer } from '@react-pdf/renderer';
import {
  conferences,
  education,
  experiences,
  formatContributors,
  isSiteOwner,
  languages,
  resumeProfile,
  resumeSkillTiers,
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

const ink = '#131a28';
const accent = '#0f766e'; // the site's teal, dark enough for print
const muted = '#4b5563';
const faint = '#8a94a3';
const rule = '#d6dde4';

// Line height goes on each wrapping Text as an absolute "NNpt" string. In
// @react-pdf/renderer 4.9 a unitless multiplier is misapplied (1.35 roughly
// doubles the gap), and any lineHeight on the Page silently drops the
// render-prop page number in the footer.
const lh = (fontSize: number) => `${(fontSize * 1.35).toFixed(1)}pt`;

const s = StyleSheet.create({
  page: { fontFamily: 'Inter', fontSize: 9, color: ink, paddingTop: 34, paddingBottom: 46, paddingHorizontal: 44 },
  header: { alignItems: 'center', marginBottom: 6 },
  name: { fontSize: 26, letterSpacing: 0.5, lineHeight: '30pt' },
  nameFirst: { fontWeight: 400, color: muted },
  nameLast: { fontWeight: 600 },
  position: { fontSize: 8.5, color: accent, letterSpacing: 1.2, marginTop: 3, textTransform: 'uppercase' },
  contacts: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 6, fontSize: 8.5, color: muted },
  contactSep: { color: rule, marginHorizontal: 6 },
  link: { color: muted, textDecoration: 'none' },
  section: { marginTop: 12 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  sectionTitle: { fontSize: 12, fontWeight: 600, color: ink },
  sectionRule: { flexGrow: 1, height: 0.8, backgroundColor: rule, marginLeft: 8, marginTop: 2 },
  paragraph: { lineHeight: lh(9), color: muted, textAlign: 'justify' },
  skillRow: { flexDirection: 'row', marginBottom: 2.5 },
  skillLabel: { lineHeight: lh(9), width: 112, fontWeight: 600, textAlign: 'right', paddingRight: 10 },
  skillValue: { lineHeight: lh(9), flex: 1, color: muted },
  entry: { marginBottom: 8 },
  entryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  entryTitle: { lineHeight: lh(10), fontWeight: 600, fontSize: 10, flex: 1, paddingRight: 8 },
  entryRight: { lineHeight: lh(10), fontSize: 8.5, color: faint, textAlign: 'right' },
  entrySub: { lineHeight: lh(8.5), fontSize: 8, color: accent, letterSpacing: 0.6, textTransform: 'uppercase', flex: 1, paddingRight: 8 },
  bullet: { flexDirection: 'row', marginTop: 1.5, color: muted },
  bulletDot: { width: 10, color: accent },
  bulletText: { lineHeight: lh(9), flex: 1 },
  note: { lineHeight: lh(9), color: muted, marginTop: 1.5 },
  pub: { flexDirection: 'row', marginBottom: 5 },
  pubYear: { width: 34, color: faint, fontSize: 8.5 },
  pubBody: { flex: 1 },
  pubTitle: { lineHeight: lh(9), fontWeight: 600 },
  pubMeta: { lineHeight: lh(8.5), color: muted, fontSize: 8.5 },
  pubNote: { lineHeight: lh(8.5), fontSize: 8.5, color: muted, marginBottom: 5 },
  pubLink: { color: accent, fontSize: 8, textDecoration: 'none' },
  footerLeft: { position: 'absolute', bottom: 22, left: 44, fontSize: 7.5, color: faint },
  footerRight: { position: 'absolute', bottom: 22, right: 44, width: 60, textAlign: 'right', fontSize: 7.5, color: faint },
});

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={s.section}>
      {/* minPresenceAhead keeps a heading from being stranded at a page foot. */}
      <View style={s.sectionHead} minPresenceAhead={40}>
        <Text style={s.sectionTitle}>{title}</Text>
        <View style={s.sectionRule} />
      </View>
      {children}
    </View>
  );
}

function Bullets({ items }: { items: string[] }) {
  return (
    <>
      {items.map((item) => (
        <View key={item} style={s.bullet}>
          <Text style={s.bulletDot}>•</Text>
          <Text style={s.bulletText}>{item}</Text>
        </View>
      ))}
    </>
  );
}

const bareUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

function ResumeDocument({ generatedOn }: { generatedOn: Date }) {
  const [first, ...rest] = SITE.name.split(' ');
  const contacts = [
    { label: SITE.location },
    { label: SITE.email, href: `mailto:${SITE.email}` },
    { label: bareUrl(SITE.url), href: SITE.url },
    { label: bareUrl(SITE.github), href: SITE.github },
    { label: bareUrl(SITE.linkedin), href: SITE.linkedin },
  ];

  return (
    <Document
      title={`${SITE.name} – Resume`}
      author={SITE.name}
      subject={`${resumeProfile.title} resume`}
      creator={SITE.url}
      producer={SITE.url}
      language="en"
    >
      <Page size="A4" style={s.page}>
        <Text style={s.footerLeft} fixed>
          Generated {generatedOn.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })}
          {'  ·  '}
          {bareUrl(SITE.url)}/resume
        </Text>
        <Text style={s.footerRight} fixed render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
        <View style={s.header}>
          <Text style={s.name}>
            <Text style={s.nameFirst}>{first} </Text>
            <Text style={s.nameLast}>{rest.join(' ')}</Text>
          </Text>
          <Text style={s.position}>{resumeProfile.title}</Text>
          <View style={s.contacts}>
            {contacts.map((c, i) => (
              <View key={c.label} style={{ flexDirection: 'row' }}>
                {i > 0 && <Text style={s.contactSep}>|</Text>}
                {c.href ? <Link src={c.href} style={s.link}>{c.label}</Link> : <Text>{c.label}</Text>}
              </View>
            ))}
          </View>
        </View>

        <Section title="Summary">
          <Text style={s.paragraph}>{resumeProfile.summary}</Text>
        </Section>

        <Section title="Technical Skills">
          {resumeSkillTiers.map(({ tier, skills }) => (
            <View key={tier} style={s.skillRow}>
              <Text style={s.skillLabel}>{tier}</Text>
              <Text style={s.skillValue}>{skills.join(', ')}</Text>
            </View>
          ))}
          <View style={s.skillRow}>
            <Text style={s.skillLabel}>Languages</Text>
            <Text style={s.skillValue}>
              {languages.map((l) => `${l.name} (${l.cefr}, ${l.label})`).join(', ')}
            </Text>
          </View>
        </Section>

        <Section title="Experience">
          {experiences.map((exp) => (
            <View key={`${exp.company}-${exp.dateStart}`} style={s.entry} wrap={false}>
              <View style={s.entryTop}>
                <Text style={s.entryTitle}>{exp.company}</Text>
                <Text style={s.entryRight}>{exp.location}</Text>
              </View>
              <View style={s.entryTop}>
                <Text style={s.entrySub}>{exp.role}</Text>
                <Text style={s.entryRight}>{exp.period}</Text>
              </View>
              <Bullets items={exp.description} />
            </View>
          ))}
        </Section>

        <Section title="Education">
          {education.map((edu) => (
            <View key={edu.institution} style={s.entry} wrap={false}>
              <View style={s.entryTop}>
                <Text style={s.entryTitle}>{edu.institution}</Text>
                <Text style={s.entryRight}>{edu.location}</Text>
              </View>
              <View style={s.entryTop}>
                <Text style={s.entrySub}>{edu.degree} in {edu.field}</Text>
                <Text style={s.entryRight}>{edu.period}</Text>
              </View>
              {edu.note && <Text style={s.note}>{edu.note}</Text>}
            </View>
          ))}
        </Section>

        {conferences.length > 0 && (
          <Section title="Publications & Presentations">
            <Text style={s.pubNote}>
              Full record on ORCID:{' '}
              <Link src={resumeProfile.orcid} style={s.pubLink}>{bareUrl(resumeProfile.orcid)}</Link>
            </Text>
            {conferences.map((pub) => (
              <View key={pub.title} style={s.pub} wrap={false}>
                {/* conferences.json uses "Unknown" for undated works; too wide for the column. */}
                <Text style={s.pubYear}>{/^\d{4}$/.test(pub.year) ? pub.year : '–'}</Text>
                <View style={s.pubBody}>
                  <Text style={s.pubTitle}>{pub.title}</Text>
                  <Text style={s.pubMeta}>
                    {pub.types.join(' & ')}
                    {' · '}
                    {formatContributors(pub.contributors).map((c, i) => (
                      <Text key={`${c}-${i}`}>
                        {i > 0 ? (c === 'et al.' ? ' ' : '; ') : ''}
                        <Text style={isSiteOwner(c) ? { color: ink, fontWeight: 600 } : undefined}>{c}</Text>
                      </Text>
                    ))}
                  </Text>
                  {pub.dois.map((doi) => (
                    <Link key={doi.href} src={doi.href} style={s.pubLink}>
                      doi:{doi.label.toLowerCase()}
                    </Link>
                  ))}
                </View>
              </View>
            ))}
          </Section>
        )}
      </Page>
    </Document>
  );
}

export function renderResumePdf(generatedOn = new Date()): Promise<Buffer> {
  return renderToBuffer(<ResumeDocument generatedOn={generatedOn} />);
}
