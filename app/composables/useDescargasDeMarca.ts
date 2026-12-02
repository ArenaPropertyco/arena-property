import { crearZip } from '#shared/archivos/zip'
import type { ArchivoParaZip } from '#shared/archivos/zip'
import { archivosDelPaquete, COLORES_DE_MARCA, colorDeMarca, hexParaArchivo, svgDeColor } from '#shared/content/manual-de-marca'
import type { ColorDeMarca } from '#shared/content/manual-de-marca'

export type ResultadoDeDescarga = { ok: true } | { ok: false, clave: string }

/** Lado del PNG de una muestra de color: cuadrado de 1080 px, igual que el SVG. */
const LADO_DE_MUESTRA = 1080

/**
 * Descargas del manual de marca (solo en el cliente): un archivo suelto, un color
 * en SVG o PNG, o el paquete completo en .zip con todo lo descargable.
 *
 * El PNG de un color se pinta en un `<canvas>` con las fuentes de la marca ya
 * cargadas en la página; así no hay que guardar 18 archivos más en el repositorio.
 * El .zip se arma con `shared/archivos/zip`: ninguna librería nueva.
 */
export function useDescargasDeMarca() {
  /** Qué se está descargando ahora: el nombre del archivo o `paquete`. */
  const ocupado = ref<string | null>(null)
  /** Archivos ya sumados al paquete, de 0 a `total`. */
  const progreso = reactive({ hechos: 0, total: 0 })

  function guardar(blob: Blob, nombre: string) {
    const enlace = document.createElement('a')
    const url = URL.createObjectURL(blob)
    enlace.href = url
    enlace.download = nombre
    document.body.appendChild(enlace)
    enlace.click()
    enlace.remove()
    // El navegador necesita un momento para empezar a leer el blob antes de soltarlo.
    setTimeout(() => URL.revokeObjectURL(url), 10_000)
  }

  async function bytesDe(url: string): Promise<Uint8Array> {
    const respuesta = await fetch(url)
    if (!respuesta.ok) {
      throw new Error(url)
    }
    return new Uint8Array(await respuesta.arrayBuffer())
  }

  async function pngDeColor(color: ColorDeMarca & { nombre: string }): Promise<Blob> {
    await Promise.all([
      document.fonts.load('700 56px "DM Sans"'),
      document.fonts.load('400 40px "IBM Plex Mono"'),
    ]).catch(() => undefined)
    const lienzo = document.createElement('canvas')
    lienzo.width = LADO_DE_MUESTRA
    lienzo.height = LADO_DE_MUESTRA
    const contexto = lienzo.getContext('2d')
    if (!contexto) {
      throw new Error('canvas')
    }
    contexto.fillStyle = color.hex
    contexto.fillRect(0, 0, LADO_DE_MUESTRA, LADO_DE_MUESTRA)
    contexto.fillStyle = color.claro ? colorDeMarca('tinta').hex : colorDeMarca('arena').hex
    contexto.font = '700 56px "DM Sans", Arial, sans-serif'
    contexto.fillText(color.nombre, 72, 960)
    contexto.font = '400 40px "IBM Plex Mono", "Courier New", monospace'
    contexto.fillText(color.hex.toUpperCase(), 72, 1020)
    return await new Promise<Blob>((resolver, rechazar) =>
      lienzo.toBlob(blob => blob ? resolver(blob) : rechazar(new Error('png')), 'image/png'))
  }

  async function ejecutar(clave: string, trabajo: () => Promise<void>): Promise<ResultadoDeDescarga> {
    if (ocupado.value) {
      return { ok: true }
    }
    ocupado.value = clave
    try {
      await trabajo()
      return { ok: true }
    }
    catch {
      return { ok: false, clave: 'brandManual.downloads.failed' }
    }
    finally {
      ocupado.value = null
    }
  }

  /** Un archivo que ya existe en el servidor, con el nombre que lleva la URL. */
  function descargarArchivo(url: string) {
    const nombre = url.slice(url.lastIndexOf('/') + 1)
    return ejecutar(nombre, async () => guardar(new Blob([await bytesDe(url) as BlobPart]), nombre))
  }

  /** Un color como SVG o PNG. */
  function descargarColor(color: ColorDeMarca, nombre: string, formato: 'svg' | 'png') {
    const archivo = `${hexParaArchivo(color.hex)}.${formato}`
    return ejecutar(archivo, async () => {
      guardar(
        formato === 'svg'
          ? new Blob([svgDeColor({ ...color, nombre })], { type: 'image/svg+xml' })
          : await pngDeColor({ ...color, nombre }),
        `arena-${color.id}-${archivo}`,
      )
    })
  }

  /** Todo lo descargable —logos, fuente editable, imágenes y los nueve colores— en un .zip. */
  function descargarPaquete(nombreDeColor: (color: ColorDeMarca) => string) {
    return ejecutar('paquete', async () => {
      const existentes = archivosDelPaquete().filter(a => a.url !== null)
      progreso.hechos = 0
      progreso.total = existentes.length + COLORES_DE_MARCA.length * 2

      const archivos: ArchivoParaZip[] = []
      for (const archivo of existentes) {
        archivos.push({ nombre: archivo.nombre, datos: await bytesDe(archivo.url!) })
        progreso.hechos++
      }
      for (const color of COLORES_DE_MARCA) {
        const nombre = nombreDeColor(color)
        const base = `paleta/${color.id}-${hexParaArchivo(color.hex)}`
        archivos.push({ nombre: `${base}.svg`, datos: new TextEncoder().encode(svgDeColor({ ...color, nombre })) })
        progreso.hechos++
        archivos.push({ nombre: `${base}.png`, datos: new Uint8Array(await (await pngDeColor({ ...color, nombre })).arrayBuffer()) })
        progreso.hechos++
      }

      guardar(new Blob([crearZip(archivos) as BlobPart], { type: 'application/zip' }), 'arena-property-manual-de-marca.zip')
    })
  }

  return { ocupado, progreso, descargarArchivo, descargarColor, descargarPaquete }
}
