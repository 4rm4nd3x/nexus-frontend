import { Metadata } from 'next'
import { siteName } from '@/utils'
import { EmpresasDatatable } from './ui/EmpresasDatatable'

export const metadata: Metadata = {
  title: `Empresas - ${siteName()}`,
  description: 'Gestión de empresas registradas',
}

export default function EmpresasPage() {
  return <EmpresasDatatable />
}
