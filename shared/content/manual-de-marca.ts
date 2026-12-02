/**
 * Manual de marca v1.0 — manifiesto tipado de la página interna del equipo.
 *
 * Qué secciones tiene, qué logos y colores se descargan y qué archivo es cada uno
 * vive aquí; la página recorre estos arreglos y no fija nada en el marcado. Los
 * textos son claves i18n (`brandManual.*`) y el contrato comprueba que existan en
 * los dos idiomas. El manual es material interno: solo lo abre el Superadmin y el
 * Administrador (`soloAdministracion`).
 */

import paleta from './paleta-de-marca.json'

export const IDS_DEL_MANUAL = ['brand', 'voice', 'identity', 'palette', 'typography', 'applications', 'governance'] as const
export type IdDelManual = typeof IDS_DEL_MANUAL[number]

export interface SeccionDelManual {
  id: IdDelManual
  /** «01»…«07», como en el documento original. */
  numero: string
}

export const SECCIONES_DEL_MANUAL: readonly SeccionDelManual[] = IDS_DEL_MANUAL.map((id, indice) => ({
  id,
  numero: String(indice + 1).padStart(2, '0'),
}))

const RAIZ = '/manual-de-marca'

export type FormatoDeLogo = 'icono' | 'horizontal' | 'vertical'
export type TonoDeLogo = 'color' | 'negro' | 'blanco'

export interface LogoDeMarca {
  id: string
  formato: FormatoDeLogo
  tono: TonoDeLogo
  svg: string
  png: string
  /** Ancho y alto del PNG oficial, para reservar el espacio antes de que cargue. */
  ancho: number
  alto: number
}

function logo(formato: FormatoDeLogo, tono: TonoDeLogo, ancho: number, alto: number): LogoDeMarca {
  const nombre = formato === 'icono' ? `icono-${tono}` : `logotipo-${formato}-${tono}`
  return { id: nombre, formato, tono, svg: `${RAIZ}/logos/${nombre}.svg`, png: `${RAIZ}/logos/${nombre}.png`, ancho, alto }
}

/** Los nueve logos oficiales: tres formatos por tres tonos, cada uno en SVG y PNG. */
export const LOGOS_DE_MARCA: readonly LogoDeMarca[] = [
  logo('horizontal', 'color', 2450, 810),
  logo('horizontal', 'negro', 2450, 810),
  logo('horizontal', 'blanco', 2450, 810),
  logo('vertical', 'color', 1080, 1080),
  logo('vertical', 'negro', 1080, 1080),
  logo('vertical', 'blanco', 1080, 1080),
  logo('icono', 'color', 1080, 1080),
  logo('icono', 'negro', 1080, 1080),
  logo('icono', 'blanco', 1080, 1080),
]

/** Fuente editable del logotipo: solo para el equipo de diseño (manual §03). */
export const LOGO_EDITABLE = {
  id: 'logo-editable',
  svg: `${RAIZ}/logos/logo-editable.svg`,
  png: `${RAIZ}/logos/logo-editable.png`,
} as const

/** Un color de la paleta. `claro` es verdadero cuando el texto encima va oscuro. */
export interface ColorDeMarca {
  id: string
  hex: string
  claro: boolean
}

/**
 * Paleta del manual v1.0. Los valores viven en un JSON —dato del manual— porque el
 * contrato de marca (RT-07) no deja ningún hexadecimal suelto en el código: la
 * fuente de los colores es `main.css`, y un test comprueba que este archivo la
 * repite sin desviarse. Oro Arena y Café Arena salen de los archivos oficiales del logotipo.
 */
export const COLORES_DE_MARCA: readonly ColorDeMarca[] = paleta

/** El color de la paleta con ese identificador. */
export function colorDeMarca(id: string): ColorDeMarca {
  return COLORES_DE_MARCA.find(color => color.id === id)!
}

export interface TipografiaDeMarca {
  id: 'titulares' | 'texto' | 'cifras'
  /** Familia CSS con la que se pinta la muestra. */
  familia: string
}

export const TIPOGRAFIAS_DE_MARCA: readonly TipografiaDeMarca[] = [
  { id: 'titulares', familia: '"Cormorant Garamond", Georgia, serif' },
  { id: 'texto', familia: '"DM Sans", system-ui, sans-serif' },
  { id: 'cifras', familia: '"IBM Plex Mono", ui-monospace, monospace' },
]

