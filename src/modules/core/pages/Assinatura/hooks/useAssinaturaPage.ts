import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import {
  cancelarAssinaturaOnline,
  checkoutAssinatura,
  getAssinaturaAtual,
  getCheckoutAssinatura,
  getSolicitacaoAtual,
  listPagamentosAssinatura,
  listPlanosAssinatura,
  mudarPlanoAssinatura,
  provisionarSubcontaAssinatura,
  simularMudancaPlano,
  solicitarAssinatura,
  upgradeRegularizacao,
  atualizarSaqueSubconta,
  validarCupomAssinatura,
  type AssinaturaAtual,
  type AssinaturaCobranca,
  type CicloAssinatura,
  type CupomPreview,
  type MetodoPagamentoAssinatura,
  type PagamentoAssinatura,
  type PlanoAssinatura,
  type SimulacaoMudancaPlano,
  type SolicitacaoAssinatura,
  type SubcontaAssinatura,
} from '@/modules/core/api/assinatura'
import { normalizeInstituicoes } from '@/modules/core/api/auth'
import { useAuthStore } from '@/shared/store/useAuthStore'
import type { AxiosError } from 'axios'

function extractError(err: unknown, fallback: string) {
  const axiosError = err as AxiosError<{
    message?: string
    errors?: Record<string, string[]>
  }>
  const validation = axiosError.response?.data?.errors
  const firstError = validation ? Object.values(validation).flat()[0] : null
  return firstError || axiosError.response?.data?.message || fallback
}

export function formatDate(iso?: string | null) {
  if (!iso) return '—'
  const [year, month, day] = iso.slice(0, 10).split('-')
  return `${day}/${month}/${year}`
}

const METODOS: { value: MetodoPagamentoAssinatura; label: string }[] = [
  { value: 'pix', label: 'PIX' },
  { value: 'credit_card', label: 'Cartão' },
  { value: 'boleto', label: 'Boleto' },
]

