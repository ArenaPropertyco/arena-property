/**
 * Qué capítulo se está leyendo: el último cuya cabecera ya cruzó el tercio superior
 * de la pantalla. Solo en el cliente; en el servidor no hay nada que observar.
 */
export function useSeccionActiva(ids: readonly string[]) {
  const activa = ref<string | null>(null)
  let observador: IntersectionObserver | null = null

  onMounted(() => {
    if (typeof IntersectionObserver === 'undefined') {
      return
    }
    observador = new IntersectionObserver((entradas) => {
      for (const entrada of entradas) {
        if (entrada.isIntersecting) {
          activa.value = entrada.target.id
        }
      }
    }, { rootMargin: '-20% 0px -70% 0px' })
    for (const id of ids) {
      const elemento = document.getElementById(id)
      if (elemento) {
        observador.observe(elemento)
      }
    }
  })

  onBeforeUnmount(() => observador?.disconnect())

  return { activa }
}
