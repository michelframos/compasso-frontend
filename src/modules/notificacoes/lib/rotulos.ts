import type { CategoriaNotificacao, PublicoNotificacao } from '../api/notificacoes'

export const ROTULO_CATEGORIA: Record<CategoriaNotificacao, string> = {
  financeiro: 'Financeiro',
  academico: 'Acadêmico',
  comercial: 'Comercial e relacionamento',
  eventos: 'Espetáculos e bilheteria',
  instrumentos: 'Instrumentos',
  interno: 'Equipe da escola',
}

export const ORDEM_CATEGORIAS: CategoriaNotificacao[] = ['financeiro', 'academico', 'comercial', 'eventos', 'instrumentos', 'interno']

export const ROTULO_PUBLICO: Record<PublicoNotificacao, string> = {
  aluno: 'Aluno',
  responsaveis: 'Responsáveis',
  professor: 'Professor',
  gestor: 'Gestão (admin e secretaria)',
  contato: 'Interessado / comprador',
}

export const ROTULO_STATUS_ENVIO: Record<string, string> = {
  pendente: 'Na fila',
  enviado: 'Enviado',
  erro: 'Falhou',
}

export const ROTULO_GATILHO = {
  agendado: 'Agendada',
  evento: 'Na hora do evento',
} as const
