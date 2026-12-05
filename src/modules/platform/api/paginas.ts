import api from '@/shared/lib/axios'
import type { PaginaSite, PaginaSiteSlug } from '../types'

export async function listPaginas() {
  const { data } = await api.get<{ data: PaginaSite[] }>('/platform/paginas')
  return data.data
}

export async function getPagina(slug: PaginaSiteSlug) {
  const { data } = await api.get<{ data: PaginaSite }>(`/platform/paginas/${slug}`)
  return data.data
}

export async function updatePagina(slug: PaginaSiteSlug, payload: { titulo?: string; conteudo: string | null }) {
  const { data } = await api.put<{ data: PaginaSite }>(`/platform/paginas/${slug}`, payload)
  return data.data
}
