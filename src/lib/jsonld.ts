import { site, whatsapp, servicios, preguntas } from '../data/site';

const abs = (p: string) => new URL(p, site.url).href;
const home = `${site.url}/`;
const ORG = `${home}#organization`;
const WEBSITE = `${home}#website`;
const WEBPAGE = `${home}#webpage`;
const CRUMBS = `${home}#breadcrumb`;
const country = { '@type': 'Country', name: 'Perú', identifier: 'PE' };

/** Grafo JSON-LD de la página de inicio, generado solo desde src/data/site.ts. */
export function homeGraph() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': ORG,
        name: site.name,
        url: home,
        logo: { '@type': 'ImageObject', url: abs(site.logoPath), width: 180, height: 180 },
        image: abs(site.ogImage.path),
        description: site.description,
        foundingDate: site.foundingYear,
        areaServed: country,
        knowsAbout: site.knowsAbout,
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'sales',
          availableLanguage: ['es'],
          areaServed: 'PE',
          url: whatsapp.url,
        },
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Servicios de Etan Labs',
          itemListElement: servicios.items.map((s) => ({
            '@type': 'Offer',
            itemOffered: {
              '@type': 'Service',
              name: s.nombre,
              description: `${s.descripcion} Entregables: ${s.entregables.join(', ')}.`,
              provider: { '@id': ORG },
              areaServed: country,
            },
          })),
        },
      },
      {
        '@type': 'WebSite',
        '@id': WEBSITE,
        url: home,
        name: site.name,
        inLanguage: site.locale,
        publisher: { '@id': ORG },
      },
      {
        '@type': 'WebPage',
        '@id': WEBPAGE,
        url: home,
        name: site.title,
        description: site.description,
        inLanguage: site.locale,
        isPartOf: { '@id': WEBSITE },
        about: { '@id': ORG },
        breadcrumb: { '@id': CRUMBS },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: abs(site.ogImage.path),
          width: site.ogImage.width,
          height: site.ogImage.height,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${home}#faq`,
        inLanguage: site.locale,
        isPartOf: { '@id': WEBPAGE },
        mainEntity: preguntas.items.map((q) => ({
          '@type': 'Question',
          name: q.pregunta,
          acceptedAnswer: { '@type': 'Answer', text: q.respuesta },
        })),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': CRUMBS,
        itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Inicio', item: home }],
      },
    ],
  };
}

/** Serializa para incrustar en <script>: evita cerrar el script con "<". */
export const serialize = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');
