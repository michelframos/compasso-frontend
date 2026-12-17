import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CalendarClock,
  Check,
  Clock,
  CreditCard,
  ExternalLink,
  History,
  Loader2,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { formatDate, useAssinaturaPage } from './hooks/useAssinaturaPage'
import { NotificacoesDoPlano } from './components/NotificacoesDoPlano'
import { logout } from '@/modules/core/api/auth'
import { useAuthStore } from '@/shared/store/useAuthStore'
import { cn } from '@/shared/lib/utils'

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const METODO_LABEL: Record<string, string> = {
  pix: 'PIX',
  credit_card: 'Cartão de crédito',
  boleto: 'Boleto',
}

const ASSINATURA_STATUS_LABEL: Record<string, string> = {
  trialing: 'Período de teste',
  active: 'Ativa',
  past_due: 'Em atraso',
  canceled: 'Cancelada',
}

const STATUS_LABEL: Record<string, string> = {
  pending: 'Processando',
  awaiting_payment: 'Aguardando pagamento',
  active: 'Ativa',
  past_due: 'Em atraso',
  canceled: 'Cancelada',
  failed: 'Falhou',
  none: 'Não criada',
}

const PAGAMENTO_STATUS_LABEL: Record<string, string> = {
  paid: 'Paga',
  pending: 'Pendente',
  overdue: 'Atrasada',
  canceled: 'Cancelada',
  refunded: 'Reembolsada',
  failed: 'Falhou',
}

