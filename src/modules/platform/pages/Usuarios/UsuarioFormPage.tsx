import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { Switch } from '@/shared/components/ui/switch'
import { useUsuarioForm } from './hooks/useUsuarioForm'

export function UsuarioFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const usuarioId = id && !isNaN(Number(id)) ? Number(id) : undefined

  const { form, isLoading, isSubmitting, onSubmit, perfis, perfisIndisponiveis, editando, podeAcessoTotal } = useUsuarioForm(
    usuarioId,
    () => navigate('/platform/usuarios'),
  )
  const { register, watch, setValue, formState: { errors } } = form

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/platform/usuarios')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {editando ? 'Editar' : 'Novo'} <span className="text-indigo-600">Usuário do painel</span>
          </h1>
          <p className="text-zinc-500 text-sm">
            O usuário precisará trocar a senha no primeiro acesso ao painel.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-100">
        <form onSubmit={onSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input id="nome" {...register('nome')} placeholder="Ex: Maria Souza" />
              {errors.nome && <p className="text-xs text-rose-500">{errors.nome.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">E-mail *</Label>
              <Input id="email" type="email" autoComplete="off" {...register('email')} placeholder="maria@empresa.com" />
              {errors.email && <p className="text-xs text-rose-500">{errors.email.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="senha">{editando ? 'Nova senha' : 'Senha *'}</Label>
              <Input
                id="senha"
                type="password"
                autoComplete="new-password"
                {...register('senha')}
                placeholder={editando ? 'Deixe em branco para manter a atual' : 'Mínimo de 8 caracteres'}
              />
              {errors.senha && <p className="text-xs text-rose-500">{errors.senha.message}</p>}
              {editando && (
                <p className="text-xs text-zinc-400">
                  Ao definir uma nova senha, o usuário é desconectado e precisa trocá-la no próximo acesso.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="id_platform_perfil">Perfil de acesso</Label>
              <select
                id="id_platform_perfil"
                {...register('id_platform_perfil')}
                className="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-700"
              >
                {(podeAcessoTotal || !perfis.length) && <option value="">Acesso total (sem perfil)</option>}
                {!podeAcessoTotal && perfis.length > 0 && <option value="" disabled>Selecione um perfil</option>}
                {perfis.map((perfil) => (
                  <option key={perfil.id} value={String(perfil.id)}>
                    {perfil.nome}
                  </option>
                ))}
              </select>
              {perfisIndisponiveis && (
                <p className="text-xs text-amber-600">
                  Você não tem permissão para listar os perfis. Ao editar, o perfil atual do usuário é mantido.
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-100 p-4">
            <div>
              <p className="text-sm font-medium text-zinc-900">Acesso ativo</p>
              <p className="text-xs text-zinc-500">Usuários inativos não conseguem entrar no painel.</p>
            </div>
            <Switch
              checked={watch('platform_ativo')}
              onCheckedChange={(valor) => setValue('platform_ativo', valor, { shouldDirty: true })}
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
            <Button type="button" variant="outline" onClick={() => navigate('/platform/usuarios')} className="rounded-full">
              Cancelar
            </Button>
            <Button type="submit" disabled={isSubmitting} className="rounded-full bg-indigo-600 hover:bg-indigo-700">
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              Salvar
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default UsuarioFormPage
