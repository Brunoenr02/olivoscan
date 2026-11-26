const ventanas = globalThis.__olivoscanRateLimits || new Map()
globalThis.__olivoscanRateLimits = ventanas

export function consumirCuota(clave, { maximo = 10, ventanaMs = 60 * 60 * 1000 } = {}) {
  const ahora = Date.now()
  const actual = ventanas.get(clave)
  if (!actual || actual.reiniciaEn <= ahora) {
    const reiniciaEn = ahora + ventanaMs
    ventanas.set(clave, { cantidad: 1, reiniciaEn })
    return { permitido: true, restantes: maximo - 1, reiniciaEn }
  }
  if (actual.cantidad >= maximo) {
    return { permitido: false, restantes: 0, reiniciaEn: actual.reiniciaEn }
  }
  actual.cantidad += 1
  return { permitido: true, restantes: maximo - actual.cantidad, reiniciaEn: actual.reiniciaEn }
}

