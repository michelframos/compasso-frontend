import { useState } from 'react'
import { ChevronDown, MessageCircle } from 'lucide-react'
import type { NotificacaoDoPlano } from '@/modules/core/api/assinatura'
import { cn } from '@/shared/lib/utils'

interface NotificacoesDoPlanoProps {
  notificacoes: NotificacaoDoPlano[]
}

export function NotificacoesDoPlano({ notificacoes }: NotificacoesDoPlanoProps) {
  const [aberto, setAberto] = useState(false)

  if (notificacoes.length === 0) return null

  const grupos = notificacoes.reduce<{ rotulo: string; nomes: string[] }[]>((acc, n) => {
    const grupo = acc.find((g) => g.rotulo === n.categoria_rotulo)
    if (grupo) grupo.nomes.push(n.nome)
    else acc.push({ rotulo: n.categoria_rotulo, nomes: [n.nome] })
    return acc
  }, [])

  return (
    <div className="mt-4">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation()
          setAberto((v) => !v)
        }}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:underline hover:cursor-pointer"
      >
        <MessageCircle className="w-3.5 h-3.5" />
        Ver notificações ({notificacoes.length})
        <ChevronDown className={cn('w-3.5 h-3.5 transition-transform', aberto && 'rotate-180')} />
      </button>

      {aberto && (
        <div className="mt-3 space-y-3 rounded-xl bg-zinc-50 p-3">
          {grupos.map((grupo) => (
            <div key={grupo.rotulo}>
              <p className="text-[11px] font-bold uppercase tracking-wide text-zinc-400">{grupo.rotulo}</p>
              <ul className="mt-1 space-y-0.5">
                {grupo.nomes.map((nome) => (
                  <li key={nome} className="text-xs text-zinc-600">{nome}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