export function useAssinaturaPage() {
  const navigate = useNavigate()
  const tenant = useAuthStore((s) => s.tenant)
  const modoRegularizacao = useAuthStore((s) => s.modoRegularizacao)
  const setAuth = useAuthStore((s) => s.setAuth)
  const modoRegularizacaoRef = useRef(modoRegularizacao)
  modoRegularizacaoRef.current = modoRegularizacao
  const [planos, setPlanos] = useState<PlanoAssinatura[]>([])
  const [solicitacao, setSolicitacao] = useState<SolicitacaoAssinatura | null>(null)
  const [atual, setAtual] = useState<AssinaturaAtual | null>(null)
  const [pagamentos, setPagamentos] = useState<PagamentoAssinatura[]>([])
  const [isLoadingPagamentos, setIsLoadingPagamentos] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCanceling, setIsCanceling] = useState(false)
  const [isProvisioning, setIsProvisioning] = useState(false)
  const [isSavingPix, setIsSavingPix] = useState(false)
  const [selectedPlanoId, setSelectedPlanoId] = useState<number | null>(null)
  const [selectedMethod, setSelectedMethod] = useState<MetodoPagamentoAssinatura>('pix')
  const [selectedCycle, setSelectedCycle] = useState<CicloAssinatura>('MONTHLY')
  const [pixKey, setPixKey] = useState('')
  const [pixKeyType, setPixKeyType] = useState<'CPF' | 'CNPJ' | 'EMAIL' | 'PHONE' | 'EVP'>('CNPJ')
  const [error, setError] = useState<string | null>(null)
  const [successMessage, setSuccessMessage] = useState<string | null>(null)
  const [simulacao, setSimulacao] = useState<SimulacaoMudancaPlano | null>(null)
  const [isSimulating, setIsSimulating] = useState(false)
  const [isChangingPlan, setIsChangingPlan] = useState(false)
  const [isUpgrading, setIsUpgrading] = useState(false)
  const [cupomCodigo, setCupomCodigo] = useState('')
  const [cupomAplicado, setCupomAplicado] = useState<string | null>(null)
  const [cupomPreview, setCupomPreview] = useState<CupomPreview | null>(null)
  const [cupomErro, setCupomErro] = useState<string | null>(null)
  const [isValidandoCupom, setIsValidandoCupom] = useState(false)
  const cupomPlanoRef = useRef<number | null>(null)
  const cupomCycleRef = useRef<CicloAssinatura>('MONTHLY')
  const pollRef = useRef<number | null>(null)

  const stopPolling = useCallback(() => {
    if (pollRef.current !== null) {
      window.clearInterval(pollRef.current)
      pollRef.current = null
    }
  }, [])

  const load = useCallback(async () => {
    setIsLoading(true)
    setIsLoadingPagamentos(true)
    setError(null)
    try {
      const [planosData, solicitacaoData, atualData, pagamentosData] = await Promise.all([
        listPlanosAssinatura(),
        getSolicitacaoAtual(),
        getAssinaturaAtual().catch(() => null),
        listPagamentosAssinatura().catch(() => [] as PagamentoAssinatura[]),
      ])
      setPlanos(planosData)
      setSolicitacao(solicitacaoData)
      setAtual(atualData)
      setPagamentos(pagamentosData)

      if (atualData?.cobranca?.id_plano_assinatura) {
        setSelectedPlanoId(atualData.cobranca.id_plano_assinatura)
        if (atualData.cobranca.method) {
          setSelectedMethod(atualData.cobranca.method)
        }
      } else if (solicitacaoData?.plano?.id) {
        setSelectedPlanoId(solicitacaoData.plano.id)
      } else if (
        atualData?.plano?.id &&
        ['active', 'past_due'].includes(atualData.assinatura_status)
      ) {
        setSelectedPlanoId(atualData.plano.id)
      } else {
        const destaque = planosData.find((p) => p.destaque)
        setSelectedPlanoId(destaque?.id ?? planosData[0]?.id ?? null)
      }
    } catch (err) {
      setError(extractError(err, 'Erro ao carregar planos.'))
    } finally {
      setIsLoading(false)
      setIsLoadingPagamentos(false)
    }
  }, [])

  useEffect(() => {
    void load()
    return () => stopPolling()
  }, [load, stopPolling])

  const tentarUpgrade = useCallback(async (): Promise<boolean> => {
    setIsUpgrading(true)
    setError(null)
    try {
      const response = await upgradeRegularizacao()
      const userData = response.data
      setAuth(
        {
          ...userData,
          name: userData.nome,
          is_super_admin: Boolean(userData.is_super_admin),
        },
        response.token,
        response.tenant ?? null,
        normalizeInstituicoes(response.tenants),
        false,
      )
      toast.success('Pagamento confirmado! Bem-vindo de volta.')
      navigate('/', { replace: true })
      return true
    } catch {
      setError('Sua assinatura ainda não está ativa. Conclua o pagamento ou aguarde a ativação.')
      return false
    } finally {
      setIsUpgrading(false)
    }
  }, [navigate, setAuth])

  const startPolling = useCallback(
    (cobrancaId: number) => {
      stopPolling()
      pollRef.current = window.setInterval(async () => {
        try {
          const cobranca = await getCheckoutAssinatura(cobrancaId, true)
          setAtual((prev) =>
            prev
              ? {
                  ...prev,
                  cobranca,
                  invoice_url: cobranca.invoice_url ?? prev.invoice_url,
                }
              : prev,
          )

          if (['active', 'canceled', 'failed'].includes(cobranca.status)) {
            stopPolling()
            const refreshed = await getAssinaturaAtual()
            setAtual(refreshed)
            setPagamentos(await listPagamentosAssinatura().catch(() => [] as PagamentoAssinatura[]))
            if (modoRegularizacaoRef.current) {
              void tentarUpgrade()
            }
            if (cobranca.status === 'active') {
              setSuccessMessage('Pagamento confirmado! Seu plano foi ativado.')
            }
          }
        } catch {
          // Mantém polling; job do backend continua sincronizando.
        }
      }, 5000)
    },
    [stopPolling, tentarUpgrade],
  )

  useEffect(() => {
    const cobranca = atual?.cobranca
    if (
      cobranca &&
      ['pending', 'awaiting_payment'].includes(cobranca.status) &&
      atual?.billing_disponivel
    ) {
      startPolling(cobranca.id)
    } else {
      stopPolling()
    }
  }, [atual?.cobranca?.id, atual?.cobranca?.status, atual?.billing_disponivel, startPolling, stopPolling])

  const limparCupom = useCallback(() => {
    setCupomCodigo('')
    setCupomAplicado(null)
    setCupomPreview(null)
    setCupomErro(null)
    cupomPlanoRef.current = null
  }, [])

  const aplicarCupom = useCallback(async () => {
    const codigo = cupomCodigo.trim()
    if (!codigo || !selectedPlanoId) return

    setIsValidandoCupom(true)
    setCupomErro(null)
    try {
      const preview = await validarCupomAssinatura(codigo, selectedPlanoId, selectedCycle)
      cupomPlanoRef.current = selectedPlanoId
      cupomCycleRef.current = selectedCycle
      setCupomPreview(preview)
      setCupomAplicado(preview.codigo)
      setCupomCodigo(preview.codigo)
    } catch (err) {
      cupomPlanoRef.current = null
      setCupomPreview(null)
      setCupomAplicado(null)
      setCupomErro(extractError(err, 'Cupom inválido.'))
    } finally {
      setIsValidandoCupom(false)
    }
  }, [cupomCodigo, selectedPlanoId, selectedCycle])

  // Ao trocar de plano ou ciclo, recalcula o desconto do cupom já aplicado.
  useEffect(() => {
    if (
      !cupomAplicado ||
      !selectedPlanoId ||
      (cupomPlanoRef.current === selectedPlanoId && cupomCycleRef.current === selectedCycle)
    ) {
      return
    }

    let cancelado = false
    validarCupomAssinatura(cupomAplicado, selectedPlanoId, selectedCycle)
      .then((preview) => {
        if (cancelado) return
        cupomPlanoRef.current = selectedPlanoId
        cupomCycleRef.current = selectedCycle
        setCupomPreview(preview)
        setCupomErro(null)
      })
      .catch((err) => {
        if (cancelado) return
        cupomPlanoRef.current = selectedPlanoId
        cupomCycleRef.current = selectedCycle
        setCupomPreview(null)
        setCupomErro(extractError(err, 'Cupom inválido para este plano.'))
      })

    return () => {
      cancelado = true
    }
  }, [cupomAplicado, selectedPlanoId, selectedCycle])

  const submitCheckout = useCallback(async () => {
    if (!selectedPlanoId) return

    if (
      atual?.plano?.id &&
      atual.plano.id === selectedPlanoId &&
      ['active', 'past_due'].includes(atual.assinatura_status)
    ) {
      setError('Você já está neste plano. Escolha outro plano para solicitar uma alteração.')
      return
    }

    if (cupomCodigo.trim() !== '' && !cupomPreview) {
      setError('Aplique o cupom informado (botão "Aplicar") ou limpe o campo antes de continuar.')
      return
    }

    setIsSubmitting(true)
    setError(null)
    setSuccessMessage(null)

    try {
      if (atual?.billing_disponivel) {
        const created = await checkoutAssinatura({
          id_plano_assinatura: selectedPlanoId,
          method: selectedMethod,
          cycle: selectedCycle,
          cupom: cupomPreview?.codigo,
        })
        limparCupom()
        const refreshed = await getAssinaturaAtual()
        setAtual({
          ...refreshed,
          cobranca: created,
          invoice_url: created.invoice_url ?? refreshed.invoice_url,
        })
        setSuccessMessage(
          created.invoice_url
            ? 'Assinatura criada. Abra a fatura para concluir o pagamento.'
            : 'Assinatura criada. Aguarde a fatura ser gerada...',
        )
        startPolling(created.id)
      } else {
        const created = await solicitarAssinatura({
          id_plano_assinatura: selectedPlanoId,
          cupom: cupomPreview?.codigo,
        })
        limparCupom()
        setSolicitacao(created)
        setSuccessMessage(
          'Solicitação enviada! Nossa equipe vai ativar o plano em breve.',
        )
      }
    } catch (err) {
      setError(extractError(err, 'Não foi possível concluir a assinatura.'))
    } finally {
      setIsSubmitting(false)
    }
  }, [atual?.billing_disponivel, atual?.assinatura_status, atual?.plano?.id, selectedMethod, selectedCycle, selectedPlanoId, startPolling, cupomCodigo, cupomPreview, limparCupom])

  const cancelar = useCallback(async () => {
    setIsCanceling(true)
    setError(null)
    try {
      const cancelada = await cancelarAssinaturaOnline()
      stopPolling()
      await load()
      setSuccessMessage(
        cancelada.cancela_em
          ? `Assinatura cancelada. Seu acesso continua ativo até ${formatDate(cancelada.cancela_em)}.`
          : 'Assinatura cancelada.',
      )
    } catch (err) {
      setError(extractError(err, 'Não foi possível cancelar a assinatura.'))
    } finally {
      setIsCanceling(false)
    }
  }, [load, stopPolling])

  const abrirTrocaPlano = useCallback(async (idPlano: number) => {
    setIsSimulating(true)
    setError(null)
    setSuccessMessage(null)
    try {
      setSimulacao(await simularMudancaPlano(idPlano))
    } catch (err) {
      setError(extractError(err, 'Não foi possível simular a troca de plano.'))
    } finally {
      setIsSimulating(false)
    }
  }, [])

  const fecharSimulacao = useCallback(() => setSimulacao(null), [])

  const confirmarTrocaPlano = useCallback(async () => {
    if (!simulacao) return
    setIsChangingPlan(true)
    setError(null)
    try {
      await mudarPlanoAssinatura(simulacao.plano.id)
      const nome = simulacao.plano.nome
      setSimulacao(null)
      stopPolling()
      await load()
      setSuccessMessage(`Plano alterado para ${nome}. A diferença será cobrada na próxima mensalidade.`)
    } catch (err) {
      setError(extractError(err, 'Não foi possível trocar de plano.'))
    } finally {
      setIsChangingPlan(false)
    }
  }, [load, simulacao, stopPolling])

  const provisionarSubconta = useCallback(async () => {
    setIsProvisioning(true)
    setError(null)
    try {
      const subconta = await provisionarSubcontaAssinatura()
      setAtual((prev) => (prev ? { ...prev, subconta } : prev))
      setSuccessMessage(
        subconta.status === 'active'
          ? 'Subconta ativa.'
          : 'Subconta solicitada. Aguarde a ativação.',
      )
    } catch (err) {
      setError(extractError(err, 'Não foi possível criar a subconta.'))
    } finally {
      setIsProvisioning(false)
    }
  }, [])

  const salvarPixSaque = useCallback(async () => {
    setIsSavingPix(true)
    setError(null)
    try {
      await atualizarSaqueSubconta({
        pix_key: pixKey,
        pix_key_type: pixKeyType,
      })
      setSuccessMessage('Chave PIX de saque cadastrada.')
      setPixKey('')
    } catch (err) {
      setError(extractError(err, 'Não foi possível salvar a chave PIX.'))
    } finally {
      setIsSavingPix(false)
    }
  }, [pixKey, pixKeyType])

  const cobranca: AssinaturaCobranca | null = atual?.cobranca ?? null
  const subconta: SubcontaAssinatura | null = atual?.subconta ?? null
  const billingOnline = Boolean(atual?.billing_disponivel)
  const hasPendingSolicitacao = Boolean(solicitacao)
  const checkoutEmAndamento = Boolean(
    cobranca && ['pending', 'awaiting_payment'].includes(cobranca.status),
  )
  const assinaturaAtivaOnline = Boolean(
    cobranca && ['active', 'past_due'].includes(cobranca.status),
  )
  const cancelamentoAgendado = Boolean(cobranca?.cancelamento_agendado)
  const podeTrocarPlano = Boolean(
    billingOnline && cobranca?.status === 'active' && !cancelamentoAgendado,
  )
  const podeGerenciarRecebimentos = Boolean(
    billingOnline &&
    atual &&
      ['trialing', 'active', 'past_due'].includes(atual.assinatura_status),
  )

  // Em modo regularização, se a assinatura já estiver ativa (ex.: ativação
  // manual aprovada enquanto o usuário estava fora), libera o acesso cheio.
  useEffect(() => {
    if (modoRegularizacao && cobranca?.status === 'active') {
      void tentarUpgrade()
    }
  }, [modoRegularizacao, cobranca?.status, tentarUpgrade])

  return {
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
    metodos: METODOS,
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
    removerCupom: limparCupom,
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
    invoiceUrl: atual?.invoice_url || cobranca?.invoice_url || null,
  }
}
