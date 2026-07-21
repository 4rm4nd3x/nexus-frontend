import { Metadata } from 'next'
import { siteName } from '@/utils'
import { ClientesApiDatatable } from './ui/ClientesApiDatatable'

export const metadata: Metadata = {
  title: `Clientes API - ${siteName()}`,
  description: 'Gestión de clientes API y tokens de acceso',
}

export default function ClientesApiPage() {
  return <ClientesApiDatatable />
}
