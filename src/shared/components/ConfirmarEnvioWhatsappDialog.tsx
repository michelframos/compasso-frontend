import type { FC, ReactNode } from 'react';
import { Loader2, MessageSquare } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';

interface ConfirmarEnvioWhatsappDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  titulo?: ReactNode;
  descricao: ReactNode;
  resumo?: ReactNode;
  enviando?: boolean;
  confirmarLabel?: string;
  onConfirmar: () => void;
}

export const ConfirmarEnvioWhatsappDialog: FC<ConfirmarEnvioWhatsappDialogProps> = ({
  open,
  onOpenChange,
  titulo,
  descricao,
  resumo,
  enviando = false,
  confirmarLabel = 'Confirmar envio',
  onConfirmar,
}) => {
  return (
    <AlertDialog open={open} onOpenChange={(aberto) => !enviando && onOpenChange(aberto)}>
      <AlertDialogContent className="sm:max-w-[440px] p-0 gap-0 rounded-[28px] border-none shadow-2xl overflow-hidden">
        <div className="p-6">
          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <MessageSquare className="h-5 w-5" />
            </div>
            <div className="min-w-0 space-y-1.5">
              <AlertDialogTitle className="text-xl font-bold leading-tight text-zinc-900">
                {titulo ?? (
                  <>
                    Enviar agora pelo <span className="text-emerald-600">WhatsApp</span>?
                  </>
                )}
              </AlertDialogTitle>
              <AlertDialogDescription asChild>
                <div className="text-sm leading-relaxed text-zinc-500">{descricao}</div>
              </AlertDialogDescription>
            </div>
          </div>
          {resumo ? (
            <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/60 px-4 py-3 text-sm text-emerald-900">
              {resumo}
            </div>
          ) : null}
        </div>

        <div className="flex flex-col-reverse gap-2 border-t border-zinc-100 bg-zinc-50/80 px-6 py-4 sm:flex-row sm:justify-end">
          <AlertDialogCancel
            disabled={enviando}
            className="mt-0 h-9 rounded-full border-zinc-200 px-5 font-bold hover:cursor-pointer hover:bg-white"
          >
            Cancelar
          </AlertDialogCancel>
          <AlertDialogAction
            disabled={enviando}
            onClick={(e) => {
              e.preventDefault();
              onConfirmar();
            }}
            className="h-9 rounded-full border-none bg-emerald-600 px-6 font-bold text-white shadow-lg shadow-emerald-100 hover:cursor-pointer hover:bg-emerald-700"
          >
            {enviando ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enviando...
              </>
            ) : (
              confirmarLabel
            )}
          </AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