export const AssinaturaPage: React.FC = () => {
  const {
    tenant,
    modoRegularizacao,
    tentarUpgrade,
    isUpgrading,
    planos,
    solicitacao,
    atual,
    pagamentos,
    isLoadingPagamentos,
    cobranca,
    subconta,
    metodos,
    isLoading,
    isSubmitting,
    isCanceling,
    isProvisioning,
    isSavingPix,
    selectedPlanoId,
    setSelectedPlanoId,
    selectedMethod,
    setSelectedMethod,
    selectedCycle,
    setSelectedCycle,
    cupomCodigo,
    setCupomCodigo,
    cupomPreview,
    cupomErro,
    isValidandoCupom,
    aplicarCupom,
    removerCupom,
    pixKey,
    setPixKey,
    pixKeyType,
    setPixKeyType,
    error,
    successMessage,
    submitCheckout,
    cancelar,
    provisionarSubconta,
    salvarPixSaque,
    billingOnline,
    hasPendingSolicitacao,
    checkoutEmAndamento,
    assinaturaAtivaOnline,
    cancelamentoAgendado,
    podeTrocarPlano,
    simulacao,
    isSimulating,
    isChangingPlan,
    abrirTrocaPlano,
    fecharSimulacao,
    confirmarTrocaPlano,
    podeGerenciarRecebimentos,
    invoiceUrl,
  } = useAssinaturaPage()

  const [cancelOpen, setCancelOpen] = useState(false)
  const navigate = useNavigate()
  const clearAuth = useAuthStore((s) => s.clearAuth)

  const locked = hasPendingSolicitacao || checkoutEmAndamento || assinaturaAtivaOnline
  const assinaturaVigente = ['active', 'past_due'].includes(atual?.assinatura_status ?? '')
  // Cupom vale só na primeira assinatura: escolas que já tiveram plano pago não veem o campo.
  const jaAssinou =
    Boolean(atual?.assinatura_inicia_em) ||
    ['active', 'past_due', 'canceled'].includes(atual?.assinatura_status ?? '')
  const planoAtualId = assinaturaAtivaOnline
    ? (cobranca?.id_plano_assinatura ?? null)
    : assinaturaVigente
      ? (atual?.plano?.id ?? null)
      : null
  const cicloVigente = (cobranca?.cycle === 'YEARLY' ? 'YEARLY' : 'MONTHLY') as 'MONTHLY' | 'YEARLY'
  const sufixoCiclo = (cycle: 'MONTHLY' | 'YEARLY') => (cycle === 'YEARLY' ? '/ano' : '/mês')
  const precoPlano = (plano: { preco: number; preco_anual?: number | null }, cycle: 'MONTHLY' | 'YEARLY') =>
    cycle === 'YEARLY' && plano.preco_anual != null ? Number(plano.preco_anual) : Number(plano.preco)
  const temPrecoAnual = planos.some((p) => p.preco_anual != null)
  const cotaPlanoAtual = atual?.plano ? planos.find((p) => p.id === atual.plano?.id)?.cota_whatsapp_diaria : undefined
  const valorPeriodo = cobranca && assinaturaAtivaOnline ? cobranca.amount : atual?.plano?.preco
  const proximaCobranca = assinaturaAtivaOnline ? cobranca?.next_due_date : null
  const ajustePendente =
    cobranca?.ajuste && cobranca.ajuste.status && ['pending', 'overdue'].includes(cobranca.ajuste.status)
      ? cobranca.ajuste
      : null
  const planoSelecionadoEhAtual = planoAtualId !== null && selectedPlanoId === planoAtualId

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-500 pb-12">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-xs font-bold uppercase tracking-wider mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Minha Assinatura
        </div>
        <h1 className="text-3xl font-black tracking-tight text-zinc-900">
          {assinaturaAtivaOnline ? 'Sua assinatura' : 'Escolha o plano da sua escola'}
        </h1>
        <p className="text-zinc-500 mt-2 max-w-2xl">
          {assinaturaAtivaOnline
            ? 'Acompanhe os dados da assinatura vigente, mude de plano ou cancele quando quiser.'
            : tenant?.nome_fantasia
              ? `Assine o plano para ${tenant.nome_fantasia}. `
              : 'Assine o plano da sua escola. '}
          {!assinaturaAtivaOnline &&
            (billingOnline
              ? 'Pagamento online via PIX, cartão ou boleto — ativação automática após a confirmação.'
              : 'A cobrança online está temporariamente indisponível. Você pode solicitar a ativação manual.')}
        </p>
      </div>

      {modoRegularizacao && (
        <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-4 flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold text-indigo-900">Modo regularização</p>
            <p className="text-xs text-indigo-700 mt-1">
              Sua assinatura está bloqueada. Regularize abaixo para liberar o acesso completo
              ao sistema. Enquanto isso, apenas esta tela está disponível.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              variant="outline"
              onClick={async () => {
                await logout().catch(() => null)
                clearAuth()
                navigate('/login', { replace: true })
              }}
              className="rounded-xl"
            >
              Sair
            </Button>
            <Button
              onClick={() => void tentarUpgrade()}
              disabled={isUpgrading}
              className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
            >
              {isUpgrading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Já regularizei — tentar entrar
            </Button>
          </div>
        </div>
      )}

      {atual?.assinatura_status && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-5 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase text-zinc-400">Assinatura vigente</p>
              <p className="text-lg font-bold text-zinc-900 mt-1">
                {atual.plano?.nome ?? 'Sem plano'}
                <span className="ml-2 text-sm font-semibold text-zinc-500">
                  {ASSINATURA_STATUS_LABEL[atual.assinatura_status] ??
                    STATUS_LABEL[atual.assinatura_status] ??
                    atual.assinatura_status.replace('_', ' ')}
                </span>
              </p>
            </div>
            {assinaturaAtivaOnline && !cancelamentoAgendado && (
              <Button
                variant="outline"
                onClick={() => setCancelOpen(true)}
                disabled={isCanceling}
                className="rounded-xl"
              >
                {isCanceling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Cancelar assinatura
              </Button>
            )}
          </div>

          <dl className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {valorPeriodo != null && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">
                  Valor {cicloVigente === 'YEARLY' ? 'anual' : 'mensal'}
                </dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">{formatPrice(valorPeriodo)}</dd>
              </div>
            )}
            {assinaturaAtivaOnline && cobranca?.valor_desconto ? (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Desconto</dt>
                <dd className="text-sm font-semibold text-emerald-700 mt-1">
                  -{formatPrice(cobranca.valor_desconto)}{sufixoCiclo(cicloVigente)}
                  {cobranca.cupom ? ` (${cobranca.cupom.codigo})` : ''}
                  {cobranca.desconto_ate && (
                    <span className="block text-xs font-normal text-zinc-500">
                      Preço cheio a partir de {formatDate(cobranca.desconto_ate)}
                    </span>
                  )}
                </dd>
              </div>
            ) : null}
            {assinaturaAtivaOnline && cobranca && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Forma de pagamento</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {METODO_LABEL[cobranca.method] ?? cobranca.method}
                </dd>
              </div>
            )}
            {atual.assinatura_inicia_em && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Assinante desde</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {formatDate(atual.assinatura_inicia_em)}
                </dd>
              </div>
            )}
            {atual.assinatura_status === 'trialing' && atual.trial_ends_at && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Teste grátis até</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {formatDate(atual.trial_ends_at)}
                </dd>
              </div>
            )}
            {proximaCobranca && !cancelamentoAgendado && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Próxima cobrança</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {formatDate(proximaCobranca)}
                </dd>
              </div>
            )}
            {cancelamentoAgendado && cobranca?.cancela_em && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Acesso até</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {formatDate(cobranca.cancela_em)}
                </dd>
              </div>
            )}
            {atual.plano?.limite_alunos !== undefined && atual.plano && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Limite de alunos</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {atual.plano.limite_alunos ?? 'Ilimitado'}
                </dd>
              </div>
            )}
            {cotaPlanoAtual !== undefined && (
              <div>
                <dt className="text-xs font-bold uppercase text-zinc-400">Mensagens de WhatsApp por dia</dt>
                <dd className="text-sm font-semibold text-zinc-900 mt-1">
                  {cotaPlanoAtual.toLocaleString('pt-BR')}
                </dd>
              </div>
            )}
          </dl>

          {ajustePendente && !cancelamentoAgendado && (
            <p className="text-xs text-zinc-500 border-t border-zinc-100 pt-3">
              {ajustePendente.valor
                ? `Ajuste de plano de ${formatPrice(ajustePendente.valor)} será cobrado junto da próxima mensalidade (${formatDate(proximaCobranca)}).`
                : null}
              {ajustePendente.dias_credito
                ? ` O crédito da troca de plano adiou a próxima cobrança em ${ajustePendente.dias_credito} dias.`
                : null}
            </p>
          )}

          {billingOnline && assinaturaAtivaOnline && !cancelamentoAgendado && cobranca && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-zinc-100 pt-4">
              {cobranca.status === 'past_due' ? (
                <>
                  <p className="text-sm font-semibold text-rose-700">
                    Há uma mensalidade em atraso. Pague agora para manter o acesso sem interrupção.
                  </p>
                  {invoiceUrl && (
                    <Button asChild className="bg-rose-600 hover:bg-rose-700 rounded-xl">
                      <a href={invoiceUrl} target="_blank" rel="noreferrer">
                        <ExternalLink className="w-4 h-4 mr-2" />
                        Abrir fatura / Pagar agora
                      </a>
                    </Button>
                  )}
                </>
              ) : proximaCobranca ? (
                <p className="flex items-center gap-2 text-sm text-zinc-600">
                  <CalendarClock className="w-4 h-4 text-zinc-400 shrink-0" />
                  Cobrança automática em {formatDate(proximaCobranca)} via{' '}
                  {METODO_LABEL[cobranca.method] ?? cobranca.method}. Não é necessário pagar agora.
                </p>
              ) : null}
            </div>
          )}
        </div>
      )}

      {cancelamentoAgendado && cobranca?.cancela_em && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <CalendarClock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-900">
              Assinatura cancelada — acesso ativo até {formatDate(cobranca.cancela_em)}
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Você continua usando o sistema normalmente até o fim do período já pago. Depois dessa
              data, será possível contratar um plano novamente nesta tela.
            </p>
          </div>
        </div>
      )}

      {hasPendingSolicitacao && solicitacao && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-start gap-3">
          <Clock className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-bold text-amber-900">
              Solicitação pendente — plano {solicitacao.plano?.nome}
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Nossa equipe está analisando. Você será notificado quando o plano for ativado.
            </p>
            {solicitacao.cupom && (
              <p className="text-xs text-amber-800 font-medium mt-1">Cupom {solicitacao.cupom.codigo} informado.</p>
            )}
          </div>
        </div>
      )}

      {checkoutEmAndamento && cobranca && (
        <div className="bg-sky-50 border border-sky-200 rounded-2xl p-4 space-y-3">
          <div className="flex items-start gap-3">
            <CreditCard className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-bold text-sky-900">
                {STATUS_LABEL[cobranca.status] ?? cobranca.status}
                {cobranca.plano ? ` — ${cobranca.plano.nome}` : ''}
              </p>
              <p className="text-xs text-sky-700 mt-1">
                {formatPrice(cobranca.amount)}{sufixoCiclo(cobranca.cycle === 'YEARLY' ? 'YEARLY' : 'MONTHLY')} · {cobranca.method.toUpperCase()}
                {cobranca.cupom ? ` · cupom ${cobranca.cupom.codigo}` : ''}
              </p>
            </div>
          </div>
          {invoiceUrl && (
            <Button asChild className="bg-sky-600 hover:bg-sky-700 rounded-xl">
              <a href={invoiceUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="w-4 h-4 mr-2" />
                Abrir fatura
              </a>
            </Button>
          )}
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 text-sm font-medium text-emerald-800">
          {successMessage}
        </div>
      )}

      {error && (
        <div className="bg-rose-50 border border-rose-100 rounded-2xl p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      {billingOnline && (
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

          {isLoadingPagamentos ? (
            <div className="flex items-center gap-2 py-6 text-zinc-400">
              <Loader2 className="h-5 w-5 animate-spin" />
              <span className="text-sm">Carregando histórico...</span>
            </div>
          ) : pagamentos.length === 0 ? (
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
                        {pagamento.method && <> · {METODO_LABEL[pagamento.method] ?? pagamento.method}</>}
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
      )}

      {!assinaturaAtivaOnline && temPrecoAnual && (
        <div className="space-y-3">
          <p className="text-sm font-bold text-zinc-700">Período de cobrança</p>
          <div className="flex flex-wrap gap-2">
            {([
              { value: 'MONTHLY' as const, label: 'Mensal' },
              { value: 'YEARLY' as const, label: 'Anual' },
            ]).map((ciclo) => (
              <button
                key={ciclo.value}
                type="button"
                disabled={checkoutEmAndamento || hasPendingSolicitacao}
                onClick={() => setSelectedCycle(ciclo.value)}
                className={cn(
                  'px-4 py-2 rounded-xl border text-sm font-semibold transition-all',
                  selectedCycle === ciclo.value
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-zinc-200 text-zinc-600 hover:border-indigo-200',
                )}
              >
                {ciclo.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-80 rounded-2xl bg-zinc-100 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {planos.map((plano) => {
            const selected = selectedPlanoId === plano.id
            const isPlanoAtual = planoAtualId === plano.id
            const cicloExibicao = assinaturaAtivaOnline ? cicloVigente : selectedCycle
            const precoExibido = precoPlano(plano, cicloExibicao)
            const anualIndisponivel = cicloExibicao === 'YEARLY' && plano.preco_anual == null

            return (
              <div
                key={plano.id}
                role="button"
                tabIndex={locked || anualIndisponivel ? -1 : 0}
                aria-disabled={locked || anualIndisponivel}
                onClick={() => {
                  if (!locked && !anualIndisponivel) setSelectedPlanoId(plano.id)
                }}
                onKeyDown={(e) => {
                  if (!locked && !anualIndisponivel && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault()
                    setSelectedPlanoId(plano.id)
                  }
                }}
                className={cn(
                  'relative text-left p-6 rounded-2xl border bg-white transition-all',
                  selected
                    ? 'border-indigo-600 shadow-xl shadow-indigo-100 ring-2 ring-indigo-600/20'
                    : 'border-zinc-200 shadow-sm hover:border-indigo-200',
                  (locked || anualIndisponivel) && !selected && 'opacity-60',
                  podeTrocarPlano && !isPlanoAtual && 'opacity-100',
                  locked || anualIndisponivel ? 'cursor-default' : 'cursor-pointer',
                )}
              >
                {plano.destaque && !isPlanoAtual && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full">
                    Popular
                  </span>
                )}

                {isPlanoAtual && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-emerald-600 text-white text-xs font-bold rounded-full">
                    Plano atual
                  </span>
                )}

                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-zinc-900">{plano.nome}</h3>
                  {selected && (
                    <span className="w-6 h-6 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5" />
                    </span>
                  )}
                </div>

                <p className="mt-3">
                  {anualIndisponivel ? (
                    <span className="text-sm text-zinc-500">Preço anual indisponível</span>
                  ) : (
                    <>
                      <span className="text-3xl font-black text-zinc-900">
                        {formatPrice(precoExibido)}
                      </span>
                      <span className="text-sm text-zinc-500">{sufixoCiclo(cicloExibicao)}</span>
                    </>
                  )}
                </p>

                <ul className="mt-5 space-y-2.5">
                  {plano.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-zinc-600">
                      <Check className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <NotificacoesDoPlano notificacoes={plano.notificacoes ?? []} />

                {podeTrocarPlano && !isPlanoAtual && (
                  <Button
                    type="button"
                    variant="outline"
                    disabled={isSimulating}
                    onClick={(e) => {
                      e.stopPropagation()
                      void abrirTrocaPlano(plano.id)
                    }}
                    className="mt-5 w-full rounded-xl"
                  >
                    {isSimulating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                    Mudar para este plano
                  </Button>
                )}
              </div>
            )
          })}
        </div>
      )}

      {billingOnline && !assinaturaAtivaOnline && !hasPendingSolicitacao && (
        <div className="space-y-3">
          <p className="text-sm font-bold text-zinc-700">Forma de pagamento</p>
          <div className="flex flex-wrap gap-2">
            {metodos.map((metodo) => (
              <button
                key={metodo.value}
                type="button"
                disabled={checkoutEmAndamento}
                onClick={() => setSelectedMethod(metodo.value)}
                className={cn(
                  'px-4 py-2 rounded-xl border text-sm font-semibold transition-all',
                  selectedMethod === metodo.value
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-zinc-200 text-zinc-600 hover:border-indigo-200',
                )}
              >
                {metodo.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {!locked && !planoSelecionadoEhAtual && !jaAssinou && (
        <div className="space-y-3">
          <Label htmlFor="cupom" className="text-sm font-bold text-zinc-700">
            Cupom de desconto
          </Label>
          <div className="flex flex-col sm:flex-row gap-2 max-w-md">
            <Input
              id="cupom"
              value={cupomCodigo}
              onChange={(e) => setCupomCodigo(e.target.value.toUpperCase())}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  void aplicarCupom()
                }
              }}
              placeholder="Tem um cupom? Informe o nome"
              disabled={Boolean(cupomPreview) || isValidandoCupom}
              autoComplete="off"
              className="rounded-xl uppercase"
            />
            {cupomPreview ? (
              <Button type="button" variant="outline" onClick={removerCupom} className="rounded-xl">
                Remover
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                onClick={() => void aplicarCupom()}
                disabled={isValidandoCupom || !cupomCodigo.trim() || !selectedPlanoId}
                className="rounded-xl"
              >
                {isValidandoCupom ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                Aplicar
              </Button>
            )}
          </div>

          {cupomErro && <p className="text-sm font-medium text-rose-600">{cupomErro}</p>}

          {cupomPreview && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 max-w-md space-y-1">
              <p className="font-bold">Cupom {cupomPreview.codigo} aplicado</p>
              <p>
                <span className="line-through text-emerald-700/70">{formatPrice(cupomPreview.preco_original)}</span>{' '}
                <span className="font-black text-lg">{formatPrice(cupomPreview.preco_final)}</span>
                <span className="text-emerald-700">{sufixoCiclo(selectedCycle)}</span>
              </p>
              <p className="text-xs text-emerald-700">
                Desconto de {formatPrice(cupomPreview.desconto)}
                {cupomPreview.tipo === 'percentual' ? ` (${cupomPreview.valor}%)` : ''}{' '}
                {cupomPreview.duracao_meses
                  ? `por ${cupomPreview.duracao_meses} ${cupomPreview.duracao_meses === 1 ? 'mês' : 'meses'}, depois volta ao preço do plano.`
                  : 'em todas as cobranças.'}
                {!billingOnline && ' O desconto será aplicado pela equipe ao ativar o plano.'}
              </p>
            </div>
          )}
        </div>
      )}

      {!assinaturaAtivaOnline && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <p className="text-xs text-zinc-400 max-w-md">
            {planoSelecionadoEhAtual
              ? 'Você já está neste plano. Para trocar, escolha outro plano acima.'
              : billingOnline
                ? 'Ao assinar, você será direcionado à fatura do gateway para concluir o pagamento. A ativação é automática após a confirmação.'
                : 'Ao solicitar, você não será cobrado imediatamente. A ativação é feita manualmente pela equipe do Compasso.'}
          </p>

          <Button
            onClick={() => void submitCheckout()}
            disabled={
              isLoading ||
              isSubmitting ||
              !selectedPlanoId ||
              planoSelecionadoEhAtual ||
              hasPendingSolicitacao ||
              checkoutEmAndamento
            }
            className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-11 px-6 font-bold shadow-lg shadow-indigo-100"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Processando...
              </>
            ) : planoSelecionadoEhAtual ? (
              'Você já está neste plano'
            ) : hasPendingSolicitacao ? (
              'Solicitação já enviada'
            ) : checkoutEmAndamento ? (
              'Aguardando pagamento'
            ) : billingOnline ? (
              'Assinar e pagar'
            ) : (
              'Solicitar este plano'
            )}
          </Button>
        </div>
      )}

      {billingOnline && (podeGerenciarRecebimentos || subconta) && (
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-5">
          <div className="flex items-start gap-3">
            <Wallet className="w-5 h-5 text-indigo-600 mt-0.5" />
            <div>
              <h2 className="text-lg font-bold text-zinc-900">Recebimentos</h2>
              <p className="text-sm text-zinc-500 mt-1">
                Subconta para cobranças da escola com split no centralizador.
                Disponível também durante o período de teste.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-zinc-700">
              Status:{' '}
              <span className="font-semibold">
                {STATUS_LABEL[subconta?.status ?? 'none'] ?? subconta?.status}
              </span>
            </p>
            {(subconta?.status === 'none' || subconta?.status === 'failed') && (
              <Button
                onClick={() => void provisionarSubconta()}
                disabled={isProvisioning}
                className="rounded-xl"
              >
                {isProvisioning ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : null}
                {subconta?.status === 'failed' ? 'Retentar subconta' : 'Criar subconta'}
              </Button>
            )}
          </div>

          {subconta?.last_error && (
            <p className="text-xs text-rose-600">{subconta.last_error}</p>
          )}

          {subconta?.ativa && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-zinc-100">
              <div className="space-y-2">
                <Label>Tipo da chave PIX</Label>
                <select
                  value={pixKeyType}
                  onChange={(e) => setPixKeyType(e.target.value as typeof pixKeyType)}
                  className="w-full h-10 rounded-xl border border-zinc-200 px-3 text-sm"
                >
                  <option value="CNPJ">CNPJ</option>
                  <option value="CPF">CPF</option>
                  <option value="EMAIL">E-mail</option>
                  <option value="PHONE">Telefone</option>
                  <option value="EVP">Aleatória</option>
                </select>
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="pix_saque">Chave PIX para saque</Label>
                <div className="flex gap-2">
                  <Input
                    id="pix_saque"
                    value={pixKey}
                    onChange={(e) => setPixKey(e.target.value)}
                    placeholder="Informe a chave PIX"
                    className="rounded-xl"
                  />
                  <Button
                    onClick={() => void salvarPixSaque()}
                    disabled={isSavingPix || !pixKey.trim()}
                    className="rounded-xl shrink-0"
                  >
                    {isSavingPix ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Salvar'}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Cancelar assinatura?</DialogTitle>
            <DialogDescription>
              {cobranca?.status === 'active' && cobranca.next_due_date
                ? `Você não será cobrado novamente e continuará com acesso completo até ${formatDate(cobranca.next_due_date)}, fim do período já pago.`
                : 'Sua assinatura será cancelada imediatamente e o acesso será bloqueado.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" className="rounded-xl" onClick={() => setCancelOpen(false)}>
              Manter assinatura
            </Button>
            <Button
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
              disabled={isCanceling}
              onClick={async () => {
                await cancelar()
                setCancelOpen(false)
              }}
            >
              {isCanceling ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              Confirmar cancelamento
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={simulacao !== null} onOpenChange={(open) => !open && fecharSimulacao()}>
        <DialogContent className="sm:max-w-md">
          {simulacao && (
            <>
              <DialogHeader>
                <DialogTitle>Mudar para o plano {simulacao.plano.nome}</DialogTitle>
                <DialogDescription>
                  A troca vale agora. A diferença é proporcional aos {simulacao.dias_restantes} dias
                  restantes do ciclo atual.
                </DialogDescription>
              </DialogHeader>

              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Plano atual</dt>
                  <dd className="font-semibold text-zinc-900">{formatPrice(simulacao.preco_atual)}{sufixoCiclo(cicloVigente)}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-zinc-500">Novo plano</dt>
                  <dd className="font-semibold text-zinc-900">{formatPrice(simulacao.preco_novo)}{sufixoCiclo(cicloVigente)}</dd>
                </div>
                <div className="flex justify-between gap-4 border-t border-zinc-100 pt-3">
                  <dt className="text-zinc-500">
                    {simulacao.ajuste >= 0 ? 'Diferença proporcional' : 'Crédito proporcional'}
                  </dt>
                  <dd className="font-semibold text-zinc-900">
                    {formatPrice(Math.abs(simulacao.ajuste))}
                  </dd>
                </div>
              </dl>

              <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-3 text-sm text-indigo-900">
                {simulacao.valor_cobrado > 0 ? (
                  <>
                    Será cobrado <strong>{formatPrice(simulacao.valor_cobrado)}</strong> de ajuste em{' '}
                    <strong>{formatDate(simulacao.vencimento_ajuste)}</strong>, junto da próxima
                    mensalidade de {formatPrice(simulacao.preco_novo)}.
                  </>
                ) : simulacao.dias_credito > 0 ? (
                  <>
                    O crédito de {formatPrice(Math.abs(simulacao.ajuste))} vira{' '}
                    <strong>{simulacao.dias_credito} dias</strong> a mais: sua próxima cobrança de{' '}
                    {formatPrice(simulacao.preco_novo)} passa para{' '}
                    <strong>{formatDate(simulacao.proxima_cobranca)}</strong>.
                  </>
                ) : (
                  <>
                    Não há ajuste a cobrar. Sua próxima cobrança de {formatPrice(simulacao.preco_novo)}{' '}
                    continua em <strong>{formatDate(simulacao.proxima_cobranca)}</strong>.
                  </>
                )}
              </div>

              {(simulacao.notificacoes_fora_do_novo_plano?.length ?? 0) > 0 && (
                <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-amber-900">
                  <p className="font-semibold">Estas notificações vão parar de enviar:</p>
                  <ul className="mt-1.5 list-disc pl-5 space-y-0.5">
                    {simulacao.notificacoes_fora_do_novo_plano?.map((nome) => (
                      <li key={nome}>{nome}</li>
                    ))}
                  </ul>
                  <p className="mt-1.5 text-xs text-amber-800">
                    Elas continuam salvas na Central de Notificações e voltam a enviar se o plano voltar a incluí-las.
                  </p>
                </div>
              )}

              <DialogFooter className="gap-2 sm:gap-0">
                <Button variant="outline" className="rounded-xl" onClick={fecharSimulacao}>
                  Voltar
                </Button>
                <Button
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
                  disabled={isChangingPlan}
                  onClick={() => void confirmarTrocaPlano()}
                >
                  {isChangingPlan ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  Confirmar troca
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default AssinaturaPage
