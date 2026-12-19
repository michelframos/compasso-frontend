import React, { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, Lock, Plus, Search, Zap } from 'lucide-react'
import { useAuthStore } from '@/shared/store/useAuthStore'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import type { Notificacao, TipoNotificacao } from '../api/notificacoes'
import { ORDEM_CATEGORIAS, ROTULO_CATEGORIA, ROTULO_GATILHO } from '../lib/rotulos'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  tipos: TipoNotificacao[]
  incluidas: Notificacao[]
  onEscolher: (tipo: TipoNotificacao) => void
}

export const CatalogoNotificacoesDialog: React.FC<Props> = ({ open, onOpenChange, tipos, incluidas, onEscolher }) => {
  const [busca, setBusca] = useState('')
  const podeVerPlanos = useAuthStore((state) => state.user?.role === 'admin')

  const quantidadePorTipo = useMemo(() => {
    const contagem = new Map<string, number>()
    incluidas.forEach((n) => contagem.set(n.chave_tipo, (contagem.get(n.chave_tipo) ?? 0) + 1))
    return contagem
  }, [incluidas])

  const grupos = useMemo(() => {
    const termo = busca.trim().toLowerCase()
    const filtrados = tipos.filter(
      (tipo) => !termo || tipo.nome.toLowerCase().includes(termo) || tipo.descricao.toLowerCase().includes(termo),
    )
    return ORDEM_CATEGORIAS.map((categoria) => ({
      categoria,
      tipos: filtrados
        .filter((tipo) => tipo.categoria === categoria)
        .sort((a, b) => Number(a.bloqueado) - Number(b.bloqueado)),
    })).filter((grupo) => grupo.tipos.length > 0)
  }, [tipos, busca])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl rounded-[24px] p-0">
        <DialogHeader className="pb-4">
          <DialogTitle>Adicionar notificação</DialogTitle>
          <DialogDescription>
            Escolha o tipo de aviso. Você pode incluir mais de uma notificação do mesmo tipo, cada uma com suas regras e texto.
          </DialogDescription>
          <div className="relative pt-3">
            <Search className="absolute left-3 top-1/2 mt-1.5 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar tipo de notificação..."
              className="pl-9 h-10 rounded-xl"
            />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-8 space-y-6">
          {grupos.length === 0 && <p className="text-sm text-zinc-500 text-center py-10">Nenhum tipo encontrado.</p>}

          {grupos.map(({ categoria, tipos: doGrupo }) => (
            <div key={categoria} className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">{ROTULO_CATEGORIA[categoria]}</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {doGrupo.map((tipo) => {
                  const quantidade = quantidadePorTipo.get(tipo.chave) ?? 0
                  if (tipo.bloqueado) {
                    return (
                      <div key={tipo.chave} className="rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60 p-4">
                        <div className="flex items-start justify-between gap-3">
                          <span className="text-sm font-bold text-zinc-400">{tipo.nome}</span>
                          <Lock className="w-4 h-4 shrink-0 text-zinc-400" />
                        </div>
                        <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{tipo.descricao}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-3">
                          <span className="text-[11px] font-medium text-amber-700 bg-amber-50 rounded-full px-2 py-0.5">
                            {tipo.motivo_bloqueio}
                          </span>
                          {podeVerPlanos && (
                            <Link
                              to="/assinatura"
                              onClick={() => onOpenChange(false)}
                              className="text-[11px] font-semibold text-indigo-600 hover:underline"
                            >
                              Ver planos
                            </Link>
                          )}
                        </div>
                      </div>
                    )
                  }
                  return (
                    <button
                      key={tipo.chave}
                      type="button"
                      onClick={() => onEscolher(tipo)}
                      className="group text-left rounded-xl border border-zinc-200 p-4 hover:border-indigo-300 hover:bg-indigo-50/40 transition-all hover:cursor-pointer"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="text-sm font-bold text-zinc-900">{tipo.nome}</span>
                        <Plus className="w-4 h-4 shrink-0 text-zinc-300 group-hover:text-indigo-600" />
                      </div>
                      <p className="text-xs text-zinc-500 mt-1.5 leading-relaxed">{tipo.descricao}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-3">
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 bg-zinc-100 rounded-full px-2 py-0.5">
                          {tipo.gatilho === 'agendado' ? <CalendarClock className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
                          {ROTULO_GATILHO[tipo.gatilho]}
                        </span>
                        {quantidade > 0 && (
                          <span className="text-[11px] font-medium text-indigo-700 bg-indigo-50 rounded-full px-2 py-0.5">
                            {quantidade} incluída{quantidade > 1 ? 's' : ''}
                          </span>
                        )}
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
