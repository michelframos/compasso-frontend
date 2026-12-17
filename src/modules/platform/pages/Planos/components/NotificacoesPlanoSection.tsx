import { useMemo } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Label } from '@/shared/components/ui/label'
import { ORDEM_CATEGORIAS, ROTULO_CATEGORIA } from '@/modules/notificacoes'
import type { ModuloAppCatalogItem, TipoNotificacaoPlataforma } from '../../../types'

interface NotificacoesPlanoSectionProps {
  tipos: TipoNotificacaoPlataforma[]
  selecionadas: string[]
  modulos: string[]
  modulosCatalog: ModuloAppCatalogItem[]
  onChange: (notificacoes: string[]) => void
}

export function NotificacoesPlanoSection({ tipos, selecionadas, modulos, modulosCatalog, onChange }: NotificacoesPlanoSectionProps) {
  const grupos = useMemo(
    () =>
      ORDEM_CATEGORIAS.map((categoria) => ({
        categoria,
        tipos: tipos.filter((tipo) => tipo.categoria === categoria),
      })).filter((grupo) => grupo.tipos.length > 0),
    [tipos],
  )

  const rotuloModulo = (chave: string) => modulosCatalog.find((m) => m.key === chave)?.label ?? chave

  const alternar = (chave: string, marcado: boolean) => {
    onChange(marcado ? Array.from(new Set([...selecionadas, chave])) : selecionadas.filter((c) => c !== chave))
  }

  return (
    <div className="md:col-span-2 space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <Label>Notificações incluídas</Label>
          <p className="text-xs text-zinc-500 mt-1">
            Tipos de aviso por WhatsApp que a escola pode usar na Central de Notificações. Trial libera todos.
            {' '}{selecionadas.length} de {tipos.length} selecionadas.
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="rounded-full"
            onClick={() => onChange(tipos.filter((t) => t.nucleo).map((t) => t.chave))}
          >
            Marcar núcleo
          </Button>
          <Button type="button" variant="outline" size="sm" className="rounded-full" onClick={() => onChange(tipos.map((t) => t.chave))}>
            Marcar todas
          </Button>
          <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={() => onChange([])}>
            Limpar
          </Button>
        </div>
      </div>

      <div className="space-y-4">
        {grupos.map((grupo) => (
          <div key={grupo.categoria} className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{ROTULO_CATEGORIA[grupo.categoria as keyof typeof ROTULO_CATEGORIA]}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {grupo.tipos.map((tipo) => {
                const faltaModulo = tipo.modulo_requerido !== null && !modulos.includes(tipo.modulo_requerido)
                return (
                  <label
                    key={tipo.chave}
                    className="flex items-start gap-3 rounded-lg border border-zinc-200 p-3 cursor-pointer hover:bg-zinc-50"
                  >
                    <input
                      type="checkbox"
                      className="mt-1"
                      checked={selecionadas.includes(tipo.chave)}
                      onChange={(e) => alternar(tipo.chave, e.target.checked)}
                    />
                    <span>
                      <span className="block text-sm font-medium text-zinc-900">
                        {tipo.nome}
                        {tipo.nucleo && (
                          <span className="ml-2 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-600">núcleo</span>
                        )}
                      </span>
                      <span className="block text-xs text-zinc-500 mt-0.5">{tipo.descricao}</span>
                      {faltaModulo && (
                        <span className="block text-xs text-amber-600 mt-1">
                          Requer o módulo {rotuloModulo(tipo.modulo_requerido as string)}, que não está marcado neste plano.
                        </span>
                      )}
                    </span>
                  </label>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
