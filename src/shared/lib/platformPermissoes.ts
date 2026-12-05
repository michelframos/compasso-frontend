import { useAuthStore, type AuthUser } from '@/shared/store/useAuthStore'

export type PlatformTela =
  | 'instituicoes'
  | 'planos'
  | 'cupons'
  | 'depoimentos'
  | 'modulos'
  | 'faqs'
  | 'paginas'
  | 'contatos'
  | 'solicitacoes'
  | 'configuracoes'
  | 'usuarios'
  | 'perfis'

export type PlatformPermissao = 'visualizar' | 'criar' | 'editar' | 'excluir'

export const PLATFORM_PERMISSOES: PlatformPermissao[] = ['visualizar', 'criar', 'editar', 'excluir']

export function podePlatform(
  user: Pick<AuthUser, 'is_super_admin' | 'platform_permissoes'> | null | undefined,
  tela: PlatformTela,
  permissao: PlatformPermissao,
): boolean {
  if (!user?.is_super_admin) return false

  const permissoes = user.platform_permissoes

  // Sessões antigas (sem o campo) e usuários sem perfil têm acesso total;
  // a API continua sendo a barreira real.
  if (permissoes === undefined || permissoes === null || permissoes === '*') return true

  return permissoes[tela]?.includes(permissao) ?? false
}

/** Rotas das telas controladas por perfil (usadas no menu e no redirecionamento sem acesso). */
export const PLATFORM_TELAS_ROTAS: Array<{ tela: PlatformTela; path: string }> = [
  { tela: 'instituicoes', path: '/platform/instituicoes' },
  { tela: 'planos', path: '/platform/planos' },
  { tela: 'cupons', path: '/platform/cupons' },
  { tela: 'depoimentos', path: '/platform/depoimentos' },
  { tela: 'modulos', path: '/platform/modulos' },
  { tela: 'faqs', path: '/platform/faqs' },
  { tela: 'paginas', path: '/platform/paginas' },
  { tela: 'contatos', path: '/platform/contatos' },
  { tela: 'solicitacoes', path: '/platform/solicitacoes' },
  { tela: 'configuracoes', path: '/platform/configuracoes' },
  { tela: 'usuarios', path: '/platform/usuarios' },
  { tela: 'perfis', path: '/platform/perfis' },
]

export function usePlatformPermissao(tela: PlatformTela) {
  const user = useAuthStore((state) => state.user)

  return {
    podeVisualizar: podePlatform(user, tela, 'visualizar'),
    podeCriar: podePlatform(user, tela, 'criar'),
    podeEditar: podePlatform(user, tela, 'editar'),
    podeExcluir: podePlatform(user, tela, 'excluir'),
  }
}
