import { useCallback, useEffect, useState } from 'react'
import { ativarUsuario, deleteUsuario, desativarUsuario, listUsuarios } from '../../../api/usuarios'
import type { PaginationMeta, PlatformUsuario } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export const useUsuarios = () => {
  const [usuarios, setUsuarios] = useState<PlatformUsuario[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchUsuarios = useCallback(async (page = 1, search?: string) => {
    try {
      setIsLoading(true)
      setError(null)

      const params: Record<string, string | number> = { page, per_page: 15 }
      if (search) params.search = search

      const response = await listUsuarios(params)
      setUsuarios(response.data)
      setPagination(response.meta)
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao carregar usuários'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsuarios(1, searchTerm)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, fetchUsuarios])

  const handlePageChange = (page: number) => {
    fetchUsuarios(page, searchTerm)
  }

  const removeUsuario = async (id: number) => {
    await deleteUsuario(id)
    setUsuarios((prev) => prev.filter((item) => item.id !== id))
  }

  const alternarStatus = async (usuario: PlatformUsuario) => {
    const atualizado = usuario.platform_ativo
      ? await desativarUsuario(usuario.id)
      : await ativarUsuario(usuario.id)
    setUsuarios((prev) => prev.map((item) => (item.id === usuario.id ? atualizado : item)))
  }

  return {
    usuarios,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    handlePageChange,
    removeUsuario,
    alternarStatus,
  }
}
