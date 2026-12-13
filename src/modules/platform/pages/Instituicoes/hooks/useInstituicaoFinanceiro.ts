import { useEffect, useState } from 'react'
import { getInstituicaoFinanceiro } from '../../../api/instituicoes'
import type { PlatformInstituicaoFinanceiro } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

export function useInstituicaoFinanceiro(instituicaoId: number | undefined, enabled: boolean) {
  const [data, setData] = useState<PlatformInstituicaoFinanceiro | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!instituicaoId || !enabled) return

    let cancelled = false

    const load = async () => {
      try {
        setIsLoading(true)
        setError(null)
        const result = await getInstituicaoFinanceiro(instituicaoId)
        if (!cancelled) setData(result)
      } catch (err: unknown) {
        if (!cancelled) {
          setError(getErrorMessage(err, 'Erro ao carregar financeiro da escola'))
          setData(null)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    void load()

    return () => {
      cancelled = true
    }
  }, [instituicaoId, enabled])

  return { data, isLoading, error }
}
