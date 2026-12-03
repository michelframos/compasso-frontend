import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Edit, Plus, Search, TicketPercent, Trash2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { usePlatformPermissao } from '@/shared/lib/platformPermissoes'
import { useCupons } from './hooks/useCupons'
import type { CupomAssinatura, CupomSituacao } from '../../types'

const formatCurrency = (value: number) =>
  Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

const formatDate = (value: string) => {
  const [ano, mes, dia] = value.split('-')
  return `${dia}/${mes}/${ano}`
}

const formatDesconto = (cupom: CupomAssinatura) =>
  cupom.tipo === 'percentual' ? `${Number(cupom.valor).toLocaleString('pt-BR')}%` : formatCurrency(cupom.valor)

const SITUACAO_BADGE: Record<CupomSituacao, { label: string; className: string }> = {
  vigente: { label: 'Vigente', className: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100' },
  agendado: { label: 'Agendado', className: 'bg-sky-100 text-sky-700 hover:bg-sky-100' },
  expirado: { label: 'Expirado', className: 'bg-zinc-100 text-zinc-600 hover:bg-zinc-100' },
  esgotado: { label: 'Esgotado', className: 'bg-amber-100 text-amber-700 hover:bg-amber-100' },
  inativo: { label: 'Inativo', className: 'bg-zinc-100 text-zinc-500 hover:bg-zinc-100' },
}

export function PlatformCuponsPage() {
  const navigate = useNavigate()
  const {
    cupons,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    ativoFilter,
    setAtivoFilter,
    handlePageChange,
    removeCupom,
  } = useCupons()
  const { podeCriar, podeEditar, podeExcluir } = usePlatformPermissao('cupons')
  const [deletingId, setDeletingId] = useState<number | null>(null)

  const handleDeleteConfirm = async () => {
    if (!deletingId) return
    try {
      await removeCupom(deletingId)
      toast.success('Cupom excluído com sucesso!')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao excluir cupom.'))
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Cupons de <span className="text-indigo-600">Desconto</span>
          </h1>
          <p className="text-zinc-500 mt-1 text-[14px]">
            Descontos que as escolas podem usar ao assinar um plano.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Buscar cupons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-full"
            />
          </div>
          <select
            value={ativoFilter}
            onChange={(e) => setAtivoFilter(e.target.value as 'all' | 'true' | 'false')}
            className="h-9 rounded-full border border-zinc-200 bg-white px-3 text-sm text-zinc-700"
          >
            <option value="all">Todos</option>
            <option value="true">Ativos</option>
            <option value="false">Inativos</option>
          </select>
          {podeCriar && (
            <Button
              onClick={() => navigate('/platform/cupons/novo')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full h-9 px-5 gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo Cupom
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
      ) : cupons.length === 0 ? (
        <Card className="border-dashed border-2 border-zinc-200 shadow-none bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <TicketPercent className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-lg font-bold text-zinc-900">Nenhum cupom encontrado</h3>
            <p className="text-zinc-500 text-sm mt-1">Cadastre o primeiro cupom de desconto.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Cupom</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Desconto</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Vigência</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Usos</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Situação</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {cupons.map((cupom) => {
                    const badge = SITUACAO_BADGE[cupom.situacao] ?? SITUACAO_BADGE.inativo

                    return (
                      <tr key={cupom.id} className="hover:bg-zinc-50/50">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-zinc-900 font-mono">{cupom.codigo}</p>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700">
                          {formatDesconto(cupom)}
                          <p className="text-xs text-zinc-400">
                            {cupom.duracao_meses
                              ? `por ${cupom.duracao_meses} ${cupom.duracao_meses === 1 ? 'mês' : 'meses'}`
                              : 'em todas as cobranças'}
                          </p>
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700">
                          {formatDate(cupom.inicia_em)} a {formatDate(cupom.expira_em)}
                        </td>
                        <td className="px-6 py-4 text-sm text-zinc-700">
                          {cupom.usos_count}
                          {cupom.max_usos !== null ? ` / ${cupom.max_usos}` : ' / ilimitado'}
                        </td>
                        <td className="px-6 py-4">
                          <Badge className={badge.className}>{badge.label}</Badge>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            {podeEditar && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full"
                                onClick={() => navigate(`/platform/cupons/${cupom.id}/editar`)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            )}
                            {podeExcluir && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full text-rose-500"
                                onClick={() => setDeletingId(cupom.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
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
        title={<>Excluir <span className="text-rose-500">Cupom</span></>}
        description="Assinaturas que já usaram o cupom mantêm o desconto. Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default PlatformCuponsPage
