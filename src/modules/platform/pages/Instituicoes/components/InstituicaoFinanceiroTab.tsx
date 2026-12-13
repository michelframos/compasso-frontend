import { CreditCard, ExternalLink, History, Loader2, Wallet } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { useInstituicaoFinanceiro } from '../hooks/useInstituicaoFinanceiro'

interface InstituicaoFinanceiroTabProps {
  instituicaoId: number
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatDate(iso?: string | null) {
  if (!iso) return '—'
  const [year, month, day] = iso.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

const METODO_LABEL: Record<string, string> = {
  pix: 'PIX',
  credit_card: 'Cartão de crédito',
  boleto: 'Boleto',
}

const CICLO_LABEL: Record<string, string> = {
  MONTHLY: 'Mensal',
  YEARLY: 'Anual',
}

const ASSINATURA_STATUS_LABEL: Record<string, string> = {
  pending: 'Processando',
  awaiting_payment: 'Aguardando pagamento',
  active: 'Ativa',
  past_due: 'Em atraso',
  canceled: 'Cancelada',
  failed: 'Falhou',
}

const PAGAMENTO_STATUS_LABEL: Record<string, string> = {
  paid: 'Paga',
  pending: 'Pendente',
  overdue: 'Atrasada',
  canceled: 'Cancelada',
  refunded: 'Reembolsada',
  failed: 'Falhou',
}

export function InstituicaoFinanceiroTab({ instituicaoId }: InstituicaoFinanceiroTabProps) {
  const { data, isLoading, error } = useInstituicaoFinanceiro(instituicaoId, true)
  const assinatura = data?.assinatura ?? null
  const pagamentos = data?.pagamentos ?? []

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 py-12 justify-center text-zinc-400">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm">Carregando financeiro...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-sm font-medium text-rose-700 m-6">
        {error}
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
        <div className="flex items-start gap-3">
          <Wallet className="w-5 h-5 text-indigo-600 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-zinc-900">Dados da assinatura</h2>
            <p className="text-sm text-zinc-500 mt-1">
              Cobrança SaaS desta escola no centralizador de pagamentos.
            </p>
          </div>
        </div>

        {!assinatura ? (
          <p className="text-sm text-zinc-500 py-2">
            Nenhuma assinatura online registrada para esta escola.
          </p>
        ) : (
          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Plano</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-1">
                {assinatura.plano?.nome ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Status</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-1">
                {ASSINATURA_STATUS_LABEL[assinatura.status] ?? assinatura.status}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Ciclo</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-1">
                {CICLO_LABEL[assinatura.cycle] ?? assinatura.cycle}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Forma de pagamento</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-1">
                {METODO_LABEL[assinatura.method] ?? assinatura.method}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Valor</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-1">
                {formatPrice(assinatura.amount)}
                {assinatura.cycle === 'YEARLY' ? '/ano' : '/mês'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Próximo vencimento</dt>
              <dd className="text-sm font-semibold text-zinc-900 mt-1">
                {formatDate(assinatura.next_due_date)}
              </dd>
            </div>
            {assinatura.customer_email && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">E-mail de cobrança</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">{assinatura.customer_email}</dd>
              </div>
            )}
            {assinatura.cancela_em && (
              <div>
                <dt className="text-xs font-bold uppercase tracking-wide text-zinc-400">Cancela em</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {formatDate(assinatura.cancela_em)}
                </dd>
              </div>
            )}
          </dl>
        )}
      </div>

      <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4">
        <div className="flex items-start gap-3">
          <History className="w-5 h-5 text-indigo-600 mt-0.5" />
          <div>
            <h2 className="text-lg font-bold text-zinc-900">Histórico de pagamentos</h2>
            <p className="text-sm text-zinc-500 mt-1">
              Mensalidades da assinatura e ajustes de plano cobrados pelo gateway.
            </p>
          </div>
        </div>

        {pagamentos.length === 0 ? (
          <p className="text-sm text-zinc-500 py-2">
            Nenhum pagamento registrado ainda. As mensalidades pagas aparecerão aqui.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-100">
            {pagamentos.map((pagamento, i) => {
              const aberta = ['pending', 'overdue'].includes(pagamento.status)
              return (
                <li
                  key={pagamento.id ?? `${pagamento.tipo}-${pagamento.vencimento ?? i}`}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-zinc-900">
                      {pagamento.tipo === 'ajuste' ? 'Ajuste de plano' : 'Mensalidade'}
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-[11px] font-bold border',
                          pagamento.status === 'paid' &&
                            'bg-emerald-50 text-emerald-700 border-emerald-200',
                          pagamento.status === 'overdue' &&
                            'bg-rose-50 text-rose-700 border-rose-200',
                          pagamento.status === 'pending' &&
                            'bg-amber-50 text-amber-700 border-amber-200',
                          !['paid', 'overdue', 'pending'].includes(pagamento.status) &&
                            'bg-zinc-50 text-zinc-500 border-zinc-200',
                        )}
                      >
                        {PAGAMENTO_STATUS_LABEL[pagamento.status] ?? pagamento.status}
                      </span>
                    </p>
                    <p className="text-xs text-zinc-500 mt-1">
                      {pagamento.vencimento && <>Venceu em {formatDate(pagamento.vencimento)}</>}
                      {pagamento.pago_em && <> · Paga em {formatDate(pagamento.pago_em)}</>}
                      {pagamento.method && (
                        <> · {METODO_LABEL[pagamento.method] ?? pagamento.method}</>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {pagamento.valor != null && (
                      <span className="text-sm font-bold text-zinc-900">
                        {formatPrice(pagamento.valor)}
                      </span>
                    )}
                    {aberta && pagamento.invoice_url && (
                      <Button asChild variant="outline" size="sm" className="rounded-lg">
                        <a href={pagamento.invoice_url} target="_blank" rel="noreferrer">
                          <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                          Abrir fatura
                        </a>
                      </Button>
                    )}
                  </div>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {assinatura?.last_error && (
        <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          <CreditCard className="w-4 h-4 mt-0.5 shrink-0" />
          <span>Último erro do gateway: {assinatura.last_error}</span>
        </div>
      )}
    </div>
  )
}
