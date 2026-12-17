import api from '@/shared/lib/axios'
import type { AuthResponse } from '@/modules/core/types'

export type MetodoPagamentoAssinatura = 'pix' | 'credit_card' | 'boleto'
export type CicloAssinatura = 'MONTHLY' | 'YEARLY'

export interface PlanoAssinatura {
  id: number
  slug: string
  nome: string
  descricao?: string | null
  preco: number
  preco_anual?: number | null
  limite_alunos: number | null
  notificacoes?: NotificacaoDoPlano[]
  cota_whatsapp_diaria?: number
  features: string[]
  destaque: boolean
}

export interface NotificacaoDoPlano {
  chave: string
  nome: string
  categoria: string
  categoria_rotulo: string
}

export interface CupomAssinaturaResumo {
  codigo: string
  tipo: 'percentual' | 'valor'
  valor: number
  duracao_meses: number | null
}

export interface CupomPreview {
  codigo: string
  tipo: 'percentual' | 'valor'
  valor: number
  preco_original: number
  desconto: number
  preco_final: number
  duracao_meses: number | null
}

export interface SolicitacaoAssinatura {
  id: number
  status: 'pendente' | 'aprovada' | 'rejeitada' | string
  observacao?: string | null
  cupom?: (CupomAssinaturaResumo & { desconto: number | null }) | null
  created_at?: string | null
  plano?: {
    id: number
    slug: string
    nome: string
    preco: number
    limite_alunos: number | null
  } | null
}

export interface AssinaturaCobranca {
  id: number
  id_plano_assinatura: number
  status: 'pending' | 'awaiting_payment' | 'active' | 'past_due' | 'canceled' | 'failed' | string
  method: MetodoPagamentoAssinatura
  cycle: string
  amount: number
  valor_original?: number | null
  valor_desconto?: number | null
  desconto_ate?: string | null
  cupom?: CupomAssinaturaResumo | null
  invoice_url?: string | null
  next_due_date?: string | null
  cancela_em?: string | null
  cancelamento_agendado?: boolean
  ajuste?: {
    valor: number | null
    dias_credito: number | null
    status: 'pending' | 'paid' | 'overdue' | 'canceled' | string | null
  } | null
  customer_email?: string | null
  last_error?: string | null
  created_at?: string | null
  updated_at?: string | null
  plano?: {
    id: number
    slug: string
    nome: string
    preco: number
    limite_alunos: number | null
  } | null
}

export interface SubcontaAssinatura {
  status: 'none' | 'pending' | 'active' | 'failed' | string
  ativa: boolean
  last_error?: string | null
  meios_cobranca_online?: string[]
}

export interface AssinaturaAtual {
  billing_disponivel: boolean
  assinatura_status: string
  assinatura_inicia_em?: string | null
  trial_ends_at?: string | null
  plano?: {
    id: number
    slug: string
    nome: string
    preco: number
    preco_mensal?: number
    preco_anual?: number | null
    limite_alunos: number | null
  } | null
  cobranca?: AssinaturaCobranca | null
  invoice_url?: string | null
  subconta?: SubcontaAssinatura | null
}

export interface ConfiguracaoCobrancaOnline {
  meios: MetodoPagamentoAssinatura[]
  meios_disponiveis: MetodoPagamentoAssinatura[]
  billing_disponivel: boolean
  subconta_status: string
  subconta_ativa: boolean
  subconta_last_error?: string | null
}

export async function listPlanosAssinatura() {
  const { data } = await api.get<{ data: PlanoAssinatura[] }>('/assinatura/planos')
  return data.data ?? []
}

export async function getSolicitacaoAtual() {
  const { data } = await api.get<{ data: SolicitacaoAssinatura | null }>('/assinatura/solicitacao')
  return data.data ?? null
}

export async function validarCupomAssinatura(
  codigo: string,
  idPlano: number,
  cycle: CicloAssinatura = 'MONTHLY',
) {
  const { data } = await api.post<{ data: CupomPreview }>('/assinatura/cupom/validar', {
    codigo,
    id_plano_assinatura: idPlano,
    cycle,
  })
  return data.data
}

