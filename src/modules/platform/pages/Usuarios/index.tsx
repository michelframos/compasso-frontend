import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Edit, Plus, Power, PowerOff, Search, Trash2, Users } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Card, CardContent } from '@/shared/components/ui/card'
import { Badge } from '@/shared/components/ui/badge'
import { ConfirmDeleteDialog } from '@/shared/components/ConfirmDeleteDialog'
import { PaginationCustom } from '@/shared/components/ui/pagination-custom'
import { toast } from 'sonner'
import { getErrorMessage } from '@/shared/lib/utils'
import { usePlatformPermissao } from '@/shared/lib/platformPermissoes'
import { useAuthStore } from '@/shared/store/useAuthStore'
import { useUsuarios } from './hooks/useUsuarios'
import type { PlatformUsuario } from '../../types'

export function PlatformUsuariosPage() {
  const navigate = useNavigate()
  const usuarioLogadoId = useAuthStore((state) => state.user?.id)
  const {
    usuarios,
    pagination,
    isLoading,
    error,
    searchTerm,
    setSearchTerm,
    handlePageChange,
    removeUsuario,
    alternarStatus,
  } = useUsuarios()
  const { podeCriar, podeEditar, podeExcluir } = usePlatformPermissao('usuarios')
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [busyId, setBusyId] = useState<number | null>(null)

  const handleDeleteConfirm = async () => {
    if (!deletingId) return
    try {
      await removeUsuario(deletingId)
      toast.success('Usuário excluído com sucesso!')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao excluir usuário.'))
    } finally {
      setDeletingId(null)
    }
  }

  const handleAlternarStatus = async (usuario: PlatformUsuario) => {
    try {
      setBusyId(usuario.id)
      await alternarStatus(usuario)
      toast.success(usuario.platform_ativo ? 'Usuário desativado.' : 'Usuário reativado.')
    } catch (err: unknown) {
      toast.error(getErrorMessage(err, 'Erro ao alterar o status do usuário.'))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Usuários do <span className="text-indigo-600">painel</span>
          </h1>
          <p className="text-zinc-500 mt-1 text-[14px]">
            Quem pode entrar no painel admin. Sem perfil, o usuário tem acesso total.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <Input
              placeholder="Buscar usuários..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 h-9 rounded-full"
            />
          </div>
          {podeCriar && (
            <Button
              onClick={() => navigate('/platform/usuarios/novo')}
              className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-full h-9 px-5 gap-2"
            >
              <Plus className="w-4 h-4" />
              Novo usuário
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-sm">{error}</div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : usuarios.length === 0 ? (
        <Card className="border-dashed border-2 border-zinc-200 shadow-none bg-transparent">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Users className="w-10 h-10 text-zinc-300 mb-3" />
            <h3 className="text-lg font-bold text-zinc-900">Nenhum usuário encontrado</h3>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Usuário</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Perfil</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase">Status</th>
                    <th className="px-6 py-4 text-[12px] font-bold text-zinc-500 uppercase text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {usuarios.map((usuario) => {
                    const ehVoce = usuario.id === usuarioLogadoId

                    return (
                      <tr key={usuario.id} className="hover:bg-zinc-50/50">
                        <td className="px-6 py-4">
                          <p className="text-sm font-bold text-zinc-900">
                            {usuario.nome}
                            {ehVoce && <span className="ml-2 text-xs font-normal text-zinc-400">(você)</span>}
                          </p>
                          <p className="text-xs text-zinc-500">{usuario.email}</p>
                        </td>
                        <td className="px-6 py-4">
                          {usuario.perfil ? (
                            <Badge variant="secondary">{usuario.perfil.nome}</Badge>
                          ) : (
                            <Badge className="bg-indigo-100 text-indigo-700">Acesso total</Badge>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={usuario.platform_ativo ? 'default' : 'secondary'}
                            className={usuario.platform_ativo ? 'bg-emerald-100 text-emerald-700' : ''}
                          >
                            {usuario.platform_ativo ? 'Ativo' : 'Inativo'}
                          </Badge>
                          {usuario.deve_trocar_senha && (
                            <span className="ml-2 text-xs text-amber-600">Aguardando troca de senha</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end gap-1">
                            {podeEditar && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full"
                                title="Editar"
                                onClick={() => navigate(`/platform/usuarios/${usuario.id}/editar`)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                            )}
                            {podeEditar && !ehVoce && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className={`h-8 w-8 rounded-full ${usuario.platform_ativo ? 'text-amber-600' : 'text-emerald-600'}`}
                                title={usuario.platform_ativo ? 'Desativar acesso' : 'Reativar acesso'}
                                disabled={busyId === usuario.id}
                                onClick={() => handleAlternarStatus(usuario)}
                              >
                                {usuario.platform_ativo ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                              </Button>
                            )}
                            {podeExcluir && !ehVoce && (
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 rounded-full text-rose-500"
                                title="Excluir"
                                onClick={() => setDeletingId(usuario.id)}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            {pagination && (
              <PaginationCustom
                currentPage={pagination.current_page}
                lastPage={pagination.last_page}
                onPageChange={handlePageChange}
                isLoading={isLoading}
              />
            )}
          </CardContent>
        </Card>
      )}

      <ConfirmDeleteDialog
        open={!!deletingId}
        onOpenChange={(open) => !open && setDeletingId(null)}
        title={<>Excluir <span className="text-rose-500">Usuário</span></>}
        description="O usuário perde o acesso ao painel imediatamente. Esta ação não pode ser desfeita."
        confirmLabel="Excluir"
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}

export default PlatformUsuariosPage
