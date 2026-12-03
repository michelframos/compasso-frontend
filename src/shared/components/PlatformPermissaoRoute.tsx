import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/useAuthStore'
import {
  PLATFORM_TELAS_ROTAS,
  podePlatform,
  type PlatformPermissao,
  type PlatformTela,
} from '@/shared/lib/platformPermissoes'

interface PlatformPermissaoRouteProps {
  tela: PlatformTela
  permissao?: PlatformPermissao
  children: React.ReactNode
}

/** Redireciona para a primeira tela permitida (ou o início) quando o perfil não tem a permissão. */
export const PlatformPermissaoRoute: React.FC<PlatformPermissaoRouteProps> = ({
  tela,
  permissao = 'visualizar',
  children,
}) => {
  const user = useAuthStore((state) => state.user)

  if (podePlatform(user, tela, permissao)) {
    return <>{children}</>
  }

  const alternativa = PLATFORM_TELAS_ROTAS.find((item) => podePlatform(user, item.tela, 'visualizar'))

  return <Navigate to={alternativa?.path ?? '/platform'} replace />
}
