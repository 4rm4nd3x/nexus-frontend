import { Metadata } from 'next'
import { siteName } from '@/utils'
import { AplicacionesDatatable } from './ui/AplicacionesDatatable'

export const metadata: Metadata = {
  title: `Aplicaciones - ${siteName()}`,
  description: 'Gestión de aplicaciones registradas',
}

export default function AplicacionesPage() {
  return <AplicacionesDatatable />
}
