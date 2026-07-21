export type ClienteApiType = {
  id: string
  nombre: string
  descripcion?: string | null
  token?: string | null
  tokenExpiracion?: string | null
  consumoHabilitado: boolean
  rutasPermitidas?: string[] | null
  ultimoConsumo?: string | null
  estado: string
  fechaCreacion?: string
  fechaModificacion?: string | null
}

export type ClienteApiConsumoType = {
  id: string
  clienteApiId: string
  ruta: string
  metodo: string
  statusCode?: number | null
  ip?: string | null
  userAgent?: string | null
  fechaConsumo: string
}

export type ClienteApiEstadisticasType = {
  totalConsumos: number
  consumeHoy: number
  rutasMasUsadas: Array<{
    ruta: string
    metodo: string
    total: string
  }>
}
