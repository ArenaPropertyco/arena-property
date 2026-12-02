import { existsSync, readFileSync, statSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  APLICACIONES,
  archivosDelPaquete,
  ARCHIVOS_DEL_LOGO,
  COLORES_DE_MARCA,
  FILAS_DE_TIPOGRAFIA,
  hexParaArchivo,
  IDS_DEL_MANUAL,
  IMAGENES_DEL_MANUAL,
  LO_QUE_NO_SOMOS,
  LOGO_EDITABLE,
  LOGOS_DE_MARCA,
  PARES_SI_NO,
  PILARES_DE_VOZ,
  PRINCIPIOS_DE_TONO,
  SECCIONES_DEL_MANUAL,
  svgDeColor,
  TIPOGRAFIAS_DE_MARCA,
  USOS_DE_LA_PALETA,
  USOS_DEL_LOGO,
} from '#shared/content/manual-de-marca'
import { aplanarClaves } from '#shared/i18n/keys'

/**
 * RT-05 · RT-07 · el manifiesto del manual de marca. Nivel N1: sin Nuxt. Comprueba
 * que la paleta repite los tokens de `main.css` sin desviarse, que cada archivo
 * descargable existe y pesa lo razonable, y que todas las claves de texto que el
 * manifiesto promete están en los dos idiomas.
 */

const raiz = process.cwd()
const tokens = readFileSync(resolve(raiz, 'app/assets/css/main.css'), 'utf8').toUpperCase()
const locale = (codigo: string) => aplanarClaves(JSON.parse(readFileSync(resolve(raiz, `i18n/locales/${codigo}.json`), 'utf8')))
const es = locale('es')
const en = locale('en')

describe('paleta del manual', () => {
  it('declara los 9 colores y cada uno resuelve desde los tokens de main.css', () => {
    expect(COLORES_DE_MARCA).toHaveLength(9)
    expect(COLORES_DE_MARCA.filter(color => !tokens.includes(color.hex.toUpperCase()))).toEqual([])
  })

  it('el valor se vuelve nombre de archivo sin almohadilla y en minúsculas', () => {
    expect(hexParaArchivo(COLORES_DE_MARCA.find(color => color.id === 'oro')!.hex)).toMatch(/^[0-9a-f]{6}$/)
  })

  it('la muestra en SVG es un SVG válido con el color, su nombre y su valor', () => {
    const oro = COLORES_DE_MARCA.find(color => color.id === 'oro')!
    const svg = svgDeColor({ ...oro, nombre: 'Oro & Arena <1>' })
    expect(svg).toContain('<svg xmlns="http://www.w3.org/2000/svg"')
    expect(svg).toContain(`fill="${oro.hex}"`)
    expect(svg).toContain('Oro &amp; Arena &lt;1&gt;')
    expect(svg).toContain(oro.hex.toUpperCase())
  })
})

describe('logotipos y archivos descargables', () => {
  it('son nueve logos oficiales: tres formatos por tres tonos, sin repetir', () => {
    expect(LOGOS_DE_MARCA).toHaveLength(9)
    expect(new Set(LOGOS_DE_MARCA.map(logo => logo.id)).size).toBe(9)
    for (const formato of ['horizontal', 'vertical', 'icono'] as const) {
      expect(LOGOS_DE_MARCA.filter(logo => logo.formato === formato).map(logo => logo.tono).sort()).toEqual(['blanco', 'color', 'negro'])
    }
  })

  it('cada logo existe en SVG y en PNG, y el SVG no arrastra el lienzo completo del kit', () => {
    const TOPE_KB = 60
    for (const logo of [...LOGOS_DE_MARCA, { id: LOGO_EDITABLE.id, svg: LOGO_EDITABLE.svg, png: LOGO_EDITABLE.png }]) {
      for (const url of [logo.svg, logo.png]) {
        const ruta = resolve(raiz, `public${url}`)
        expect(existsSync(ruta), url).toBe(true)
      }
      expect(statSync(resolve(raiz, `public${logo.svg}`)).size / 1024, logo.svg).toBeLessThan(TOPE_KB)
    }
  })

  it('el paquete lista los logos en SVG y PNG, la fuente editable y las imágenes, sin nombres repetidos', () => {
    const archivos = archivosDelPaquete()
    expect(archivos).toHaveLength((LOGOS_DE_MARCA.length + 1) * 2 + IMAGENES_DEL_MANUAL.length)
    expect(new Set(archivos.map(archivo => archivo.nombre)).size).toBe(archivos.length)
    expect(archivos.filter(archivo => archivo.nombre.startsWith('logos/svg/') && archivo.nombre.endsWith('.svg'))).toHaveLength(10)
    expect(archivos.filter(archivo => archivo.nombre.startsWith('logos/png/') && archivo.nombre.endsWith('.png'))).toHaveLength(10)
  })
})

describe('textos del manual en los dos idiomas', () => {
  const clave = (...partes: string[]) => `brandManual.${partes.join('.')}`
  const prometidas = [
    ...IDS_DEL_MANUAL.map(id => clave('nav', 'sections', id)),
    ...PILARES_DE_VOZ.flatMap(id => [clave('voice', 'pillars', id, 'title'), clave('voice', 'pillars', id, 'tag')]),
    ...PRINCIPIOS_DE_TONO.map(id => clave('voice', 'tone', id)),
    ...PARES_SI_NO.flatMap(id => [clave('voice', 'pairs', id, 'yes'), clave('voice', 'pairs', id, 'no')]),
    ...LO_QUE_NO_SOMOS.map(id => clave('brand', 'not', id)),
    ...USOS_DEL_LOGO.flatMap(id => [clave('identity', 'usage', id, 'yes'), clave('identity', 'usage', id, 'no')]),
    ...ARCHIVOS_DEL_LOGO.flatMap(id => [clave('identity', 'files', id, 'name'), clave('identity', 'files', id, 'text')]),
    ...['horizontal', 'vertical', 'icon'].map(id => clave('identity', 'formats', id)),
    ...['color', 'black', 'white'].map(id => clave('identity', 'tones', id)),
    ...COLORES_DE_MARCA.map(color => clave('palette', 'colors', color.id, 'name')),
    ...USOS_DE_LA_PALETA.flatMap(id => [clave('palette', 'usage', id, 'name'), clave('palette', 'usage', id, 'text')]),
    ...TIPOGRAFIAS_DE_MARCA.flatMap(t => [clave('typography', 'specimens', t.id, 'label'), clave('typography', 'specimens', t.id, 'sample'), clave('typography', 'specimens', t.id, 'meta')]),
    ...FILAS_DE_TIPOGRAFIA.flatMap(id => [clave('typography', 'rows', id, 'name'), clave('typography', 'rows', id, 'spec')]),
    ...APLICACIONES.flatMap(id => [clave('applications', 'cards', id, 'title'), clave('applications', 'cards', id, 'text')]),
    ...IMAGENES_DEL_MANUAL.map(imagen => clave('downloads', 'image', imagen.id)),
  ]

  it('cada clave que el manifiesto promete existe en español y en inglés', () => {
    expect(prometidas.filter(c => !(c in es))).toEqual([])
    expect(prometidas.filter(c => !(c in en))).toEqual([])
  })

  it('las siete secciones van numeradas de 01 a 07 en el orden del documento original', () => {
    expect(SECCIONES_DEL_MANUAL.map(seccion => seccion.numero)).toEqual(['01', '02', '03', '04', '05', '06', '07'])
    expect(IDS_DEL_MANUAL).toEqual(['brand', 'voice', 'identity', 'palette', 'typography', 'applications', 'governance'])
  })
})
