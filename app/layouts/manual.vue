<script setup lang="ts">
/**
 * Layout del manual de marca: página interna, a todo el ancho y sin barra lateral,
 * para que el paralaje y los capítulos ocupen la pantalla. La navegación entre
 * capítulos y el regreso al panel los pone la propia página (`BrandManualNav`).
 * La guarda de acceso es de la ruta (`soloAdministracion`), no de este layout.
 */
</script>

<template>
  <div class="min-h-svh bg-default text-default">
    <slot />
  </div>
</template>
