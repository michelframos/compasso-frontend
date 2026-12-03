import api from '@/shared/lib/axios'
import type { PaginatedResponse, PlatformUsuario, PlatformUsuarioFormData } from '../types'

export interface ListUsuariosParams {
  page?: number
  per_page?: number
  search?: string
}

/** `id_platform_perfil` omitido na edição mantém o perfil atual. */
export type PlatformUsuarioPayload = Omit<PlatformUsuarioFormData, 'senha' | 'id_platform_perfil'> & {
  senha?: string
  id_platform_perfil?: number | null
}

export async function listUsuarios(params: ListUsuariosParams = {}) {
  const { data } = await api.get<PaginatedResponse<PlatformUsuario>>('/platform/usuarios', { params })
  return data
}

export async function getUsuario(id: number) {
  const { data } = await api.get<{ data: PlatformUsuario }>(`/platform/usuarios/${id}`)
  return data.data
}

export async function createUsuario(payload: PlatformUsuarioPayload) {
  const { data } = await api.post<{ data: PlatformUsuario }>('/platform/usuarios', payload)
  return data.data
}

export async function updateUsuario(id: number, payload: PlatformUsuarioPayload) {
  const { data } = await api.put<{ data: PlatformUsuario }>(`/platform/usuarios/${id}`, payload)
  return data.data
}

export async function deleteUsuario(id: number) {
  await api.delete(`/platform/usuarios/${id}`)
}

export async function ativarUsuario(id: number) {
  const { data } = await api.post<{ data: PlatformUsuario }>(`/platform/usuarios/${id}/ativar`)
  return data.data
}

export async function desativarUsuario(id: number) {
  const { data } = await api.post<{ data: PlatformUsuario }>(`/platform/usuarios/${id}/desativar`)
  return data.data
}
