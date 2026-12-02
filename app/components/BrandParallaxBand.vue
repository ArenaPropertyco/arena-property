<script setup lang="ts">
import { motion, useScroll, useTransform } from 'motion-v'

/**
 * Franja de paralaje entre capítulos: una imagen de ambiente que se desplaza más
 * despacio que la página y, encima, la frase o el cierre que le pasa el padre. Si la
 * imagen no carga queda el fondo carbón de la marca; con `prefers-reduced-motion`
 * la imagen queda quieta.
 */
const props = withDefaults(defineProps<{
  imagen: string
  /** Alto mínimo de la franja: `normal` para una cita, `alto` para el cierre. */
  tamano?: 'normal' | 'alto'
  reducirMovimiento?: boolean
}>(), { tamano: 'normal', reducirMovimiento: false })

const franja = ref<HTMLElement | null>(null)
const { scrollYProgress } = useScroll({ target: franja, offset: ['start end', 'end start'] })
const imagenY = useTransform(scrollYProgress, [0, 1], ['-12%', '12%'])
const imagenEscala = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.05, 1.15])
const textoY = useTransform(scrollYProgress, [0, 1], [30, -30])

function si<T>(estilo: T): T | undefined {
  return props.reducirMovimiento ? undefined : estilo
}

const fallida = ref(false)
</script>

<template>
  <section
    ref="franja"
    class="relative isolate flex items-center overflow-hidden bg-ink-950 text-ink-50"
    :class="tamano === 'alto' ? 'min-h-[80svh] py-24' : 'min-h-[55svh] py-16'"
    data-test="franja-paralaje"
  >
    <motion.div
      class="absolute -inset-y-[14%] inset-x-0 -z-20"
      :style="si({ y: imagenY, scale: imagenEscala })"
      aria-hidden="true"
    >
      <img
        v-if="!fallida"
        :src="imagen"
        alt=""
        class="size-full object-cover opacity-60"
        loading="lazy"
        @error="fallida = true"
      >
    </motion.div>
    <div
      class="absolute inset-0 -z-10 bg-gradient-to-b from-ink-950/85 via-ink-950/40 to-ink-950/85"
      aria-hidden="true"
    />
    <UContainer class="w-full">
      <motion.div :style="si({ y: textoY })">
        <slot />
      </motion.div>
    </UContainer>
  </section>
</template>
