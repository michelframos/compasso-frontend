import api from '@/shared/lib/axios'

export type CategoriaNotificacao = 'financeiro' | 'academico' | 'comercial' | 'eventos' | 'instrumentos' | 'interno'
export type GatilhoNotificacao = 'agendado' | 'evento'
export type PublicoNotificacao = 'aluno' | 'responsaveis' | 'professor' | 'gestor' | 'contato'
export type CampoComumNotificacao = 'dias_antecedencia' | 'intervalo_repeticao' | 'max_repeticoes' | 'horario_envio'

export type ParametroTipoNotificacao = {
  chave: string
  rotulo: string
  tipo: 'inteiro' | 'decimal' | 'booleano' | 'texto'
  padrao: number | string | boolean | null
  min?: number
  ajuda?: string
}

export type TipoNotificacao = {
  chave: string
  nome: string
  descricao: string
  categoria: CategoriaNotificacao
  modulo_requerido: string | null
  nucleo: boolean
  bloqueado: boolean
  motivo_bloqueio: string | null
  gatilho: GatilhoNotificacao
  categoria_meta: 'utility' | 'marketing'
  publicos_permitidos: PublicoNotificacao[]
  publico_padrao: PublicoNotificacao[]
  variaveis: { nome: string; descricao: string }[]
  campos_comuns: { campo: CampoComumNotificacao; rotulo: string }[]
  parametros: ParametroTipoNotificacao[]
  template_padrao: string
  usa_template: boolean
  exemplo: Record<string, string>
}

export type Notificacao = {
  id: number
  chave_tipo: string
  nome: string
  ativo: boolean
  publico: PublicoNotificacao[]
  dias_antecedencia: number | null
  intervalo_repeticao: number | null
  max_repeticoes: number | null
  horario_envio: string | null
  template_mensagem: string | null
  parametros: Record<string, number | string | boolean | null>
  template_externo_nome: string | null
  template_idioma: string | null
  template_status: string | null
  ultimo_processamento: string | null
  envios_30_dias?: number
  tipo: {
    nome: string
    categoria: CategoriaNotificacao
    gatilho: GatilhoNotificacao
    disponivel: boolean
    motivo_bloqueio: string | null
  } | null
  created_at: string | null
  updated_at: string | null
}

export type NotificacaoPayload = {
  chave_tipo?: string
  nome: string
  ativo?: boolean
  publico: PublicoNotificacao[]
  dias_antecedencia?: number | null
  intervalo_repeticao?: number | null
  max_repeticoes?: number | null
  horario_envio?: string | null
  template_mensagem?: string | null
  parametros?: Record<string, number | string | boolean | null>
}

export type RegistroHistorico = {
  id: number
  configuracao_id: number | null
  notificacao: string | null
  chave_tipo: string | null
  tipo: string | null
  canal: 'whatsapp' | 'email'
  destino: string | null
  status: 'pendente' | 'enviado' | 'erro'
  erro: string | null
  tentativas: number
  criado_em: string | null
  disparado_em: string | null
}

export type FiltrosHistorico = {
  configuracao_id?: number
  chave_tipo?: string
  status?: string
  data_inicio?: string
  data_fim?: string
  page?: number
  per_page?: number
}

export type Paginado<T> = {
  data: T[]
  current_page: number
  last_page: number
  total: number
}

export type ContaNotificacaoCanal = 'whatsapp' | 'email'

export type ContaNotificacaoPreview = {
  canal: ContaNotificacaoCanal
  destinatario: string
  destino: string | null
  mensagem: string
  conta: {
    id: number
    descricao: string
    valor: number
    data_vencimento: string
  }
}

export async function getCatalogo() {
  const { data } = await api.get<TipoNotificacao[]>('/notificacoes/catalogo')
  return data
}

export type ConsumoWhatsapp = {
  enviadas_hoje: number
  cota: number
}

export async function getConsumo() {
  const { data } = await api.get<ConsumoWhatsapp>('/notificacoes/consumo')
  return data
}

export async function listarNotificacoes() {
  const { data } = await api.get<{ data: Notificacao[] }>('/notificacoes/configuracoes')
  return data.data
}

export async function criarNotificacao(payload: NotificacaoPayload) {
  const { data } = await api.post<{ data: Notificacao }>('/notificacoes/configuracoes', payload)
  return data.data
}

export async function atualizarNotificacao(id: number, payload: NotificacaoPayload) {
  const { data } = await api.put<{ data: Notificacao }>(`/notificacoes/configuracoes/${id}`, payload)
  return data.data
}

export async function alterarAtivoNotificacao(id: number, ativo: boolean) {
  const { data } = await api.patch<{ data: Notificacao }>(`/notificacoes/configuracoes/${id}/ativo`, { ativo })
  return data.data
}

export async function excluirNotificacao(id: number) {
  await api.delete(`/notificacoes/configuracoes/${id}`)
}

export async function previewNotificacao(chaveTipo: string, templateMensagem: string | null) {
  const { data } = await api.post<{ mensagem: string; variaveis_desconhecidas: string[] }>('/notificacoes/preview', {
    chave_tipo: chaveTipo,
    template_mensagem: templateMensagem,
  })
  return data
}

export async function listarHistorico(filtros: FiltrosHistorico) {
  const { data } = await api.get<Paginado<RegistroHistorico>>('/notificacoes/historico', { params: filtros })
  return data
}

export async function dispararNotificacoesAgora(configuracaoId?: number) {
  const { data } = await api.post('/notificacoes/disparar-agora', configuracaoId ? { configuracao_id: configuracaoId } : {})
  return data
}

export async function previewContaNotificacao(contaId: number, canal: ContaNotificacaoCanal) {
  const { data } = await api.get<ContaNotificacaoPreview>(`/notificacoes/contas/${contaId}/preview`, {
    params: { canal },
  })
  return data
}

export async function enviarContaNotificacao(
  contaId: number,
  payload: { canal: ContaNotificacaoCanal; mensagem: string }
) {
  const { data } = await api.post<{ message: string; destino?: string }>(
    `/notificacoes/contas/${contaId}/enviar`,
    payload
  )
  return data
}
