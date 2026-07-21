export type EmpresaType = {
  id: string
  nombre: string
  descripcion: string
  sigla: string
  codigo?: string | null
  logoPath?: string | null
  logoMimeType?: string | null
  estado: string
  tipoEmpresa?: string | null
}
