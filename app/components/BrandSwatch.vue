<script setup lang="ts">
import type { ColorDeMarca } from '#shared/content/manual-de-marca'

/**
 * Un color de la paleta: la muestra con su nombre y su valor, que se copia al tocarla,
 * y los dos formatos de descarga. El valor sale del manifiesto de marca; el color de
 * la muestra se aplica como estilo en línea (es el dato que se está mostrando, no un
 * color del diseño de la página).
 */
const props = defineProps<{
  color: ColorDeMarca
  nombre: string
  etiquetaCopiar: string
  etiquetaCopiado: string
  etiquetaSvg: string
  etiquetaPng: string
}>()

const emit = defineEmits<{
  copiar: [string]
  descargar: [ColorDeMarca, 'svg' | 'png']
}>()

const copiado = ref(false)

function copiar() {
  emit('copiar', props.color.hex)
  copiado.value = true
  setTimeout(() => copiado.value = false, 1200)
}
</script>

<template>
  <div
    class="flex flex-col gap-2"
    :data-test="`color-${color.id}`"
  >
    <button
      type="button"
      class="group relative flex aspect-[4/3] flex-col justify-end rounded-xl border border-default p-3 text-left transition-transform motion-safe:hover:-translate-y-1"
      :class="color.claro ? 'text-ink-800' : 'text-ink-50'"
      :style="{ backgroundColor: color.hex }"
      @click="copiar"
    >
      <span class="absolute right-3 top-3 font-mono text-[0.65rem] uppercase tracking-wider opacity-0 transition-opacity group-hover:opacity-80 group-focus-visible:opacity-80">
        {{ copiado ? etiquetaCopiado : etiquetaCopiar }}
      </span>
      <span class="text-sm font-bold">{{ nombre }}</span>
      <span
        class="font-mono text-xs opacity-85"
        data-test="color-hex"
      >{{ color.hex }}</span>
    </button>
    <div class="flex gap-2">
      <UButton
        size="xs"
        color="neutral"
        variant="ghost"
        icon="i-lucide-file-code-2"
        :label="etiquetaSvg"
        :data-test="`descargar-color-${color.id}-svg`"
        @click="emit('descargar', color, 'svg')"
      />
      <UButton
        size="xs"
        color="neutral"
        variant="ghost"
        icon="i-lucide-image"
        :label="etiquetaPng"
        :data-test="`descargar-color-${color.id}-png`"
        @click="emit('descargar', color, 'png')"
      />
    </div>
  </div>
</template>
