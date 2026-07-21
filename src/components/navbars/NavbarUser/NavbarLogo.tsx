import React from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'

export const NavbarLogo: React.FC = () => {
  const router = useRouter()

  return (
    <div
      className="flex items-center cursor-pointer"
      onClick={() => router.replace('/admin/home')}
    >
      <Image
        src={Constantes.logoUrl}
        alt={Constantes.siteName || 'Logo'}
        width={180}
        height={60}
        className="w-auto h-auto max-w-full"
      />
    </div>
  )
}
