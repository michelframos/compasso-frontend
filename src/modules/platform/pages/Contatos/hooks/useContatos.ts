import { useState, useCallback, useEffect } from 'react'
import { deleteContato, listContatos, updateContato } from '../../../api/contatos'
import type { ContatoSite, ContatoSiteStatus, PaginationMeta } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export type ContatoStatusFilter = 'all' | ContatoSiteStatus

export const useContatos = () => {
  const [contatos, setContatos] = useState<ContatoSite[]>([])
  const [novos, setNovos] = useState(0)
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<ContatoStatusFilter>('all')

  const fetchContatos = useCallback(async (page = 1, search?: string, status?: ContatoStatusFilter) => {
    try {
      setIsLoading(true)
      setError(null)

      const params: Record<string, string | number> = { page, per_page: 15 }
      if (search) params.search = search
      if (status && status !== 'all') params.status = status

      const response = await listContatos(params)
      setContatos(response.data)
      setPagination(response.meta)
      setNovos(response.novos ?? 0)
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao carregar contatos'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchContatos(1, searchTerm, statusFilter)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, statusFilter, fetchContatos])

  const handlePageChange = (page: number) => {
    fetchContatos(page, searchTerm, statusFilter)
  }

  const atualizar = async (
    id: number,
    payload: { status?: ContatoSiteStatus; observacao_interna?: string | null },
  ) => {
    const anterior = contatos.find((item) => item.id === id)
    const updated = await updateContato(id, payload)
    setContatos((prev) => prev.map((item) => (item.id === id ? updated : item)))

    if (anterior && anterior.status !== updated.status) {
      setNovos((atual) => Math.max(0, atual + (updated.status === 'novo' ? 1 : 0) - (anterior.status === 'novo' ? 1 : 0)))
    }

    return updated
  }

  const remover = async (id: number) => {
    const alvo = contatos.find((item) => item.id === id)
    await deleteContato(id)
    setContatos((prev) => prev.filter((item) => item.id !== id))

    if (alvo?.status === 'novo') {
      setNovos((atual) => Math.max(0, atual - 1))
    }
  }

  return {
    contatos,
    novos,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    handlePageChange,
    atualizar,
    remover,
  }
}
