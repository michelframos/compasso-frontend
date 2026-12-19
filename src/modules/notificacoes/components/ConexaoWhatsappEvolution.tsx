import React, { useState } from 'react'
import { Loader2, QrCode } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { useWhatsappConfig } from '../hooks/useWhatsappConfig'

/** Conexão por QR Code (Evolution API): o número da escola é pareado lendo o código no celular. */
export const ConexaoWhatsappEvolution: React.FC = () => {
  const { status, qrCode, loading, connect, reconnect, disconnect } = useWhatsappConfig()
  const [confirmarDesconexao, setConfirmarDesconexao] = useState(false)
  const [desconectando, setDesconectando] = useState(false)

  const desconectar = async () => {
    setConfirmarDesconexao(false)
    setDesconectando(true)
    try {
      await disconnect()
    } finally {
      setDesconectando(false)
    }
  }

  return (
    <div className="flex flex-col md:flex-row gap-6 items-start rounded-xl border border-zinc-200 p-6 bg-zinc-50/50">
      {desconectando && (
        <div
          role="status"
          aria-live="polite"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-4 bg-white/80 backdrop-blur-sm"
        >
          <Loader2 className="w-10 h-10 text-rose-600 animate-spin" />
          <div className="text-center">
            <p className="text-base font-semibold text-zinc-800">Desconectando o WhatsApp...</p>
            <p className="text-sm text-zinc-500">Aguarde, isso pode levar alguns segundos.</p>
          </div>
        </div>
      )}

      <div className="flex-1 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-medium text-zinc-700">Status atual:</span>
          {status === 'connected' && <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold">Conectado</span>}
          {status === 'disconnected' && <span className="px-3 py-1 bg-rose-100 text-rose-700 rounded-full text-xs font-bold">Desconectado</span>}
          {status === 'pending' && (
            <span className="px-3 py-1 bg-amber-100 text-amber-700 rounded-full text-xs font-bold flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Aguardando leitura do QR Code
            </span>
          )}
          {status === 'unknown' && (
            <span className="px-3 py-1 bg-zinc-100 text-zinc-700 rounded-full text-xs font-bold flex items-center gap-2">
              <Loader2 className="w-3 h-3 animate-spin" />
              Carregando...
            </span>
          )}
        </div>

        <p className="text-sm text-zinc-500">
          {status === 'connected' && 'Seu WhatsApp está pronto para enviar as notificações da escola.'}
          {status === 'disconnected' && 'Conecte o WhatsApp da escola lendo o QR Code para ativar os envios.'}
          {status === 'pending' && 'Abra o WhatsApp no celular, vá em Aparelhos conectados e leia o QR Code.'}
        </p>

        <div className="flex gap-3 pt-2">
          {status === 'disconnected' && (
            <Button onClick={connect} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white h-9 hover:cursor-pointer">
              {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <QrCode className="w-4 h-4 mr-2" />}
              Conectar
            </Button>
          )}

          {status === 'pending' && !qrCode && (
            <Button disabled className="bg-emerald-600/50 text-white h-9">
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Gerando QR Code...
            </Button>
          )}

          {(status === 'connected' || status === 'pending') && (
            <Dialog open={confirmarDesconexao} onOpenChange={setConfirmarDesconexao}>
              <DialogTrigger asChild>
                <Button variant="destructive" disabled={desconectando} className="h-9 hover:cursor-pointer">
                  Desconectar
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Desconectar WhatsApp?</DialogTitle>
                  <DialogDescription>
                    Nenhuma notificação será enviada por WhatsApp até você conectar novamente.
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter className="mt-4">
                  <Button variant="outline" onClick={() => setConfirmarDesconexao(false)}>Cancelar</Button>
                  <Button variant="destructive" onClick={desconectar}>
                    Sim, desconectar
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          )}
        </div>
      </div>

      {qrCode && (
        <div className="flex flex-col items-center bg-white p-4 rounded-xl border border-zinc-200 shadow-sm shrink-0">
          <p className="text-xs font-bold text-zinc-500 mb-3 uppercase tracking-wider">Leia pelo app</p>
          <img src={qrCode} alt="QR Code do WhatsApp" className="w-48 h-48 rounded" />
          <Button variant="link" size="sm" onClick={reconnect} disabled={loading} className="mt-2 text-zinc-500 hover:text-zinc-800 text-xs">
            Gerar novo código
          </Button>
        </div>
      )}
    </div>
  )
}
