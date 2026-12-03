import React, { useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import api from '@/shared/lib/axios'
import { useAuthStore } from '@/shared/store/useAuthStore'
import { getHomePath } from '@/shared/lib/homePath'

interface PlatformProtectedRouteProps {
  children: React.ReactNode
}

export const PlatformProtectedRoute: React.FC<PlatformProtectedRouteProps> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const user = useAuthStore((state) => state.user)
  const impersonation = useAuthStore((state) => state.impersonation)
  const updateUser = useAuthStore((state) => state.updateUser)

  const sincronizar = isAuthenticated && Boolean(user?.is_super_admin) && !impersonation?.active

  // Perfil e permissões podem mudar depois do login: recarrega a cada abertura do painel.
  useEffect(() => {
    if (!sincronizar) return

    let cancelado = false

    api
      .get('/user')
      .then(({ data }) => {
        if (cancelado || !data?.data) return

        updateUser({
          platform_permissoes: data.data.platform_permissoes ?? null,
          platform_perfil: data.data.platform_perfil ?? null,
          deve_trocar_senha: Boolean(data.data.deve_trocar_senha),
        })
      })
      .catch(() => {
        // Mantém a sessão local; a API barra o que não for permitido.
      })

    return () => {
      cancelado = true
    }
  }, [sincronizar, updateUser])

  if (!isAuthenticated) {
    return <Navigate to="/platform/login" replace />
  }

  if (impersonation?.active || !user?.is_super_admin) {
    return <Navigate to={getHomePath(user?.role)} replace />
  }

  if (user.deve_trocar_senha) {
    return <Navigate to="/trocar-senha" replace />
  }

  return <>{children}</>
}
