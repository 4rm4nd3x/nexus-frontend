import { Fragment } from 'react'
import { Dialog, Transition } from '@headlessui/react'
import IconX from '@/components/Icon/IconX'
import { PoliticaCRUDType } from '../types/PoliticasCRUDTypes'
import { Icono } from '@/components/Icono'

interface ModalPoliticaDetalleProps {
  isOpen: boolean
  onClose: () => void
  politica: PoliticaCRUDType | null
}

export const ModalPoliticaDetalle = ({
  isOpen,
  onClose,
  politica,
}: ModalPoliticaDetalleProps) => {
  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" open={isOpen} onClose={onClose}>
        {/* FONDO */}
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/60 z-[9999]" />
        </Transition.Child>

        <div className="fixed inset-0 z-[9999] overflow-y-auto">
          <div className="flex min-h-screen items-center justify-center px-4 p-4">
            {/* MODAL */}
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark bg-white dark:bg-[#060818] shadow-2xl max-h-[90vh] flex flex-col">
                {/* HEADER */}
                <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 px-5 py-4 flex-shrink-0">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                      <Icono className="text-xl">security</Icono>
                    </div>
                    <div>
                      <h5 className="text-md font-bold leading-tight">Detalles de la política</h5>
                      <span className="text-[11px] text-gray-400 dark:text-gray-500">
                        Políticas de autorización Casbin (RBAC)
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
                    onClick={onClose}
                  >
                    <IconX />
                  </button>
                </div>

                {/* BODY (Scrollable) */}
                <div className="p-6 overflow-y-auto flex-1 space-y-5 text-sm">
                  {/* Dos Columnas */}
                  <div className="flex flex-col md:flex-row gap-5">
                    {/* Columna Izquierda */}
                    <div className="flex-1 flex flex-col gap-4">
                      <div>
                        <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1">
                          <Icono className="text-sm">admin_panel_settings</Icono> Sujeto (Rol / Usuario)
                        </span>
                        <div className="mt-1 font-medium text-gray-800 dark:text-gray-200">
                          {politica?.sujeto}
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1">
                          <Icono className="text-sm">folder_shared</Icono> Aplicación
                        </span>
                        <div className="mt-1 font-medium text-gray-800 dark:text-gray-200">
                          {politica?.app}
                        </div>
                      </div>
                    </div>

                    {/* Columna Derecha */}
                    <div className="flex-1 flex flex-col gap-4">
                      <div>
                        <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1">
                          <Icono className="text-sm">api</Icono> Objeto (Ruta de API / Recurso)
                        </span>
                        <div className="mt-1 font-medium text-gray-800 dark:text-gray-200 font-mono break-all bg-gray-50 dark:bg-gray-800/40 p-2 rounded">
                          {politica?.objeto}
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-bold text-gray-400 dark:text-gray-500 uppercase tracking-wider flex items-center gap-1">
                          <Icono className="text-sm">bolt</Icono> Acciones autorizadas (Verbos)
                        </span>
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {politica?.accion?.split('|').map((accion, index) => (
                            <span
                              key={index}
                              className="badge badge-outline-primary text-xs uppercase"
                            >
                              {accion}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* FOOTER */}
                <div className="flex justify-end px-5 py-4 border-t border-gray-100 dark:border-gray-800 flex-shrink-0">
                  <button
                    onClick={onClose}
                    type="button"
                    className="btn btn-outline-primary"
                  >
                    Cerrar
                  </button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  )
}
