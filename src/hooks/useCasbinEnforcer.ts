import { Enforcer } from 'casbin'
import { imprimir } from '@/utils/imprimir'
import { basicModel, basicPolicy } from '@/utils/casbin'
import { PoliticaType } from '@/app/login/types/loginTypes'
import { useCallback } from 'react'
import { CasbinTypes } from '@/types'

interface InterpretarPermisoParams {
  routerName: string
  enforcer?: Enforcer
  rol?: string
}

interface PermisoSobreAccionParams {
  enforcer?: Enforcer
  rol: string
  objeto: string
  accion: string
}

export const useCasbinEnforcer = () => {
  interface VerificarAutorizacionType {
    enforcer?: Enforcer
    politica?: PoliticaType
  }

  const inicializarCasbin = useCallback(async (politicas: string[][]) => {
    const casbinLib = await import('casbin')
    imprimir(`casbinLib 🪄`, casbinLib)

    const model = casbinLib.newModelFromString(basicModel)
    const policy = new casbinLib.StringAdapter(basicPolicy)
    const enforcerTemp: Enforcer = await casbinLib.newEnforcer(model, policy)

    // Filtrar solo políticas de frontend (campo p[3] = 'frontend')
    const politicasFiltradas = politicas.filter((p) => p[3] === 'frontend')
    imprimir(`Políticas filtradas (frontend):`, politicasFiltradas)

    for await (const p of politicasFiltradas) {
      // Solo usar los 3 campos que el modelo Casbin reconoce: sub, obj, act
      await enforcerTemp.addPolicy(p[0], p[1], p[2])
    }
    return enforcerTemp
  }, [])

  const verificarAutorizacion = useCallback(
    async ({
      enforcer,
      politica,
    }: VerificarAutorizacionType): Promise<boolean> => {
      return (
        (await enforcer?.enforce(
          politica?.sujeto,
          politica?.objeto,
          politica?.accion
        )) ?? false
      )
    },
    []
  )

  const permisoSobreAccion = useCallback(
    ({ enforcer, rol, objeto, accion }: PermisoSobreAccionParams) => {
      return verificarAutorizacion({
        enforcer,
        politica: {
          sujeto: rol,
          objeto: objeto,
          accion: accion,
        },
      })
    },
    [verificarAutorizacion]
  )

  const interpretarPermiso = useCallback(
    async ({
      routerName,
      enforcer,
      rol,
    }: InterpretarPermisoParams): Promise<CasbinTypes> => {
      const permisos: CasbinTypes = {
        read: false,
        create: false,
        update: false,
        delete: false,
      }

      if (!enforcer) {
        return permisos
      }

      // Obtener todas las políticas cargadas
      const policies = await enforcer.getPolicy()
      const actionsSet = new Set<string>(['read', 'create', 'update', 'delete'])

      // Extraer todas las acciones únicas de las políticas
      for (const p of policies) {
        if (p[2]) {
          const acts = p[2].split('|')
          for (const act of acts) {
            const trimmedAct = act.trim()
            if (trimmedAct) {
              actionsSet.add(trimmedAct)
            }
          }
        }
      }

      // Evaluar cada acción contra la autorización de casbin
      for (const action of actionsSet) {
        permisos[action] = await verificarAutorizacion({
          enforcer,
          politica: {
            sujeto: rol ?? '',
            objeto: routerName,
            accion: action,
          },
        })
      }

      return permisos
    },
    [verificarAutorizacion]
  )

  return { inicializarCasbin, interpretarPermiso, permisoSobreAccion }
}
