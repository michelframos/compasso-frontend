import { useCallback, useEffect, useState } from 'react'
import { listPaginas } from '../../../api/paginas'
import type { PaginaSite } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export const usePaginas = () => {
  const [paginas, setPaginas] = useState<PaginaSite[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchPaginas = useCallback(async () => {
    try {
      setIsLoading(true)
      setError(null)
      setPaginas(await listPaginas())
    } catch (err: unknown) {
      setError(getErrorMessage(err, 'Erro ao carregar páginas'))
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchPaginas()
  }, [fetchPaginas])

  return { paginas, isLoading, error }
}
