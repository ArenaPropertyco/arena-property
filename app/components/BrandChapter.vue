<script setup lang="ts">
/**
 * Un capítulo del manual: número en cifras, título en serif y su contenido. Entra
 * en pantalla con un revelado ligado al scroll en CSS puro (`animation-timeline:
 * view()`): sin JavaScript, sin ocultar nada si el navegador no lo soporta y
 * apagado con `prefers-reduced-motion`.
 */
defineProps<{
  id: string
  /** «01»…«07»; sin número, el bloque es una continuación del capítulo anterior. */
  numero?: string
  titulo: string
}>()
</script>

<template>
  <section
    :id="id"
    class="scroll-mt-32 py-14 sm:py-20"
    :data-test="`capitulo-${id}`"
  >
    <UContainer>
      <header class="capitulo-revelado mb-8 flex items-baseline gap-4 border-b border-primary/35 pb-4 sm:mb-10">
        <span
          v-if="numero"
          class="font-mono text-base text-primary"
        >{{ numero }}</span>
        <h2 class="font-display text-3xl font-semibold text-highlighted sm:text-5xl">
          {{ titulo }}
        </h2>
      </header>
      <div class="capitulo-revelado space-y-8">
        <slot />
      </div>
    </UContainer>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  @supports (animation-timeline: view()) {
    .capitulo-revelado {
      animation: capitulo-revelado linear both;
      animation-timeline: view();
      animation-range: entry 0% entry 40%;
    }
  }
}

@keyframes capitulo-revelado {
  from {
    opacity: 0;
    transform: translateY(2rem);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
