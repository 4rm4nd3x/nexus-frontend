import { FC } from 'react'
import Image from 'next/image'
import { Constantes } from '@/config/Constantes'

interface Props {
  mensaje?: string | undefined | null
  opaco?: boolean
  backgroundColor?: string
}

export const FullScreenLoading: FC<Props> = ({ mensaje, opaco, backgroundColor }) => {
  const backgroundStyle = backgroundColor
    ? { backgroundColor }
    : undefined

  const backgroundClass = backgroundColor
    ? ''
    : opaco
      ? 'bg-white dark:bg-[#060818]'
      : 'bg-white/80 dark:bg-[#060818]/80 backdrop-blur-sm'

  return (
    <div
      className={`flex flex-col justify-center items-center min-h-screen ${backgroundClass} fixed inset-0 z-[9999]`}
      style={backgroundStyle}
    >
      <div className="relative flex flex-col items-center">
        {/* Logo Container with Pulse Animation */}
        <div className="relative w-32 h-32 flex items-center justify-center animate-pulse">
          <Image
            src={Constantes.logoUrl}
            alt={`${Constantes.siteName || 'Nexus'} Logo`}
            width={90}
            height={90}
            className="object-contain"
            priority
          />

          {/* External Spinning Ring */}
          <div className="absolute inset-0 border-4 border-transparent border-t-primary border-r-primary rounded-full animate-spin"></div>
        </div>

        {mensaje && (
          <p className="mt-6 text-lg font-bold text-primary dark:text-white uppercase tracking-widest animate-bounce">
            {mensaje}
          </p>
        )}
      </div>
    </div>
  )
}
