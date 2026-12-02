<script setup lang="ts">
import type { Aplicacion } from '#shared/content/manual-de-marca'

/**
 * Una aplicación de la marca con su maqueta dibujada en CSS (documento, landing,
 * presentación, papelería), igual que en el documento original. Las maquetas usan
 * solo los tokens de marca, así que valen en los dos temas.
 */
defineProps<{
  aplicacion: Aplicacion
  titulo: string
  texto: string
  /** Texto de ejemplo de la maqueta de papelería y de la landing. */
  nombre: string
  marca: string
}>()
</script>

<template>
  <article
    class="overflow-hidden rounded-2xl border border-default bg-default"
    :data-test="`aplicacion-${aplicacion}`"
  >
    <div class="flex h-40 items-center justify-center bg-arena-100">
      <!-- Documentos: portada carbón con el sello dorado -->
      <div
        v-if="aplicacion === 'documents'"
        class="relative h-4/5 w-3/5 bg-arena-50 shadow-lg"
      >
        <div class="h-1/4 bg-ink-950" />
        <span class="absolute left-[10%] top-[8%] size-5 rounded-full bg-arena-500" />
      </div>
      <!-- Landing: fondo oscuro y titular dorado -->
      <div
        v-else-if="aplicacion === 'landing'"
        class="relative h-4/5 w-4/5 bg-ink-950 shadow-lg"
      >
        <span class="absolute bottom-[16%] left-[10%] font-display text-lg italic text-arena-300">{{ marca }}</span>
      </div>
      <!-- Presentaciones: una idea por lámina -->
      <div
        v-else-if="aplicacion === 'decks'"
        class="flex h-4/5 w-4/5 flex-col gap-[8%] bg-arena-50 p-[12%] shadow-lg"
      >
        <i class="block h-2 w-3/5 rounded-sm bg-arena-500" />
        <i class="block h-2 w-2/5 rounded-sm bg-ink-500/30" />
        <i class="block h-2 w-1/2 rounded-sm bg-ink-500/30" />
      </div>
      <!-- Papelería: monograma junto al nombre -->
      <div
        v-else
        class="flex h-3/5 w-3/4 flex-col items-center justify-center gap-1 bg-arena-50 shadow-lg"
      >
        <b class="text-sm text-ink-950">{{ nombre }}</b>
        <small class="font-mono text-[0.6rem] text-ink-500">{{ marca }}</small>
      </div>
    </div>
    <div class="space-y-2 p-5">
      <h3 class="font-display text-xl text-highlighted">
        {{ titulo }}
      </h3>
      <p class="text-sm text-muted">
        {{ texto }}
      </p>
    </div>
  </article>
</template>
