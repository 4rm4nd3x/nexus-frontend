'use client'

import { Constantes } from '@/config/Constantes'

interface Props {
  children: React.ReactNode
}

const LoginCoverVristo = ({ children }: Props) => {
  return (
    <div>
      <div className="absolute inset-0">
        <img
          src="/assets/images/auth/bg-gradient.png"
          alt="bg"
          className="h-full w-full object-cover"
        />
      </div>

      <div className="relative flex min-h-screen items-center justify-center bg-[url(/assets/images/auth/map.png)] bg-cover bg-center px-6 py-10 dark:bg-[#060818]">
        <div className="relative flex w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
          <div className="relative hidden w-1/2 flex-col items-center justify-center bg-white p-12 md:flex">
            <div className="absolute top-6 left-6 grid grid-cols-4 gap-1 opacity-20">
              {[...Array(16)].map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-slate-300"
                />
              ))}
            </div>

            {/* Logo */}
            <img
              src={Constantes.logoUrl}
              alt={Constantes.siteName || 'Logo'}
              className="w-full max-w-[320px]"
            />

            <div className="absolute bottom-6 left-6 grid grid-cols-4 gap-1">
              {[...Array(16)].map((_, i) => (
                <div
                  key={i}
                  className="h-1.5 w-1.5 rounded-full bg-slate-200"
                />
              ))}
            </div>
          </div>

          <div className="relative flex w-full flex-col justify-center bg-[#1e5ca6] px-8 py-14 text-white md:w-1/2 sm:px-12">
            <div className="absolute top-6 right-6 grid grid-cols-4 gap-1 opacity-30">
              {[...Array(16)].map((_, i) => (
                <div key={i} className="h-1.5 w-1.5 rounded-full bg-white" />
              ))}
            </div>

            {/* Logo visible únicamente en formato responsivo (móviles y tablets) - Ocupa 100% de ancho sin márgenes ni padding */}
            <div className="-mx-8 -mt-14 mb-8 bg-white py-4 px-6 flex justify-center items-center md:hidden border-b border-gray-100 sm:-mx-12 z-10">
              <img
                src={Constantes.logoUrl}
                alt={Constantes.siteName || 'Logo'}
                className="max-h-[75px] w-auto object-contain"
              />
            </div>

            {children}

            <div className="absolute bottom-6 right-6 grid grid-cols-4 gap-1 opacity-30">
              {[...Array(16)].map((_, i) => (
                <div key={i} className="h-1.5 w-1.5 rounded-full bg-white" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginCoverVristo
