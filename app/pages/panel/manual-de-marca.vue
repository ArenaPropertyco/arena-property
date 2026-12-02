<script setup lang="ts">
import {
  APLICACIONES,
  ARCHIVOS_DEL_LOGO,
  COLORES_DE_MARCA,
  FILAS_DE_TIPOGRAFIA,
  IDS_DEL_MANUAL,
  IMAGENES_DEL_MANUAL,
  LO_QUE_NO_SOMOS,
  LOGO_EDITABLE,
  LOGOS_DE_MARCA,
  PARES_SI_NO,
  PILARES_DE_VOZ,
  PRINCIPIOS_DE_TONO,
  SECCIONES_DEL_MANUAL,
  TIPOGRAFIAS_DE_MARCA,
  USOS_DE_LA_PALETA,
  USOS_DEL_LOGO,
  imagenDelManual,
} from '#shared/content/manual-de-marca'
import type { ColorDeMarca, FormatoDeLogo, LogoDeMarca, TonoDeLogo } from '#shared/content/manual-de-marca'

/**
 * Manual de marca v1.0 — página interna del equipo que administra (Superadmin y
 * Administrador): qué es Arena, cómo suena, el logotipo, la paleta, la tipografía y
 * sus aplicaciones, con todo lo descargable en SVG y PNG y un paquete .zip.
 *
 * La página orquesta: recorre el manifiesto `shared/content/manual-de-marca`, pasa
 * a los componentes lo que cada capítulo necesita y atiende sus eventos (descargar,
 * copiar, ir a un capítulo). Todo el texto sale de `brandManual.*`; no lleva
 * formularios ni tablas. Movimiento: paralaje de la portada y de las franjas con
 * `motion-v`, y revelado de los capítulos con CSS ligado al scroll; todo se apaga
 * con `prefers-reduced-motion`.
 */
definePageMeta({ layout: 'manual', acceso: { soloAdministracion: true } })

const { t } = useI18n()
const localePath = useLocalePath()
const toast = useToast()
const { reducirMovimiento } = useMovimientoReducido()
const { ocupado, progreso, descargarArchivo, descargarColor, descargarPaquete } = useDescargasDeMarca()
const { activa } = useSeccionActiva(IDS_DEL_MANUAL)

// Material interno: que ningún buscador lo indexe aunque alguien lo enlace.
useSeoMeta({ title: t('nav.brandManual'), robots: 'noindex, nofollow' })

const secciones = computed(() => SECCIONES_DEL_MANUAL.map(seccion => ({
  ...seccion,
  titulo: t(`brandManual.nav.sections.${seccion.id}`),
})))

const FORMATOS: readonly FormatoDeLogo[] = ['horizontal', 'vertical', 'icono']
const CLAVE_DE_FORMATO: Record<FormatoDeLogo, string> = { horizontal: 'horizontal', vertical: 'vertical', icono: 'icon' }
const CLAVE_DE_TONO: Record<TonoDeLogo, string> = { color: 'color', negro: 'black', blanco: 'white' }

const logosPorFormato = computed(() => FORMATOS.map(formato => ({
  formato,
  titulo: t(`brandManual.identity.formats.${CLAVE_DE_FORMATO[formato]}`),
  logos: LOGOS_DE_MARCA.filter(logo => logo.formato === formato),
})))

function nombreDeLogo(logo: LogoDeMarca): string {
  return `${t(`brandManual.identity.formats.${CLAVE_DE_FORMATO[logo.formato]}`)} · ${t(`brandManual.identity.tones.${CLAVE_DE_TONO[logo.tono]}`)}`
}

/** La fuente editable se muestra con la misma tarjeta que los logos. */
const logoEditable: LogoDeMarca = {
  id: LOGO_EDITABLE.id,
  formato: 'vertical',
  tono: 'color',
  svg: LOGO_EDITABLE.svg,
  png: LOGO_EDITABLE.png,
  ancho: 1080,
  alto: 1080,
}

const archivosDelLogo = computed(() => ARCHIVOS_DEL_LOGO.map(id => ({
  nombre: t(`brandManual.identity.files.${id}.name`),
  texto: t(`brandManual.identity.files.${id}.text`),
})))

const usosDeLaPaleta = computed(() => USOS_DE_LA_PALETA.map(id => ({
  nombre: t(`brandManual.palette.usage.${id}.name`),
  texto: t(`brandManual.palette.usage.${id}.text`),
})))

const filasDeTipografia = computed(() => FILAS_DE_TIPOGRAFIA.map(id => ({
  nombre: t(`brandManual.typography.rows.${id}.name`),
  texto: t(`brandManual.typography.rows.${id}.spec`),
})))

