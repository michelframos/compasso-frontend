import { useState } from 'react'
import { Building2, LogIn, Mail, Search } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Badge } from '@/shared/components/ui/badge'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { useImpersonation } from '../../../hooks/useImpersonation'
import { useInstituicaoUsuarios } from '../hooks/useInstituicaoUsuarios'

interface ImpersonateUsuarioDialogProps {
  instituicao: { id: number; nome_fantasia: string } | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ImpersonateUsuarioDialog({
  instituicao,
  open,
  onOpenChange,
}: ImpersonateUsuarioDialogProps) {
  const instituicaoId = open && instituicao ? instituicao.id : undefined
  const {
    usuarios,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    handlePageChange,
  } = useInstituicaoUsuarios(instituicaoId, { role: 'admin' })
  const { enterAsUser, isStarting, isImpersonating } = useImpersonation()
  const [enteringUserId, setEnteringUserId] = useState<number | null>(null)

  const handleEnterAs = async (userId: number) => {
    if (!instituicaoId) return
    setEnteringUserId(userId)
    try {
      await enterAsUser(instituicaoId, userId)
    } finally {
      setEnteringUserId(null)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl p-0 gap-0">
        <DialogHeader className="border-b border-zinc-100">
          <DialogTitle>
            Entrar como usuário
          </DialogTitle>
          <DialogDescription>
            Selecione um usuário de{' '}
            <span className="font-medium text-zinc-700">
              {instituicao?.nome_fantasia ?? 'esta escola'}
            </span>{' '}
            para acessar o painel como ele.
          </DialogDescription>
        </DialogHeader>

        <div className="px-8 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Buscar por nome ou e-mail..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-full"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto min-h-0 max-h-[50vh]">
          {error && (
            <div className="mx-8 mb-4 p-3 bg-rose-50 text-rose-600 rounded-lg text-sm">{error}</div>
          )}

          {isLoading ? (
            <div className="flex justify-center py-16">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : usuarios.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-8">
              <Building2 className="w-10 h-10 text-zinc-300 mb-3" />
              <p className="text-zinc-500 text-sm">Nenhum administrador ativo encontrado nesta escola.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-y border-zinc-100">
                    <th className="px-8 py-3 text-[12px] font-bold text-zinc-500 uppercase">Usuário</th>
                    <th className="px-4 py-3 text-[12px] font-bold text-zinc-500 uppercase">Perfil</th>
                    <th className="px-8 py-3 text-[12px] font-bold text-zinc-500 uppercase text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {usuarios.map((usuario) => {
                    const isBlocked = usuario.is_super_admin
                    const isEntering = enteringUserId === usuario.id && (isStarting || isImpersonating)

                    return (
                      <tr key={usuario.id} className="hover:bg-zinc-50/50">
                        <td className="px-8 py-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 shrink-0 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600 font-bold text-sm">
                              {usuario.nome.charAt(0).toUpperCase()}
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-bold text-zinc-900 truncate">{usuario.nome}</p>
                              <p className="text-xs text-zinc-500 flex items-center gap-1 truncate">
                                <Mail className="w-3 h-3 shrink-0" />
                                {usuario.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="capitalize">{usuario.role ?? '—'}</Badge>
                          {isBlocked && (
                            <Badge variant="secondary" className="ml-2 bg-zinc-200 text-zinc-600">
                              Super-admin
                            </Badge>
                          )}
                        </td>
                        <td className="px-8 py-3 text-right">
                          <Button
                            size="sm"
                            disabled={isBlocked || isEntering || isStarting}
                            onClick={() => {
                              if (isBlocked) {
                                toast.error('Não é possível impersonar outro super-admin.')
                                return
                              }
                              void handleEnterAs(usuario.id)
                            }}
                            className="rounded-full bg-indigo-600 hover:bg-indigo-700"
                          >
                            <LogIn className="w-3.5 h-3.5 mr-1.5" />
                            {isEntering ? 'Entrando...' : 'Entrar como'}
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {pagination && pagination.last_page > 1 && (
          <div className="border-t border-zinc-100 shrink-0">
            <PaginationCustom
              currentPage={pagination.current_page}
              lastPage={pagination.last_page}
              onPageChange={handlePageChange}
              isLoading={isLoading}
            />
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
