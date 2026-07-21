'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useQuery } from '@tanstack/react-query'
import { Box, Typography, CircularProgress, Alert } from '@mui/material'
import { z } from 'zod'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import { Constantes } from '@/config/Constantes'
import { useAlerts } from '@/hooks'
import IconUser from '@/components/Icon/IconUser'
import IconLockDots from '@/components/Icon/IconLockDots'
import IconEye from '@/components/Icon/IconEye'

// Schemas
const step1Schema = z.object({
  nombres: z.string().min(1, 'El nombre es obligatorio'),
  primerApellido: z.string().optional(),
  segundoApellido: z.string().optional(),
  tipoDocumento: z.string().min(1, 'El tipo de documento es obligatorio'),
  nroDocumento: z.string().min(1, 'El número de documento es obligatorio'),
  fechaNacimiento: z.string().min(1, 'La fecha de nacimiento es obligatoria'),
}).refine(data => data.primerApellido || data.segundoApellido, {
  message: 'Debe ingresar al menos un apellido (primer o segundo apellido)',
  path: ['primerApellido'],
})

type Step1Values = z.infer<typeof step1Schema>

export default function RegistroPage() {
  const router = useRouter()
  const { Alerta } = useAlerts()
  const [step, setStep] = useState<number>(1)
  const [loading, setLoading] = useState<boolean>(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMode, setSuccessMode] = useState<'ACTIVE' | 'PENDING' | null>(null)

  // Cache/State of validated data
  const [datosPersonales, setDatosPersonales] = useState<Step1Values | null>(null)

  // Email verification state
  const [correo, setCorreo] = useState<string>('')
  const [codigoCorreo, setCodigoCorreo] = useState<string>('')
  const [correoEnviado, setCorreoEnviado] = useState<boolean>(false)
  const [correoVerificado, setCorreoVerificado] = useState<boolean>(false)
  const [correoCooldown, setCorreoCooldown] = useState<number>(0)

  // Phone verification state
  const [telefono, setTelefono] = useState<string>('')
  const [codigoTelefono, setCodigoTelefono] = useState<string>('')
  const [telefonoEnviado, setTelefonoEnviado] = useState<boolean>(false)
  const [telefonoVerificado, setTelefonoVerificado] = useState<boolean>(false)
  const [telefonoCooldown, setTelefonoCooldown] = useState<number>(0)

  // Password fields
  const [contrasena, setContrasena] = useState<string>('')
  const [contrasenaRepetir, setContrasenaRepetir] = useState<string>('')
  const [showPassword, setShowPassword] = useState<boolean>(false)

  // Get system config from /estado
  const { data: estadoData, isLoading: configLoading } = useQuery<any>({
    queryKey: ['estado'],
    queryFn: async () => {
      const res = await fetch(`${Constantes.baseUrl}/estado`)
      return res.json()
    },
  })

  // Email timer cooldown
  useEffect(() => {
    if (correoCooldown > 0) {
      const timer = setTimeout(() => setCorreoCooldown(correoCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [correoCooldown])

  // Phone timer cooldown
  useEffect(() => {
    if (telefonoCooldown > 0) {
      const timer = setTimeout(() => setTelefonoCooldown(telefonoCooldown - 1), 1000)
      return () => clearTimeout(timer)
    }
  }, [telefonoCooldown])

  // React Hook Form for Step 1
  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Step1Values>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      nombres: '',
      primerApellido: '',
      segundoApellido: '',
      tipoDocumento: 'CI',
      nroDocumento: '',
      fechaNacimiento: '',
    },
  })
  if (configLoading) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/images/auth/bg-gradient.png"
            alt="bg"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative z-10 w-full max-w-2xl flex flex-col items-center justify-center bg-[url(/assets/images/auth/map.png)] bg-cover bg-center sm:px-6 px-0 py-10">
          <Box className="w-full bg-white/95 backdrop-blur-md shadow-2xl rounded-none sm:rounded-2xl border border-slate-100 text-slate-800 animate__animated animate__fadeInUp overflow-hidden">
            <Box className="bg-[#1e5ca6] px-6 sm:px-8 py-6 flex flex-col items-center text-center">
              <Typography variant="h6" className="font-extrabold tracking-tight text-white">
                Registro de Usuario
              </Typography>
            </Box>
            <Box className="px-6 sm:px-8 py-10 text-center flex flex-col items-center justify-center">
              <CircularProgress color="primary" size={40} />
              <Typography className="mt-4 text-sm font-semibold text-slate-700">Cargando configuración...</Typography>
            </Box>
          </Box>
        </div>
      </div>
    )
  }

  if (!estadoData?.registroPublicoHabilitar) {
    return (
      <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="/assets/images/auth/bg-gradient.png"
            alt="bg"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="relative z-10 w-full max-w-2xl flex flex-col items-center justify-center bg-[url(/assets/images/auth/map.png)] bg-cover bg-center sm:px-6 px-0 py-10">
          <Box className="w-full bg-white/95 backdrop-blur-md shadow-2xl rounded-none sm:rounded-2xl border border-slate-100 text-slate-800 animate__animated animate__fadeInUp overflow-hidden">
            <Box className="bg-[#1e5ca6] px-6 sm:px-8 py-6 flex flex-col items-center text-center">
              <Typography variant="h6" className="font-extrabold tracking-tight text-white">
                Registro Deshabilitado
              </Typography>
            </Box>
            <Box className="px-6 sm:px-8 py-10 text-center">
              <Alert severity="error" className="mb-6 rounded-xl">
                El registro público no está habilitado en esta plataforma.
              </Alert>
              <button
                type="button"
                className="w-full bg-[#1e5ca6] hover:bg-[#164780] font-bold text-white rounded-xl py-3"
                onClick={() => router.push('/login')}
              >
                VOLVER AL INICIO
              </button>
            </Box>
          </Box>
        </div>
      </div>
    )
  }

  // Action: Step 1 Submit
  const onSubmitStep1 = async (data: Step1Values) => {
    setLoading(true)
    setErrorMsg(null)
    try {
      const response = await fetch(`${Constantes.baseUrl}/usuarios/registro-publico/verificar-persona`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona: data }),
      })

      const resData = await response.json()

      if (!response.ok) {
        throw new Error(resData.mensaje || 'Error al verificar la información personal.')
      }

      if (resData.datos?.tieneCuenta) {
        let msg = 'Ya tienes una cuenta de usuario registrada. '
        if (estadoData?.oidcIssuerEnabled) {
          msg += 'Puedes realizar tu autenticación con Ciudadanía Digital o ingresar al sistema. '
        }
        msg += 'En caso de haber olvidado tu contraseña, solicita la recuperación de tu cuenta.'
        setErrorMsg(msg)
      } else {
        setDatosPersonales(data)
        setStep(2)
      }
    } catch (error: any) {
      setErrorMsg(error.message || 'No se ha podido realizar la contrastación de datos con SEGIP.')
    } finally {
      setLoading(false)
    }
  }

  // Action: Step 2 - Send email code
  const enviarCodigoDeCorreo = async () => {
    if (!correo || !z.string().email().safeParse(correo).success) {
      Alerta({ mensaje: 'Ingrese un correo electrónico válido', variant: 'error' })
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${Constantes.baseUrl}/usuarios/registro-publico/codigo-correo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correoElectronico: correo }),
      })
      const resData = await res.json()
      if (!res.ok) {
        throw new Error(resData.mensaje || 'El correo electrónico ya está registrado.')
      }
      setCorreoEnviado(true)
      setCorreoCooldown(60)
      Alerta({ mensaje: 'Código enviado con éxito a su correo electrónico', variant: 'success' })
    } catch (error: any) {
      Alerta({ mensaje: error.message, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Action: Step 2 - Verify email code
  const verificarElCodigoCorreo = async () => {
    if (!codigoCorreo) {
      Alerta({ mensaje: 'Ingrese el código de verificación', variant: 'error' })
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${Constantes.baseUrl}/usuarios/registro-publico/verificar-codigo-correo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correoElectronico: correo, codigo: codigoCorreo }),
      })
      const resData = await res.json()
      if (!res.ok) {
        throw new Error(resData.mensaje || 'Código de correo electrónico inválido.')
      }
      setCorreoVerificado(true)
      Alerta({ mensaje: 'Correo electrónico verificado con éxito', variant: 'success' })
    } catch (error: any) {
      Alerta({ mensaje: error.message, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Action: Step 2 - Send phone code
  const enviarCodigoDeTelefono = async () => {
    if (!telefono || !/^[67]\d{7}$/.test(telefono)) {
      Alerta({ mensaje: 'El número de teléfono debe tener 8 dígitos y comenzar con 6 o 7', variant: 'error' })
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${Constantes.baseUrl}/usuarios/registro-publico/codigo-telefono`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono }),
      })
      const resData = await res.json()
      if (!res.ok) {
        throw new Error(resData.mensaje || 'El número de teléfono ya está registrado.')
      }
      setTelefonoEnviado(true)
      setTelefonoCooldown(60)
      Alerta({ mensaje: 'Código SMS enviado con éxito a su teléfono', variant: 'success' })
    } catch (error: any) {
      Alerta({ mensaje: error.message, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Action: Step 2 - Verify phone code
  const verificarElCodigoTelefono = async () => {
    if (!codigoTelefono) {
      Alerta({ mensaje: 'Ingrese el código de verificación SMS', variant: 'error' })
      return
    }
    setLoading(true)
    try {
      const res = await fetch(`${Constantes.baseUrl}/usuarios/registro-publico/verificar-codigo-telefono`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefono, codigo: codigoTelefono }),
      })
      const resData = await res.json()
      if (!res.ok) {
        throw new Error(resData.mensaje || 'Código de verificación SMS inválido.')
      }
      setTelefonoVerificado(true)
      Alerta({ mensaje: 'Teléfono verificado con éxito', variant: 'success' })
    } catch (error: any) {
      Alerta({ mensaje: error.message, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  // Password complexity check
  const getPasswordRequirements = () => {
    const nivel = estadoData?.registroPublicoNivelSeguridadContrasena || 'bajo'
    if (nivel === 'bajo') return 'Mínimo 6 caracteres.'
    if (nivel === 'medio') return 'Mínimo 8 caracteres, con letras y números.'
    return 'Mínimo 10 caracteres, con mayúsculas, minúsculas, números y caracteres especiales.'
  }

  const validatePasswordComplexity = (pwd: string) => {
    const nivel = estadoData?.registroPublicoNivelSeguridadContrasena || 'bajo'
    if (nivel === 'bajo') return pwd.length >= 6
    if (nivel === 'medio') return pwd.length >= 8 && /[a-zA-Z]/.test(pwd) && /\d/.test(pwd)
    if (nivel === 'alto') {
      const specialCharRegex = /[!@#$%^&*()_+\-=[\]{};':",./<>?|\\`~]/
      return pwd.length >= 10 && /[a-z]/.test(pwd) && /[A-Z]/.test(pwd) && /\d/.test(pwd) && specialCharRegex.test(pwd)
    }
    return false
  }

  // Action: Final Step - Create account
  const finalizarRegistro = async () => {
    if (!contrasena) {
      Alerta({ mensaje: 'Ingrese la contraseña', variant: 'error' })
      return
    }
    if (contrasena !== contrasenaRepetir) {
      Alerta({ mensaje: 'Las contraseñas no coinciden', variant: 'error' })
      return
    }
    if (!validatePasswordComplexity(contrasena)) {
      Alerta({ mensaje: `La contraseña no cumple el nivel de seguridad: ${getPasswordRequirements()}`, variant: 'error' })
      return
    }

    setLoading(true)
    try {
      const payload = {
        persona: datosPersonales,
        correoElectronico: correo,
        contrasena,
        codigoCorreo,
        telefono: estadoData?.registroPublicoValidarTelefono ? telefono : undefined,
        codigoTelefono: estadoData?.registroPublicoValidarTelefono ? codigoTelefono : undefined,
      }

      const res = await fetch(`${Constantes.baseUrl}/usuarios/registro-publico/crear-cuenta`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      const resData = await res.json()
      if (!res.ok) {
        throw new Error(resData.mensaje || 'Error al crear la cuenta.')
      }

      setSuccessMode(resData.datos?.estado || 'PENDING')
      setStep(4)
    } catch (error: any) {
      Alerta({ mensaje: error.message, variant: 'error' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 z-0">
        <img
          src="/assets/images/auth/bg-gradient.png"
          alt="bg"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Map Pattern Overlay & Center Content */}
      <div className="relative z-10 w-full max-w-2xl flex flex-col items-center justify-center bg-[url(/assets/images/auth/map.png)] bg-cover bg-center sm:px-6 px-0 py-10">
        {/* Form Card (Lighter background, clean styling) */}
        <Box className="w-full bg-white/95 backdrop-blur-md shadow-2xl rounded-none sm:rounded-2xl border border-slate-100 text-slate-800 animate__animated animate__fadeInUp overflow-hidden">
          {/* Card Header (Same color of login #1e5ca6) */}
          <Box className="bg-[#1e5ca6] px-6 sm:px-8 py-5 flex flex-col items-center text-center">
            <Typography variant="h5" className="font-extrabold tracking-tight text-white">
              {step === 4 ? 'Registro Completado' : 'Registro de Usuario'}
            </Typography>
            {step < 4 && (
              <Typography variant="caption" className="text-blue-200 mt-1 inline-block uppercase tracking-wider font-extrabold text-xs">
                Paso {step} de 3
              </Typography>
            )}
          </Box>

          <Box className="px-6 sm:px-8 py-8">
            {/* error alert */}
            {errorMsg && (
              <Alert severity="error" className="mb-5 rounded-xl text-slate-900 font-semibold" onClose={() => setErrorMsg(null)}>
                {errorMsg}
              </Alert>
            )}

            {/* STEP 1: Datos Personales */}
            {step === 1 && (
              <form onSubmit={handleSubmit(onSubmitStep1)} className="space-y-4">
                {/* Ayuda Ciudadanía Digital */}
                {estadoData?.oidcIssuerEnabled && (
                  <Box className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded-xl text-xs text-blue-800 flex items-center mb-6 shadow-sm">
                    <img
                      src="/logo_ciudadania_redondo.svg"
                      alt="Ciudadanía Digital"
                      className="w-12 h-12 object-contain flex-shrink-0 mr-4 bg-white p-1 rounded-full shadow-sm"
                    />
                    <Box className="flex-1 space-y-1">
                      <Typography className="font-bold text-blue-900 block text-xs">
                        ¿Prefieres registrarte de forma automática?
                      </Typography>
                      <Typography className="text-xs text-slate-600 leading-relaxed">
                        Si cuentas con <strong>Ciudadanía Digital</strong>, puedes registrarte e ingresar al instante sin llenar formularios.
                      </Typography>
                      <div className="pt-1">
                        <button
                          type="button"
                          disabled={loading}
                          onClick={async () => {
                            try {
                              setLoading(true)
                              const res = await fetch(`${Constantes.baseUrl}/cd/login`)
                              const data = await res.json()
                              if (data.authUrl) {
                                window.location.href = data.authUrl
                              } else {
                                throw new Error('No se pudo iniciar el flujo de Ciudadanía Digital.')
                              }
                            } catch (err: any) {
                              Alerta({ mensaje: err.message || 'Error al conectar con Ciudadanía Digital', variant: 'error' })
                            } finally {
                              setLoading(false)
                            }
                          }}
                          className="inline-flex items-center font-bold text-[#1e5ca6] hover:text-[#164780] underline transition disabled:opacity-50"
                        >
                          Iniciar Registro con Ciudadanía Digital &rarr;
                        </button>
                      </div>
                    </Box>
                  </Box>
                )}

                <Box className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Nombres *</label>
                  <Controller
                    name="nombres"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="text"
                        {...field}
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm transition-all"
                        placeholder="Nombres de la persona"
                      />
                    )}
                  />
                  {errors.nombres && <Typography className="text-red-600 text-xs mt-0.5">{errors.nombres.message}</Typography>}
                </Box>

                <Box className="flex gap-3">
                  <Box className="flex-1 space-y-1">
                    <label className="text-xs font-bold text-slate-700">Primer Apellido</label>
                    <Controller
                      name="primerApellido"
                      control={control}
                      render={({ field }) => (
                        <input
                          type="text"
                          {...field}
                          className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm transition-all"
                          placeholder="Primer Apellido"
                        />
                      )}
                    />
                    {errors.primerApellido && <Typography className="text-red-600 text-xs mt-0.5">{errors.primerApellido.message}</Typography>}
                  </Box>
                  <Box className="flex-1 space-y-1">
                    <label className="text-xs font-bold text-slate-700">Segundo Apellido</label>
                    <Controller
                      name="segundoApellido"
                      control={control}
                      render={({ field }) => (
                        <input
                          type="text"
                          {...field}
                          className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm transition-all"
                          placeholder="Segundo Apellido"
                        />
                      )}
                    />
                  </Box>
                </Box>

                <Box className="flex gap-3">
                  <Box className="w-1/3 space-y-1">
                    <label className="text-xs font-bold text-slate-700">Tipo Doc. *</label>
                    <Controller
                      name="tipoDocumento"
                      control={control}
                      render={({ field }) => (
                        <select
                          {...field}
                          className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm transition-all"
                        >
                          <option value="CI">CI</option>
                          <option value="CIE">CIE</option>
                          <option value="PASAPORTE">PASAPORTE</option>
                          <option value="OTRO">OTRO</option>
                        </select>
                      )}
                    />
                  </Box>
                  <Box className="w-2/3 space-y-1">
                    <label className="text-xs font-bold text-slate-700">Nro Documento *</label>
                    <Controller
                      name="nroDocumento"
                      control={control}
                      render={({ field }) => (
                        <input
                          type="text"
                          {...field}
                          className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm transition-all"
                          placeholder="Número de documento"
                        />
                      )}
                    />
                    {errors.nroDocumento && <Typography className="text-red-600 text-xs mt-0.5">{errors.nroDocumento.message}</Typography>}
                  </Box>
                </Box>

                <Box className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Fecha de Nacimiento *</label>
                  <Controller
                    name="fechaNacimiento"
                    control={control}
                    render={({ field }) => (
                      <input
                        type="date"
                        {...field}
                        className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm transition-all"
                      />
                    )}
                  />
                  {errors.fechaNacimiento && <Typography className="text-red-600 text-xs mt-0.5">{errors.fechaNacimiento.message}</Typography>}
                </Box>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-xl bg-[#1e5ca6] py-3.5 mt-4 font-bold tracking-wider text-white shadow-md transition-all hover:bg-[#164780] active:scale-[0.98] disabled:opacity-60"
                >
                  {loading ? (
                    <CircularProgress color="inherit" size={20} />
                  ) : estadoData?.registroPublicoSegipContrastacion ? (
                    'VERIFICAR DATOS'
                  ) : (
                    'CONTINUAR'
                  )}
                </button>

                <Box className="text-center text-xs mt-4 text-slate-500">
                  ¿Ya tienes una cuenta?{' '}
                  <Link href="/login" className="font-bold text-[#1e5ca6] hover:text-[#164780] hover:underline transition">
                    INICIA SESIÓN
                  </Link>
                </Box>
              </form>
            )}

            {/* STEP 2: Datos de Contacto y Validación */}
            {step === 2 && (
              <Box className="space-y-5 animate__animated animate__fadeIn">
                {/* Validar Correo */}
                <Box className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">Correo Electrónico *</label>
                  <Box className="flex gap-2">
                    <input
                      type="email"
                      disabled={correoVerificado || loading}
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm disabled:opacity-60 transition-all"
                      placeholder="ejemplo@gmail.com"
                    />
                    {!correoVerificado && (
                      <button
                        type="button"
                        onClick={enviarCodigoDeCorreo}
                        disabled={correoCooldown > 0 || loading}
                        className="rounded-xl bg-[#1e5ca6] text-white font-bold text-xs px-3 hover:bg-[#164780] disabled:opacity-60"
                      >
                        {correoCooldown > 0 ? `${correoCooldown}s` : 'CÓDIGO'}
                      </button>
                    )}
                  </Box>

                  {correoEnviado && !correoVerificado && (
                    <Box className="flex gap-2 mt-2 animate__animated animate__slideInDown">
                      <input
                        type="text"
                        disabled={loading}
                        value={codigoCorreo}
                        onChange={(e) => setCodigoCorreo(e.target.value)}
                        className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm"
                        placeholder="Código de verificación"
                      />
                      <button
                        type="button"
                        onClick={verificarElCodigoCorreo}
                        disabled={loading}
                        className="rounded-xl bg-green-600 text-white font-bold text-xs px-4 hover:bg-green-700"
                      >
                        VERIFICAR
                      </button>
                    </Box>
                  )}

                  {correoVerificado && (
                    <Typography className="text-green-600 text-xs font-bold mt-1">✓ Correo Electrónico verificado correctamente</Typography>
                  )}
                </Box>

                {/* Validar Teléfono (opcional según config) */}
                {estadoData?.registroPublicoValidarTelefono && (
                  <Box className="space-y-2 border-t border-slate-100 pt-4">
                    <label className="text-xs font-bold text-slate-700">Número de Teléfono Celular *</label>
                    <Box className="flex gap-2">
                      <input
                        type="text"
                        disabled={telefonoVerificado || loading}
                        value={telefono}
                        onChange={(e) => setTelefono(e.target.value)}
                        className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm disabled:opacity-60 transition-all"
                        placeholder="Número de celular"
                      />
                      {!telefonoVerificado && (
                        <button
                          type="button"
                          onClick={enviarCodigoDeTelefono}
                          disabled={telefonoCooldown > 0 || loading}
                          className="rounded-xl bg-[#1e5ca6] text-white font-bold text-xs px-3 hover:bg-[#164780] disabled:opacity-60"
                        >
                          {telefonoCooldown > 0 ? `${telefonoCooldown}s` : 'SMS'}
                        </button>
                      )}
                    </Box>

                    {telefonoEnviado && !telefonoVerificado && (
                      <Box className="flex gap-2 mt-2 animate__animated animate__slideInDown">
                        <input
                          type="text"
                          disabled={loading}
                          value={codigoTelefono}
                          onChange={(e) => setCodigoTelefono(e.target.value)}
                          className="flex-1 rounded-xl bg-slate-50 border border-slate-200 px-4 py-2 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm shadow-sm"
                          placeholder="Código SMS recibido"
                        />
                        <button
                          type="button"
                          onClick={verificarElCodigoTelefono}
                          disabled={loading}
                          className="rounded-xl bg-green-600 text-white font-bold text-xs px-4 hover:bg-green-700"
                        >
                          VERIFICAR
                        </button>
                      </Box>
                    )}

                    {telefonoVerificado && (
                      <Typography className="text-green-600 text-xs font-bold mt-1">✓ Teléfono verificado correctamente</Typography>
                    )}
                  </Box>
                )}

                <Box className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="flex-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 transition-all"
                  >
                    ATRÁS
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={!correoVerificado || (estadoData?.registroPublicoValidarTelefono && !telefonoVerificado) || loading}
                    className="flex-1 rounded-xl bg-[#1e5ca6] text-white font-bold py-3 hover:bg-[#164780] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    CONTINUAR
                  </button>
                </Box>
              </Box>
            )}

            {/* STEP 3: Configurar Contraseña */}
            {step === 3 && (
              <Box className="space-y-4 animate__animated animate__fadeIn">
                <Box className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Nueva Contraseña</label>
                  <Box className="relative flex items-center">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={contrasena}
                      onChange={(e) => setContrasena(e.target.value)}
                      className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 pr-20 text-slate-900 placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm"
                      placeholder="Contraseña"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 text-slate-400 hover:text-slate-600 focus:outline-none"
                    >
                      {showPassword ? <IconLockDots className="h-4 w-4" /> : <IconEye className="h-4 w-4" />}
                    </button>
                  </Box>
                </Box>

                <Box className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Repetir Contraseña</label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={contrasenaRepetir}
                    onChange={(e) => setContrasenaRepetir(e.target.value)}
                    className="w-full rounded-xl bg-slate-50 border border-slate-200 px-4 py-2.5 text-slate-900 placeholder-slate-400 shadow-sm transition focus:outline-none focus:ring-2 focus:ring-[#1e5ca6]/30 focus:border-[#1e5ca6] focus:bg-white text-sm"
                    placeholder="Repetir Contraseña"
                  />
                </Box>

                {/* Password strength guide */}
                <Box className="bg-slate-50 rounded-xl p-3 border border-slate-200 text-xs text-slate-600 space-y-1">
                  <Typography variant="caption" className="font-bold text-slate-800 block">Requerimientos de contraseña:</Typography>
                  <Typography variant="caption" className="block">• {getPasswordRequirements()}</Typography>
                  {contrasena && (
                    <Typography
                      variant="caption"
                      className={`font-bold block mt-1 ${validatePasswordComplexity(contrasena) ? 'text-green-600' : 'text-red-600'}`}
                    >
                      {validatePasswordComplexity(contrasena) ? '✓ Cumple los requerimientos' : '✗ No cumple los requerimientos'}
                    </Typography>
                  )}
                </Box>

                <Box className="flex gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="flex-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 transition-all"
                  >
                    ATRÁS
                  </button>
                  <button
                    type="button"
                    onClick={finalizarRegistro}
                    disabled={loading || !validatePasswordComplexity(contrasena) || contrasena !== contrasenaRepetir}
                    className="flex-1 rounded-xl bg-[#1e5ca6] text-white font-bold py-3 hover:bg-[#164780] transition-all disabled:opacity-60"
                  >
                    {loading ? <CircularProgress color="inherit" size={20} /> : 'CREAR CUENTA'}
                  </button>
                </Box>
              </Box>
            )}

            {/* STEP 4: Registro completado con éxito */}
            {step === 4 && (
              <Box className="text-center py-4 space-y-4 animate__animated animate__fadeIn">
                {successMode === 'ACTIVO' ? (
                  <Box className="space-y-3">
                    <Alert severity="success" className="rounded-xl text-slate-900 font-semibold text-left">
                      ¡Su cuenta ha sido creada con éxito! Le hemos enviado un correo de bienvenida. Ya puede ingresar al sistema con su número de documento.
                    </Alert>
                  </Box>
                ) : (
                  <Box className="space-y-3">
                    <Alert severity="info" className="rounded-xl text-slate-900 font-semibold text-left">
                      Su registro se ha completado correctamente y está pendiente de verificación por el administrador. Se le enviará un correo electrónico una vez que su cuenta esté activa.
                    </Alert>
                  </Box>
                )}

                <button
                  type="button"
                  onClick={() => router.push('/login')}
                  className="w-full bg-[#1e5ca6] hover:bg-[#164780] font-bold text-white rounded-xl py-3 mt-4"
                >
                  IR A INICIAR SESIÓN
                </button>
              </Box>
            )}
          </Box>
        </Box>
      </div>
    </div>
  )
}
