import type { ReactNode } from 'react'
import type { RouteObject } from 'react-router-dom'
import { lazyRoute } from '@/shared/lib/lazyRoute'
import { PlatformPermissaoRoute } from '@/shared/components/PlatformPermissaoRoute'
import type { PlatformPermissao, PlatformTela } from '@/shared/lib/platformPermissoes'

/** Protege a rota pela permissão do perfil do usuário do painel. */
const protegida = (tela: PlatformTela, element: ReactNode, permissao: PlatformPermissao = 'visualizar') => (
  <PlatformPermissaoRoute tela={tela} permissao={permissao}>
    {element}
  </PlatformPermissaoRoute>
)

export const platformRoutes: RouteObject[] = [
  {
    index: true,
    element: lazyRoute(() => import('./pages/Dashboard'), 'PlatformDashboardPage'),
    handle: { title: 'Plataforma' },
  },
  {
    path: 'instituicoes',
    element: protegida('instituicoes', lazyRoute(() => import('./pages/Instituicoes'), 'PlatformInstituicoesPage')),
    handle: { title: 'Escolas' },
  },
  {
    path: 'instituicoes/novo',
    element: protegida(
      'instituicoes',
      lazyRoute(() => import('./pages/Instituicoes/InstituicaoFormPage'), 'InstituicaoFormPage'),
      'criar',
    ),
    handle: { title: 'Nova Escola' },
  },
  {
    path: 'instituicoes/:id/editar',
    element: protegida(
      'instituicoes',
      lazyRoute(() => import('./pages/Instituicoes/InstituicaoFormPage'), 'InstituicaoFormPage'),
      'editar',
    ),
    handle: { title: 'Editar Escola' },
  },
  {
    path: 'instituicoes/:id',
    element: protegida(
      'instituicoes',
      lazyRoute(() => import('./pages/Instituicoes/InstituicaoDetailPage'), 'InstituicaoDetailPage'),
    ),
    handle: { title: 'Detalhe da Escola' },
  },
  {
    path: 'planos',
    element: protegida('planos', lazyRoute(() => import('./pages/Planos'), 'PlatformPlanosPage')),
    handle: { title: 'Planos' },
  },
  {
    path: 'planos/novo',
    element: protegida('planos', lazyRoute(() => import('./pages/Planos/PlanoFormPage'), 'PlanoFormPage'), 'criar'),
    handle: { title: 'Novo Plano' },
  },
  {
    path: 'planos/:id/editar',
    element: protegida('planos', lazyRoute(() => import('./pages/Planos/PlanoFormPage'), 'PlanoFormPage'), 'editar'),
    handle: { title: 'Editar Plano' },
  },
  {
    path: 'cupons',
    element: protegida('cupons', lazyRoute(() => import('./pages/Cupons'), 'PlatformCuponsPage')),
    handle: { title: 'Cupons' },
  },
  {
    path: 'cupons/novo',
    element: protegida('cupons', lazyRoute(() => import('./pages/Cupons/CupomFormPage'), 'CupomFormPage'), 'criar'),
    handle: { title: 'Novo Cupom' },
  },
  {
    path: 'cupons/:id/editar',
    element: protegida('cupons', lazyRoute(() => import('./pages/Cupons/CupomFormPage'), 'CupomFormPage'), 'editar'),
    handle: { title: 'Editar Cupom' },
  },
  {
    path: 'depoimentos',
    element: protegida('depoimentos', lazyRoute(() => import('./pages/Depoimentos'), 'PlatformDepoimentosPage')),
    handle: { title: 'Depoimentos' },
  },
  {
    path: 'depoimentos/novo',
    element: protegida(
      'depoimentos',
      lazyRoute(() => import('./pages/Depoimentos/DepoimentoFormPage'), 'DepoimentoFormPage'),
      'criar',
    ),
    handle: { title: 'Novo Depoimento' },
  },
  {
    path: 'depoimentos/:id/editar',
    element: protegida(
      'depoimentos',
      lazyRoute(() => import('./pages/Depoimentos/DepoimentoFormPage'), 'DepoimentoFormPage'),
      'editar',
    ),
    handle: { title: 'Editar Depoimento' },
  },
  {
    path: 'modulos',
    element: protegida('modulos', lazyRoute(() => import('./pages/Modulos'), 'PlatformModulosPage')),
    handle: { title: 'Módulos' },
  },
  {
    path: 'modulos/novo',
    element: protegida(
      'modulos',
      lazyRoute(() => import('./pages/Modulos/SiteModuloFormPage'), 'SiteModuloFormPage'),
      'criar',
    ),
    handle: { title: 'Novo Módulo' },
  },
  {
    path: 'modulos/:id/editar',
    element: protegida(
      'modulos',
      lazyRoute(() => import('./pages/Modulos/SiteModuloFormPage'), 'SiteModuloFormPage'),
      'editar',
    ),
    handle: { title: 'Editar Módulo' },
  },
  {
    path: 'faqs',
    element: protegida('faqs', lazyRoute(() => import('./pages/Faqs'), 'PlatformFaqsPage')),
    handle: { title: 'FAQ do site' },
  },
  {
    path: 'faqs/novo',
    element: protegida('faqs', lazyRoute(() => import('./pages/Faqs/FaqFormPage'), 'FaqFormPage'), 'criar'),
    handle: { title: 'Nova pergunta' },
  },
  {
    path: 'faqs/:id/editar',
    element: protegida('faqs', lazyRoute(() => import('./pages/Faqs/FaqFormPage'), 'FaqFormPage'), 'editar'),
    handle: { title: 'Editar pergunta' },
  },
  {
    path: 'paginas',
    element: protegida('paginas', lazyRoute(() => import('./pages/Paginas'), 'PlatformPaginasPage')),
    handle: { title: 'Termos e privacidade' },
  },
  {
    path: 'paginas/:slug',
    element: protegida('paginas', lazyRoute(() => import('./pages/Paginas/PaginaFormPage'), 'PaginaFormPage'), 'editar'),
    handle: { title: 'Editar página' },
  },
  {
    path: 'contatos',
    element: protegida('contatos', lazyRoute(() => import('./pages/Contatos'), 'PlatformContatosPage')),
    handle: { title: 'Contatos do site' },
  },
  {
    path: 'solicitacoes',    element: protegida('solicitacoes', lazyRoute(() => import('./pages/Solicitacoes'), 'PlatformSolicitacoesPage')),
    handle: { title: 'Solicitações' },
  },
  {
    path: 'configuracoes',
    element: protegida('configuracoes', lazyRoute(() => import('./pages/Configuracoes'), 'PlatformConfiguracoesPage')),
    handle: { title: 'Configurações' },
  },
  {
    path: 'usuarios',
    element: protegida('usuarios', lazyRoute(() => import('./pages/Usuarios'), 'PlatformUsuariosPage')),
    handle: { title: 'Usuários do painel' },
  },
  {
    path: 'usuarios/novo',
    element: protegida(
      'usuarios',
      lazyRoute(() => import('./pages/Usuarios/UsuarioFormPage'), 'UsuarioFormPage'),
      'criar',
    ),
    handle: { title: 'Novo Usuário' },
  },
  {
    path: 'usuarios/:id/editar',
    element: protegida(
      'usuarios',
      lazyRoute(() => import('./pages/Usuarios/UsuarioFormPage'), 'UsuarioFormPage'),
      'editar',
    ),
    handle: { title: 'Editar Usuário' },
  },
  {
    path: 'perfis',
    element: protegida('perfis', lazyRoute(() => import('./pages/Perfis'), 'PlatformPerfisPage')),
    handle: { title: 'Perfis de acesso' },
  },
  {
    path: 'perfis/novo',
    element: protegida('perfis', lazyRoute(() => import('./pages/Perfis/PerfilFormPage'), 'PerfilFormPage'), 'criar'),
    handle: { title: 'Novo Perfil' },
  },
  {
    path: 'perfis/:id/editar',
    element: protegida('perfis', lazyRoute(() => import('./pages/Perfis/PerfilFormPage'), 'PerfilFormPage'), 'editar'),
    handle: { title: 'Editar Perfil' },
  },
]
