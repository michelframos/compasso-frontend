import type { UseFormReturn } from 'react-hook-form'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import { Button } from '@/shared/components/ui/button'
import { Loader2 } from 'lucide-react'
import type { FaqFormOutput, FaqFormValues } from '../hooks/useFaqForm'

interface FaqFormProps {
  form: UseFormReturn<FaqFormValues, unknown, FaqFormOutput>
  isSubmitting: boolean
  onSubmit: () => void
  onCancel: () => void
}

export function FaqForm({ form, isSubmitting, onSubmit, onCancel }: FaqFormProps) {
  const { register, watch, setValue, formState: { errors } } = form

  return (
    <form onSubmit={onSubmit} className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="pergunta">Pergunta *</Label>
          <Input id="pergunta" {...register('pergunta')} placeholder="Ex: Preciso de cartão para testar?" />
          {errors.pergunta && <p className="text-xs text-rose-500">{errors.pergunta.message}</p>}
        </div>

        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="resposta">Resposta *</Label>
          <Textarea id="resposta" rows={6} {...register('resposta')} placeholder="Texto exibido no site (texto simples)" />
          {errors.resposta && <p className="text-xs text-rose-500">{errors.resposta.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="ordem">Ordem</Label>
          <Input id="ordem" type="number" min="0" {...register('ordem')} />
          {errors.ordem && <p className="text-xs text-rose-500">{errors.ordem.message}</p>}
          <p className="text-xs text-zinc-400">Menor número aparece primeiro no site.</p>
        </div>

        <label className="flex items-center gap-3 rounded-xl border border-zinc-200 px-4 py-3 cursor-pointer self-start mt-6">
          <input
            type="checkbox"
            checked={Boolean(watch('ativo'))}
            onChange={(e) => setValue('ativo', e.target.checked, { shouldDirty: true })}
            className="h-4 w-4 rounded border-zinc-300 text-indigo-600"
          />
          <span className="text-sm font-medium text-zinc-800">Exibir no site</span>
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
        <Button type="button" variant="outline" onClick={onCancel} className="rounded-full">
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting} className="rounded-full bg-indigo-600 hover:bg-indigo-700">
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Salvar
        </Button>
      </div>
    </form>
  )
}
