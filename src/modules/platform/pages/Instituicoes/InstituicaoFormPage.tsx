import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Building2, ChevronLeft, Wallet } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { InstituicaoForm } from './components/InstituicaoForm'
import { InstituicaoFinanceiroTab } from './components/InstituicaoFinanceiroTab'
import { useInstituicaoForm } from './hooks/useInstituicaoForm'

type Aba = 'cadastro' | 'financeiro'

export function InstituicaoFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const instituicaoId = id && !isNaN(Number(id)) ? Number(id) : undefined
  const isEdit = !!instituicaoId
  const [aba, setAba] = useState<Aba>('cadastro')

  const { form, isLoading, isSubmitting, onSubmit, defaultTrialDays, planos, isCreate } = useInstituicaoForm(
    instituicaoId,
    () => navigate('/platform/instituicoes'),
  )

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const tabClass = (ativa: boolean) =>
    `px-4 py-2 text-sm font-bold border-b-2 transition-all flex items-center gap-2 hover:cursor-pointer ${ativa
      ? 'border-indigo-600 text-indigo-600'
      : 'border-transparent text-zinc-400 hover:text-zinc-600'}`

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/platform/instituicoes')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {isEdit ? 'Editar' : 'Nova'} <span className="text-indigo-600">Escola</span>
          </h1>
          <p className="text-zinc-500 text-sm">
            {isEdit
              ? 'Dados cadastrais, plano, trial e histórico financeiro da assinatura.'
              : 'Dados cadastrais, plano e período de trial.'}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-100 overflow-hidden">
        {isEdit && (
          <div className="flex items-center gap-1 px-6 pt-4 bg-zinc-50/30 border-b border-zinc-100">
            <button type="button" onClick={() => setAba('cadastro')} className={tabClass(aba === 'cadastro')}>
              <Building2 className="w-4 h-4" />
              Cadastro
            </button>
            <button type="button" onClick={() => setAba('financeiro')} className={tabClass(aba === 'financeiro')}>
              <Wallet className="w-4 h-4" />
              Financeiro
            </button>
          </div>
        )}

        {(!isEdit || aba === 'cadastro') && (
          <InstituicaoForm
            form={form}
            isSubmitting={isSubmitting}
            onSubmit={onSubmit}
            onCancel={() => navigate('/platform/instituicoes')}
            defaultTrialDays={defaultTrialDays}
            planos={planos}
            isCreate={isCreate}
          />
        )}

        {isEdit && aba === 'financeiro' && instituicaoId && (
          <InstituicaoFinanceiroTab instituicaoId={instituicaoId} />
        )}
      </div>
    </div>
  )
}

export default InstituicaoFormPage
