import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createCupom, getCupom, updateCupom } from '../../../api/cupons'
import { getErrorMessage } from '@/shared/lib/utils'

// Campos numéricos opcionais: o formulário converte "" em null (ver setValueAs em CupomForm).
const inteiroOpcional = z
  .number({ message: 'Informe um número' })
  .int('Informe um número inteiro')
  .min(1, 'Mínimo 1')
  .nullable()

const cupomSchema = z
  .object({
    codigo: z
      .string()
      .min(1, 'Informe o nome do cupom')
      .max(64)
      .regex(/^[a-z0-9_-]+$/i, 'Use apenas letras, números, hífen e sublinhado, sem espaços'),
    tipo: z.enum(['percentual', 'valor']),
    valor: z.number({ message: 'Informe o valor do desconto' }).gt(0, 'O valor deve ser maior que zero'),
    inicia_em: z.string().min(1, 'Informe quando o cupom entra em vigor'),
    expira_em: z.string().min(1, 'Informe quando o cupom expira'),
    max_usos: inteiroOpcional,
    duracao_meses: inteiroOpcional,
    ativo: z.boolean(),
  })
  .superRefine((values, ctx) => {
    if (values.tipo === 'percentual' && values.valor > 100) {
      ctx.addIssue({ code: 'custom', path: ['valor'], message: 'O percentual não pode ser maior que 100' })
    }

    if (values.inicia_em && values.expira_em && values.expira_em < values.inicia_em) {
      ctx.addIssue({
        code: 'custom',
        path: ['expira_em'],
        message: 'A expiração deve ser igual ou posterior ao início',
      })
    }
  })

export type CupomFormValues = z.infer<typeof cupomSchema>

const hoje = () => new Date().toISOString().slice(0, 10)

export const useCupomForm = (cupomId?: number, onSuccess?: () => void) => {
  const [isLoading, setIsLoading] = useState(!!cupomId)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [usosCount, setUsosCount] = useState(0)

  const form = useForm<CupomFormValues>({
    resolver: zodResolver(cupomSchema),
    defaultValues: {
      codigo: '',
      tipo: 'percentual',
      valor: 10,
      inicia_em: hoje(),
      expira_em: '',
      max_usos: null,
      duracao_meses: null,
      ativo: true,
    },
  })

  useEffect(() => {
    if (!cupomId) return

    const load = async () => {
      try {
        setIsLoading(true)
        const cupom = await getCupom(cupomId)
        setUsosCount(cupom.usos_count)
        form.reset({
          codigo: cupom.codigo,
          tipo: cupom.tipo,
          valor: Number(cupom.valor),
          inicia_em: cupom.inicia_em,
          expira_em: cupom.expira_em,
          max_usos: cupom.max_usos,
          duracao_meses: cupom.duracao_meses,
          ativo: cupom.ativo,
        })
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Erro ao carregar cupom'))
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [cupomId, form])

  const onSubmit = form.handleSubmit(async (values) => {
    setIsSubmitting(true)
    try {
      const payload = {
        codigo: values.codigo.trim().toUpperCase(),
        tipo: values.tipo,
        valor: values.valor,
        inicia_em: values.inicia_em,
        expira_em: values.expira_em,
        max_usos: values.max_usos,
        duracao_meses: values.duracao_meses,
        ativo: values.ativo,
      }

      if (cupomId) {
        await updateCupom(cupomId, payload)
        toast.success('Cupom atualizado com sucesso!')
      } else {
        await createCupom(payload)
        toast.success('Cupom criado com sucesso!')
      }

      onSuccess?.()
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao salvar cupom'))
    } finally {
      setIsSubmitting(false)
    }
  })

  return { form, isLoading, isSubmitting, onSubmit, usosCount }
}
