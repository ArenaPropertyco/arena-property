<script setup lang="ts">
import { motion, useScroll, useTransform } from 'motion-v'
import { imagenDelManual, LOGOS_DE_MARCA } from '#shared/content/manual-de-marca'

/**
 * Portada del manual de marca: pantalla completa y oscura, con el titular en serif
 * y el logotipo en blanco. Con `motion-v` el fondo, el texto y la pista de scroll se
 * mueven a velocidades distintas al bajar (paralaje); con `prefers-reduced-motion`
 * nada se mueve y el contenido es el mismo, quieto. La imagen de fondo es
 * decorativa: si no carga, queda el degradado de la marca.
 */
const props = withDefaults(defineProps<{
  reducirMovimiento?: boolean
  /** Hay una descarga en curso: el botón del paquete se muestra ocupado. */
  ocupado?: boolean
}>(), { reducirMovimiento: false, ocupado: false })

const emit = defineEmits<{ descargarTodo: [] }>()

const { t } = useI18n()

const logo = LOGOS_DE_MARCA.find(l => l.formato === 'horizontal' && l.tono === 'blanco')!
const fondo = imagenDelManual('hero').png

const portada = ref<HTMLElement | null>(null)
const { scrollYProgress } = useScroll({ target: portada, offset: ['start start', 'end start'] })
const fondoY = useTransform(scrollYProgress, [0, 1], ['0%', '22%'])
const fondoEscala = useTransform(scrollYProgress, [0, 1], [1.06, 1.18])
const textoY = useTransform(scrollYProgress, [0, 1], ['0%', '-28%'])
const textoOpacidad = useTransform(scrollYProgress, [0, 0.75], [1, 0])
const pistaY = useTransform(scrollYProgress, [0, 1], ['0%', '140%'])

/** Con menos movimiento ningún estilo animado se aplica. */
function si<T>(estilo: T): T | undefined {
  return props.reducirMovimiento ? undefined : estilo
}

/** Revelado escalonado del texto, en CSS: existe aunque no corra JavaScript. */
function revelado(posicion: number) {
  return props.reducirMovimiento
    ? {}
    : { class: 'manual-revelado', style: { animationDelay: `${150 + posicion * 120}ms` } }
}

const fallida = ref(false)
</script>

<template>
  <section
    ref="portada"
    class="relative isolate flex min-h-svh items-center overflow-hidden bg-ink-950 pb-24 pt-32 text-ink-50 sm:pt-40"
    :aria-label="t('brandManual.hero.titleA')"
    data-test="manual-portada"
  >
    <motion.div
      class="absolute -inset-[6%] -z-30"
      :style="si({ y: fondoY, scale: fondoEscala })"
      aria-hidden="true"
    >
      <img
        v-if="!fallida"
        :src="fondo"
        alt=""
        class="size-full object-cover opacity-70"
        fetchpriority="high"
        @error="fallida = true"
      >
    </motion.div>
    <div
      class="absolute inset-0 -z-20 bg-gradient-to-b from-ink-950/80 via-ink-950/55 to-ink-950"
      aria-hidden="true"
    />

    <UContainer class="w-full">
      <motion.div
        class="max-w-4xl"
        :style="si({ y: textoY, opacity: textoOpacidad })"
      >
        <img
          v-bind="revelado(0)"
          :src="logo.png"
          :width="logo.ancho"
          :height="logo.alto"
          alt=""
          class="mb-8 h-12 w-auto sm:h-16"
          data-test="manual-logo"
        >

        <p
          v-bind="revelado(1)"
          class="mb-6 font-mono text-xs uppercase tracking-[0.32em] text-arena-300"
        >
          {{ t('brandManual.eyebrow') }}
        </p>

        <h1
          v-bind="revelado(2)"
          class="font-display text-5xl font-medium leading-[0.98] text-balance sm:text-7xl lg:text-8xl"
        >
          {{ t('brandManual.hero.titleA') }}
          <em class="block text-arena-300">{{ t('brandManual.hero.titleB') }}</em>
        </h1>

        <p
          v-bind="revelado(3)"
          class="mt-6 max-w-xl font-display text-xl italic text-ink-100/80 sm:text-2xl"
        >
          {{ t('brandManual.hero.lede') }}
        </p>

        <dl
          v-bind="revelado(4)"
          class="mt-10 flex flex-wrap gap-x-10 gap-y-4 font-mono text-xs text-ink-100/60"
        >
          <div>
            <dt class="mb-1 font-sans text-sm font-bold text-arena-300">
              {{ t('brandManual.hero.scope') }}
            </dt>
            <dd>{{ t('brandManual.hero.scopeValue') }}</dd>
          </div>
          <div>
            <dt class="mb-1 font-sans text-sm font-bold text-arena-300">
              {{ t('brandManual.hero.use') }}
            </dt>
            <dd>{{ t('brandManual.hero.useValue') }}</dd>
          </div>
          <div>
            <dt class="mb-1 font-sans text-sm font-bold text-arena-300">
              {{ t('brandManual.hero.version') }}
            </dt>
            <dd>{{ t('brandManual.hero.versionValue') }}</dd>
          </div>
        </dl>

        <div
          v-bind="revelado(5)"
          class="mt-10"
        >
          <UButton
            size="xl"
            icon="i-lucide-download"
            :loading="ocupado"
            :label="t('brandManual.downloads.all')"
            data-test="manual-descargar-todo-portada"
            @click="emit('descargarTodo')"
          />
        </div>
      </motion.div>
    </UContainer>

    <motion.div
      class="absolute inset-x-0 bottom-6 flex flex-col items-center gap-2 text-arena-300"
      :style="si({ y: pistaY })"
      aria-hidden="true"
    >
      <span class="font-mono text-[0.65rem] uppercase tracking-[0.3em]">{{ t('brandManual.hero.scroll') }}</span>
      <UIcon
        name="i-lucide-chevron-down"
        class="size-5"
      />
    </motion.div>
  </section>
</template>

<style scoped>
@media (prefers-reduced-motion: no-preference) {
  .manual-revelado {
    animation: manual-revelado 900ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
}

@keyframes manual-revelado {
  from {
    opacity: 0;
    transform: translateY(24px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
