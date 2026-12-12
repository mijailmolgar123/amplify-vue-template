import type { RouteLocationNormalizedLoaded } from 'vue-router'
import { catalogProducts, getCategory, getProtectionType } from '@/data/catalog'
import { getProductSlug } from './productSlug'
import { business } from '@/data/business'

export const SITE_URL = business.url
const SITE_NAME = business.name
const LOGO_PATH = '/apple-touch-icon.png'
const ORGANIZATION_ID = `${SITE_URL}/#organization`
const WEBSITE_ID = `${SITE_URL}/#website`

export type SeoConfig = {
  title: string
  description: string
  path: string
  robots?: string
  breadcrumbs?: { name: string; path: string }[]
}

const homeBreadcrumb = { name: 'Inicio', path: '/' }
const catalogBreadcrumb = { name: 'Catálogo', path: '/productos' }

export function absoluteSiteUrl(path: string) {
  return new URL(path, SITE_URL).toString()
}

export function getSeoHead(route: RouteLocationNormalizedLoaded) {
  const product = route.name === 'producto'
    ? catalogProducts.find((item) => getProductSlug(item) === route.params.slug)
    : undefined
  const productPath = product ? `/productos/${getProductSlug(product)}` : ''
  const seo = product ? {
    title: product.name,
    description: `${product.excerpt} Consulta el precio y cotiza con Segurimax Perú.`,
    path: productPath,
    breadcrumbs: [catalogBreadcrumb, { name: product.name, path: productPath }],
  } : route.meta.seo as SeoConfig
  if (!seo) throw new Error(`Faltan metadatos SEO para ${route.path}`)

  const canonical = seo.robots ? undefined : absoluteSiteUrl(seo.path)
  const title = `${seo.title} | ${SITE_NAME}`
  const productImage = product && absoluteSiteUrl(product.image)
  const image = productImage || absoluteSiteUrl(LOGO_PATH)
  const robots = seo.robots ?? 'index,follow,max-image-preview:large'
  const meta = {
    name: {
      description: seo.description,
      robots,
      'twitter:card': productImage ? 'summary_large_image' : 'summary',
      'twitter:title': title,
      'twitter:description': seo.description,
      'twitter:image': image,
    },
    property: {
      'og:type': product ? 'product' : 'website',
      'og:url': canonical,
      'og:title': title,
      'og:description': seo.description,
      'og:image': image,
    },
  }

  const graph: Record<string, unknown>[] = []
  if (seo.path === '/') {
    graph.push({
      '@type': 'LocalBusiness',
      '@id': ORGANIZATION_ID,
      name: SITE_NAME,
      legalName: business.legalName,
      taxID: business.taxId,
      address: {
        '@type': 'PostalAddress',
        streetAddress: business.address.street,
        addressLocality: business.address.city,
        addressRegion: business.address.region,
        postalCode: business.address.postalCode,
        addressCountry: business.address.country,
      },
      sameAs: [business.mapsUrl],
      hasMap: business.mapsUrl,
      url: canonical,
      description: 'Venta mayorista y minorista de equipos de protección personal, ropa de trabajo, calzado, herramientas e insumos industriales en Perú.',
      logo: absoluteSiteUrl(LOGO_PATH),
      image: absoluteSiteUrl(LOGO_PATH),
      email: business.email,
      telephone: business.phone,
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'sales',
        email: business.email,
        telephone: business.phone,
        areaServed: 'PE',
        availableLanguage: 'es',
      },
    }, {
      '@type': 'WebSite',
      '@id': WEBSITE_ID,
      name: SITE_NAME,
      url: canonical,
      inLanguage: 'es-PE',
      publisher: { '@id': ORGANIZATION_ID },
    })
  }

  if (product) {
    const category = getCategory(product.category)?.label
    const protection = getProtectionType(product.protectionTypes[0])?.label
    graph.push({
      '@type': 'Product',
      '@id': `${canonical}#product`,
      name: product.name,
      description: product.excerpt,
      url: canonical,
      ...(productImage ? { image: [productImage] } : {}),
      ...(product.sku ? { sku: product.sku } : {}),
      ...(product.model ? { model: product.model } : {}),
      ...(product.manufacturerPartNumber ? { mpn: product.manufacturerPartNumber } : {}),
      ...(product.brand ? { brand: { '@type': 'Brand', name: product.brand } } : {}),
      category: [category, protection].filter(Boolean).join(' · '),
    })
  }

  if (seo.breadcrumbs) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [homeBreadcrumb, ...seo.breadcrumbs].map(({ name, path }, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name,
        item: absoluteSiteUrl(path),
      })),
    })
  }

  return {
    title,
    canonical,
    meta,
    structuredData: graph.length ? { '@context': 'https://schema.org', '@graph': graph } : undefined,
  }
}

export function applySeo(route: RouteLocationNormalizedLoaded) {
  const { title, canonical, meta, structuredData } = getSeoHead(route)
  document.title = title

  const previousCanonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (canonical) {
    const link = previousCanonical ?? document.createElement('link')
    link.rel = 'canonical'
    link.href = canonical
    if (!previousCanonical) document.head.append(link)
  } else {
    previousCanonical?.remove()
  }

  for (const [attribute, entries] of Object.entries(meta)) {
    for (const [key, content] of Object.entries(entries)) {
      const previous = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`)
      if (content) {
        const element = previous ?? document.createElement('meta')
        element.setAttribute(attribute, key)
        element.content = content
        if (!previous) document.head.append(element)
      } else {
        previous?.remove()
      }
    }
  }

  document.head.querySelector('script[data-seo-jsonld]')?.remove()
  if (structuredData) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.dataset.seoJsonld = ''
    script.textContent = JSON.stringify(structuredData)
    document.head.append(script)
  }
}
