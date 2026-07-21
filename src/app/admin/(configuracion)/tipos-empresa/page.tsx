import { Metadata } from 'next'
import { siteName } from '@/utils'
import { TiposEmpresaDatatable } from './ui/TiposEmpresaDatatable'

export const metadata: Metadata = {
  title: `Tipos de Empresa - ${siteName()}`,
  description: 'Gestión de tipos de empresa',
}

export default function TiposEmpresaPage() {
  return <TiposEmpresaDatatable />
}
