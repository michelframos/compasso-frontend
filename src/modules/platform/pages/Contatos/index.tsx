import { useState } from 'react'
import { Eye, Inbox, Search, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { usePlatformPermissao } from '@/shared/lib/platformPermissoes'
import { useContatos, type ContatoStatusFilter } from './hooks/useContatos'
import { CONTATO_STATUS_LABEL, ContatoDetalheDialog } from './components/ContatoDetalheDialog'
import type { ContatoSite, ContatoSiteStatus } from '../../types'

const STATUS_CLASSE: Record<ContatoSiteStatus, string> = {
  novo: 'bg-indigo-50 text-indigo-700 border-indigo-100',
  lido: 'bg-amber-50 text-amber-700 border-amber-100',
  respondido: 'bg-emerald-50 text-emerald-700 border-emerald-100',
}

export function PlatformContatosPage() {
  const {
    contatos,
    novos,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    statusFilter,
    setStatusFilter,
    handlePageChange,
    atualizar,
    remover,
  } = useContatos()
  const { podeEditar, podeExcluir } = usePlatformPermissao('contatos')
  const [selecionado, setSelecionado] = useState<ContatoSite | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const abrir = async (contato: ContatoSite) => {
    setSelecionado(contato)

    // Abrir uma mensagem nova a marca como lida (somente para quem pode editar).
    if (contato.status === 'novo' && podeEditar) {
      try {
        const atualizado = await atualizar(contato.id, { status: 'lido' })
        setSelecionado(atualizado)
      } catch {
        // Falha silenciosa: o usuário ainda pode ler e salvar manualmente.
      }
    }
  }

  const salvar = async (payload: { status: ContatoSiteStatus; observacao_interna: string | null }) => {
    if (!selecionado) return
    try {
      setIsSaving(true)
      const atualizado = await atualizar(selecionado.id, payload)
      setSelecionado(atualizado)
      toast.success('Contato atualizado.')
      setSelecionado(null)
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao atualizar contato.'))
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deletingId) return
    try {
      await remover(deletingId)
      toast.success('Contato excluído com sucesso!')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao excluir contato.'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Contatos do <span className="text-indigo-600">site</span>
            {novos > 0 && (
              <Badge className="ml-3 align-middle bg-indigo-600 text-white border-indigo-600">{novos} novo(s)</Badge>
            )}
          </h1>
          <p className="text-zinc-500 mt-1 text-[14px]">
            Mensagens enviadas pelo formulário público de contato.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Buscar por nome, e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-full"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ContatoStatusFilter)}
            className="h-9 rounded-full border border-zinc-200 bg-white px-3 text-sm text-zinc-700"
          >
            <option value="all">Todos</option>
            <option value="novo">Novos</option>
            <option value="lido">Lidos</option>
            <option value="respondido">Respondidos</option>
          </select>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm">{error}</div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : contatos.length === 0 ? (
        <Card className="border-dashed border-2 border-zinc-200 shadow-none bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Inbox className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-lg font-bold text-zinc-900">Nenhum contato encontrado</h3>
            <p className="text-zinc-500 text-sm mt-1">As mensagens do site aparecerão aqui.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Contato</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Mensagem</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Recebido</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {contatos.map((item) => (
                    <tr key={item.id} className="hover:bg-zinc-50/50">
                      <td className="px-6 py-4">
                        <p className={`text-sm text-zinc-900 ${item.status === 'novo' ? 'font-bold' : 'font-medium'}`}>
                          {item.nome}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {item.email}
                          {item.escola ? ` — ${item.escola}` : ''}
                        </p>
                      </td>
                      <td className="px-6 py-4 max-w-md">
                        <p className="text-xs text-zinc-600 line-clamp-2">{item.mensagem}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-zinc-500 whitespace-nowrap">
                        {new Date(item.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className={STATUS_CLASSE[item.status]}>{CONTATO_STATUS_LABEL[item.status]}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            title="Ver mensagem"
                            onClick={() => abrir(item)}
                            className="rounded-full hover:bg-indigo-50 hover:text-indigo-600"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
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

      <ContatoDetalheDialog
        contato={selecionado}
        podeEditar={podeEditar}
        isSaving={isSaving}
        onClose={() => setSelecionado(null)}
        onSave={salvar}
      />

      <ConfirmDeleteDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        title={<>Excluir <span className="text-rose-500">Contato</span></>}
        description="A mensagem será removida da lista. Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default PlatformContatosPage
