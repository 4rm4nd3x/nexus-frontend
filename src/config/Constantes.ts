import { env } from 'next-runtime-env'

export const Constantes = {
  baseUrl: env('NEXT_PUBLIC_BASE_URL') ?? '',
  siteName: env('NEXT_PUBLIC_SITE_NAME') ?? '',
  sitePath: env('NEXT_PUBLIC_PATH') ?? '',
  appEnv: env('NEXT_PUBLIC_APP_ENV') ?? '',  
  firmadorUrl: env('NEXT_PUBLIC_FIRMADOR_URL') ?? '',
  apiOpenStreetMap: 'https://nominatim.openstreetmap.org',
  entidad:
    env('NEXT_PUBLIC_ENTIDAD') ??
    'Nexus Core',
  logoUrl: env('NEXT_PUBLIC_LOGO_URL') ?? '/assets/images/logo.png',
}

export const CatalogoErrores: Record<string, string> = {
  'E-01': 'El usuario no tiene privilegios para ingresar al sistema',
  'E-02': 'El registro público no está habilitado en este sistema',
}
