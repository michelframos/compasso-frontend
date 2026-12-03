import { useCallback, useEffect, useState } from 'react'
import { deletePerfil, listPerfis } from '../../../api/perfis'
import type { PaginationMeta, PlatformPerfil } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export const usePerfis = () => {
  const [perfis, setPerfis] = useState<PlatformPerfil[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')

  const fetchPerfis = useCallback(async (page = 1, search?: string) => {
    try {
      setIsLoading(true)
      setError(null)

      const params: Record<string, string | number> = { page, per_page: 15 }
      if (search) params.search = search

      const response = await listPerfis(params)
      setPerfis(response.data)
      setPagination(response.meta)
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao carregar perfis'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPerfis(1, searchTerm)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, fetchPerfis])

  const handlePageChange = (page: number) => {
    fetchPerfis(page, searchTerm)
  }

  const removePerfil = async (id: number) => {
    await deletePerfil(id)
    setPerfis((prev) => prev.filter((item) => item.id !== id))
  }

  return {
    perfis,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    handlePageChange,
    removePerfil,
  }
}
