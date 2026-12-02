<script setup lang="ts">
/**
 * Una pareja «sí / no» del manual: lo correcto en verde y lo que no se hace en rojo,
 * los dos colores funcionales de la marca (nunca decorativos). Presenta; el texto
 * llega ya traducido.
 */
defineProps<{
  si: string
  no: string
  etiquetaSi: string
  etiquetaNo: string
}>()
</script>

<template>
  <div
    class="grid gap-3 sm:grid-cols-2"
    data-test="si-no"
  >
    <div class="rounded-r-lg border-l-4 border-success bg-success/10 p-4 text-sm">
      <span class="mb-1 block font-mono text-xs font-medium uppercase tracking-widest text-success">{{ etiquetaSi }}</span>
      <p class="text-default">
        {{ si }}
      </p>
    </div>
    <div class="rounded-r-lg border-l-4 border-error bg-error/10 p-4 text-sm">
      <span class="mb-1 block font-mono text-xs font-medium uppercase tracking-widest text-error">{{ etiquetaNo }}</span>
      <p class="text-default">
        {{ no }}
      </p>
    </div>
  </div>
</template>
