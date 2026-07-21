import { IZXCVBNResult } from 'zxcvbn-typescript'
import packageJson from '../../package.json'
import { Constantes } from '@/config/Constantes'

export const delay = (ms: number) => {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const encodeBase64 = (data: string) => {
  return Buffer.from(data).toString('base64')
}
export const decodeBase64 = (data: string) => {
  return Buffer.from(data, 'base64').toString('ascii')
}

export const titleCase = (word: string) => {
  return word.length <= 1
    ? word.toUpperCase()
    : word
        .toLowerCase()
        .split(' ')
        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
        .join(' ')
}

export const execChildProcess = async (comando: string) => {
  if (typeof window !== 'undefined') {
    throw new Error('execChildProcess no está disponible en el cliente')
  }
  const childProcess = require('child_process')
  return await new Promise((resolve, reject) => {
    childProcess.exec(comando, (error: any, stdout: string, stderr: string) => {
      return error ? reject(stderr) : resolve(stdout)
    })
  })
}

export const versionNumber = () => {
  return packageJson.version
}

export const serviceName = () => {
  return packageJson.name
}

export const siteName = () => {
  return Constantes.siteName ?? ''
}

export const seguridadPass = async (pass: string): Promise<IZXCVBNResult> => {
  const zxcvbnLib = (await import('zxcvbn-typescript')).default
  return zxcvbnLib(pass)
}

export const formatearMoneda = (valor: number | string) => {
  const num = typeof valor === 'string' ? parseFloat(valor) : valor
  if (!num && num !== 0) return ''
  return new Intl.NumberFormat('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num)
}

type SearchField<T> = string | ((item: T) => unknown)

export function filterByFields<T>(
  data: T[],
  search: string,
  fields: SearchField<T>[]
): T[] {
  const s = search.trim().toLowerCase()

  if (!s) {
    return data
  }

  return data.filter((item) =>
    fields.some((field) => {
      let value: unknown

      if (typeof field === 'function') {
        value = field(item)
      } else {
        value = field.split('.').reduce((acc: any, key) => acc?.[key], item)
      }

      return value?.toString().toLowerCase().includes(s)
    })
  )
}
