import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'sonner'
import { createFaq, getFaq, updateFaq } from '../../../api/faqs'
import { getErrorMessage } from '@/shared/lib/utils'

const faqSchema = z.object({
  pergunta: z.string().trim().min(1, 'Pergunta é obrigatória').max(255),
  resposta: z.string().trim().min(1, 'Resposta é obrigatória').max(5000),
  ordem: z.coerce.number().int().min(0).default(0),
  ativo: z.boolean(),
})

export type FaqFormValues = z.input<typeof faqSchema>
export type FaqFormOutput = z.output<typeof faqSchema>

export const useFaqForm = (faqId?: number, onSuccess?: () => void) => {
  const [isLoading, setIsLoading] = useState(!!faqId)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<FaqFormValues, unknown, FaqFormOutput>({
    resolver: zodResolver(faqSchema),
    defaultValues: { pergunta: '', resposta: '', ordem: 0, ativo: true },
  })

  useEffect(() => {
    if (!faqId) return

    const load = async () => {
      try {
        setIsLoading(true)
        const item = await getFaq(faqId)
        form.reset({
          pergunta: item.pergunta,
          resposta: item.resposta,
          ordem: item.ordem,
          ativo: item.ativo,
        })
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Erro ao carregar pergunta'))
      } finally {
        setIsLoading(false)
      }
    }

    load()
  }, [faqId, form])

  const onSubmit = form.handleSubmit(async (values) => {
    setIsSubmitting(true)
    try {
      if (faqId) {
        await updateFaq(faqId, values)
        toast.success('Pergunta atualizada com sucesso!')
      } else {
        await createFaq(values)
        toast.success('Pergunta criada com sucesso!')
      }

      onSuccess?.()
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao salvar pergunta'))
    } finally {
      setIsSubmitting(false)
    }
  })

  return { form, isLoading, isSubmitting, onSubmit }
}
