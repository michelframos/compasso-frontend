import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { RichTextEditor } from '@/shared/components/ui/rich-text-editor'
import { getErrorMessage } from '@/shared/lib/utils'
import { getPagina, updatePagina } from '../../api/paginas'
import type { PaginaSiteSlug } from '../../types'

const SLUGS: PaginaSiteSlug[] = ['termos', 'privacidade']

export function PaginaFormPage() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const slugValido = SLUGS.find((item) => item === slug)

  const [titulo, setTitulo] = useState('')
  const [conteudo, setConteudo] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [erroTitulo, setErroTitulo] = useState<string | null>(null)

  useEffect(() => {
    if (!slugValido) {
      navigate('/platform/paginas', { replace: true })
      return
    }

    const load = async () => {
      try {
        const pagina = await getPagina(slugValido)
        setTitulo(pagina.titulo)
        setConteudo(pagina.conteudo ?? '')
      } catch (err: unknown) {
        toast.error(getErrorMessage(err, 'Erro ao carregar página'))
      } finally {
        setIsLoading(false)
      }
    }

    void load()
  }, [slugValido, navigate])

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!slugValido) return

    if (titulo.trim() === '') {
      setErroTitulo('Título é obrigatório')
      return
    }

    setErroTitulo(null)
    setIsSubmitting(true)
    try {
      const salva = await updatePagina(slugValido, { titulo: titulo.trim(), conteudo })
      setConteudo(salva.conteudo ?? '')
      toast.success(salva.publicada ? 'Página salva e publicada no site.' : 'Página salva sem conteúdo (indisponível no site).')
      navigate('/platform/paginas')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao salvar página'))
    } finally {
      setIsSubmitting(false)
    }
  }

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
        <Button variant="ghost" size="icon" onClick={() => navigate('/platform/paginas')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            Editar <span className="text-indigo-600">{titulo || 'página'}</span>
          </h1>
          <p className="text-zinc-500 text-sm">
            O HTML é sanitizado no servidor. Deixe o texto vazio para despublicar a página.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-sm border border-zinc-100 p-6 space-y-6">
        <div className="space-y-2 max-w-xl">
          <Label htmlFor="titulo">Título *</Label>
          <Input id="titulo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
          {erroTitulo && <p className="text-xs text-rose-500">{erroTitulo}</p>}
        </div>

        <div className="space-y-2">
          <Label>Conteúdo</Label>
          <RichTextEditor value={conteudo} onChange={setConteudo} placeholder="Escreva o texto da página..." />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
          <Button type="button" variant="outline" onClick={() => navigate('/platform/paginas')} className="rounded-full">
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting} className="rounded-full bg-indigo-600 hover:bg-indigo-700">
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Salvar
          </Button>
        </div>
      </form>
    </div>
  )
}

export default PaginaFormPage
