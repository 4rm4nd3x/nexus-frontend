'use client'

import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'

import IconUser from '@/components/Icon/IconUser'
import IconMail from '@/components/Icon/IconMail'
import IconLockDots from '@/components/Icon/IconLockDots'
import IconEye from '@/components/Icon/IconEye'

import { useAuth } from '@/context/AuthProvider'
import { OAuthButton } from './OAuthButton'
import { Constantes } from '@/config/Constantes'
import { QRCodeSVG } from 'qrcode.react'
import { Servicios } from '@/services'
import { imprimir } from '@/utils/imprimir'

{
  /*
  ================================================================
  TEMPLATE ANTERIOR (reemplazado el 03/06/2026)

  - Fondo: bg-white/60 backdrop-blur-lg
  - Título: "Inicio de sesión" en text-primary (#205aa7)
  - Campo "Usuario" con IconMail
  - Campo "Contraseña" con IconLockDots / IconEye
  - Botón "Iniciar sesión" con clase btn btn-gradient
  - Separador "O"
  - OAuth: Ingresa con Ciudadanía
  - Link: Regístrate

  NUEVO TEMPLATE:
  - Fondo: azul APS #1e5ca6 (heredado del panel derecho en LoginCoverVristo)
  - Título centrado con icono User en círculo
  - Campo "Nombre de usuario"
  - Campo "Contraseña" con toggle show/hide
  - Checkbox "Recordar Usuario" (persiste en localStorage)
  - Botón "ENTRAR" en cyan #00a3e0
  - OAuth + Register link preservados
  ================================================================
*/
}

/* VALIDACIONES */
const formSchema = z.object({
  usuario: z.string().min(1, 'El usuario es requerido'),
  contrasena: z.string().min(1, 'La contraseña es requerida'),
})

type FormValues = z.infer<typeof formSchema>

