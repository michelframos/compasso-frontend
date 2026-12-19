import React from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import type { Notificacao } from '../api/notificacoes'
import { useHistoricoNotificacoes } from '../hooks/useHistoricoNotificacoes'
import { ROTULO_STATUS_ENVIO } from '../lib/rotulos'

const COR_STATUS: Record<string, string> = {
  pendente: 'bg-amber-100 text-amber-700',
  enviado: 'bg-emerald-100 text-emerald-700',
  erro: 'bg-rose-100 text-rose-700',
}

const TODOS = 'todos'

function dataHora(valor: string | null) {
  return valor ? new Date(valor).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : '—'
}

export const HistoricoNotificacoesTab: React.FC<{ notificacoes: Notificacao[] }> = ({ notificacoes }) => {
  const { registros, filtros, paginacao, loading, filtrar, irParaPagina, recarregar } = useHistoricoNotificacoes()

  return (
    <div className="p-8 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
        <div className="space-y-1.5 md:col-span-2">
          <Label className="text-xs text-zinc-600">Notificação</Label>
          <Select
            value={filtros.configuracao_id ? String(filtros.configuracao_id) : TODOS}
            onValueChange={(valor) => filtrar({ configuracao_id: valor === TODOS ? undefined : Number(valor) })}
          >
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todas</SelectItem>
              {notificacoes.map((n) => (
                <SelectItem key={n.id} value={String(n.id)}>
                  {n.nome}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-600">Situação</Label>
          <Select value={filtros.status ?? TODOS} onValueChange={(valor) => filtrar({ status: valor === TODOS ? undefined : valor })}>
            <SelectTrigger className="h-9">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={TODOS}>Todas</SelectItem>
              {Object.entries(ROTULO_STATUS_ENVIO).map(([valor, rotulo]) => (
                <SelectItem key={valor} value={valor}>
                  {rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs text-zinc-600">De</Label>
          <Input
            type="date"
            className="h-9"
            value={filtros.data_inicio ?? ''}
            onChange={(e) => filtrar({ data_inicio: e.target.value || undefined })}
          />
        </div>
        <div className="flex items-end gap-2">
          <div className="space-y-1.5 flex-1">
            <Label className="text-xs text-zinc-600">Até</Label>
            <Input
              type="date"
              className="h-9"
              value={filtros.data_fim ?? ''}
              onChange={(e) => filtrar({ data_fim: e.target.value || undefined })}
            />
          </div>
          <Button variant="outline" size="sm" title="Atualizar" onClick={recarregar} className="h-9 hover:cursor-pointer">
            <RefreshCw className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="rounded-xl border border-zinc-200 overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-xs text-zinc-500">
            <tr>
              <th className="text-left font-semibold px-4 py-3">Quando</th>
              <th className="text-left font-semibold px-4 py-3">Notificação</th>
              <th className="text-left font-semibold px-4 py-3">Destino</th>
              <th className="text-left font-semibold px-4 py-3">Situação</th>
            </tr>
          </thead>
          <tbody>
            {loading && registros.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-zinc-400">
                  <Loader2 className="w-5 h-5 animate-spin inline mr-2" />
                  Carregando...
                </td>
              </tr>
            ) : registros.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-10 text-center text-zinc-500">
                  Nenhum envio encontrado.
                </td>
              </tr>
            ) : (
              registros.map((registro) => (
                <tr key={registro.id} className="border-t border-zinc-100">
                  <td className="px-4 py-3 text-zinc-600 whitespace-nowrap">{dataHora(registro.disparado_em ?? registro.criado_em)}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-zinc-800">{registro.notificacao ?? '—'}</div>
                    {registro.tipo && registro.tipo !== registro.notificacao && <div className="text-[11px] text-zinc-400">{registro.tipo}</div>}
                  </td>
                  <td className="px-4 py-3 text-zinc-600">{registro.destino ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${COR_STATUS[registro.status] ?? 'bg-zinc-100 text-zinc-600'}`}>
                      {ROTULO_STATUS_ENVIO[registro.status] ?? registro.status}
                    </span>
                    {registro.erro && (
                      <div className="text-[11px] text-rose-600 mt-1 max-w-xs truncate" title={registro.erro}>
                        {registro.erro}
                      </div>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {paginacao.last_page > 1 && (
        <PaginationCustom
          currentPage={paginacao.current_page}
          lastPage={paginacao.last_page}
          onPageChange={irParaPagina}
          isLoading={loading}
        />
      )}
    </div>
  )
}
