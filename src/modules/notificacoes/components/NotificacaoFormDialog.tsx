import React, { useMemo, useRef, useState } from 'react'
import { AlertTriangle, ArrowLeft, CalendarClock, Info, Loader2, Zap } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import type {
  CampoComumNotificacao,
  Notificacao,
  NotificacaoPayload,
  PublicoNotificacao,
  TipoNotificacao,
} from '../api/notificacoes'
import { ROTULO_GATILHO, ROTULO_PUBLICO } from '../lib/rotulos'

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  tipo: TipoNotificacao | null
  notificacao?: Notificacao | null
  salvando: boolean
  onSalvar: (payload: NotificacaoPayload) => Promise<boolean>
  onVoltar?: () => void
}

type CamposComuns = Record<CampoComumNotificacao, string>

const PADRAO_CAMPOS: CamposComuns = {
  dias_antecedencia: '1',
  intervalo_repeticao: '1',
  max_repeticoes: '',
  horario_envio: '08:00',
}

function renderizar(template: string, valores: Record<string, string>) {
  return template.replace(/\{([a-z_]+)\}/g, (original, nome: string) => valores[nome] ?? original)
}

export const NotificacaoFormDialog: React.FC<Props> = ({ tipo, notificacao, ...props }) => {
  if (!tipo) return null
  return (
    <FormularioNotificacao
      key={`${tipo.chave}-${notificacao?.id ?? 'nova'}`}
      tipo={tipo}
      notificacao={notificacao}
      {...props}
    />
  )
}

