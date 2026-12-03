import type { UseFormReturn } from 'react-hook-form'
import { Loader2 } from 'lucide-react'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { Button } from '@/shared/components/ui/button'
import type { CupomFormValues } from '../hooks/useCupomForm'

interface CupomFormProps {
  form: UseFormReturn<CupomFormValues>
  isSubmitting: boolean
  onSubmit: () => void
  onCancel: () => void
  usosCount: number
}

const inteiroOuNulo = (value: unknown): number | null =>
  value === '' || value === null || value === undefined ? null : Number(value)

export function CupomForm({ form, isSubmitting, onSubmit, onCancel, usosCount }: CupomFormProps) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form
  const ativo = watch('ativo')
  const tipo = watch('tipo')

  return (
    <form onSubmit={onSubmit} className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="codigo">Nome do cupom *</Label>
          <Input
            id="codigo"
            {...register('codigo')}
            placeholder="Ex: BEMVINDO10"
            className="uppercase"
            autoComplete="off"
          />
          <p className="text-xs text-zinc-500">
            É o código que a escola informa ao assinar um plano. Não diferencia maiúsculas de minúsculas.
          </p>
          {errors.codigo && <p className="text-xs text-rose-500">{errors.codigo.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="tipo">Tipo de desconto *</Label>
          <select
            id="tipo"
            {...register('tipo')}
            className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-700"
          >
            <option value="percentual">Porcentagem (%)</option>
            <option value="valor">Valor em dinheiro (R$)</option>
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="valor">{tipo === 'percentual' ? 'Percentual de desconto (%) *' : 'Valor do desconto (R$) *'}</Label>
          <Input
            id="valor"
            type="number"
            step="0.01"
            min="0.01"
            max={tipo === 'percentual' ? 100 : undefined}
            {...register('valor', { valueAsNumber: true })}
          />
          {errors.valor && <p className="text-xs text-rose-500">{errors.valor.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="inicia_em">Entra em vigor em *</Label>
          <Input id="inicia_em" type="date" {...register('inicia_em')} />
          {errors.inicia_em && <p className="text-xs text-rose-500">{errors.inicia_em.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="expira_em">Expira em *</Label>
          <Input id="expira_em" type="date" {...register('expira_em')} />
          <p className="text-xs text-zinc-500">O cupom vale até o fim deste dia.</p>
          {errors.expira_em && <p className="text-xs text-rose-500">{errors.expira_em.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="max_usos">Máximo de utilizações únicas</Label>
          <Input
            id="max_usos"
            type="number"
            min={Math.max(1, usosCount)}
            {...register('max_usos', { setValueAs: inteiroOuNulo })}
            placeholder="Opcional — vazio = ilimitado"
          />
          <p className="text-xs text-zinc-500">
            Cada escola usa o cupom uma única vez; o limite conta escolas diferentes.
            {usosCount > 0 && ` Já utilizado por ${usosCount} escola(s).`}
          </p>
          {errors.max_usos && <p className="text-xs text-rose-500">{errors.max_usos.message}</p>}
        </div>

        <div className="space-y-2">
          <Label htmlFor="duracao_meses">Duração do desconto (meses)</Label>
          <Input
            id="duracao_meses"
            type="number"
            min="1"
            {...register('duracao_meses', { setValueAs: inteiroOuNulo })}
            placeholder="Opcional — vazio = todas as cobranças"
          />
          <p className="text-xs text-zinc-500">
            Após esse período a assinatura volta ao preço cheio do plano.
          </p>
          {errors.duracao_meses && <p className="text-xs text-rose-500">{errors.duracao_meses.message}</p>}
        </div>

        <div className="flex items-center gap-3">
          <Switch
            id="ativo"
            checked={ativo}
            onCheckedChange={(checked) => setValue('ativo', checked, { shouldDirty: true })}
          />
          <Label htmlFor="ativo">Cupom ativo</Label>
        </div>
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
