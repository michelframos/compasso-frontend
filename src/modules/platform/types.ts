import type { AssinaturaCobranca, PagamentoAssinatura } from '@/modules/core/api/assinatura'

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: PaginationMeta
  links: {
    first: string
    last: string
    prev: string | null
    next: string | null
  }
}

export interface PlanoAssinatura {
  id: number
  slug: string
  nome: string
  descricao: string | null
  preco_mensal: string | number
  preco_anual: string | number | null
  limite_alunos: number | null
  modulos: string[]
  notificacoes?: string[]
  cota_whatsapp_diaria?: number | null
  ativo: boolean
  instituicoes_count?: number
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface ModuloAppCatalogItem {
  key: string
  label: string
  descricao: string
}

export interface TipoNotificacaoPlataforma {
  chave: string
  nome: string
  descricao: string
  categoria: string
  modulo_requerido: string | null
  nucleo: boolean
}

export type InstituicaoStatus = 'a' | 'i' | 's'
export type AssinaturaStatus = 'trialing' | 'active' | 'past_due' | 'canceled'

export interface PlatformInstituicaoFinanceiro {
  assinatura: AssinaturaCobranca | null
  pagamentos: PagamentoAssinatura[]
}

export interface PlatformInstituicao {
  id: number
  slug: string
  nome_fantasia: string
  razao_social: string | null
  cnpj: string | null
  email_contato: string | null
  whatsapp: string | null
  rua: string | null
  numero: string | null
  bairro: string | null
  complemento: string | null
  cep: string | null
  id_estado: number | null
  id_cidade: number | null
  status: InstituicaoStatus
  id_plano_assinatura: number | null
  preco_assinatura: number | null
  preco_assinatura_anual: number | null
  plano?: PlanoAssinatura | null
  trial_ends_at: string | null
  assinatura_expira_em: string | null
  trial_usa_padrao: boolean
  assinatura_inicia_em: string | null
  assinatura_status: AssinaturaStatus
  gateway_subaccount_uuid?: string | null
  gateway_subaccount_status?: string
  gateway_subaccount_last_error?: string | null
  subconta_ativa?: boolean
  meios_cobranca_online?: string[]
  em_trial: boolean
  trial_expirado: boolean
  acesso_bloqueado: boolean
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface PlanoFormData {
  slug: string
  nome: string
  descricao: string | null
  preco_mensal: number
  preco_anual: number | null
  limite_alunos: number | null
  modulos: string[]
  notificacoes: string[]
  cota_whatsapp_diaria: number | null
  ativo: boolean
}

export type CupomTipo = 'percentual' | 'valor'

export type CupomSituacao = 'inativo' | 'agendado' | 'expirado' | 'esgotado' | 'vigente'

export interface CupomAssinatura {
  id: number
  codigo: string
  tipo: CupomTipo
  valor: number
  inicia_em: string
  expira_em: string
  max_usos: number | null
  duracao_meses: number | null
  ativo: boolean
  usos_count: number
  situacao: CupomSituacao
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface CupomFormData {
  codigo: string
  tipo: CupomTipo
  valor: number
  inicia_em: string
  expira_em: string
  max_usos: number | null
  duracao_meses: number | null
  ativo: boolean
}

export interface Depoimento {
  id: number
  nome: string
  cargo: string
  escola: string
  conteudo: string
  avatar_url: string | null
  ordem: number
  aprovado: boolean
  aprovado_em: string | null
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface DepoimentoFormData {
  nome: string
  cargo: string
  escola: string
  conteudo: string
  avatar_url: string | null
  ordem: number
}

export const SITE_MODULO_ICONES = [
  'Users',
  'UserRoundPen',
  'UserPlus',
  'GraduationCap',
  'CalendarDays',
  'Wallet',
  'Star',
  'Music',
  'BarChart3',
  'MessageCircle',
  'LayoutGrid',
] as const

export type SiteModuloIcone = (typeof SITE_MODULO_ICONES)[number]

export interface SiteModulo {
  id: number
  nome: string
  descricao: string
  recursos: string[]
  icone: string
  ordem: number
  aprovado: boolean
  aprovado_em: string | null
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface SiteModuloFormData {
  nome: string
  descricao: string
  recursos: string[]
  icone: string
  ordem: number
}

export interface InstituicaoFormData {
  slug: string
  nome_fantasia: string
  razao_social: string
  cnpj: string
  whatsapp: string
  rua: string
  numero: string
  bairro: string
  complemento: string
  cep: string
  id_estado: number | null
  id_cidade: number | null
  status: InstituicaoStatus
  id_plano_assinatura: number | null
  preco_assinatura: number | null
  preco_assinatura_anual: number | null
  assinatura_status: AssinaturaStatus
  assinatura_inicia_em: string
  trial_mode: 'padrao' | 'dias' | 'data'
  trial_dias: number | null
  trial_ends_at: string
  usar_trial_padrao: boolean
}

export interface PlatformInstituicaoUsuario {
  id: number
  nome: string
  email: string
  role: string | null
  membership_status: string | null
  is_super_admin: boolean
}

export type PlatformPermissaoChave = 'visualizar' | 'criar' | 'editar' | 'excluir'

/** Mapa tela => permissões marcadas. */
export type PlatformPermissoesMatriz = Record<string, PlatformPermissaoChave[]>

export interface PlatformTelaCatalogo {
  chave: string
  label: string
}

export interface PlatformTelasResponse {
  telas: PlatformTelaCatalogo[]
  permissoes: PlatformPermissaoChave[]
}

export interface PlatformPerfil {
  id: number
  nome: string
  descricao: string | null
  permissoes: PlatformPermissoesMatriz
  usuarios_count: number
  created_at?: string
  updated_at?: string
}

export interface PlatformPerfilFormData {
  nome: string
  descricao: string
  permissoes: PlatformPermissoesMatriz
}

export interface PlatformUsuario {
  id: number
  nome: string
  email: string
  id_platform_perfil: number | null
  perfil: { id: number; nome: string } | null
  acesso_total: boolean
  platform_ativo: boolean
  deve_trocar_senha: boolean
  created_at?: string
  updated_at?: string
}

export interface PlatformUsuarioFormData {
  nome: string
  email: string
  senha: string
  id_platform_perfil: number | null
  platform_ativo: boolean
}

export interface Faq {
  id: number
  pergunta: string
  resposta: string
  ordem: number
  ativo: boolean
  created_at?: string
  updated_at?: string
  deleted_at?: string | null
}

export interface FaqFormData {
  pergunta: string
  resposta: string
  ordem: number
  ativo: boolean
}

export type PaginaSiteSlug = 'termos' | 'privacidade'

export interface PaginaSite {
  slug: PaginaSiteSlug
  titulo: string
  conteudo: string | null
  publicada: boolean
  updated_at: string | null
}

export type ContatoSiteStatus = 'novo' | 'lido' | 'respondido'

export interface ContatoSite {
  id: number
  nome: string
  email: string
  telefone: string | null
  escola: string | null
  mensagem: string
  status: ContatoSiteStatus
  observacao_interna: string | null
  ip: string | null
  created_at: string
  updated_at?: string
}
