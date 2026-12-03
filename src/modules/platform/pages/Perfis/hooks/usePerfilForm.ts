import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { createPerfil, getPerfil, getTelasPerfil, updatePerfil } from '../../../api/perfis'
import type {
  PlatformPermissaoChave,
  PlatformPermissoesMatriz,
  PlatformTelaCatalogo,
} from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'

const PERMISSOES_PADRAO: PlatformPermissaoChave[] = ['visualizar', 'criar', 'editar', 'excluir']

export const usePerfilForm = (perfilId?: number, onSuccess?: () => void) => {
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [nome, setNome] = useState('')
  const [descricao, setDescricao] = useState('')
  const [matriz, setMatriz] = useState<PlatformPermissoesMatriz>({})
  const [telas, setTelas] = useState<PlatformTelaCatalogo[]>([])
  const [permissoes, setPermissoes] = useState<PlatformPermissaoChave[]>(PERMISSOES_PADRAO)
  const [erroNome, setErroNome] = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false

    const load = async () => {
      try {
        setIsLoading(true)
        const [catalogo, perfil] = await Promise.all([
          getTelasPerfil(),
          perfilId ? getPerfil(perfilId) : Promise.resolve(null),
        ])
        if (cancelado) return

        setTelas(catalogo.telas)
        setPermissoes(catalogo.permissoes)

        if (perfil) {
          setNome(perfil.nome)
          setDescricao(perfil.descricao ?? '')
          setMatriz(perfil.permissoes ?? {})
        }
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Erro ao carregar o perfil'))
      } finally {
        if (!cancelado) setIsLoading(false)
      }
    }

    load()

    return () => {
      cancelado = true
    }
  }, [perfilId])

  const temPermissao = useCallback(
    (tela: string, permissao: PlatformPermissaoChave) => matriz[tela]?.includes(permissao) ?? false,
    [matriz],
  )

  /** Criar, editar e excluir exigem visualizar; desmarcar visualizar limpa a tela. */
  const alternar = useCallback((tela: string, permissao: PlatformPermissaoChave, marcado: boolean) => {
    setMatriz((atual) => {
      const marcadas = new Set(atual[tela] ?? [])

      if (marcado) {
        marcadas.add(permissao)
        if (permissao !== 'visualizar') marcadas.add('visualizar')
      } else if (permissao === 'visualizar') {
        marcadas.clear()
      } else {
        marcadas.delete(permissao)
      }

      const proximo = { ...atual }
      if (marcadas.size === 0) {
        delete proximo[tela]
      } else {
        proximo[tela] = PERMISSOES_PADRAO.filter((item) => marcadas.has(item))
      }

      return proximo
    })
  }, [])

  const alternarTela = useCallback((tela: string, marcado: boolean) => {
    setMatriz((atual) => {
      const proximo = { ...atual }
      if (marcado) {
        proximo[tela] = [...PERMISSOES_PADRAO]
      } else {
        delete proximo[tela]
      }
      return proximo
    })
  }, [])

  const onSubmit = async (event?: { preventDefault?: () => void }) => {
    event?.preventDefault?.()

    if (!nome.trim()) {
      setErroNome('Nome é obrigatório')
      return
    }
    setErroNome(null)

    setIsSubmitting(true)
    try {
      const payload = { nome: nome.trim(), descricao: descricao.trim(), permissoes: matriz }

      if (perfilId) {
        await updatePerfil(perfilId, payload)
        toast.success('Perfil atualizado com sucesso!')
      } else {
        await createPerfil(payload)
        toast.success('Perfil criado com sucesso!')
      }

      onSuccess?.()
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao salvar perfil'))
    } finally {
      setIsSubmitting(false)
    }
  }

  return {
    isLoading,
    isSubmitting,
    nome,
    setNome,
    descricao,
    setDescricao,
    erroNome,
    telas,
    permissoes,
    temPermissao,
    alternar,
    alternarTela,
    onSubmit,
  }
}
