import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { crc32, crearZip } from '#shared/archivos/zip'

/**
 * RT-06 · manual de marca — el paquete .zip se arma en el navegador con un
 * empaquetador propio. Nivel N1: sin Nuxt ni red; el contenido se lee de vuelta
 * con el `unzip` del sistema cuando existe.
 */

const texto = (cadena: string) => new TextEncoder().encode(cadena)

describe('crc32', () => {
  it('coincide con el valor de referencia de «123456789»', () => {
    expect(crc32(texto('123456789'))).toBe(0xCBF43926)
  })

  it('un archivo vacío vale cero', () => {
    expect(crc32(new Uint8Array())).toBe(0)
  })
})

describe('crearZip', () => {
  const archivos = [
    { nombre: 'logos/svg/arena.svg', datos: texto('<svg/>') },
    { nombre: 'paleta/oro-é.txt', datos: texto('#CB9E4E') },
    { nombre: 'vacio.bin', datos: new Uint8Array() },
  ]
  const zip = crearZip(archivos, new Date(2026, 8, 25, 10, 30, 0))

  it('abre con la firma local, cierra con el registro final y cuenta los archivos', () => {
    const vista = new DataView(zip.buffer, zip.byteOffset, zip.byteLength)
    expect(vista.getUint32(0, true)).toBe(0x04034B50)
    const fin = zip.length - 22
    expect(vista.getUint32(fin, true)).toBe(0x06054B50)
    expect(vista.getUint16(fin + 10, true)).toBe(archivos.length)
  })

  it('un .zip legible: el `unzip` del sistema lo prueba y devuelve los mismos bytes', () => {
    const carpeta = mkdtempSync(join(tmpdir(), 'zip-'))
    const ruta = join(carpeta, 'paquete.zip')
    writeFileSync(ruta, zip)
    try {
      execFileSync('unzip', ['-tq', ruta], { stdio: 'pipe' })
    }
    catch (error) {
      // Sin `unzip` instalado no hay con qué releerlo; la estructura ya se probó arriba.
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        return
      }
      throw error
    }
    const leido = execFileSync('unzip', ['-p', ruta, 'logos/svg/arena.svg'])
    expect(readFileSync(ruta).length).toBe(zip.length)
    expect(leido.toString()).toBe('<svg/>')
  })
})
