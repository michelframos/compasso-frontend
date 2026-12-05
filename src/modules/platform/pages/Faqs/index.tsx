import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Edit, Eye, EyeOff, HelpCircle, Plus, Search, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { usePlatformPermissao } from '@/shared/lib/platformPermissoes'
import { useFaqs, type FaqAtivoFilter } from './hooks/useFaqs'
import type { Faq } from '../../types'

export function PlatformFaqsPage() {
  const navigate = useNavigate()
  const {
    faqs,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    ativoFilter,
    setAtivoFilter,
    handlePageChange,
    removeFaq,
    alternarAtivo,
  } = useFaqs()
  const { podeCriar, podeEditar, podeExcluir } = usePlatformPermissao('faqs')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const handleDeleteConfirm = async () => {
    if (!deletingId) return
    try {
      await removeFaq(deletingId)
      toast.success('Pergunta excluída com sucesso!')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao excluir pergunta.'))
    } finally {
      setDeletingId(null)
    }
  }

  const handleAlternar = async (faq: Faq) => {
    try {
      setBusyId(faq.id)
      const updated = await alternarAtivo(faq)
      toast.success(updated.ativo ? 'Pergunta visível no site.' : 'Pergunta oculta do site.')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao atualizar pergunta.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            FAQ do <span className="text-indigo-600">site</span>
          </h1>
          <p className="text-zinc-500 mt-1 text-[14px]">
            Perguntas frequentes exibidas na página pública. Só as ativas aparecem.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Buscar perguntas..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-full"
            />
          </div>
          <select
            value={ativoFilter}
            onChange={(e) => setAtivoFilter(e.target.value as FaqAtivoFilter)}
            className="h-9 rounded-full border border-zinc-200 bg-white px-3 text-sm text-zinc-700"
          >
            <option value="all">Todas</option>
            <option value="true">Ativas</option>
            <option value="false">Ocultas</option>
          </select>
          {podeCriar && (
            <Button
              onClick={() => navigate('/platform/faqs/novo')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full h-9 px-5 gap-2"
            >
              <Plus className="w-4 h-4" />
              Nova pergunta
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
      ) : faqs.length === 0 ? (
        <Card className="border-dashed border-2 border-zinc-200 shadow-none bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <HelpCircle className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-lg font-bold text-zinc-900">Nenhuma pergunta encontrada</h3>
            <p className="text-zinc-500 text-sm mt-1">Cadastre a primeira pergunta frequente do site.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Pergunta</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Ordem</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {faqs.map((item: Faq) => (
                    <tr key={item.id} className="hover:bg-zinc-50/50">
                      <td className="px-6 py-4 max-w-xl">
                        <p className="text-sm font-bold text-zinc-900">{item.pergunta}</p>
                        <p className="text-xs text-zinc-500 line-clamp-2">{item.resposta}</p>
                      </td>
                      <td className="px-6 py-4 text-sm text-zinc-600">{item.ordem}</td>
                      <td className="px-6 py-4">
                        <Badge
                          className={
                            item.ativo
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                              : 'bg-zinc-100 text-zinc-600 border-zinc-200'
                          }
                        >
                          {item.ativo ? 'Ativa' : 'Oculta'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          {podeEditar && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title={item.ativo ? 'Ocultar do site' : 'Exibir no site'}
                              disabled={busyId === item.id}
                              onClick={() => handleAlternar(item)}
                              className="rounded-full hover:bg-zinc-100"
                            >
                              {item.ativo ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </Button>
                          )}
                          {podeEditar && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Editar"
                              onClick={() => navigate(`/platform/faqs/${item.id}/editar`)}
                              className="rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                            >
                              <Edit className="w-4 h-4" />
                            </Button>
                          )}
                          {podeExcluir && (
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Excluir"
                              onClick={() => setDeletingId(item.id)}
                              className="rounded-full hover:bg-rose-50 hover:text-rose-600"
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

            {pagination && pagination.last_page > 1 && (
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
        title={<>Excluir <span className="text-rose-500">Pergunta</span></>}
        description="A pergunta sai do site imediatamente. Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default PlatformFaqsPage
