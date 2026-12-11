import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/shared/store/useAuthStore'
import { useLayoutStore } from '@/shared/store/useLayoutStore'
import { logout as logoutApi } from '@/modules/core/api/auth'
import { podePlatform, type PlatformTela } from '@/shared/lib/platformPermissoes'
import {
  Building2,
  ClipboardList,
  CreditCard,
  FileText,
  HelpCircle,
  Inbox,
  LayoutDashboard,
  LayoutGrid,
  MessageSquareQuote,
  Settings,
  ShieldCheck,
  TicketPercent,
  Users,
} from 'lucide-react'
import type { LayoutMenuItem, LayoutNavEntry } from './layoutTypes'

export const usePlatformLayout = () => {
  const { user, clearAuth } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()
  const { isCollapsed, toggleSidebar } = useLayoutStore()

  const handleLogout = async () => {
    try {
      await logoutApi()
    } catch {
      // Ignora falha de rede
    } finally {
      clearAuth()
      navigate('/platform/login', { replace: true })
    }
  }

  // Cada item só aparece se o perfil do usuário puder visualizar a tela; o início é livre.
  const itensPorTela: Array<LayoutMenuItem & { tela?: PlatformTela }> = [
    { icon: LayoutDashboard, path: '/platform', label: 'Início' },
    { icon: Building2, path: '/platform/instituicoes', label: 'Escolas', tela: 'instituicoes' },
    { icon: CreditCard, path: '/platform/planos', label: 'Planos', tela: 'planos' },
    { icon: TicketPercent, path: '/platform/cupons', label: 'Cupons', tela: 'cupons' },
    { icon: MessageSquareQuote, path: '/platform/depoimentos', label: 'Depoimentos', tela: 'depoimentos' },
    { icon: LayoutGrid, path: '/platform/modulos', label: 'Módulos', tela: 'modulos' },
    { icon: HelpCircle, path: '/platform/faqs', label: 'FAQ do site', tela: 'faqs' },
    { icon: FileText, path: '/platform/paginas', label: 'Termos e privacidade', tela: 'paginas' },
    { icon: Inbox, path: '/platform/contatos', label: 'Contatos do site', tela: 'contatos' },
    { icon: ClipboardList, path: '/platform/solicitacoes', label: 'Solicitações', tela: 'solicitacoes' },
    { icon: Users, path: '/platform/usuarios', label: 'Usuários', tela: 'usuarios' },
    { icon: ShieldCheck, path: '/platform/perfis', label: 'Perfis', tela: 'perfis' },
    { icon: Settings, path: '/platform/configuracoes', label: 'Configurações', tela: 'configuracoes' },
  ]

  const navEntries: LayoutNavEntry[] = itensPorTela
    .filter((item) => !item.tela || podePlatform(user, item.tela, 'visualizar'))
    .map(({ icon, path, label }): LayoutNavEntry => ({ icon, path, label }))

  const bottomMenuItems: LayoutMenuItem[] = []

  const isActive = (path: string) => {
    if (path === '/platform') {
      return location.pathname === '/platform'
    }

    return location.pathname.startsWith(path)
  }

  return {
    user,
    tenant: null,
    tenants: [],
    isSwitching: false,
    handleLogout,
    handleSwitchTenant: async () => undefined,
    navEntries,
    bottomMenuItems,
    isActive,
    isCollapsed,
    toggleSidebar,
    showTenantSelector: false,
    showTopNav: false,
    homePath: '/platform',
    perfilPath: null,
    headerSubtitle: 'Plataforma',
  }
}
