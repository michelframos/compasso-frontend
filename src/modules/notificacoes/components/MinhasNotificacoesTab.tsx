import React, { useMemo, useState } from 'react'
import { BellOff, CalendarClock, Loader2, Pencil, Play, Plus, Trash2, Zap } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Switch } from '@/shared/components/ui/switch'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog'
import type { Notificacao, NotificacaoPayload, TipoNotificacao } from '../api/notificacoes'
import { ORDEM_CATEGORIAS, ROTULO_CATEGORIA, ROTULO_GATILHO, ROTULO_PUBLICO } from '../lib/rotulos'
import { ConfirmarEnvioWhatsappDialog } from '@/shared/components/ConfirmarEnvioWhatsappDialog'
import { CatalogoNotificacoesDialog } from './CatalogoNotificacoesDialog'
import { NotificacaoFormDialog } from './NotificacaoFormDialog'

interface Props {
  tipos: TipoNotificacao[]
  porChave: Map<string, TipoNotificacao>
  notificacoes: Notificacao[]
  loading: boolean
  salvando: boolean
  whatsappConectado: boolean
  onSalvar: (payload: NotificacaoPayload, id?: number) => Promise<boolean>
  onAlternarAtivo: (notificacao: Notificacao) => void
  onExcluir: (id: number) => void
  onDispararAgora: (id: number) => void
}

function resumoRegras(notificacao: Notificacao, tipo?: TipoNotificacao): string[] {
  if (!tipo) return []
  const campos = new Set(tipo.campos_comuns.map((c) => c.campo))
  const partes: string[] = []
  if (campos.has('dias_antecedencia') && notificacao.dias_antecedencia != null) {
    const rotulo = tipo.campos_comuns.find((c) => c.campo === 'dias_antecedencia')?.rotulo ?? ''
    partes.push(rotulo.toLowerCase().includes('após') ? `após ${notificacao.dias_antecedencia} dia(s)` : `${notificacao.dias_antecedencia} dia(s) antes`)
  }
  if (campos.has('intervalo_repeticao') && notificacao.intervalo_repeticao) {
    partes.push(`reenvia a cada ${notificacao.intervalo_repeticao} dia(s)`)
  }
  if (campos.has('max_repeticoes') && notificacao.max_repeticoes) {
    partes.push(`até ${notificacao.max_repeticoes} envio(s)`)
  }
  if (campos.has('horario_envio') && notificacao.horario_envio) {
    partes.push(`às ${notificacao.horario_envio}`)
  }
  return partes
}

