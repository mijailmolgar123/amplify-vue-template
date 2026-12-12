import { createRouter, type RouterHistory, type RouteRecordRaw } from 'vue-router'
import Home from '@/pages/Home.vue'
import { catalogProducts } from '@/data/catalog'
import { catalogSections } from '@/data/catalogSections'
import { getProductSlug } from '@/utils/productSlug'

const catalogPage = () => import('@/pages/Productos.vue')
const notFoundPage = () => import('@/pages/NotFound.vue')

const staticPages: RouteRecordRaw[] = [
  {
    path: '/', name: 'home', component: Home,
    meta: { seo: { title: 'EPP y abastecimiento industrial', description: 'Venta al por mayor y menor de EPP, ropa de trabajo, calzado, herramientas e insumos industriales. Cotiza por unidad o envía tu lista a Segurimax Perú.', path: '/' } },
  },
  {
    path: '/soluciones', name: 'soluciones', component: () => import('@/pages/Soluciones.vue'),
    meta: { seo: { title: 'Soluciones de abastecimiento industrial', description: 'Procura de EPP, ropa, herramientas, equipos, insumos operativos y productos industriales bajo pedido para empresas en Perú.', path: '/soluciones' } },
  },
  {
    path: '/productos', name: 'productos', component: catalogPage,
    meta: { seo: { title: 'Catálogo de EPP y productos industriales', description: 'Explora y cotiza EPP, ropa industrial, señalización y equipos de soldadura. Busca por marca, modelo o código, o solicita productos bajo pedido.', path: '/productos' } },
  },
  {
    path: '/empresa', name: 'empresa', component: () => import('@/pages/Empresa.vue'),
    meta: { seo: { title: 'Sobre nuestra empresa', description: 'Conoce Segurimax Perú, proveedor mayorista y minorista de EPP, ropa de trabajo, calzado y suministros industriales para empresas y particulares.', path: '/empresa' } },
  },
  {
    path: '/como-trabajamos', name: 'como-trabajamos', component: () => import('@/pages/ComoTrabajamos.vue'),
    meta: { seo: { title: 'Cómo solicitar una cotización industrial', description: 'Consulta qué datos compartir para cotizar EPP e insumos industriales y cómo validamos, buscamos y consolidamos los requerimientos de tu empresa.', path: '/como-trabajamos' } },
  },
  {
    path: '/marcas', name: 'marcas', component: () => import('@/pages/Socios.vue'),
    meta: { seo: { title: 'Marcas de seguridad industrial', description: 'Consulta productos 3M, MSA, Steelpro, Delta Plus, Ansell, Clute, Victor y otras marcas de seguridad industrial.', path: '/marcas' } },
  },
  {
    path: '/contacto', name: 'contacto', component: () => import('@/pages/Contacto.vue'),
    meta: { seo: { title: 'Contacto y cotizaciones', description: 'Solicita una cotización de EPP, herramientas, insumos o productos industriales bajo pedido. Contacta con Segurimax Perú por WhatsApp o correo.', path: '/contacto' } },
  },
]

const categoryPages: RouteRecordRaw[] = catalogSections.map((section) => ({
  path: section.path,
  name: `catalogo-${section.id}`,
  component: catalogPage,
  props: { section },
  meta: { seo: {
    title: section.label,
    description: section.intro,
    path: section.path,
    breadcrumbs: [{ name: 'Catálogo', path: '/productos' }, { name: section.label, path: section.path }],
  } },
}))

const productPages = catalogProducts.map((product) => `/productos/${getProductSlug(product)}`)
export const indexablePaths = [...staticPages.map(({ path }) => path), ...categoryPages.map(({ path }) => path), ...productPages]

const notFoundSeo = { title: 'Página no encontrada', description: 'La página solicitada no existe.', path: '/404', robots: 'noindex,follow' }

export function createSiteRouter(history: RouterHistory) {
  const router = createRouter({
    history,
    routes: [
      ...staticPages,
      ...categoryPages,
      {
        path: '/productos/:slug',
        name: 'producto',
        component: () => import('@/pages/ProductoDetalle.vue'),
      },
      { path: '/socios', redirect: '/marcas' },
      { path: '/404', name: 'not-found', component: notFoundPage, meta: { seo: notFoundSeo } },
      { path: '/:pathMatch(.*)*', redirect: '/404' },
    ],
    scrollBehavior(to, from, savedPosition) {
      if (savedPosition) return savedPosition
      if (to.hash) return { el: to.hash, behavior: 'smooth' }
      return { top: 0 }
    },
  })
  router.beforeEach((to) => {
    if (to.name === 'producto' && !productPages.includes(`/productos/${to.params.slug}`)) {
      return { name: 'not-found' }
    }
  })
  return router
}
