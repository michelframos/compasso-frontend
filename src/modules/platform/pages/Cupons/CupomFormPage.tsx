import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { CupomForm } from './components/CupomForm'
import { useCupomForm } from './hooks/useCupomForm'

export function CupomFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const cupomId = id && !isNaN(Number(id)) ? Number(id) : undefined
  const isEdit = !!cupomId

  const { form, isLoading, isSubmitting, onSubmit, usosCount } = useCupomForm(cupomId, () => {
    navigate('/platform/cupons')
  })

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/platform/cupons')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {isEdit ? 'Editar' : 'Novo'} <span className="text-indigo-600">Cupom</span>
          </h1>
          <p className="text-zinc-500 text-sm">
            Defina o desconto aplicado em novas assinaturas, a vigência e o limite de utilizações.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-100">
        <CupomForm
          form={form}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={() => navigate('/platform/cupons')}
          usosCount={usosCount}
        />
      </div>
    </div>
  )
}

export default CupomFormPage
