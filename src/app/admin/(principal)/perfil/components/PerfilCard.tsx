'use client'

import { UsuarioType } from '@/app/login/types/loginTypes'
import IconPencilPaper from '@/components/Icon/IconPencilPaper'
import IconLock from '@/components/Icon/IconLock'
import IconCamera from '@/components/Icon/IconCamera'
import { AvatarUsuario } from '@/components/ui/AvatarUsuario'

interface Props {
  usuario: UsuarioType | null
  onChangePassword: () => void
  onEditProfile: () => void
  onChangeFoto: () => void
}

export const PerfilCard = ({
  usuario,
  onChangePassword,
  onEditProfile,
  onChangeFoto,
}: Props) => {
  return (
    <div className="panel flex flex-col items-center">
      {/* Avatar */}
      <div className="relative mb-4">
        <AvatarUsuario
          idUsuario={usuario?.id}
          urlFoto={usuario?.urlFoto}
          nombres={usuario?.persona?.nombres}
          size={112} // Matches h-28 w-28 (28 * 4 = 112px)
        />

        <button
          className="absolute bottom-1 right-1 btn btn-primary btn-sm rounded-full z-10"
          onClick={onChangeFoto}
        >
          <IconCamera />
        </button>
      </div>

      {/* Nombre */}
      <h5 className="mb-1 text-lg font-semibold text-center">
        {usuario?.persona.nombres} {usuario?.persona.primerApellido}
      </h5>

      <p className="mb-5 text-white-dark">{usuario?.persona.nombres}</p>

      {/* Botones */}
      <div className="flex w-full flex-col gap-3">
        {usuario?.permitirEdicionPerfil !== false && (
          <button
            className="btn btn-outline-primary w-full"
            onClick={onEditProfile}
          >
            <IconPencilPaper className="ltr:mr-2 rtl:ml-2" />
            Editar Perfil
          </button>
        )}

        {usuario?.permitirCambioContrasena !== false && (
          <button className="btn btn-primary w-full" onClick={onChangePassword}>
            <IconLock className="ltr:mr-2 rtl:ml-2" />
            Cambiar Contraseña
          </button>
        )}
      </div>
    </div>
  )
}