export const MinhasNotificacoesTab: React.FC<Props> = ({
  tipos,
  porChave,
  notificacoes,
  loading,
  salvando,
  whatsappConectado,
  onSalvar,
  onAlternarAtivo,
  onExcluir,
  onDispararAgora,
}) => {
  const [catalogoAberto, setCatalogoAberto] = useState(false)
  const [formulario, setFormulario] = useState<{ tipo: TipoNotificacao; notificacao: Notificacao | null } | null>(null)
  const [excluindo, setExcluindo] = useState<Notificacao | null>(null)
  const [disparando, setDisparando] = useState<Notificacao | null>(null)

  const grupos = useMemo(
    () =>
      ORDEM_CATEGORIAS.map((categoria) => ({
        categoria,
        itens: notificacoes.filter((n) => (porChave.get(n.chave_tipo)?.categoria ?? n.tipo?.categoria) === categoria),
      })).filter((grupo) => grupo.itens.length > 0),
    [notificacoes, porChave],
  )

  const abrirEdicao = (notificacao: Notificacao) => {
    const tipo = porChave.get(notificacao.chave_tipo)
    if (tipo) setFormulario({ tipo, notificacao })
  }

  return (
    <div className="p-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-zinc-900">Notificações incluídas</h2>
          <p className="text-xs text-zinc-500 mt-0.5">
            Avisos que a escola envia automaticamente. Inclua quantas quiser, até do mesmo tipo com regras diferentes.
          </p>
        </div>
        <Button
          onClick={() => setCatalogoAberto(true)}
          disabled={tipos.length === 0}
          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full px-5 h-9 font-bold hover:cursor-pointer"
        >
          <Plus className="w-4 h-4 mr-2" />
          Adicionar notificação
        </Button>
      </div>

      {loading && notificacoes.length === 0 ? (
        <div className="flex items-center justify-center py-16 gap-2 text-zinc-400">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Carregando notificações...</span>
        </div>
      ) : notificacoes.length === 0 ? (
        <div className="flex flex-col items-center justify-center text-center py-16 rounded-xl border border-dashed border-zinc-200">
          <BellOff className="w-8 h-8 text-zinc-300" />
          <p className="text-sm font-medium text-zinc-700 mt-3">Nenhuma notificação incluída ainda</p>
          <p className="text-xs text-zinc-500 mt-1">Clique em "Adicionar notificação" para escolher no catálogo.</p>
        </div>
      ) : (
        grupos.map(({ categoria, itens }) => (
          <div key={categoria} className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400">{ROTULO_CATEGORIA[categoria]}</h3>
            <div className="space-y-2">
              {itens.map((notificacao) => {
                const tipo = porChave.get(notificacao.chave_tipo)
                const disponivel = notificacao.tipo?.disponivel !== false && Boolean(tipo)
                const regras = resumoRegras(notificacao, tipo)
                const agendada = (tipo?.gatilho ?? notificacao.tipo?.gatilho) === 'agendado'

                return (
                  <div
                    key={notificacao.id}
                    className={`flex flex-col md:flex-row md:items-center gap-4 rounded-xl border p-4 transition-all ${
                      notificacao.ativo && disponivel ? 'border-zinc-200 bg-white' : 'border-zinc-200 bg-zinc-50'
                    }`}
                  >
                    <Switch
                      checked={notificacao.ativo}
                      disabled={!disponivel && !notificacao.ativo}
                      onCheckedChange={() => onAlternarAtivo(notificacao)}
                    />
                    <div className={`flex-1 min-w-0 ${notificacao.ativo ? '' : 'opacity-60'}`}>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-zinc-900 truncate">{notificacao.nome}</span>
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 bg-zinc-100 rounded-full px-2 py-0.5">
                          {agendada ? <CalendarClock className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
                          {notificacao.tipo?.nome ?? tipo?.nome ?? notificacao.chave_tipo}
                        </span>
                        {!disponivel && (
                          <span
                            title={notificacao.tipo?.motivo_bloqueio ?? undefined}
                            className="text-[11px] font-medium text-amber-700 bg-amber-50 rounded-full px-2 py-0.5"
                          >
                            Fora do plano atual
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">
                        Para: {notificacao.publico.map((p) => ROTULO_PUBLICO[p]).join(', ')}
                        {regras.length > 0 && ` · ${regras.join(' · ')}`}
                        {!agendada && ` · ${ROTULO_GATILHO.evento.toLowerCase()}`}
                      </p>
                      {notificacao.envios_30_dias != null && notificacao.envios_30_dias > 0 && (
                        <p className="text-[11px] text-zinc-400 mt-0.5">{notificacao.envios_30_dias} envio(s) nos últimos 30 dias</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {agendada && (
                        <Button
                          variant="ghost"
                          size="sm"
                          title={whatsappConectado ? 'Enviar agora, sem esperar o horário' : 'Conecte o WhatsApp para enviar'}
                          disabled={!notificacao.ativo || !whatsappConectado || !disponivel}
                          onClick={() => setDisparando(notificacao)}
                          className="h-8 text-emerald-700 hover:text-emerald-800 hover:cursor-pointer"
                        >
                          <Play className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Alterar"
                        disabled={!tipo}
                        onClick={() => abrirEdicao(notificacao)}
                        className="h-8 hover:cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        title="Excluir"
                        onClick={() => setExcluindo(notificacao)}
                        className="h-8 text-rose-600 hover:text-rose-700 hover:cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}

      <CatalogoNotificacoesDialog
        open={catalogoAberto}
        onOpenChange={setCatalogoAberto}
        tipos={tipos}
        incluidas={notificacoes}
        onEscolher={(tipo) => {
          setCatalogoAberto(false)
          setFormulario({ tipo, notificacao: null })
        }}
      />

      <NotificacaoFormDialog
        open={formulario !== null}
        onOpenChange={(aberto) => !aberto && setFormulario(null)}
        tipo={formulario?.tipo ?? null}
        notificacao={formulario?.notificacao}
        salvando={salvando}
        onSalvar={(payload) => onSalvar(payload, formulario?.notificacao?.id)}
        onVoltar={() => {
          setFormulario(null)
          setCatalogoAberto(true)
        }}
      />

      <ConfirmarEnvioWhatsappDialog
        open={disparando !== null}
        onOpenChange={(aberto) => !aberto && setDisparando(null)}
        descricao={
          <>
            As mensagens de <strong className="text-zinc-700">"{disparando?.nome}"</strong> saem imediatamente, sem
            esperar o horário de envio. As regras de repetição continuam valendo: quem já recebeu não recebe de novo.
          </>
        }
        onConfirmar={() => {
          if (disparando) onDispararAgora(disparando.id)
          setDisparando(null)
        }}
      />

      <AlertDialog open={excluindo !== null} onOpenChange={(aberto) => !aberto && setExcluindo(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir notificação?</AlertDialogTitle>
            <AlertDialogDescription>
              "{excluindo?.nome}" deixa de ser enviada. O histórico de envios já feitos continua disponível.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-rose-600 hover:bg-rose-700"
              onClick={() => {
                if (excluindo) onExcluir(excluindo.id)
                setExcluindo(null)
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
