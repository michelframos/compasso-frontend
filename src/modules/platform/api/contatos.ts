import api from '@/shared/lib/axios'
import type { ContatoSite, ContatoSiteStatus, PaginatedResponse } from '../types'

export interface ListContatosParams {
  page?: number
  per_page?: number
  search?: string
  status?: ContatoSiteStatus
}

export type ContatosResponse = PaginatedResponse<ContatoSite> & { novos: number }

export async function listContatos(params: ListContatosParams = {}) {
  const { data } = await api.get<ContatosResponse>('/platform/contatos', { params })
  return data
}

export async function updateContato(
  id: number,
  payload: { status?: ContatoSiteStatus; observacao_interna?: string | null },
) {
  const { data } = await api.put<{ data: ContatoSite }>(`/platform/contatos/${id}`, payload)
  return data.data
}

export async function deleteContato(id: number) {
  await api.delete(`/platform/contatos/${id}`)
}