export const PILARES_DE_VOZ = ['discreet', 'precise', 'warm', 'honest'] as const
export const PRINCIPIOS_DE_TONO = ['transparency', 'confidence', 'closeness', 'sobriety'] as const
export const PARES_SI_NO = ['estimate', 'certainty', 'channel'] as const
export const LO_QUE_NO_SOMOS = ['fund', 'single', 'yield', 'fulltime'] as const
export const USOS_DEL_LOGO = ['proportions', 'tones'] as const
export const USOS_DE_LA_PALETA = ['carbon', 'gold', 'brown', 'green', 'red'] as const
export const FILAS_DE_TIPOGRAFIA = ['h1', 'h2', 'body', 'figure', 'quote'] as const
export const APLICACIONES = ['documents', 'landing', 'decks', 'stationery'] as const
export type Aplicacion = typeof APLICACIONES[number]
export const ARCHIVOS_DEL_LOGO = ['color', 'black', 'editable', 'safety'] as const

/** Imágenes de ambiente del manual (generadas con Kie, PNG de 1376×768). */
export interface ImagenDelManual {
  id: 'hero' | 'voice' | 'palette' | 'pattern' | 'closing'
  png: string
}

export const IMAGENES_DEL_MANUAL: readonly ImagenDelManual[] = [
  { id: 'hero', png: `${RAIZ}/imagenes/hero.png` },
  { id: 'voice', png: `${RAIZ}/imagenes/voz.png` },
  { id: 'palette', png: `${RAIZ}/imagenes/paleta.png` },
  { id: 'pattern', png: `${RAIZ}/imagenes/patron.png` },
  { id: 'closing', png: `${RAIZ}/imagenes/cierre.png` },
]

export function imagenDelManual(id: ImagenDelManual['id']): ImagenDelManual {
  return IMAGENES_DEL_MANUAL.find(imagen => imagen.id === id)!
}

/** Un archivo del paquete completo: de dónde sale y cómo se llama dentro del .zip. */
export interface ArchivoDelPaquete {
  /** Ruta dentro del .zip, con carpetas. */
  nombre: string
  /** URL pública del archivo, o `null` si se genera al vuelo (la paleta). */
  url: string | null
}

/**
 * Todo lo descargable que ya existe como archivo: logos (SVG y PNG), la fuente
 * editable y las imágenes del manual. La paleta se suma aparte, porque cada color
 * se dibuja al vuelo en SVG y PNG.
 */
export function archivosDelPaquete(): ArchivoDelPaquete[] {
  const nombreDe = (url: string) => url.slice(url.lastIndexOf('/') + 1)
  return [
    ...LOGOS_DE_MARCA.flatMap(l => [
      { nombre: `logos/svg/${nombreDe(l.svg)}`, url: l.svg },
      { nombre: `logos/png/${nombreDe(l.png)}`, url: l.png },
    ]),
    { nombre: `logos/svg/${nombreDe(LOGO_EDITABLE.svg)}`, url: LOGO_EDITABLE.svg },
    { nombre: `logos/png/${nombreDe(LOGO_EDITABLE.png)}`, url: LOGO_EDITABLE.png },
    ...IMAGENES_DEL_MANUAL.map(i => ({ nombre: `imagenes/${nombreDe(i.png)}`, url: i.png })),
  ]
}

/** Un valor hexadecimal sin la almohadilla y en minúsculas, para nombrar los archivos de color. */
export function hexParaArchivo(hex: string): string {
  return hex.replace('#', '').toLowerCase()
}

/**
 * Muestra de un color como SVG: un cuadrado con su valor escrito, listo para
 * abrirlo en cualquier editor. El texto va con la fuente de cifras de la marca.
 */
export function svgDeColor(color: { hex: string, nombre: string, claro: boolean }): string {
  const tinta = color.claro ? colorDeMarca('tinta').hex : colorDeMarca('arena').hex
  const escapar = (texto: string) => texto.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">',
    `  <rect width="1080" height="1080" fill="${color.hex}"/>`,
    `  <text x="72" y="960" fill="${tinta}" font-family="DM Sans, Arial, sans-serif" font-weight="700" font-size="56">${escapar(color.nombre)}</text>`,
    `  <text x="72" y="1020" fill="${tinta}" font-family="IBM Plex Mono, Courier New, monospace" font-size="40">${color.hex.toUpperCase()}</text>`,
    '</svg>',
    '',
  ].join('\n')
}
