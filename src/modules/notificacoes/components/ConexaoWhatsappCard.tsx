import React from 'react'
import { MessageCircle } from 'lucide-react'
import { ConexaoWhatsappEvolution } from './ConexaoWhatsappEvolution'

/** Cada provedor de WhatsApp tem a própria forma de conexão; hoje só existe a Evolution (QR Code). */
export const ConexaoWhatsappCard: React.FC = () => (
  <div className="p-8 space-y-6">
    <div className="flex items-center gap-2.5 pb-4 border-b border-zinc-100">
      <div className="p-2 bg-emerald-100 rounded-lg">
        <MessageCircle className="w-4 h-4 text-emerald-600" />
      </div>
      <div>
        <h2 className="text-sm font-bold text-zinc-900">Conexão WhatsApp</h2>
        <p className="text-xs text-zinc-500 mt-0.5">Número da escola usado para enviar todas as notificações</p>
      </div>
    </div>

    <ConexaoWhatsappEvolution />
  </div>
)
