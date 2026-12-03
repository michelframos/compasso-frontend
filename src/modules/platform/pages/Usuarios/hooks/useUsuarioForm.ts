import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createUsuario, getUsuario, updateUsuario } from '../../../api/usuarios'
import { listPerfis } from '../../../api/perfis'
import type { PlatformPerfil } from '../../../types'
import { getErrorMessage } from '@/shared/lib/utils'
import { useAuthStore } from '@/shared/store/useAuthStore'

const criarSchema = (editando: boolean) =>
  z.object({
    nome: z.string().min(1, 'Nome é obrigatório').max(255),
    email: z.string().min(1, 'E-mail é obrigatório').email('E-mail inválido').max(255),
    senha: editando
      ? z.string().refine((valor) => valor === '' || valor.length >= 8, 'A senha deve ter pelo menos 8 caracteres')
      : z.string().min(8, 'A senha deve ter pelo menos 8 caracteres'),
    id_platform_perfil: z.string(),
    platform_ativo: z.boolean(),
  })

export type UsuarioFormValues = z.infer<ReturnType<typeof criarSchema>>

export const useUsuarioForm = (usuarioId?: number, onSuccess?: () => void) => {
  const editando = !!usuarioId
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [perfis, setPerfis] = useState<PlatformPerfil[]>([])
  const [perfisIndisponiveis, setPerfisIndisponiveis] = useState(false)

  const form = useForm<UsuarioFormValues>({
    resolver: zodResolver(criarSchema(editando)),
    defaultValues: {
      nome: '',
      email: '',
      senha: '',
      id_platform_perfil: '',
      platform_ativo: true,
    },
  })

  useEffect(() => {
    let cancelado = false

    const load = async () => {
      try {
        setIsLoading(true)

        const carregarPerfis = listPerfis({ per_page: 100 })
          .then((response) => response.data)
          .catch(() => {
            // Sem permissão para ver perfis: o formulário segue sem a lista.
            setPerfisIndisponiveis(true)
            return [] as PlatformPerfil[]
          })

        const [listaPerfis, usuario] = await Promise.all([
          carregarPerfis,
          usuarioId ? getUsuario(usuarioId) : Promise.resolve(null),
        ])
        if (cancelado) return

        // Quem não tem acesso total só pode atribuir perfis contidos nas próprias permissões.
        const proprias = useAuthStore.getState().user?.platform_permissoes
        setPerfis(
          proprias === '*' || proprias === undefined || proprias === null
            ? listaPerfis
            : listaPerfis.filter((perfil) =>
                Object.entries(perfil.permissoes).every(([tela, marcadas]) =>
                  marcadas.every((permissao) => proprias[tela]?.includes(permissao)),
                ),
              ),
        )

        if (usuario) {
          form.reset({
            nome: usuario.nome,
            email: usuario.email,
            senha: '',
            id_platform_perfil: usuario.id_platform_perfil ? String(usuario.id_platform_perfil) : '',
            platform_ativo: usuario.platform_ativo,
          })
        }
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Erro ao carregar usuário'))
      } finally {
        if (!cancelado) setIsLoading(false)
      }
    }

    load()

    return () => {
      cancelado = true
    }
  }, [usuarioId, form])

  const onSubmit = form.handleSubmit(async (values) => {
    setIsSubmitting(true)
    try {
      const payload = {
        nome: values.nome,
        email: values.email,
        // Sem a lista de perfis não dá para escolher: na edição, mantém o perfil atual.
        ...(perfisIndisponiveis && usuarioId
          ? {}
          : { id_platform_perfil: values.id_platform_perfil ? Number(values.id_platform_perfil) : null }),
        platform_ativo: values.platform_ativo,
        ...(values.senha ? { senha: values.senha } : {}),
      }

      if (usuarioId) {
        await updateUsuario(usuarioId, payload)
        toast.success('Usuário atualizado com sucesso!')
      } else {
        await createUsuario(payload)
        toast.success('Usuário criado. A senha precisará ser trocada no primeiro acesso.')
      }

      onSuccess?.()
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao salvar usuário'))
    } finally {
      setIsSubmitting(false)
    }
  })

  const podeAcessoTotal = useAuthStore((state) => {
    const proprias = state.user?.platform_permissoes
    return proprias === '*' || proprias === undefined || proprias === null
  })

  return { form, isLoading, isSubmitting, onSubmit, perfis, perfisIndisponiveis, editando, podeAcessoTotal }
}
