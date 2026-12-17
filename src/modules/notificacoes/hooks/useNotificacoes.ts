import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import {
  alterarAtivoNotificacao,
  atualizarNotificacao,
  criarNotificacao,
  dispararNotificacoesAgora,
  excluirNotificacao,
  listarNotificacoes,
  type Notificacao,
  type NotificacaoPayload,
} from '../api/notificacoes'

export const useNotificacoes = () => {
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([])
  const [loading, setLoading] = useState(false)
  const [salvando, setSalvando] = useState(false)

  const carregar = useCallback(async () => {
    try {
      setLoading(true)
      setNotificacoes(await listarNotificacoes())
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao carregar as notificações.'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    carregar()
  }, [carregar])

  const salvar = async (payload: NotificacaoPayload, id?: number) => {
    try {
      setSalvando(true)
      if (id) {
        await atualizarNotificacao(id, payload)
        toast.success('Notificação atualizada.')
      } else {
        await criarNotificacao(payload)
        toast.success('Notificação incluída e ativada.')
      }
      await carregar()
      return true
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao salvar a notificação.'))
      return false
    } finally {
      setSalvando(false)
    }
  }

  const alternarAtivo = async (notificacao: Notificacao) => {
    const ativo = !notificacao.ativo
    setNotificacoes((lista) => lista.map((n) => (n.id === notificacao.id ? { ...n, ativo } : n)))
    try {
      await alterarAtivoNotificacao(notificacao.id, ativo)
      toast.success(ativo ? 'Notificação ativada.' : 'Notificação inativada.')
    } catch (error) {
      setNotificacoes((lista) => lista.map((n) => (n.id === notificacao.id ? { ...n, ativo: !ativo } : n)))
      toast.error(getErrorMessage(error, 'Falha ao alterar a notificação.'))
    }
  }

  const excluir = async (id: number) => {
    try {
      await excluirNotificacao(id)
      setNotificacoes((lista) => lista.filter((n) => n.id !== id))
      toast.success('Notificação excluída.')
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao excluir a notificação.'))
    }
  }

  const dispararAgora = async (id: number) => {
    try {
      await dispararNotificacoesAgora(id)
      toast.success('Envio iniciado', {
        description: 'As mensagens estão sendo enfileiradas e saem nos próximos minutos.',
      })
    } catch (error) {
      toast.error(getErrorMessage(error, 'Falha ao iniciar o envio.'))
    }
  }

  return { notificacoes, loading, salvando, carregar, salvar, alternarAtivo, excluir, dispararAgora }
}
