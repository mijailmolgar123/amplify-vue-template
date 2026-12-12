import { catalogCategories, catalogProducts, type CatalogCategoryId } from './catalog'

const sectionDetails: Record<CatalogCategoryId, { slug: string; intro: string }> = {
  epps: { slug: 'epp', intro: 'Cotiza cascos, guantes, lentes, orejeras, respiradores y equipos para trabajo en altura. Indica el modelo, la cantidad y las especificaciones que requiere tu operación.' },
  epcs: { slug: 'proteccion-colectiva', intro: 'Cotiza conos, barras retráctiles y barriles para señalizar y delimitar áreas de trabajo. Indica las medidas, los colores y las cantidades requeridas.' },
  'ropa-industrial': { slug: 'ropa-industrial', intro: 'Cotiza chalecos, pantalones, uniformes y casacas para tu equipo. Indica las tallas, las cantidades y los requisitos de visibilidad o abrigo.' },
  soldadura: { slug: 'soldadura-y-oxicorte', intro: 'Cotiza equipos de oxicorte, mangos de soldar y aditamentos de corte. Para buscar una referencia compatible, comparte el modelo o código del equipo.' },
  oficina: { slug: 'limpieza-industrial', intro: 'Cotiza paños técnicos para limpieza y mantenimiento industrial. Comparte la referencia, la presentación y la cantidad que necesita tu operación.' },
  kitchenette: { slug: 'manejo-de-residuos', intro: 'Cotiza bolsas y consumibles para el manejo de residuos en áreas operativas. Indica la capacidad del recipiente y la cantidad que necesitas.' },
}

export const catalogSections = catalogCategories
  .filter((category) => catalogProducts.some((product) => product.category === category.id))
  .map((category) => ({
    ...category,
    ...sectionDetails[category.id],
    path: `/productos/categoria/${sectionDetails[category.id].slug}`,
  }))
