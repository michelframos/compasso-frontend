import React, { useEffect, useState } from 'react'
import { AlertTriangle, Bell, History, MessageCircle } from 'lucide-react'
import { getWhatsappConfig } from '../../api/whatsapp'
import { useWhatsappStore } from '../../store/useWhatsappStore'
import { useCatalogoNotificacoes } from '../../hooks/useCatalogoNotificacoes'
import { useNotificacoes } from '../../hooks/useNotificacoes'
import { useConsumoWhatsapp } from '../../hooks/useConsumoWhatsapp'
import { MinhasNotificacoesTab } from '../../components/MinhasNotificacoesTab'
import { ConexaoWhatsappCard } from '../../components/ConexaoWhatsappCard'
import { HistoricoNotificacoesTab } from '../../components/HistoricoNotificacoesTab'

type Aba = 'notificacoes' | 'whatsapp' | 'historico'

const ABAS: { id: Aba; rotulo: string; icone: React.ElementType }[] = [
  { id: 'notificacoes', rotulo: 'Minhas notificações', icone: Bell },
  { id: 'whatsapp', rotulo: 'WhatsApp', icone: MessageCircle },
  { id: 'historico', rotulo: 'Histórico de envios', icone: History },
]

export const CentralNotificacoesPage: React.FC = () => {
  const [aba, setAba] = useState<Aba>('notificacoes')
  const { tipos, porChave, loading: carregandoCatalogo } = useCatalogoNotificacoes()
  const { notificacoes, loading, salvando, salvar, alternarAtivo, excluir, dispararAgora } = useNotificacoes()
  const { instanceStatus, setStatus, setInstanceName } = useWhatsappStore()
  const consumo = useConsumoWhatsapp()

  useEffect(() => {
    getWhatsappConfig()
      .then((config) => {
        setStatus(config.status)
        setInstanceName(config.instance_name)
      })
      .catch(() => setStatus('disconnected'))
  }, [setStatus, setInstanceName])

  const whatsappConectado = instanceStatus === 'connected'
  const possuiAtivas = notificacoes.some((n) => n.ativo && porChave.get(n.chave_tipo)?.usa_template !== false)
  const mostrarAlerta = possuiAtivas && (instanceStatus === 'disconnected' || instanceStatus === 'pending')
  const quaseNoLimite = consumo !== null && consumo.cota > 0 && consumo.enviadas_hoje >= consumo.cota * 0.9

  return (
    <div className="space-y-6 mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            <span className="text-indigo-600">Central</span> de Notificações
          </h1>
          <p className="text-zinc-500 text-[14px]">
            Escolha quais avisos a escola envia por WhatsApp, para quem e com qual texto.
          </p>
        </div>
        {consumo && (
          <div
            title="Limite diário de mensagens de WhatsApp do seu plano. O que passar do limite fica para o dia seguinte."
            className={`rounded-full border px-4 py-1.5 text-sm font-medium ${
              quaseNoLimite ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-zinc-200 bg-white text-zinc-600'
            }`}
          >
            <span className="font-bold">{consumo.enviadas_hoje.toLocaleString('pt-BR')}</span> de{' '}
            {consumo.cota.toLocaleString('pt-BR')} mensagens hoje
          </div>
        )}
      </div>

      {quaseNoLimite && consumo && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-amber-900">
            <p className="font-bold">
              {consumo.enviadas_hoje >= consumo.cota ? 'Limite diário de mensagens atingido' : 'Perto do limite diário de mensagens'}
            </p>
            <p className="mt-0.5">
              As mensagens que passarem de {consumo.cota.toLocaleString('pt-BR')} hoje ficam para o dia seguinte. Planos maiores têm limite diário maior.
            </p>
          </div>
        </div>
      )}

      {mostrarAlerta && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-sm text-amber-900">
            <p className="font-bold">O WhatsApp da escola está desconectado</p>
            <p className="mt-0.5">Há notificações ativas, mas nenhuma mensagem será enviada até o WhatsApp ser conectado.</p>
          </div>
          {aba !== 'whatsapp' && (
            <button
              type="button"
              onClick={() => setAba('whatsapp')}
              className="text-sm font-bold text-amber-800 underline hover:cursor-pointer shrink-0"
            >
              Conectar
            </button>
          )}
        </div>
      )}

      <div className="flex flex-col bg-white rounded-[24px] shadow-sm border border-zinc-100 overflow-hidden">
        <div className="flex flex-col px-6 pt-4 pb-0 bg-zinc-50/30 shrink-0 border-b border-zinc-100">
          <div className="flex items-center gap-1 overflow-x-auto">
            {ABAS.map(({ id, rotulo, icone: Icone }) => (
              <button
                key={id}
                type="button"
                onClick={() => setAba(id)}
                className={`px-4 py-2 text-sm font-bold border-b-2 transition-all flex items-center gap-2 whitespace-nowrap hover:cursor-pointer ${
                  aba === id ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-zinc-400 hover:text-zinc-600'
                }`}
              >
                <Icone className="w-4 h-4" />
                {rotulo}
              </button>
            ))}
          </div>
        </div>

        {aba === 'notificacoes' && (
          <MinhasNotificacoesTab
            tipos={tipos}
            porChave={porChave}
            notificacoes={notificacoes}
            loading={loading || carregandoCatalogo}
            salvando={salvando}
            whatsappConectado={whatsappConectado}
            onSalvar={salvar}
            onAlternarAtivo={alternarAtivo}
            onExcluir={excluir}
            onDispararAgora={dispararAgora}
          />
        )}
        {aba === 'whatsapp' && <ConexaoWhatsappCard />}
        {aba === 'historico' && <HistoricoNotificacoesTab notificacoes={notificacoes} />}
      </div>
    </div>
  )
}

export default CentralNotificacoesPage
