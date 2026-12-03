import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/useAuthStore'

/**
 * Acesso restrito à tela de regularização da assinatura (sessão com token
 * restrito). Só administradores de escola bloqueada chegam aqui.
 */
export const RegularizarRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const modoRegularizacao = useAuthStore((state) => state.modoRegularizacao)
  const user = useAuthStore((state) => state.user)

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!modoRegularizacao) {
    return <Navigate to="/" replace />
  }

  if (user?.deve_trocar_senha) {
    return <Navigate to="/trocar-senha" replace />
  }

  return <>{children}</>
}
