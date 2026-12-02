import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNuxtImport, mountSuspended } from '@nuxt/test-utils/runtime'
import BrandSwatch from '~/components/BrandSwatch.vue'
import PaginaDelManual from '~/pages/panel/manual-de-marca.vue'
import { COLORES_DE_MARCA, LOGOS_DE_MARCA } from '#shared/content/manual-de-marca'

/**
 * RT-06 · principio 10 · el manual de marca: la página recorre el manifiesto, los
 * componentes presentan y emiten, y la descarga la hace el composable (aquí un
 * doble, para no tocar el navegador). Nivel N2: Nuxt, sin red ni base de datos.
 */

const descargas = vi.hoisted(() => ({
  descargarArchivo: vi.fn(async () => ({ ok: true as const })),
  descargarColor: vi.fn(async () => ({ ok: true as const })),
  descargarPaquete: vi.fn(async () => ({ ok: true as const })),
}))

mockNuxtImport('useLocalePath', () => () => (ruta: string) => ruta)
mockNuxtImport('useDescargasDeMarca', () => () => ({
  ocupado: ref<string | null>(null),
  progreso: reactive({ hechos: 0, total: 0 }),
  ...descargas,
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('página del manual de marca', () => {
  it('RT-06 · los siete capítulos del documento original y la portada con el titular', async () => {
    const pagina = await mountSuspended(PaginaDelManual)

    for (const id of ['brand', 'voice', 'identity', 'palette', 'typography', 'applications']) {
      expect(pagina.find(`[data-test="capitulo-${id}"]`).exists(), id).toBe(true)
    }
    expect(pagina.find('#governance').exists()).toBe(true)
    expect(pagina.find('h1').text()).toContain('Toda la costa,')
    expect(pagina.find('h1').text()).toContain('ninguna prisa.')
    expect(pagina.findAll('[data-test^="manual-enlace-"]')).toHaveLength(7)
    expect(pagina.find('[data-test="manual-volver"]').attributes('href')).toBe('/panel')
  })

  it('muestra los nueve logos oficiales, la fuente editable, los nueve colores y las cinco imágenes', async () => {
    const pagina = await mountSuspended(PaginaDelManual)

    for (const logo of LOGOS_DE_MARCA) {
      expect(pagina.find(`[data-test="logo-${logo.id}"]`).exists(), logo.id).toBe(true)
    }
    expect(pagina.find('[data-test="logo-logo-editable"]').exists()).toBe(true)
    expect(pagina.findAll('[data-test^="color-"]').filter(c => /^color-[a-zA-Z]+$/.test(c.attributes('data-test') ?? '') && c.attributes('data-test') !== 'color-hex')).toHaveLength(9)
    expect(pagina.findAll('[data-test^="imagen-"]')).toHaveLength(5)
    expect(pagina.find('[data-test="color-oro"] [data-test="color-hex"]').text()).toBe(COLORES_DE_MARCA.find(c => c.id === 'oro')!.hex)
  })

  it('cada logo se baja en SVG y en PNG con su propia URL', async () => {
    const pagina = await mountSuspended(PaginaDelManual)
    const logo = LOGOS_DE_MARCA.find(l => l.id === 'logotipo-horizontal-color')!

    await pagina.find('[data-test="descargar-logotipo-horizontal-color-svg"]').trigger('click')
    await pagina.find('[data-test="descargar-logotipo-horizontal-color-png"]').trigger('click')

    expect(descargas.descargarArchivo.mock.calls.map(([url]) => url)).toEqual([logo.svg, logo.png])
  })

  it('cada color se baja en SVG y en PNG', async () => {
    const pagina = await mountSuspended(PaginaDelManual)

    await pagina.find('[data-test="descargar-color-oro-svg"]').trigger('click')
    await pagina.find('[data-test="descargar-color-cafe-png"]').trigger('click')

    const llamadas = descargas.descargarColor.mock.calls as unknown as [{ id: string }, string, string][]
    expect(llamadas.map(([color, , formato]) => [color.id, formato])).toEqual([['oro', 'svg'], ['cafe', 'png']])
  })

  it('el botón de la barra y el de la portada arman el paquete completo', async () => {
    const pagina = await mountSuspended(PaginaDelManual)

    await pagina.find('[data-test="manual-descargar-todo"]').trigger('click')
    await pagina.find('[data-test="manual-descargar-todo-portada"]').trigger('click')

    expect(descargas.descargarPaquete).toHaveBeenCalledTimes(2)
  })

  it('un enlace de la barra lleva al capítulo con scroll suave', async () => {
    const desplazar = vi.fn()
    Element.prototype.scrollIntoView = desplazar
    // El capítulo se busca por `id` en el documento: la página tiene que estar montada en él.
    const pagina = await mountSuspended(PaginaDelManual, { attachTo: document.body })

    await pagina.find('[data-test="manual-enlace-palette"]').trigger('click')

    expect(desplazar).toHaveBeenCalledTimes(1)
    pagina.unmount()
  })
})

describe('BrandSwatch', () => {
  const oro = COLORES_DE_MARCA.find(c => c.id === 'oro')!

  it('al tocar la muestra emite el valor y dice «Copiado»', async () => {
    const muestra = await mountSuspended(BrandSwatch, {
      props: { color: oro, nombre: 'Oro Arena', etiquetaCopiar: 'Copiar', etiquetaCopiado: 'Copiado', etiquetaSvg: 'SVG', etiquetaPng: 'PNG' },
    })

    await muestra.find('button').trigger('click')

    expect(muestra.emitted('copiar')).toEqual([[oro.hex]])
    expect(muestra.text()).toContain('Copiado')
  })
})
