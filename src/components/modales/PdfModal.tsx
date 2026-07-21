'use client'

import { useEffect, useState } from 'react'
import { Constantes } from '@/config/Constantes'
import { useSession } from '@/hooks/useSession'

interface PdfModalProps {
  isOpen: boolean
  onClose: () => void
  pdfUrl: string
  statusUrl?: string
  title?: string
}

export const PdfModal = ({
  isOpen,
  onClose,
  pdfUrl,
  statusUrl,
  title = 'Visor de PDF',
}: PdfModalProps) => {
  const { sesionPeticion } = useSession()
  const [loading, setLoading] = useState(true)
  const [pdfBlobUrl, setPdfBlobUrl] = useState('')
  const [error, setError] = useState('')
  const [firmado, setFirmado] = useState(false)
  const [firmantes, setFirmantes] = useState<any[]>([])
  const [revisandoEstado, setRevisandoEstado] = useState(false)

  useEffect(() => {
    let cancelled = false
    const fetchPdf = async () => {
      if (!isOpen || !pdfUrl) return
      setLoading(true)
      setError('')
      try {
        const blob = await sesionPeticion<Blob>({
          method: 'get',
          url: pdfUrl,
          responseType: 'blob',
        })
        if (!cancelled) {
          const objectUrl = URL.createObjectURL(blob)
          setPdfBlobUrl(objectUrl)
        }
      } catch (err: any) {
        if (!cancelled) setError(err?.message || 'Error desconocido')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    fetchPdf()
    return () => {
      cancelled = true
      if (pdfBlobUrl) URL.revokeObjectURL(pdfBlobUrl)
    }
  }, [isOpen, pdfUrl, sesionPeticion])

  useEffect(() => {
    const verificarEstado = async () => {
      if (!isOpen || !statusUrl) {
        setFirmado(false)
        setFirmantes([])
        setRevisandoEstado(false)
        return
      }

      setFirmado(false)
      setFirmantes([])
      setRevisandoEstado(true)
      try {
        const json: any = await sesionPeticion({
          url: statusUrl,
        })
        setFirmado(json?.datos?.firmado || false)
        setFirmantes(json?.datos?.firmantes || [])
      } catch {
        setFirmado(false)
        setFirmantes([])
      } finally {
        setRevisandoEstado(false)
      }
    }
    verificarEstado()
  }, [isOpen, statusUrl, sesionPeticion])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 transition-opacity duration-300">
      <div
        className={`relative w-full ${firmantes.length > 0 ? 'max-w-7xl' : 'max-w-5xl'} h-[90vh] bg-white dark:bg-gray-800 rounded-lg shadow-2xl flex flex-col overflow-hidden animate__animated animate__zoomIn`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <div className="flex items-center gap-3">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">
              {title}
            </h3>
            {statusUrl && !revisandoEstado && (
              <span
                className={`rounded px-2 py-1 text-xs font-bold text-white ${
                  firmado ? 'bg-success' : 'bg-danger'
                }`}
              >
                {firmado ? 'FIRMADO DIGITALMENTE' : 'DOCUMENTO SIN FIRMA'}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
            title="Cerrar"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Content Wrapper */}
        <div className="flex flex-1 overflow-hidden">
          {/* PDF Viewer */}
          <div className="flex-1 relative bg-gray-100 dark:bg-gray-900">
            {loading && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 dark:bg-gray-800/80 z-10">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-3"></div>
                <p className="text-gray-600 dark:text-gray-400 font-medium">
                  Cargando PDF...
                </p>
              </div>
            )}

            {error ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="text-danger mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-16 w-16"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                </div>
                <p className="text-lg font-semibold text-gray-800 dark:text-white mb-2">
                  {error}
                </p>
                <button onClick={onClose} className="btn btn-primary">
                  Cerrar
                </button>
              </div>
            ) : (
              pdfBlobUrl && (
                <iframe
                  src={pdfBlobUrl}
                  className="w-full h-full border-none"
                  title="PDF Viewer"
                />
              )
            )}
          </div>

          {/* Firmantes Sidebar */}
          {firmantes.length > 0 && (
            <div className="w-80 bg-gray-50 dark:bg-gray-900 border-l dark:border-gray-700 overflow-y-auto p-4 flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5 text-success"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
                <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Firmas Digitales
                </h4>
              </div>

              <div className="space-y-4">
                {firmantes.map((f, i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-gray-800 rounded-lg border dark:border-gray-700 p-3 shadow-sm flex flex-col gap-1 transition-all hover:shadow-md"
                  >
                    <div className="font-bold text-gray-800 dark:text-gray-100 text-[13px] leading-tight mb-1">
                      {f.nombreSignatario}
                    </div>
                    <div className="font-bold text-gray-500 dark:text-gray-400 text-[11px] leading-snug">
                      {f.cargoSignatario || 'No especificado'}
                    </div>
                    <div className="text-gray-500 dark:text-gray-400 text-[11px] leading-snug">
                      {f.organizacionSignatario}
                    </div>
                    <div className="mt-2 pt-2 border-t dark:border-gray-700">
                      <div className="flex items-center gap-1.5 text-success font-bold text-[10px]">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          className="h-3.5 w-3.5"
                          viewBox="0 0 20 20"
                          fill="currentColor"
                        >
                          <path
                            fillRule="evenodd"
                            d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                            clipRule="evenodd"
                          />
                        </svg>
                        Firma válida por {f.nombreECA}
                      </div>
                      <div className="text-gray-400 dark:text-gray-500 text-[10px] italic mt-1">
                        {new Date(f.fechaFirma).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex justify-end items-center px-6 py-3 border-t dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
          <button
            onClick={onClose}
            className="btn btn-outline-danger btn-sm px-6"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  )
}
