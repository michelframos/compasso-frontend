import api from '@/shared/lib/axios'
import type {
  PaginatedResponse,
  PlatformPerfil,
  PlatformPerfilFormData,
  PlatformTelasResponse,
} from '../types'

export interface ListPerfisParams {
  page?: number
  per_page?: number
  search?: string
}

export async function listPerfis(params: ListPerfisParams = {}) {
  const { data } = await api.get<PaginatedResponse<PlatformPerfil>>('/platform/perfis', { params })
  return data
}

export async function getPerfil(id: number) {
  const { data } = await api.get<{ data: PlatformPerfil }>(`/platform/perfis/${id}`)
  return data.data
}

export async function getTelasPerfil() {
  const { data } = await api.get<PlatformTelasResponse>('/platform/perfis/telas')
  return data
}

export async function createPerfil(payload: PlatformPerfilFormData) {
  const { data } = await api.post<{ data: PlatformPerfil }>('/platform/perfis', payload)
  return data.data
}

export async function updatePerfil(id: number, payload: PlatformPerfilFormData) {
  const { data } = await api.put<{ data: PlatformPerfil }>(`/platform/perfis/${id}`, payload)
  return data.data
}

export async function deletePerfil(id: number) {
  await api.delete(`/platform/perfis/${id}`)
}