export async function solicitarAssinatura(payload: {
  id_plano_assinatura: number
  observacao?: string
  cupom?: string
}) {
  const { data } = await api.post<{ data: SolicitacaoAssinatura }>('/assinatura/solicitar', payload)
  return data.data
}

export async function getAssinaturaAtual() {
  const { data } = await api.get<{ data: AssinaturaAtual }>('/assinatura/atual')
  return data.data
}

export interface PagamentoAssinatura {
  id?: string | null
  tipo: 'mensalidade' | 'ajuste'
  descricao?: string | null
  status: 'paid' | 'pending' | 'overdue' | 'canceled' | 'refunded' | 'failed' | string
  valor: number | null
  vencimento?: string | null
  pago_em?: string | null
  method?: MetodoPagamentoAssinatura | null
  invoice_url?: string | null
}

export async function listPagamentosAssinatura() {
  const { data } = await api.get<{ data: PagamentoAssinatura[] }>('/assinatura/pagamentos')
  return data.data ?? []
}

export async function upgradeRegularizacao() {
  const { data } = await api.post<AuthResponse>('/assinatura/regularizar/upgrade')
  return data
}

export async function checkoutAssinatura(payload: {
  id_plano_assinatura: number
  method: MetodoPagamentoAssinatura
  cycle: CicloAssinatura
  cupom?: string
}) {
  const { data } = await api.post<{ data: AssinaturaCobranca }>('/assinatura/checkout', payload)
  return data.data
}

export async function getCheckoutAssinatura(id: number, sync = false) {
  const { data } = await api.get<{ data: AssinaturaCobranca }>(`/assinatura/checkout/${id}`, {
    params: sync ? { sync: 1 } : undefined,
  })
  return data.data
}

export async function cancelarAssinaturaOnline() {
  const { data } = await api.post<{ data: AssinaturaCobranca }>('/assinatura/cancelar')
  return data.data
}

export interface SimulacaoMudancaPlano {
  tipo: 'upgrade' | 'downgrade'
  plano: { id: number; slug: string; nome: string; preco: number }
  preco_atual: number
  preco_novo: number
  dias_ciclo: number
  dias_restantes: number
  ajuste: number
  valor_cobrado: number
  dias_credito: number
  vencimento_ajuste: string | null
  proxima_cobranca: string
  notificacoes_fora_do_novo_plano?: string[]
}

export async function simularMudancaPlano(idPlano: number) {
  const { data } = await api.post<{ data: SimulacaoMudancaPlano }>('/assinatura/mudar-plano/simular', {
    id_plano_assinatura: idPlano,
  })
  return data.data
}

export async function mudarPlanoAssinatura(idPlano: number) {
  const { data } = await api.post<{ data: AssinaturaCobranca }>('/assinatura/mudar-plano', {
    id_plano_assinatura: idPlano,
  })
  return data.data
}

export async function getSubcontaAssinatura() {
  const { data } = await api.get<{ data: SubcontaAssinatura }>('/assinatura/subconta')
  return data.data
}

export async function provisionarSubcontaAssinatura() {
  const { data } = await api.post<{ data: SubcontaAssinatura }>('/assinatura/subconta')
  return data.data
}

export async function atualizarSaqueSubconta(payload: {
  pix_key: string
  pix_key_type: 'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'EVP'
}) {
  const { data } = await api.put('/assinatura/subconta/saque', payload)
  return data
}

export async function getConfiguracaoCobrancaOnline() {
  const { data } = await api.get<{ data: ConfiguracaoCobrancaOnline }>('/configuracao-cobranca-online')
  return data.data
}

export async function updateConfiguracaoCobrancaOnline(payload: { meios: MetodoPagamentoAssinatura[] }) {
  const { data } = await api.put<{ data: ConfiguracaoCobrancaOnline }>('/configuracao-cobranca-online', payload)
  return data.data
}
