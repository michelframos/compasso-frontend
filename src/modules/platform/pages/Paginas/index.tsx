import { useNavigate } from 'react-router-dom'
import { Edit, FileText } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Badge } from '@/shared/components/ui/badge'
import { Card, CardContent } from '@/shared/components/ui/card'
import { usePlatformPermissao } from '@/shared/lib/platformPermissoes'
import { usePaginas } from './hooks/usePaginas'

function formatarData(valor: string | null) {
  if (!valor) return '—'
  return new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })
}

export function PlatformPaginasPage() {
  const navigate = useNavigate()
  const { paginas, isLoading, error } = usePaginas()
  const { podeEditar } = usePlatformPermissao('paginas')

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
          Termos e <span className="text-indigo-600">privacidade</span>
        </h1>
        <p className="text-zinc-500 mt-1 text-[14px]">
          Textos legais exibidos em <code>/termos</code> e <code>/privacidade</code> no site. Páginas sem conteúdo
          ficam indisponíveis para o público.
        </p>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm">{error}</div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {paginas.map((pagina) => (
            <Card key={pagina.slug} className="border-none shadow-sm">
              <CardContent className="p-6 flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-zinc-900">{pagina.titulo}</p>
                    <p className="text-xs text-zinc-500">/{pagina.slug}</p>
                    <p className="text-xs text-zinc-500">Atualizada em {formatarData(pagina.updated_at)}</p>
                    <Badge
                      className={
                        pagina.publicada
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                          : 'bg-amber-50 text-amber-700 border-amber-100'
                      }
                    >
                      {pagina.publicada ? 'Publicada' : 'Sem conteúdo'}
                    </Badge>
                  </div>
                </div>
                {podeEditar && (
                  <Button
                    variant="outline"
                    onClick={() => navigate(`/platform/paginas/${pagina.slug}`)}
                    className="rounded-full gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Editar
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default PlatformPaginasPage
