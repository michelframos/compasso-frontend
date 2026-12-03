import { useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Loader2 } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import { usePerfilForm } from './hooks/usePerfilForm'
import type { PlatformPermissaoChave } from '../../types'

const ROTULO_PERMISSAO: Record<PlatformPermissaoChave, string> = {
  visualizar: 'Visualizar',
  criar: 'Criar',
  editar: 'Editar',
  excluir: 'Excluir',
}

export function PerfilFormPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const perfilId = id && !isNaN(Number(id)) ? Number(id) : undefined
  const isEdit = !!perfilId

  const {
    isLoading,
    isSubmitting,
    nome,
    setNome,
    descricao,
    setDescricao,
    erroNome,
    telas,
    permissoes,
    temPermissao,
    alternar,
    alternarTela,
    onSubmit,
  } = usePerfilForm(perfilId, () => navigate('/platform/perfis'))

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
        <Button variant="ghost" size="icon" onClick={() => navigate('/platform/perfis')} className="rounded-full">
          <ChevronLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-zinc-900">
            {isEdit ? 'Editar' : 'Novo'} <span className="text-indigo-600">Perfil</span>
          </h1>
          <p className="text-zinc-500 text-sm">
            Marque o que este perfil pode fazer em cada tela. Criar, editar e excluir exigem visualizar.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-100">
        <form onSubmit={onSubmit} className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label htmlFor="nome">Nome *</Label>
              <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex: Suporte" />
              {erroNome && <p className="text-xs text-rose-500">{erroNome}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="descricao">Descrição</Label>
              <Input
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Para que serve este perfil (opcional)"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Permissões por tela</Label>
            <div className="overflow-x-auto rounded-xl border border-zinc-100">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-zinc-50/50 border-b border-zinc-100">
                    <th className="px-4 py-3 text-[12px] font-bold text-zinc-500 uppercase">Tela</th>
                    {permissoes.map((permissao) => (
                      <th key={permissao} className="px-4 py-3 text-[12px] font-bold text-zinc-500 uppercase text-center">
                        {ROTULO_PERMISSAO[permissao]}
                      </th>
                    ))}
                    <th className="px-4 py-3 text-[12px] font-bold text-zinc-500 uppercase text-center">Tudo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-50">
                  {telas.map((tela) => {
                    const todas = permissoes.every((permissao) => temPermissao(tela.chave, permissao))

                    return (
                      <tr key={tela.chave} className="hover:bg-zinc-50/50">
                        <td className="px-4 py-3 text-sm font-medium text-zinc-900">{tela.label}</td>
                        {permissoes.map((permissao) => (
                          <td key={permissao} className="px-4 py-3 text-center">
                            <Checkbox
                              aria-label={`${ROTULO_PERMISSAO[permissao]} ${tela.label}`}
                              checked={temPermissao(tela.chave, permissao)}
                              onCheckedChange={(valor) => alternar(tela.chave, permissao, valor === true)}
                            />
                          </td>
                        ))}
                        <td className="px-4 py-3 text-center">
                          <Checkbox
                            aria-label={`Todas as permissões de ${tela.label}`}
                            checked={todas}
                            onCheckedChange={(valor) => alternarTela(tela.chave, valor === true)}
                          />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
            <p className="text-xs text-zinc-500">
              Telas sem nenhuma permissão marcada ficam ocultas para o perfil. O início do painel é liberado para todos.
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-100">
            <Button type="button" variant="outline" onClick={() => navigate('/platform/perfis')} className="rounded-full">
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

export default PerfilFormPage