const nombreDeColor = (color: ColorDeMarca) => t(`brandManual.palette.colors.${color.id}.name`)

/** Cada descarga termina avisando: si falló, por qué; si salió bien, que ya está. */
function avisar(resultado: { ok: boolean, clave?: string }) {
  if (!resultado.ok && resultado.clave) {
    toast.add({ title: t(resultado.clave), color: 'error' })
  }
}

async function bajarArchivo(url: string) {
  avisar(await descargarArchivo(url))
}

async function bajarColor(color: ColorDeMarca, formato: 'svg' | 'png') {
  avisar(await descargarColor(color, nombreDeColor(color), formato))
}

async function bajarTodo() {
  const resultado = await descargarPaquete(nombreDeColor)
  avisar(resultado)
  if (resultado.ok) {
    toast.add({ title: t('brandManual.downloads.done'), color: 'success' })
  }
}

async function copiar(hex: string) {
  try {
    await navigator.clipboard.writeText(hex)
  }
  catch {
    // Sin permiso de portapapeles la muestra igual dice «Copiado»; el valor sigue a la vista.
  }
}

/** Desplazamiento a un capítulo: suave salvo que se haya pedido menos movimiento. */
function irA(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: reducirMovimiento.value ? 'auto' : 'smooth', block: 'start' })
}
</script>

