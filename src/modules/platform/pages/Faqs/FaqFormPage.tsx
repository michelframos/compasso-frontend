import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { FaqForm } from './components/FaqForm'
import { useFaqForm } from './hooks/useFaqForm'

export function FaqFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const faqId = id && !isNaN(Number(id)) ? Number(id) : undefined
  const isEdit = !!faqId

  const { form, isLoading, isSubmitting, onSubmit } = useFaqForm(faqId, () => {
    navigate('/platform/faqs')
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
        <Button variant="ghost" size="icon" onClick={() => navigate('/platform/faqs')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {isEdit ? 'Editar' : 'Nova'} <span className="text-indigo-600">Pergunta</span>
          </h1>
          <p className="text-zinc-500 text-sm">Aparece na página de perguntas frequentes do site.</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-100">
        <FaqForm
          form={form}
          isSubmitting={isSubmitting}
          onSubmit={onSubmit}
          onCancel={() => navigate('/platform/faqs')}
        />
      </div>
    </div>
  )
}

export default FaqFormPage
