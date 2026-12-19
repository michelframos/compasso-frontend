import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { listarHistorico, type FiltrosHistorico, type RegistroHistorico } from '../api/notificacoes'

function hojeLocal(): string {
  const agora = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${agora.getFullYear()}-${pad(agora.getMonth() + 1)}-${pad(agora.getDate())}`
}

export const useHistoricoNotificacoes = () => {
  const [registros, setRegistros] = useState<RegistroHistorico[]>([])
  const [filtros, setFiltros] = useState<FiltrosHistorico>(() => {
    const hoje = hojeLocal()
    return { page: 1, data_inicio: hoje, data_fim: hoje }
  })
  const [paginacao, setPaginacao] = useState({ current_page: 1, last_page: 1, total: 0 })
  const [loading, setLoading] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setLoading(true)
      const resposta = await listarHistorico(filtros)
      setRegistros(resposta.data)
      setPaginacao({ current_page: resposta.current_page, last_page: resposta.last_page, total: resposta.total })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao carregar o histórico de envios.'))
    } finally {
      setLoading(false)
    }
  }, [filtros])

  useEffect(() => {
    carregar()
  }, [carregar])

  const filtrar = (novos: Partial<FiltrosHistorico>) => setFiltros((atuais) => ({ ...atuais, ...novos, page: 1 }))
  const irParaPagina = (page: number) => setFiltros((atuais) => ({ ...atuais, page }))

  return { registros, filtros, paginacao, loading, filtrar, irParaPagina, recarregar: carregar }
}
