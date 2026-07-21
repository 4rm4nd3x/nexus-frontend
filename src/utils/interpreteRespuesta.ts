/**
 * Interpreta la respuesta del backend para extraer los datos útiles (arrays o filas).
 * Maneja los formatos:
 * - Array directo: [...]
 * - Objeto con data: { data: [...] }
 * - Objeto estandarizado: { datos: [...] } o { datos: { filas: [...] } }
 */
export const InterpreteRespuesta = (res: any): any[] => {
  if (!res) return []

  if (Array.isArray(res)) {
    return res
  }

  // Formato estandarizado { finalizado, mensaje, datos }
  if (res.datos) {
    if (Array.isArray(res.datos)) {
      return res.datos
    }
    if (res.datos.filas && Array.isArray(res.datos.filas)) {
      return res.datos.filas
    }
    if (res.datos.data && Array.isArray(res.datos.data)) {
      return res.datos.data
    }
  }

  // Otros formatos heredados
  if (res.data && Array.isArray(res.data)) {
    return res.data
  }

  return []
}
