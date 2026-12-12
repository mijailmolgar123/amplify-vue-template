import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory } from 'vue-router'
import App from './App.vue'
import { createSiteRouter, indexablePaths } from './router'
import { getSeoHead, SITE_URL } from './utils/seo'

export { indexablePaths, SITE_URL }

export async function render(path: string) {
  const router = createSiteRouter(createMemoryHistory())
  const app = createSSRApp(App).use(router)
  await router.push(path)
  await router.isReady()

  const context = { modules: new Set<string>(), teleports: {} as Record<string, string> }
  return {
    body: await renderToString(app, context),
    modules: context.modules,
    quoteOverlays: context.teleports['#quote-overlays'] ?? '',
    head: getSeoHead(router.currentRoute.value),
  }
}
