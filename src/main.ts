import { createApp, createSSRApp } from 'vue'
import { createWebHistory } from 'vue-router'
import App from './App.vue'
import { createSiteRouter } from './router'
import { applySeo } from './utils/seo'

import 'bootstrap/dist/css/bootstrap.min.css'
import 'bootstrap'
import '@fortawesome/fontawesome-free/css/fontawesome.min.css'
import '@fortawesome/fontawesome-free/css/solid.min.css'
import '@fortawesome/fontawesome-free/css/brands.min.css'

import '@/assets/base.css'
import '@/assets/main.css'

const root = document.querySelector<HTMLElement>('#app')!
const router = createSiteRouter(createWebHistory())
router.afterEach((to, _from, failure) => {
  if (!failure) applySeo(to)
})

const location = router.resolve(window.location.pathname + window.location.search)
const currentPath = location.path.replace(/\/$/, '') || '/'
const hasCatalogFilters = ['categoria', 'tipo', 'marca'].some((filter) => typeof location.query[filter] === 'string')
const hydrate = root.dataset.prerenderedPath === currentPath && !hasCatalogFilters
const app = hydrate ? createSSRApp(App) : createApp(App)
app.use(router)
void router.isReady().then(() => app.mount(root))
