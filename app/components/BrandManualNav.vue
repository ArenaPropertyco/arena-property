<script setup lang="ts">
/**
 * Barra del manual de marca: el regreso al panel, los siete capítulos como enlaces
 * con el capítulo actual marcado y la descarga del paquete completo. Se queda fija
 * arriba al bajar; en móvil los capítulos se deslizan de lado en su propia fila.
 * Presenta y emite: qué capítulo está activo y cómo se desplaza la página lo decide
 * la página.
 */
defineProps<{
  secciones: { id: string, numero: string, titulo: string }[]
  activa: string | null
  /** Ruta localizada del panel. */
  volver: string
  ocupado?: boolean
  progreso?: { hechos: number, total: number }
}>()

const emit = defineEmits<{
  ir: [string]
  descargarTodo: []
}>()

const { t } = useI18n()
</script>

<template>
  <header
    class="sticky top-0 z-40 border-b border-default bg-default/85 backdrop-blur"
    data-test="manual-barra"
  >
    <UContainer class="flex items-center justify-between gap-3 py-2">
      <UButton
        :to="volver"
        color="neutral"
        variant="ghost"
        icon="i-lucide-arrow-left"
        :label="t('brandManual.nav.back')"
        data-test="manual-volver"
      />
      <UButton
        size="sm"
        icon="i-lucide-download"
        :loading="ocupado"
        :label="ocupado && progreso && progreso.total > 0
          ? t('brandManual.downloads.preparing', { done: progreso.hechos, total: progreso.total })
          : t('brandManual.downloads.all')"
        :title="t('brandManual.downloads.allHint')"
        data-test="manual-descargar-todo"
        @click="emit('descargarTodo')"
      />
    </UContainer>

    <nav
      class="border-t border-default"
      :aria-label="t('brandManual.nav.label')"
    >
      <UContainer>
        <ul class="flex gap-1 overflow-x-auto py-1.5">
          <li
            v-for="seccion in secciones"
            :key="seccion.id"
            class="shrink-0"
          >
            <a
              :href="`#${seccion.id}`"
              class="flex items-baseline gap-2 rounded-md px-3 py-1.5 text-sm transition-colors"
              :class="activa === seccion.id ? 'bg-primary/15 text-highlighted' : 'text-muted hover:bg-elevated hover:text-highlighted'"
              :aria-current="activa === seccion.id ? 'true' : undefined"
              :data-test="`manual-enlace-${seccion.id}`"
              @click.prevent="emit('ir', seccion.id)"
            >
              <span class="font-mono text-xs text-primary">{{ seccion.numero }}</span>
              {{ seccion.titulo }}
            </a>
          </li>
        </ul>
      </UContainer>
    </nav>
  </header>
</template>