<template>
  <div data-test="manual-de-marca">
    <BrandManualNav
      :secciones="secciones"
      :activa="activa"
      :volver="localePath('/panel')"
      :ocupado="ocupado === 'paquete'"
      :progreso="progreso"
      @ir="irA"
      @descargar-todo="bajarTodo"
    />

    <BrandManualHero
      :reducir-movimiento="reducirMovimiento"
      :ocupado="ocupado === 'paquete'"
      @descargar-todo="bajarTodo"
    />

    <!-- 01 · La marca -->
    <BrandChapter
      id="brand"
      numero="01"
      :titulo="t('brandManual.nav.sections.brand')"
    >
      <p class="font-mono text-xs uppercase tracking-[0.24em] text-success">
        {{ t('brandManual.brand.kicker') }}
      </p>
      <div class="max-w-3xl space-y-4 text-lg text-muted">
        <p>{{ t('brandManual.brand.p1') }}</p>
        <p>{{ t('brandManual.brand.p2') }}</p>
        <p>{{ t('brandManual.brand.p3') }}</p>
      </div>
    </BrandChapter>

    <BrandParallaxBand
      :imagen="imagenDelManual('pattern').png"
      :reducir-movimiento="reducirMovimiento"
    >
      <blockquote class="mx-auto max-w-3xl border-l-4 border-arena-500 pl-6 font-display text-2xl italic text-ink-50 sm:text-4xl">
        {{ t('brandManual.brand.quote') }}
      </blockquote>
    </BrandParallaxBand>

    <BrandChapter
      id="brand-publico"
      :titulo="t('brandManual.brand.audienceTitle')"
    >
      <div class="grid gap-10 md:grid-cols-2">
        <p class="text-lg text-muted">
          {{ t('brandManual.brand.audience') }}
        </p>
        <div>
          <h3 class="mb-3 font-mono text-xs uppercase tracking-[0.24em] text-error">
            {{ t('brandManual.brand.notTitle') }}
          </h3>
          <ul class="space-y-3">
            <li
              v-for="id in LO_QUE_NO_SOMOS"
              :key="id"
              class="relative pl-6 text-muted before:absolute before:left-0 before:top-2 before:size-2 before:rotate-45 before:bg-error"
            >
              {{ t(`brandManual.brand.not.${id}`) }}
            </li>
          </ul>
        </div>
      </div>
    </BrandChapter>

    <BrandTideline />

    <!-- 02 · Personalidad y voz -->
    <BrandChapter
      id="voice"
      numero="02"
      :titulo="t('brandManual.nav.sections.voice')"
    >
      <p class="font-mono text-xs uppercase tracking-[0.24em] text-success">
        {{ t('brandManual.voice.kicker') }}
      </p>
      <div class="grid items-center gap-8 lg:grid-cols-2">
        <p class="text-lg text-muted">
          {{ t('brandManual.voice.lead') }}
        </p>
        <img
          :src="imagenDelManual('voice').png"
          :alt="t('brandManual.voice.imageAlt')"
          class="aspect-video w-full rounded-2xl object-cover"
          loading="lazy"
          data-test="voz-imagen"
          @error="($event.target as HTMLImageElement).style.display = 'none'"
        >
      </div>

      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div
          v-for="id in PILARES_DE_VOZ"
          :key="id"
          class="rounded-xl border border-default border-t-4 border-t-primary bg-elevated p-4"
          :data-test="`pilar-${id}`"
        >
          <h3 class="font-display text-2xl italic text-highlighted">
            {{ t(`brandManual.voice.pillars.${id}.title`) }}
          </h3>
          <p class="mt-1 font-mono text-[0.7rem] uppercase text-muted">
            {{ t(`brandManual.voice.pillars.${id}.tag`) }}
          </p>
        </div>
      </div>

      <div>
        <h3 class="mb-3 font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ t('brandManual.voice.toneTitle') }}
        </h3>
        <ul class="max-w-3xl space-y-3">
          <li
            v-for="id in PRINCIPIOS_DE_TONO"
            :key="id"
            class="relative pl-6 text-muted before:absolute before:left-0 before:top-2 before:size-2 before:rounded-full before:bg-primary"
          >
            {{ t(`brandManual.voice.tone.${id}`) }}
          </li>
        </ul>
      </div>

      <div class="space-y-3">
        <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ t('brandManual.voice.yesNoTitle') }}
        </h3>
        <BrandDoDont
          v-for="id in PARES_SI_NO"
          :key="id"
          :si="t(`brandManual.voice.pairs.${id}.yes`)"
          :no="t(`brandManual.voice.pairs.${id}.no`)"
          :etiqueta-si="t('brandManual.voice.yes')"
          :etiqueta-no="t('brandManual.voice.no')"
        />
      </div>
    </BrandChapter>

    <BrandTideline />

    <!-- 03 · Identidad visual -->
    <BrandChapter
      id="identity"
      numero="03"
      :titulo="t('brandManual.nav.sections.identity')"
    >
      <p class="max-w-3xl text-lg text-muted">
        {{ t('brandManual.identity.lead') }}
      </p>

      <div
        v-for="grupo in logosPorFormato"
        :key="grupo.formato"
        class="space-y-3"
        :data-test="`grupo-${grupo.formato}`"
      >
        <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ grupo.titulo }}
        </h3>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <BrandLogoCard
            v-for="logo in grupo.logos"
            :key="logo.id"
            :logo="logo"
            :nombre="nombreDeLogo(logo)"
            :etiqueta-svg="t('brandManual.identity.svg')"
            :etiqueta-png="t('brandManual.identity.png')"
            :ocupado="ocupado"
            @descargar="bajarArchivo"
          />
        </div>
      </div>

      <div class="grid items-start gap-8 lg:grid-cols-2">
        <div class="space-y-3">
          <h3 class="font-display text-2xl text-highlighted">
            {{ t('brandManual.identity.monogramTitle') }}
          </h3>
          <p class="text-muted">
            {{ t('brandManual.identity.monogram') }}
          </p>
        </div>
        <div class="space-y-3">
          <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
            {{ t('brandManual.identity.editableTitle') }}
          </h3>
          <BrandLogoCard
            :logo="logoEditable"
            :nombre="t('brandManual.identity.files.editable.name')"
            :etiqueta-svg="t('brandManual.identity.svg')"
            :etiqueta-png="t('brandManual.identity.png')"
            :ocupado="ocupado"
            @descargar="bajarArchivo"
          />
        </div>
      </div>

      <div class="space-y-2">
        <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ t('brandManual.identity.filesTitle') }}
        </h3>
        <BrandSpecList :items="archivosDelLogo" />
      </div>

      <div class="space-y-3">
        <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ t('brandManual.identity.usageTitle') }}
        </h3>
        <BrandDoDont
          v-for="id in USOS_DEL_LOGO"
          :key="id"
          :si="t(`brandManual.identity.usage.${id}.yes`)"
          :no="t(`brandManual.identity.usage.${id}.no`)"
          :etiqueta-si="t('brandManual.voice.yes')"
          :etiqueta-no="t('brandManual.voice.no')"
        />
      </div>
    </BrandChapter>

    <BrandTideline />

    <!-- 04 · Paleta de color -->
    <BrandChapter
      id="palette"
      numero="04"
      :titulo="t('brandManual.nav.sections.palette')"
    >
      <p class="max-w-3xl text-lg text-muted">
        {{ t('brandManual.palette.lead') }}
      </p>
      <img
        :src="imagenDelManual('palette').png"
        :alt="t('brandManual.palette.imageAlt')"
        class="aspect-[21/9] w-full rounded-2xl object-cover"
        loading="lazy"
        data-test="paleta-imagen"
        @error="($event.target as HTMLImageElement).style.display = 'none'"
      >

      <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <BrandSwatch
          v-for="color in COLORES_DE_MARCA"
          :key="color.id"
          :color="color"
          :nombre="nombreDeColor(color)"
          :etiqueta-copiar="t('brandManual.palette.copy')"
          :etiqueta-copiado="t('brandManual.palette.copied')"
          :etiqueta-svg="t('brandManual.downloads.colorSvg')"
          :etiqueta-png="t('brandManual.downloads.colorPng')"
          @copiar="copiar"
          @descargar="bajarColor"
        />
      </div>
      <p class="text-sm italic text-muted">
        {{ t('brandManual.palette.footnote') }}
      </p>

      <div class="space-y-2">
        <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ t('brandManual.palette.usageTitle') }}
        </h3>
        <BrandSpecList :items="usosDeLaPaleta" />
      </div>
    </BrandChapter>

    <BrandTideline />

    <!-- 05 · Tipografía -->
    <BrandChapter
      id="typography"
      numero="05"
      :titulo="t('brandManual.nav.sections.typography')"
    >
      <p class="max-w-3xl text-lg text-muted">
        {{ t('brandManual.typography.lead') }}
      </p>
      <div>
        <BrandTypeSpecimen
          v-for="tipografia in TIPOGRAFIAS_DE_MARCA"
          :key="tipografia.id"
          :tipografia="tipografia"
          :etiqueta="t(`brandManual.typography.specimens.${tipografia.id}.label`)"
          :muestra="t(`brandManual.typography.specimens.${tipografia.id}.sample`)"
          :descripcion="t(`brandManual.typography.specimens.${tipografia.id}.meta`)"
        />
      </div>
      <div class="space-y-2">
        <h3 class="font-mono text-xs uppercase tracking-[0.24em] text-success">
          {{ t('brandManual.typography.rowsTitle') }}
        </h3>
        <BrandSpecList :items="filasDeTipografia" />
      </div>
    </BrandChapter>

    <BrandTideline />

    <!-- 06 · Aplicaciones -->
    <BrandChapter
      id="applications"
      numero="06"
      :titulo="t('brandManual.nav.sections.applications')"
    >
      <p class="max-w-3xl text-lg text-muted">
        {{ t('brandManual.applications.lead') }}
      </p>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <BrandApplicationCard
          v-for="aplicacion in APLICACIONES"
          :key="aplicacion"
          :aplicacion="aplicacion"
          :titulo="t(`brandManual.applications.cards.${aplicacion}.title`)"
          :texto="t(`brandManual.applications.cards.${aplicacion}.text`)"
          :nombre="t('brandManual.applications.mockName')"
          :marca="aplicacion === 'landing' ? t('brandManual.applications.mockLanding') : t('app.name')"
        />
      </div>

      <div class="space-y-3">
        <h3 class="font-display text-2xl text-highlighted">
          {{ t('brandManual.downloads.imagesTitle') }}
        </h3>
        <p class="max-w-3xl text-sm text-muted">
          {{ t('brandManual.downloads.imagesLead') }}
        </p>
        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <BrandImageCard
            v-for="imagen in IMAGENES_DEL_MANUAL"
            :key="imagen.id"
            :imagen="imagen"
            :etiqueta="t(`brandManual.downloads.image.${imagen.id}`)"
            :etiqueta-png="t('brandManual.identity.png')"
            :ocupado="ocupado"
            @descargar="bajarArchivo"
          />
        </div>
      </div>
    </BrandChapter>

    <!-- 07 · Gobernanza -->
    <BrandParallaxBand
      id="governance"
      :imagen="imagenDelManual('closing').png"
      tamano="alto"
      :reducir-movimiento="reducirMovimiento"
      class="scroll-mt-32"
    >
      <div class="mx-auto max-w-3xl text-center">
        <p class="mb-4 font-mono text-xs uppercase tracking-[0.24em] text-arena-300">
          07 · {{ t('brandManual.governance.kicker') }}
        </p>
        <p class="font-display text-2xl italic sm:text-3xl">
          {{ t('brandManual.governance.text') }}
        </p>
        <p class="mt-8 font-mono text-xs uppercase tracking-[0.3em] text-arena-300">
          {{ t('brandManual.governance.brandline') }}
        </p>
      </div>
    </BrandParallaxBand>

    <footer class="bg-default py-8 text-center font-mono text-xs text-muted">
      {{ t('brandManual.footer') }}
    </footer>
  </div>
</template>
