import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { Textarea } from '@/shared/components/ui/textarea'
import type { ContatoSite, ContatoSiteStatus } from '../../../types'

interface ContatoDetalheDialogProps {
  contato: ContatoSite | null
  podeEditar: boolean
  isSaving: boolean
  onClose: () => void
  onSave: (payload: { status: ContatoSiteStatus; observacao_interna: string | null }) => Promise<void>
}

export const CONTATO_STATUS_LABEL: Record<ContatoSiteStatus, string> = {
  novo: 'Novo',
  lido: 'Lido',
  respondido: 'Respondido',
}

export function ContatoDetalheDialog({ contato, podeEditar, isSaving, onClose, onSave }: ContatoDetalheDialogProps) {
  const [status, setStatus] = useState<ContatoSiteStatus>('novo')
  const [observacao, setObservacao] = useState('')

  useEffect(() => {
    if (contato) {
      setStatus(contato.status)
      setObservacao(contato.observacao_interna ?? '')
    }
  }, [contato])

  if (!contato) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Contato de ${contato.nome}`}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="text-xl font-bold text-zinc-900">{contato.nome}</h2>
          <p className="text-sm text-zinc-500">
            <a href={`mailto:${contato.email}`} className="text-indigo-600 hover:underline">
              {contato.email}
            </a>
            {contato.telefone ? ` · ${contato.telefone}` : ''}
            {contato.escola ? ` · ${contato.escola}` : ''}
          </p>
          <p className="text-xs text-zinc-400 mt-1">
            Recebido em {new Date(contato.created_at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
          </p>
        </div>

        <div className="rounded-xl bg-zinc-50 border border-zinc-100 p-4 text-sm text-zinc-700 whitespace-pre-wrap">
          {contato.mensagem}
        </div>

        <div className="space-y-2">
          <Label htmlFor="contato-status">Status</Label>
          <select
            id="contato-status"
            value={status}
            disabled={!podeEditar}
            onChange={(e) => setStatus(e.target.value as ContatoSiteStatus)}
            className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-700"
          >
            {(Object.keys(CONTATO_STATUS_LABEL) as ContatoSiteStatus[]).map((chave) => (
              <option key={chave} value={chave}>
                {CONTATO_STATUS_LABEL[chave]}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="contato-obs">Observação interna</Label>
          <Textarea
            id="contato-obs"
            rows={3}
            value={observacao}
            disabled={!podeEditar}
            onChange={(e) => setObservacao(e.target.value)}
            placeholder="Anotações visíveis apenas para a equipe"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-full">
            Fechar
          </Button>
          {podeEditar && (
            <Button
              type="button"
              disabled={isSaving}
              onClick={() => onSave({ status, observacao_interna: observacao.trim() === '' ? null : observacao.trim() })}
              className="rounded-full bg-indigo-600 hover:bg-indigo-700"
            >
              {isSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
