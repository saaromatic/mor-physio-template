// נתונים מובנים (JSON-LD). פרטי העסק מגיעים מ-settings/site.json, לא נכתבים כאן.
type Site = any;
const abs = (site: Site, path: string) => new URL(path, site.siteUrl).href;
export const orgId = (site: Site) => abs(site, '/#clinic');
export const personId = (site: Site) => abs(site, '/about#mor');

export const clinic = (site: Site) => ({
  '@type': ['MedicalClinic', 'Physiotherapy'],
  '@id': orgId(site),
  name: `${site.brandName} פיזיותרפיה`,
  description: site.footer.note,
  url: abs(site, '/'),
  image: abs(site, site.og.defaultImage),
  logo: abs(site, '/favicon.svg'),
  telephone: site.phoneHref.replace('tel:', ''),
  email: site.email,
  address: { '@type': 'PostalAddress', streetAddress: site.address.street, addressLocality: site.address.city, addressCountry: 'IL' },
  areaServed: { '@type': 'City', name: site.address.city },
  founder: { '@id': personId(site) },
  sameAs: site.instagram.map((i: any) => i.href),
});

export const person = (site: Site, description?: string) => ({
  '@type': 'Person',
  '@id': personId(site),
  name: site.owner,
  jobTitle: 'פיזיותרפיסטית',
  hasCredential: { '@type': 'EducationalOccupationalCredential', credentialCategory: 'degree', name: 'BPT' },
  description,
  worksFor: { '@id': orgId(site) },
  url: abs(site, '/about'),
  sameAs: site.instagram.filter((i: any) => /mor_/.test(i.href)).map((i: any) => i.href),
});

export const breadcrumbs = (site: Site, items: { name: string; path: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: abs(site, it.path) })),
});

// רק שאלות עם תשובה מאושרת (לא טיוטה)
export const faqPage = (items: { question: string; answer: string[] }[]) => ({
  '@type': 'FAQPage',
  mainEntity: items.map((f) => ({ '@type': 'Question', name: f.question, acceptedAnswer: { '@type': 'Answer', text: f.answer.join(' ') } })),
});

export const course = (site: Site, p: any, path: string) => ({
  '@type': 'Course',
  name: p.hero.title,
  description: p.seo.description,
  inLanguage: 'he',
  url: abs(site, path),
  provider: { '@id': orgId(site) },
  instructor: { '@id': personId(site) },
  hasCourseInstance: { '@type': 'CourseInstance', courseMode: 'Online', instructor: { '@id': personId(site) } },
});

export const book = (site: Site, p: any, path: string) => ({
  '@type': 'Book',
  name: p.hero.title,
  description: p.seo.description,
  inLanguage: 'he',
  bookFormat: 'https://schema.org/EBook',
  url: abs(site, path),
  author: { '@id': personId(site) },
});

export const service = (site: Site, p: any, path: string) => ({
  '@type': 'Service',
  name: p.hero.title,
  serviceType: p.crumb,
  description: p.seo.description,
  url: abs(site, path),
  provider: { '@id': orgId(site) },
  areaServed: { '@type': 'City', name: site.address.city },
});

export const graph = (...nodes: object[]) => JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) });
