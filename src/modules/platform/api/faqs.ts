import api from '@/shared/lib/axios'
import type { Faq, FaqFormData, PaginatedResponse } from '../types'

export interface ListFaqsParams {
  page?: number
  per_page?: number
  search?: string
  ativo?: boolean
}

export async function listFaqs(params: ListFaqsParams = {}) {
  const { data } = await api.get<PaginatedResponse<Faq>>('/platform/faqs', { params })
  return data
}

export async function getFaq(id: number) {
  const { data } = await api.get<{ data: Faq }>(`/platform/faqs/${id}`)
  return data.data
}

export async function createFaq(payload: FaqFormData) {
  const { data } = await api.post<{ data: Faq }>('/platform/faqs', payload)
  return data.data
}

export async function updateFaq(id: number, payload: Partial<FaqFormData>) {
  const { data } = await api.put<{ data: Faq }>(`/platform/faqs/${id}`, payload)
  return data.data
}

export async function deleteFaq(id: number) {
  await api.delete(`/platform/faqs/${id}`)
}
