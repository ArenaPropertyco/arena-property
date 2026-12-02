<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'
import { nombreParaMostrar } from '#shared/identity/perfil'
import { puede } from '#shared/permissions/mapa'
import { canSignUp } from '#shared/referrals/signup'

/**
 * Layout del panel privado (propietario, administrador, superadmin). Solo estructura:
 * la barra lateral es un componente y cada página aporta su propio panel.
 * Las entradas de gestión aparecen solo si la cuenta tiene la capacidad (HU-07),
 * decidido por el mapa de permisos y nunca por la vista.
 *
 * Es también el único punto del panel que consulta la cuenta: la baja a la barra
 * lateral por props y a la barra superior por el puente de `useCuentaDelPanel`.
 */
const { t } = useI18n()
const localePath = useLocalePath()
const { perfil, roles, cerrarSesion } = useCuenta()
// TR-03 · el contador de no leídas acompaña la entrada de la bandeja en todo el panel.
const { noLeidas } = useNotificaciones()
// HU-51 · RF-51.1 · quien entra al panel con una atribución pendiente la fija aquí,
// una sola vez: la base ignora el intento si el prospecto ya está atribuido.
const { aplicar: aplicarAtribucion } = useAtribucion()
onMounted(() => {
  aplicarAtribucion()
})

const cuenta = computed(() => {
  const datos = perfil.value
  if (!datos) {
    return null
  }

  return {
    nombre: nombreParaMostrar({ fullName: datos.full_name, email: datos.email }),
    email: datos.email ?? null,
    roles: roles.value,
  }
})

proveerCuentaDelPanel({ cuenta, salir: cerrarSesion })

const inicio = computed(() => localePath('/panel'))

const secciones = computed<NavigationMenuItem[]>(() => [
  { label: t('nav.dashboard'), icon: 'i-lucide-layout-dashboard', to: localePath('/panel') },
  // La pantalla de propiedades exige `gestionar_propiedades` (HU-08…HU-11): ofrecerla
  // a quien no la tiene solo produce un rebote al panel.
  ...(puede(roles.value, 'gestionar_propiedades')
    ? [{ label: t('nav.properties'), icon: 'i-lucide-building-2', to: localePath('/panel/propiedades') }]
    : []),
  // HU-13 · el Propietario tiene su calendario por semanas; el Administrador, la configuración (HU-12).
  // HU-19 · HU-20 · su estado de cuenta y su historial de semanas son suyos: el
  // Administrador lleva las finanzas desde cada propiedad (HU-23).
  ...(roles.value.includes('owner')
    ? [
        { label: t('nav.myCalendar'), icon: 'i-lucide-calendar-heart', to: localePath('/panel/mi-calendario') },
        { label: t('nav.weekHistory'), icon: 'i-lucide-history', to: localePath('/panel/mis-semanas') },
        { label: t('nav.finance'), icon: 'i-lucide-wallet', to: localePath('/panel/finanzas') },
        // HU-62 · su billetera: lo que debe o puede retirar en cada propiedad tras el corte mensual.
        { label: t('nav.ownerWallet'), icon: 'i-lucide-piggy-bank', to: localePath('/panel/mi-billetera') },
      ]
    : []),
  ...(puede(roles.value, 'gestionar_calendario')
    ? [{ label: t('nav.calendar'), icon: 'i-lucide-calendar-days', to: localePath('/panel/calendario') }]
    : []),
  {
    label: t('nav.inbox'),
    icon: 'i-lucide-bell',
    to: localePath('/panel/notificaciones'),
    badge: noLeidas.value > 0 ? String(noLeidas.value) : undefined,
  },
  // HU-29 · HU-30 · el historial de novedades: publica quien gestiona, lee el Propietario.
  { label: t('nav.notifications'), icon: 'i-lucide-megaphone', to: localePath('/panel/novedades') },
  // HU-49 · HU-50 · el Programa de Referidos: se ofrece a quien puede inscribirse
  // y a quien ya es Embajador, que es justo cuando la capacidad deja de aplicar.
  // La elegibilidad sale de `canSignUp` y no de la capacidad suelta: así el menú no
  // le ofrece al Superadmin una pantalla que solo puede decirle que no (RF-07.1).
  ...(canSignUp(roles.value, false).allowed || roles.value.includes('ambassador')
    ? [{ label: t('nav.referralProgram'), icon: 'i-lucide-handshake', to: localePath('/panel/embajador') }]
    : []),
  // HU-53 · el Embajador sigue a sus referidos; el Superadmin los ve todos (D-20).
  ...(puede(roles.value, 'ver_referidos')
    ? [{ label: t('nav.referrals'), icon: 'i-lucide-users-round', to: localePath('/panel/referidos') }]
    : []),
  // HU-55 · HU-56 · la billetera es del Embajador; la bandeja de retiros, del Superadmin (D-20).
  ...(puede(roles.value, 'ver_saldo_y_retirar')
    ? [{ label: t('nav.wallet'), icon: 'i-lucide-wallet-cards', to: localePath('/panel/billetera') }]
    : []),
  ...(puede(roles.value, 'definir_comision')
    ? [{ label: t('nav.commission'), icon: 'i-lucide-percent', to: localePath('/panel/comision') }]
    : []),
  ...(puede(roles.value, 'aprobar_pagos_comision')
    ? [{ label: t('nav.withdrawals'), icon: 'i-lucide-hand-coins', to: localePath('/panel/retiros') }]
    : []),
  // HU-63 · el tablero de cobros: el Administrador el de sus propiedades, el Superadmin todos.
  ...(puede(roles.value, 'confirmar_pagos_de_propietarios')
    ? [{ label: t('nav.collections'), icon: 'i-lucide-table-2', to: localePath('/panel/cobros') }]
    : []),
  ...(puede(roles.value, 'administrar_usuarios_y_roles')
    ? [
        { label: t('nav.roles'), icon: 'i-lucide-shield-check', to: localePath('/panel/roles') },
        { label: t('nav.admins'), icon: 'i-lucide-users', to: localePath('/panel/administradores') },
        { label: t('nav.ambassadors'), icon: 'i-lucide-megaphone', to: localePath('/panel/embajadores') },
        // HU-31 · RF-31.4 · el comunicado global es del Superadmin; la RLS lo repite.
        { label: t('nav.broadcasts'), icon: 'i-lucide-radio', to: localePath('/panel/comunicados') },
      ]
    : []),
  // El manual de marca es material interno del equipo que administra: Superadmin y
  // Administrador. La ruta lo exige (`soloAdministracion`); el menú solo lo ofrece a quien entra.
  ...(roles.value.some(rol => rol === 'superadmin' || rol === 'property_admin')
    ? [{ label: t('nav.brandManual'), icon: 'i-lucide-palette', to: localePath('/panel/manual-de-marca') }]
    : []),
  // HU-25 · RF-25.5 · HU-32 · RF-32.3 · el reporte y el dashboard globales son solo del Superadmin.
  ...(roles.value.includes('superadmin')
    ? [
        { label: t('nav.reports'), icon: 'i-lucide-file-spreadsheet', to: localePath('/panel/reportes') },
        { label: t('nav.metrics'), icon: 'i-lucide-bar-chart-3', to: localePath('/panel/metricas') },
      ]
    : []),
])
</script>

<template>
  <UDashboardGroup>
    <DashboardSidebar
      :items="secciones"
      :inicio="inicio"
      :cuenta="cuenta"
      @salir="cerrarSesion"
    />

    <slot />
  </UDashboardGroup>
</template>
