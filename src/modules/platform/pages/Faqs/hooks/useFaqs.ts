import { useState, useCallback, useEffect } from 'react'
import { deleteFaq, listFaqs, updateFaq } from '../../../api/faqs'
import type { Faq, PaginationMeta } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export type FaqAtivoFilter = 'all' | 'true' | 'false'

export const useFaqs = () => {
  const [faqs, setFaqs] = useState<Faq[]>([])
  const [pagination, setPagination] = useState<PaginationMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [ativoFilter, setAtivoFilter] = useState<FaqAtivoFilter>('all')

  const fetchFaqs = useCallback(async (page = 1, search?: string, ativo?: FaqAtivoFilter) => {
    try {
      setIsLoading(true)
      setError(null)

      const params: Record<string, string | number | boolean> = { page, per_page: 15 }
      if (search) params.search = search
      if (ativo === 'true') params.ativo = true
      if (ativo === 'false') params.ativo = false

      const response = await listFaqs(params)
      setFaqs(response.data)
      setPagination(response.meta)
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao carregar perguntas frequentes'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFaqs(1, searchTerm, ativoFilter)
    }, 400)
    return () => clearTimeout(timer)
  }, [searchTerm, ativoFilter, fetchFaqs])

  const handlePageChange = (page: number) => {
    fetchFaqs(page, searchTerm, ativoFilter)
  }

  const removeFaq = async (id: number) => {
    await deleteFaq(id)
    setFaqs((prev) => prev.filter((item) => item.id !== id))
  }

  const alternarAtivo = async (faq: Faq) => {
    const updated = await updateFaq(faq.id, { ativo: !faq.ativo })
    setFaqs((prev) => prev.map((item) => (item.id === faq.id ? updated : item)))
    return updated
  }

  return {
    faqs,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    ativoFilter,
    setAtivoFilter,
    handlePageChange,
    removeFaq,
    alternarAtivo,
  }
}
