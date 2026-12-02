/**
 * Empaquetador .zip mínimo, sin dependencias: guarda cada archivo sin comprimir
 * («store», método 0). Los PNG y los logos ya vienen comprimidos o pesan poco, y
 * así el paquete del manual de marca se arma en el navegador sin sumar una
 * librería a `docs/stack.md`.
 *
 * Función pura sobre bytes: no toca el DOM ni la red. Nombres en UTF-8 (bit 11),
 * fecha de modificación del DOS y CRC-32 de cada archivo.
 */

export interface ArchivoParaZip {
  /** Ruta dentro del paquete, con `/` como separador. */
  nombre: string
  datos: Uint8Array
}

const TABLA_CRC = (() => {
  const tabla = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1
    }
    tabla[n] = c >>> 0
  }
  return tabla
})()

/** CRC-32 (IEEE 802.3), el que exige el formato .zip. */
export function crc32(datos: Uint8Array): number {
  let c = 0xFFFFFFFF
  for (const byte of datos) {
    c = TABLA_CRC[(c ^ byte) & 0xFF]! ^ (c >>> 8)
  }
  return (c ^ 0xFFFFFFFF) >>> 0
}

/** Fecha y hora en el formato de 16 bits del DOS que usa el .zip. */
function fechaDos(fecha: Date): { dia: number, hora: number } {
  const anio = Math.max(fecha.getFullYear(), 1980)
  return {
    dia: ((anio - 1980) << 9) | ((fecha.getMonth() + 1) << 5) | fecha.getDate(),
    hora: (fecha.getHours() << 11) | (fecha.getMinutes() << 5) | (fecha.getSeconds() >> 1),
  }
}

export function crearZip(archivos: readonly ArchivoParaZip[], fecha: Date = new Date()): Uint8Array {
  const codificador = new TextEncoder()
  const { dia, hora } = fechaDos(fecha)

  const cabeceras: Uint8Array[] = []
  const centrales: Uint8Array[] = []
  let desplazamiento = 0

  for (const archivo of archivos) {
    const nombre = codificador.encode(archivo.nombre)
    const crc = crc32(archivo.datos)
    const tamano = archivo.datos.length

    const local = new DataView(new ArrayBuffer(30))
    local.setUint32(0, 0x04034B50, true)
    local.setUint16(4, 20, true) // versión mínima
    local.setUint16(6, 0x0800, true) // nombre en UTF-8
    local.setUint16(8, 0, true) // sin compresión
    local.setUint16(10, hora, true)
    local.setUint16(12, dia, true)
    local.setUint32(14, crc, true)
    local.setUint32(18, tamano, true)
    local.setUint32(22, tamano, true)
    local.setUint16(26, nombre.length, true)
    local.setUint16(28, 0, true)

    const central = new DataView(new ArrayBuffer(46))
    central.setUint32(0, 0x02014B50, true)
    central.setUint16(4, 20, true)
    central.setUint16(6, 20, true)
    central.setUint16(8, 0x0800, true)
    central.setUint16(10, 0, true)
    central.setUint16(12, hora, true)
    central.setUint16(14, dia, true)
    central.setUint32(16, crc, true)
    central.setUint32(20, tamano, true)
    central.setUint32(24, tamano, true)
    central.setUint16(28, nombre.length, true)
    central.setUint32(42, desplazamiento, true)

    cabeceras.push(new Uint8Array(local.buffer), nombre, archivo.datos)
    centrales.push(new Uint8Array(central.buffer), nombre)
    desplazamiento += 30 + nombre.length + tamano
  }

  const tamanoCentral = centrales.reduce((suma, parte) => suma + parte.length, 0)
  const fin = new DataView(new ArrayBuffer(22))
  fin.setUint32(0, 0x06054B50, true)
  fin.setUint16(8, archivos.length, true)
  fin.setUint16(10, archivos.length, true)
  fin.setUint32(12, tamanoCentral, true)
  fin.setUint32(16, desplazamiento, true)

  const partes = [...cabeceras, ...centrales, new Uint8Array(fin.buffer)]
  const salida = new Uint8Array(partes.reduce((suma, parte) => suma + parte.length, 0))
  let posicion = 0
  for (const parte of partes) {
    salida.set(parte, posicion)
    posicion += parte.length
  }
  return salida
}
