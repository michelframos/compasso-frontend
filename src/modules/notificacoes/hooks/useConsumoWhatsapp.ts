import { useEffect, useState } from 'react'
import { getConsumo, type ConsumoWhatsapp } from '../api/notificacoes'

export function useConsumoWhatsapp() {
  const [consumo, setConsumo] = useState<ConsumoWhatsapp | null>(null)

  useEffect(() => {
    getConsumo()
      .then(setConsumo)
      .catch(() => setConsumo(null))
  }, [])

  return consumo
}
