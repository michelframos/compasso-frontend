import { createBrowserRouter } from 'react-router-dom'
import { MainLayout } from '@/shared/layouts/MainLayout'
import { RootLayout } from '@/shared/layouts/RootLayout'
import { ProtectedRoute } from '@/shared/components/ProtectedRoute'
import { RegularizarRoute } from '@/shared/components/RegularizarRoute'
import { lazyRoute } from '@/shared/lib/lazyRoute'
import { coreNotFoundRoute, corePublicRoutes, coreRoutes } from '@/modules/core'
import { pessoasRoutes } from '@/modules/pessoas'
import { academicoRoutes } from '@/modules/academico'
import { financeiroRoutes } from '@/modules/financeiro'
import { comercialRoutes } from '@/modules/comercial'
import { espetaculosRoutes } from '@/modules/espetaculos'
import { instrumentosRoutes } from '@/modules/instrumentos'
import { notificacoesRoutes } from '@/modules/notificacoes'
import { relatoriosRoutes } from '@/modules/relatorios'
import { platformRoutes } from '@/modules/platform'
import { professorRoutes } from '@/modules/professor'
import { alunoAreaRoute } from '@/modules/aluno'
import { bilheteriaPublicRoutes, bilheteriaRoutes } from '@/modules/bilheteria'
import { PlatformProtectedRoute } from '@/shared/components/PlatformProtectedRoute'
import { HomeRedirect } from '@/shared/components/HomeRedirect'

/**
 * Aggregator de rotas: cada módulo exporta `routes.tsx` com React.lazy.
 */
export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      ...corePublicRoutes,
      ...bilheteriaPublicRoutes,
      {
        path: '/regularizar',
        element: (
          <RegularizarRoute>
            {lazyRoute(() => import('@/modules/core/pages/Assinatura'), 'AssinaturaPage')}
          </RegularizarRoute>
        ),
      },
      alunoAreaRoute,
      {
        path: '/',
        element: (
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        ),
        children: [
          {
            index: true,
            element: <HomeRedirect />,
          },
          ...professorRoutes,
          ...relatoriosRoutes,
          ...academicoRoutes,
          ...pessoasRoutes,
          ...comercialRoutes,
          ...financeiroRoutes,
          ...espetaculosRoutes,
          ...bilheteriaRoutes,
          ...instrumentosRoutes,
          ...coreRoutes,
          ...notificacoesRoutes,
        ],
      },
      {
        path: '/platform',
        element: (
          <PlatformProtectedRoute>
            <MainLayout mode="platform" />
          </PlatformProtectedRoute>
        ),
        children: [
          ...platformRoutes,
        ],
      },
      coreNotFoundRoute,
    ],
  },
])
