import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Edit, Plus, Search, ShieldCheck, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { usePlatformPermissao } from '@/shared/lib/platformPermissoes'
import { usePerfis } from './hooks/usePerfis'
import type { PlatformPerfil } from '../../types'

export function PlatformPerfisPage() {
  const navigate = useNavigate()
  const { perfis, pagination, isLoading, error, searchTerm, setSearchTerm, handlePageChange, removePerfil } = usePerfis()
  const { podeCriar, podeEditar, podeExcluir } = usePlatformPermissao('perfis')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleDeleteConfirm = async () => {
    if (!deletingId) return
    try {
      await removePerfil(deletingId)
      toast.success('Perfil excluído com sucesso!')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao excluir perfil.'))
    } finally {
      setDeletingId(null)
    }
  }

  const resumo = (perfil: PlatformPerfil) => {
    const telas = Object.keys(perfil.permissoes ?? {}).length
    return telas === 0 ? 'Nenhuma tela' : `${telas} ${telas === 1 ? 'tela' : 'telas'}`
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Perfis de <span className="text-indigo-600">acesso</span>
          </h1>
          <p className="text-zinc-500 mt-1 text-[14px]">
            Defina o que cada perfil pode visualizar, criar, editar e excluir em cada tela do painel.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Buscar perfis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-full"
            />
          </div>
          {podeCriar && (
            <Button
              onClick={() => navigate('/platform/perfis/novo')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full h-9 px-5 gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo perfil
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm">{error}</div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : perfis.length === 0 ? (
        <Card className="border-dashed border-2 border-zinc-200 shadow-none bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <ShieldCheck className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-lg font-bold text-zinc-900">Nenhum perfil encontrado</h3>
            <p className="text-zinc-500 text-sm mt-1">
              Sem perfil, o usuário do painel tem acesso total. Crie perfis para limitar o acesso.
            </p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Perfil</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Acesso</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Usuários</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {perfis.map((perfil) => (
                    <tr key={perfil.id} className="hover:bg-zinc-50/50">
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-zinc-900">{perfil.nome}</p>
                        {perfil.descricao && <p className="text-xs text-zinc-500">{perfil.descricao}</p>}
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-700">{resumo(perfil)}</td>
                      <td className="px-6 py-4">
                        <Badge variant="secondary">{perfil.usuarios_count}</Badge>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          {podeEditar && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full"
                              title="Editar"
                              onClick={() => navigate(`/platform/perfis/${perfil.id}/editar`)}
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                          {podeExcluir && (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full text-rose-500"
                              title="Excluir"
                              onClick={() => setDeletingId(perfil.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination && (
              <PaginationCustom
                currentPage={pagination.current_page}
                lastPage={pagination.last_page}
                onPageChange={handlePageChange}
                isLoading={isLoading}
              />
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDeleteDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        title={<>Excluir <span className="text-rose-500">Perfil</span></>}
        description="Perfis em uso por usuários do painel não podem ser excluídos. Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default PlatformPerfisPage
