<script setup lang="ts">
/**
 * Lista de especificaciones del manual: un nombre en cifras y su descripción, en
 * dos columnas desde `sm` y apiladas en móvil. Reemplaza a las tablas del documento
 * original, que a 320 px obligaban a desplazarse de lado.
 */
defineProps<{
  items: { nombre: string, texto: string }[]
}>()
</script>

<template>
  <dl
    class="divide-y divide-default"
    data-test="especificaciones"
  >
    <div
      v-for="item in items"
      :key="item.nombre"
      class="grid gap-1 py-3 sm:grid-cols-[minmax(0,14rem)_1fr] sm:gap-6"
    >
      <dt class="font-mono text-sm font-medium text-primary">
        {{ item.nombre }}
      </dt>
      <dd class="text-sm text-muted">
        {{ item.texto }}
      </dd>
    </div>
  </dl>
</template>
