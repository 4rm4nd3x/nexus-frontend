export type AplicacionRolType = {
  id: number
  aplicacionId: string
  rolId: string
  nombre: string
  estado: string
}

export type AplicacionType = {
  id: string
  nombre: string
  descripcion?: string | null
  logoPath?: string | null
  logoMimeType?: string | null
  rutaAplicacion: string
  rutaServicio: string
  estado: string
  roles?: AplicacionRolType[]
}
