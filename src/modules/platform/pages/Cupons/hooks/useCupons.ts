import { useState, useCallback, useEffect } from 'react'
import { deleteCupom, listCupons } from '../../../api/cupons'
import type { CupomAssinatura, PaginationMeta } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export const useCupons = () => {
  const [cupons, setCupons] = useState<CupomAssinatura[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [ativoFilter, setAtivoFilter] = useState<'all' | 'true' | 'false'>('all')

  const fetchCupons = useCallback(async (page = 1, search?: string, ativo?: 'all' | 'true' | 'false') => {
    try {
      setIsLoading(true)
      setError(null)

      const params: Record<string, string | number | boolean> = { page, per_page: 15 }
      if (search) params.search = search
      if (ativo === 'true') params.ativo = true
      if (ativo === 'false') params.ativo = false

      const response = await listCupons(params)
      setCupons(response.data)
      setPagination(response.meta)
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao carregar cupons'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCupons(1, searchTerm, ativoFilter)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, ativoFilter, fetchCupons])

  const handlePageChange = (page: number) => {
    fetchCupons(page, searchTerm, ativoFilter)
  }

  const removeCupom = async (id: number) => {
    await deleteCupom(id)
    setCupons((prev) => prev.filter((c) => c.id !== id))
  }

  return {
    cupons,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    ativoFilter,
    setAtivoFilter,
    handlePageChange,
    removeCupom,
  }
}
