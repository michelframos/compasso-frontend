import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { getCatalogo, type TipoNotificacao } from '../api/notificacoes'

export const useCatalogoNotificacoes = () => {
  const [tipos, setTipos] = useState<TipoNotificacao[]>([])
  const [loading, setLoading] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setLoading(true)
      setTipos(await getCatalogo())
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao carregar o catálogo de notificações.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const porChave = useMemo(() => new Map(tipos.map((tipo) => [tipo.chave, tipo])), [tipos])

  return { tipos, porChave, loading }
}