const FormularioNotificacao: React.FC<Props & { tipo: TipoNotificacao }> = ({
  open,
  onOpenChange,
  tipo,
  notificacao,
  salvando,
  onSalvar,
  onVoltar,
}) => {
  const [nome, setNome] = useState(notificacao?.nome ?? tipo.nome)
  const [publico, setPublico] = useState<PublicoNotificacao[]>(
    notificacao?.publico?.length ? notificacao.publico : tipo.publico_padrao,
  )
  const [campos, setCampos] = useState<CamposComuns>(() => ({
    dias_antecedencia: String(notificacao?.dias_antecedencia ?? PADRAO_CAMPOS.dias_antecedencia),
    intervalo_repeticao: String(notificacao?.intervalo_repeticao ?? PADRAO_CAMPOS.intervalo_repeticao),
    max_repeticoes: notificacao?.max_repeticoes != null ? String(notificacao.max_repeticoes) : '',
    horario_envio: notificacao?.horario_envio ?? PADRAO_CAMPOS.horario_envio,
  }))
  const [parametros, setParametros] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      tipo.parametros.map((p) => [p.chave, String(notificacao?.parametros?.[p.chave] ?? p.padrao ?? '')]),
    ),
  )
  const [template, setTemplate] = useState(notificacao?.template_mensagem || tipo.template_padrao)
  const [erro, setErro] = useState<string | null>(null)
  const templateRef = useRef<HTMLTextAreaElement>(null)

  const variaveisConhecidas = useMemo(() => new Set(tipo.variaveis.map((v) => v.nome)), [tipo])
  const desconhecidas = useMemo(() => {
    const encontradas = [...template.matchAll(/\{([a-z_]+)\}/g)].map((m) => m[1])
    return [...new Set(encontradas.filter((nomeVar) => !variaveisConhecidas.has(nomeVar)))]
  }, [template, variaveisConhecidas])

  const temCampo = (campo: CampoComumNotificacao) => tipo.campos_comuns.some((c) => c.campo === campo)
  const rotuloCampo = (campo: CampoComumNotificacao) => tipo.campos_comuns.find((c) => c.campo === campo)?.rotulo ?? campo

  const inserirVariavel = (variavel: string) => {
    const campo = templateRef.current
    const marcador = `{${variavel}}`
    if (!campo) {
      setTemplate((atual) => atual + marcador)
      return
    }
    const inicio = campo.selectionStart ?? template.length
    const fim = campo.selectionEnd ?? template.length
    setTemplate(template.slice(0, inicio) + marcador + template.slice(fim))
    requestAnimationFrame(() => {
      campo.focus()
      campo.setSelectionRange(inicio + marcador.length, inicio + marcador.length)
    })
  }

  const alternarPublico = (valor: PublicoNotificacao, marcado: boolean) => {
    setPublico((atual) => (marcado ? [...atual, valor] : atual.filter((p) => p !== valor)))
  }

  const salvar = async () => {
    if (!nome.trim()) return setErro('Dê um nome para identificar esta notificação.')
    if (publico.length === 0) return setErro('Escolha quem recebe a notificação.')
    if (tipo.usa_template && !template.trim()) return setErro('Escreva o texto da mensagem.')
    setErro(null)

    const payload: NotificacaoPayload = {
      nome: nome.trim(),
      publico,
      template_mensagem: tipo.usa_template ? template : null,
      parametros: Object.fromEntries(
        tipo.parametros.map((p) => [
          p.chave,
          p.tipo === 'inteiro' || p.tipo === 'decimal' ? Number(parametros[p.chave]) : parametros[p.chave],
        ]),
      ),
    }
    if (!notificacao) payload.chave_tipo = tipo.chave
    if (temCampo('dias_antecedencia')) payload.dias_antecedencia = Number(campos.dias_antecedencia)
    if (temCampo('intervalo_repeticao')) payload.intervalo_repeticao = Number(campos.intervalo_repeticao)
    if (temCampo('max_repeticoes')) payload.max_repeticoes = campos.max_repeticoes ? Number(campos.max_repeticoes) : null
    if (temCampo('horario_envio')) payload.horario_envio = campos.horario_envio

    if (await onSalvar(payload)) onOpenChange(false)
  }

  const preview = renderizar(template, tipo.exemplo)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl rounded-[24px] p-0">
        <DialogHeader className="pb-4">
          <DialogTitle>{notificacao ? 'Alterar notificação' : 'Nova notificação'}</DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-zinc-700">{tipo.nome}</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-500 bg-zinc-100 rounded-full px-2 py-0.5">
              {tipo.gatilho === 'agendado' ? <CalendarClock className="w-3 h-3" /> : <Zap className="w-3 h-3" />}
              {ROTULO_GATILHO[tipo.gatilho]}
            </span>
          </DialogDescription>
          <p className="text-xs text-zinc-500">{tipo.descricao}</p>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-8 pb-6 space-y-6">
          <div className="space-y-2">
            <Label htmlFor="notificacao-nome" className="text-zinc-700 font-bold">Nome da notificação</Label>
            <Input
              id="notificacao-nome"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              maxLength={120}
              placeholder="Ex.: Lembrete de vencimento — 3 dias antes"
              className="h-10 rounded-xl"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-zinc-700 font-bold">Quem recebe</Label>
            <div className="flex flex-wrap gap-4">
              {tipo.publicos_permitidos.map((valor) => (
                <label key={valor} className="flex items-center gap-2 text-sm text-zinc-700 hover:cursor-pointer">
                  <Checkbox
                    checked={publico.includes(valor)}
                    onCheckedChange={(marcado) => alternarPublico(valor, marcado === true)}
                  />
                  {ROTULO_PUBLICO[valor]}
                </label>
              ))}
            </div>
            {tipo.publicos_permitidos.includes('responsaveis') && (
              <p className="text-[11px] text-zinc-400">
                Aluno sem WhatsApp cadastrado é avisado pelos responsáveis, e aluno sem responsável recebe ele mesmo.
              </p>
            )}
          </div>

          {(tipo.campos_comuns.length > 0 || tipo.parametros.length > 0) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {temCampo('dias_antecedencia') && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-zinc-600">{rotuloCampo('dias_antecedencia')}</Label>
                  <Input
                    type="number"
                    min={0}
                    className="h-9"
                    value={campos.dias_antecedencia}
                    onChange={(e) => setCampos({ ...campos, dias_antecedencia: e.target.value })}
                  />
                </div>
              )}
              {temCampo('intervalo_repeticao') && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-zinc-600">{rotuloCampo('intervalo_repeticao')}</Label>
                  <Input
                    type="number"
                    min={1}
                    className="h-9"
                    value={campos.intervalo_repeticao}
                    onChange={(e) => setCampos({ ...campos, intervalo_repeticao: e.target.value })}
                  />
                </div>
              )}
              {temCampo('max_repeticoes') && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-zinc-600">{rotuloCampo('max_repeticoes')}</Label>
                  <Input
                    type="number"
                    min={1}
                    className="h-9"
                    value={campos.max_repeticoes}
                    onChange={(e) => setCampos({ ...campos, max_repeticoes: e.target.value })}
                  />
                </div>
              )}
              {temCampo('horario_envio') && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-zinc-600">{rotuloCampo('horario_envio')}</Label>
                  <Input
                    type="time"
                    className="h-9"
                    value={campos.horario_envio}
                    onChange={(e) => setCampos({ ...campos, horario_envio: e.target.value })}
                  />
                </div>
              )}
              {tipo.parametros.map((parametro) => (
                <div key={parametro.chave} className="space-y-1.5">
                  <Label className="text-xs text-zinc-600">{parametro.rotulo}</Label>
                  <Input
                    type={parametro.tipo === 'texto' ? 'text' : 'number'}
                    min={parametro.min}
                    step={parametro.tipo === 'decimal' ? '0.01' : '1'}
                    className="h-9"
                    value={parametros[parametro.chave] ?? ''}
                    onChange={(e) => setParametros({ ...parametros, [parametro.chave]: e.target.value })}
                  />
                  {parametro.ajuda && <p className="text-[11px] text-zinc-400">{parametro.ajuda}</p>}
                </div>
              ))}
            </div>
          )}

          {tipo.usa_template ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="notificacao-template" className="text-zinc-700 font-bold">Texto da mensagem</Label>
                <Textarea
                  id="notificacao-template"
                  ref={templateRef}
                  className="resize-none h-36"
                  value={template}
                  onChange={(e) => setTemplate(e.target.value)}
                />
                <div className="flex flex-wrap gap-1.5">
                  {tipo.variaveis.map((variavel) => (
                    <button
                      key={variavel.nome}
                      type="button"
                      title={variavel.descricao}
                      onClick={() => inserirVariavel(variavel.nome)}
                      className="text-[11px] font-mono text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-md px-2 py-0.5 hover:cursor-pointer"
                    >
                      {`{${variavel.nome}}`}
                    </button>
                  ))}
                </div>
                {desconhecidas.length > 0 && (
                  <p className="flex items-center gap-1.5 text-[11px] text-amber-700">
                    <AlertTriangle className="w-3 h-3" />
                    {desconhecidas.map((v) => `{${v}}`).join(', ')} não existe neste tipo e vai aparecer assim na mensagem.
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => setTemplate(tipo.template_padrao)}
                  className="text-[11px] text-zinc-400 hover:text-zinc-600 underline hover:cursor-pointer"
                >
                  Voltar ao texto padrão
                </button>
              </div>

              <div className="space-y-2">
                <Label className="text-zinc-700 font-bold">Pré-visualização</Label>
                <div className="rounded-xl bg-[#e5ddd5] p-4 min-h-36">
                  <div className="ml-auto max-w-[90%] rounded-lg rounded-tr-none bg-[#dcf8c6] px-3 py-2 text-sm text-zinc-800 whitespace-pre-wrap shadow-sm">
                    {preview || <span className="text-zinc-400">Mensagem vazia</span>}
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400">Exemplo com dados fictícios.</p>
              </div>
            </div>
          ) : (
            <div className="flex gap-2 rounded-xl border border-indigo-100 bg-indigo-50/50 p-4 text-xs text-indigo-900">
              <Info className="w-4 h-4 shrink-0 mt-0.5" />
              Este tipo não tem mensagem própria: ele controla um comportamento do sistema enquanto estiver ativo.
            </div>
          )}

          <p className="text-[11px] text-zinc-400">
            Categoria na API oficial do WhatsApp (Meta): {tipo.categoria_meta === 'marketing' ? 'Marketing' : 'Utilidade'}.
          </p>

          {erro && <p className="text-sm text-rose-600 font-medium">{erro}</p>}
        </div>

        <DialogFooter className="px-8 py-5 border-t border-zinc-100 bg-zinc-50/40">
          {!notificacao && onVoltar && (
            <Button variant="ghost" onClick={onVoltar} disabled={salvando} className="sm:mr-auto hover:cursor-pointer">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar ao catálogo
            </Button>
          )}
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={salvando}>
            Cancelar
          </Button>
          <Button onClick={salvar} disabled={salvando} className="bg-indigo-600 hover:bg-indigo-700 text-white">
            {salvando && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {notificacao ? 'Salvar alterações' : 'Incluir notificação'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