export default function LoginContainer() {
  const router = useRouter()
  const { data: estadoData } = useQuery<any>({ queryKey: ['estado'] })
  const { ingresar, progresoLogin, ingresarConCodigo } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberEmail, setRememberEmail] = useState(false)
  const [loginMode, setLoginMode] = useState<'credentials' | 'qr'>(
    'credentials'
  )
  const [qrToken, setQrToken] = useState<string | null>(null)
  const [qrExpired, setQrExpired] = useState<boolean>(false)
  const [timeLeft, setTimeLeft] = useState<number>(0)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
  })

  /* Cargar email recordado al montar el componente */
  useEffect(() => {
    const saved = localStorage.getItem('rememberedEmail')
    if (saved) {
      setValue('usuario', saved)
      setRememberEmail(true)
    }
  }, [setValue])

  const iniciarSesion = async (data: FormValues) => {
    /* Persistir email si el checkbox está marcado */
    if (rememberEmail) {
      localStorage.setItem('rememberedEmail', data.usuario)
    } else {
      localStorage.removeItem('rememberedEmail')
    }
    await ingresar(data)
  }

  const loadQrToken = async () => {
    try {
      setQrExpired(false)
      const res = await Servicios.post({
        url: `${Constantes.baseUrl}/auth/qr/generate`,
      })
      if (res?.datos?.qrToken) {
        setQrToken(res.datos.qrToken)
        const expiry = new Date(res.datos.expiresAt).getTime()
        const diff = Math.max(0, Math.floor((expiry - Date.now()) / 1000))
        setTimeLeft(diff)
      }
    } catch (err) {
      imprimir('Error generating QR token:', err)
    }
  }

  // Effect to load QR token on mode toggle
  useEffect(() => {
    if (loginMode === 'qr') {
      loadQrToken()
    } else {
      setQrToken(null)
    }
  }, [loginMode])

  // Effect to handle countdown and polling
  useEffect(() => {
    if (loginMode !== 'qr' || !qrToken || qrExpired) return

    // Countdown timer
    const countdownTimer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(countdownTimer)
          setQrExpired(true)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    // Polling timer
    const pollingTimer = setInterval(async () => {
      try {
        const res = await Servicios.get({
          url: `${Constantes.baseUrl}/auth/qr/status/${qrToken}`,
        })
        if (res?.datos?.status === 'COMPLETED') {
          clearInterval(pollingTimer)
          clearInterval(countdownTimer)
          await ingresarConCodigo(res.datos.codigo)
        } else if (res?.datos?.status === 'EXPIRED') {
          clearInterval(pollingTimer)
          clearInterval(countdownTimer)
          setQrExpired(true)
        }
      } catch (err) {
        imprimir('Error polling QR status:', err)
      }
    }, 2000)

    return () => {
      clearInterval(countdownTimer)
      clearInterval(pollingTimer)
    }
  }, [loginMode, qrToken, qrExpired, ingresarConCodigo])

  return (
    <div className="animate__animated animate__flipInY">
      {/* Encabezado del Formulario */}
      <div className="mx-auto mb-6 flex flex-col items-center text-center">
        <div className="mb-3 hidden md:flex h-16 w-16 items-center justify-center rounded-full border-2 border-white/80 bg-white/10 shadow-inner">
          <IconUser className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">Iniciar Sesión</h2>
      </div>

      {/* Tabs para seleccionar el modo de login */}
      <div className="flex border-b border-white/20 mb-6">
        <button
          type="button"
          onClick={() => setLoginMode('credentials')}
          className={`flex-1 pb-3 text-center font-semibold text-sm transition-all focus:outline-none ${
            loginMode === 'credentials'
              ? 'text-white border-b-2 border-[#00a3e0]'
              : 'text-blue-200 hover:text-white'
          }`}
        >
          Usuario y Contraseña
        </button>
        <button
          type="button"
          onClick={() => setLoginMode('qr')}
          className={`flex-1 pb-3 text-center font-semibold text-sm transition-all focus:outline-none ${
            loginMode === 'qr'
              ? 'text-white border-b-2 border-[#00a3e0]'
              : 'text-blue-200 hover:text-white'
          }`}
        >
          Ingresar con QR
        </button>
      </div>

      {loginMode === 'qr' ? (
        <div className="flex flex-col items-center space-y-4 py-4 animate__animated animate__fadeIn">
          {qrExpired ? (
            <div className="flex flex-col items-center justify-center h-[220px] w-[220px] bg-white/10 rounded-xl border border-white/20 text-center p-4">
              <p className="text-sm font-semibold text-red-200 mb-4">
                El código QR ha expirado
              </p>
              <button
                type="button"
                onClick={loadQrToken}
                className="rounded-lg bg-[#00a3e0] px-4 py-2 font-bold text-xs text-white hover:bg-[#0082b3] transition"
              >
                Generar nuevo QR
              </button>
            </div>
          ) : qrToken ? (
            <div className="flex flex-col items-center bg-white p-4 rounded-2xl shadow-xl transition-all">
              <QRCodeSVG value={qrToken} size={180} />
            </div>
          ) : (
            <div className="flex items-center justify-center h-[220px] w-[220px] bg-white/10 rounded-xl border border-white/20">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-white"></div>
            </div>
          )}

          {!qrExpired && qrToken && (
            <p className="text-xs text-blue-200">
              El código se actualizará en{' '}
              <span className="font-bold text-white">{timeLeft}s</span>
            </p>
          )}

          <p className="text-sm text-center text-blue-100 tracking-wide max-w-[280px]">
            Escanea este código QR desde tu aplicación móvil autorizada para
            ingresar de forma segura.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit(iniciarSesion)} className="space-y-5">
          {/* Campo Usuario */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide text-blue-100">
              Nombre de usuario
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                {...register('usuario')}
                className="w-full rounded-xl bg-white px-4 py-3.5 pr-11 text-slate-900 placeholder-slate-400 shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="usuario"
              />
              <IconMail className="absolute right-4 h-5 w-5 text-slate-400" />
            </div>
            {errors.usuario && (
              <p className="text-red-200 text-xs mt-1">
                {errors.usuario.message}
              </p>
            )}
          </div>

          {/* Campo Contraseña */}
          <div className="space-y-1.5">
            <label className="text-sm font-medium tracking-wide text-blue-100">
              Contraseña
            </label>
            <div className="relative flex items-center">
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('contrasena')}
                className="w-full rounded-xl bg-white px-4 py-3.5 pr-20 text-slate-900 placeholder-slate-400 shadow-md transition-all focus:outline-none focus:ring-2 focus:ring-blue-300"
                placeholder="••••••••"
              />
              <IconLockDots className="absolute right-12 h-5 w-5 text-slate-400" />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
              >
                {showPassword ? (
                  <IconLockDots className="h-5 w-5" />
                ) : (
                  <IconEye className="h-5 w-5" />
                )}
              </button>
            </div>
            {errors.contrasena && (
              <p className="text-red-200 text-xs mt-1">
                {errors.contrasena.message}
              </p>
            )}
          </div>

          {/* Recordar Usuario y Olvido */}
          <div className="flex items-center justify-between pt-1 text-xs">
            <label className="flex items-center gap-2 cursor-pointer text-blue-100 hover:text-white transition">
              <input
                type="checkbox"
                checked={rememberEmail}
                onChange={(e) => setRememberEmail(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300 text-[#1e5ca6] focus:ring-0 cursor-pointer"
              />
              <span>Recordar Usuario</span>
            </label>
            <button
              type="button"
              onClick={() => router.push('/recuperacion')}
              className="font-medium text-blue-200 hover:text-white hover:underline transition-all"
            >
              ¿OLVIDASTE TU CONTRASEÑA?
            </button>
          </div>

          {/* Botón Entrar */}
          <button
            type="submit"
            disabled={progresoLogin}
            className="mt-4 w-full rounded-xl bg-[#00a3e0] py-3.5 font-bold tracking-wider text-white shadow-lg transition-all hover:bg-[#0082b3] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-cyan-300 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {progresoLogin ? 'INGRESANDO...' : 'ENTRAR'}
          </button>
        </form>
      )}

      {/* OAuth */}
      {estadoData?.oidcIssuerEnabled && (
        <>
          <div className="relative my-7 text-center">
            <span className="absolute inset-x-0 top-1/2 h-px bg-white/20"></span>
            <span className="relative px-2 text-blue-200 uppercase font-bold text-sm">
              O
            </span>
          </div>

          <div className="w-full flex justify-center">
            <OAuthButton
              text="Ingresa con Ciudadanía"
              logoSrc="/logo_ciudadania_redondo.svg"
              onClick={async () => {
                const res = await fetch(`${Constantes.baseUrl}/cd/login`)
                const data = await res.json()
                window.location.href = data.authUrl
              }}
            />
          </div>
        </>
      )}

      {estadoData?.registroPublicoHabilitar && (
        <div className="text-center text-xs mt-6 text-blue-100">
          ¿No tienes una cuenta?{' '}
          <Link
            href="/registro"
            className="font-bold text-[#00a3e0] hover:text-white hover:underline transition-all"
          >
            REGÍSTRATE AQUÍ
          </Link>
        </div>
      )}
    </div>
  )
}
