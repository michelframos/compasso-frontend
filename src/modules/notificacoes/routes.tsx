import type { RouteObject } from 'react-router-dom'
import { lazyRoute } from '@/shared/lib/lazyRoute'
import { RoleProtectedRoute } from '@/shared/components/RoleProtectedRoute'

export const notificacoesRoutes: RouteObject[] = [
  {
    path: 'notificacoes',
    element: (
      <RoleProtectedRoute roles={['admin', 'secretaria']}>
        {lazyRoute(() => import('./pages/CentralNotificacoes'), 'CentralNotificacoesPage')}
      </RoleProtectedRoute>
    ),
    handle: { title: 'Central de Notificações' },
  },
]
