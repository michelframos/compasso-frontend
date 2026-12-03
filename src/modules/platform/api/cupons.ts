import api from '@/shared/lib/axios'
import type { CupomAssinatura, CupomFormData, PaginatedResponse } from '../types'

export interface ListCuponsParams {
  page?: number
  per_page?: number
  search?: string
  ativo?: boolean
  tipo?: string
}

export async function listCupons(params: ListCuponsParams = {}) {
  const { data } = await api.get<PaginatedResponse<CupomAssinatura>>('/platform/cupons', { params })
  return data
}

export async function getCupom(id: number) {
  const { data } = await api.get<{ data: CupomAssinatura }>(`/platform/cupons/${id}`)
  return data.data
}

export async function createCupom(payload: CupomFormData) {
  const { data } = await api.post<{ data: CupomAssinatura }>('/platform/cupons', payload)
  return data.data
}

export async function updateCupom(id: number, payload: CupomFormData) {
  const { data } = await api.put<{ data: CupomAssinatura }>(`/platform/cupons/${id}`, payload)
  return data.data
}

export async function deleteCupom(id: number) {
  await api.delete(`/platform/cupons/${id}`)
}
