import React, { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import UserAvatar from '../components/UserAvatar';
import NotificacoesBell from '../components/NotificacoesBell';
import { AGENTE_CAMILO_ENVIRONMENT, environmentRequiresFilial, filterActiveEnvironments, isAdminEnvironment } from '../constants/environments';
import { branchesForModule } from '../constants/filiais';
import { getAllowedIndicadores } from '../constants/indicadores';
import { abasDoModulo, userCanSeeAba } from '../constants/abas';
import logoExpanded from '../assets/Logo_TccConex_Branca.png';
import logoCollapsed from '../assets/Logo_TccConex_Fechado.png';
import logoIndicadoresExpanded from '../assets/Logo_Transcamila_Branca.png';
import logoIndicadoresCollapsed from '../assets/Logo_Indicadores_Fechado.png';

function UniformeIcon({ className }: { className: string }) {
  return (
    <svg className={className} width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" aria-hidden="true">
      <path d="M5.5 1.5 2 3.2.8 6.4l2.2.9v7.2h10V7.3l2.2-.9L14 3.2l-3.5-1.7C10.2 2.6 9.2 3.3 8 3.3S5.8 2.6 5.5 1.5Z" />
    </svg>
  );
}

function NavIcon({ name, sub = false }: { name: string; sub?: boolean }) {
  return (
    <i
      className={`bi bi-${name} nav-icon${sub ? ' nav-icon-sub' : ''}`}
      aria-hidden="true"
    />
  );
}

type IndNavGroup = 'financeiro' | 'logistica' | 'rh' | 'sgq' | 'frota';

const SGQ_AUDITORIAS_MENU = abasDoModulo('SGQ').filter((item) => item.key.startsWith('auditorias'));
const SGQ_AUDITORIAS_PATHS = SGQ_AUDITORIAS_MENU.map((item) => item.path);
const SGQ_AUDITORIAS_ICONS: Record<string, string> = {
  'auditorias-visao-geral': 'grid',
  auditorias: 'clipboard-check',
  'auditorias-minhas-acoes': 'check-square',
  'auditorias-normas': 'book',
  'auditorias-tipos-resposta': 'chat-left-text',
  'auditorias-categorias': 'tags',
};

function ChevronSubmenu({ open }: { open: boolean }) {
  return (
    <i
      className="bi bi-chevron-down chevron-submenu"
      aria-hidden="true"
      style={{
        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform 0.2s ease',
      }}
    />
  );
}

const DashboardLayout: React.FC = () => {
  const { user, selectedEnvironment, selectedFilial, logout, clearEnvironment, selectEnvironmentAndFilial } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const allowedIndicadores = getAllowedIndicadores(user);
  const canAba = (module: string, aba: string) => userCanSeeAba(user, module, aba, selectedFilial);
  const showSessionFilial = environmentRequiresFilial(selectedEnvironment) && !!selectedFilial;

  const isSidebarCollapsed = false;
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const [isAmbienteOpen, setIsAmbienteOpen] = useState(false);
  const [ambienteComFilial, setAmbienteComFilial] = useState<string | null>(null);
  const [filialMenuTopo, setFilialMenuTopo] = useState(0);
  const [isCashflowSubmenuOpen, setIsCashflowSubmenuOpen] = useState(false);
  const [indOpenGroup, setIndOpenGroup] = useState<IndNavGroup | null>(null);
  const [isEnvioDocumentosSubmenuOpen, setIsEnvioDocumentosSubmenuOpen] = useState(false);
  const [isCadastrosFaturamentoSubmenuOpen, setIsCadastrosFaturamentoSubmenuOpen] = useState(false);
  const [isEstoquesSuprimentosSubmenuOpen, setIsEstoquesSuprimentosSubmenuOpen] = useState(false);
  const [isCadastrosSuprimentosSubmenuOpen, setIsCadastrosSuprimentosSubmenuOpen] = useState(false);
  const [isQuestionariosFrotaSubmenuOpen, setIsQuestionariosFrotaSubmenuOpen] = useState(false);
  const [isMotoristasFrotaSubmenuOpen, setIsMotoristasFrotaSubmenuOpen] = useState(false);
  const [isDesempenhoFrotaSubmenuOpen, setIsDesempenhoFrotaSubmenuOpen] = useState(false);
  const [isCadastrosComercialSubmenuOpen, setIsCadastrosComercialSubmenuOpen] = useState(false);
  const [isAuditoriasSgqSubmenuOpen, setIsAuditoriasSgqSubmenuOpen] = useState(false);
  const [isMatrizSgqSubmenuOpen, setIsMatrizSgqSubmenuOpen] = useState(false);
  const [, setIsAdminSubmenuOpen] = useState(false);
  const [isPaletteOpen, setIsPaletteOpen] = useState(false);
  const [paletteQuery, setPaletteQuery] = useState('');

  // Escape key global listener to close command palette
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsPaletteOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (location.pathname.startsWith('/financeiro/reports')
      || location.pathname.startsWith('/financeiro/balances')
      || location.pathname.startsWith('/financeiro/adjustments')
      || location.pathname.startsWith('/financeiro/billing')) {
      setIsCashflowSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/indicadores/fluxo-de-caixa')) {
      setIndOpenGroup('financeiro');
    } else if (location.pathname.startsWith('/indicadores/logistica')) {
      setIndOpenGroup('logistica');
    } else if (location.pathname.startsWith('/indicadores/rh')) {
      setIndOpenGroup('rh');
    } else if (location.pathname.startsWith('/indicadores/gestao-qualidade')) {
      setIndOpenGroup('sgq');
    } else if (location.pathname.startsWith('/indicadores/frota')) {
      setIndOpenGroup('frota');
    } else if (
      location.pathname === '/indicadores'
      || location.pathname === '/indicadores/'
    ) {
      setIndOpenGroup(null);
    }
    if (location.pathname.startsWith('/faturamento/protocolos')) {
      setIsEnvioDocumentosSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/faturamento/cadastros')) {
      setIsCadastrosFaturamentoSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/suprimentos/controle-estoque') || location.pathname.startsWith('/suprimentos/controle-uniformes')) {
      setIsEstoquesSuprimentosSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/suprimentos/cadastros')) {
      setIsCadastrosSuprimentosSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/frota/questionarios')) {
      setIsQuestionariosFrotaSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/frota/tccconex-motoristas')) {
      setIsMotoristasFrotaSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/frota/gestao-desempenho')) {
      setIsDesempenhoFrotaSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/comercial/cadastros') || location.pathname.startsWith('/comercial/parametros/prazos')) {
      setIsCadastrosComercialSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/sgq/auditorias')) {
      setIsAuditoriasSgqSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/sgq/matriz')) {
      setIsMatrizSgqSubmenuOpen(true);
    }
    if (location.pathname.startsWith('/admin')) {
      setIsAdminSubmenuOpen(true);
    }
  }, [location.pathname]);

  // Close user profile dropdown when clicking outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.header-user')) {
        setIsUserDropdownOpen(false);
      }
      if (!target.closest('.header-ambiente')) {
        setIsAmbienteOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  // Navigate back to environment selection
  const handleChangeEnv = () => {
    clearEnvironment();
    navigate('/select-environment');
  };

  const ambientesDoUsuario = filterActiveEnvironments(user?.environments);
  const rotuloAmbiente = (env: string) => {
    if (env === 'Administração/Manutenção') return 'Administração';
    if (env === AGENTE_CAMILO_ENVIRONMENT) return 'Camilo IA';
    return env;
  };

  const filiaisDoAmbiente = (env: string) => {
    if (!environmentRequiresFilial(env)) return [];
    return user?.roleId === '1' ? [...branchesForModule(env)] : (user?.filiais?.[env] ?? []);
  };

  const trocarAmbiente = (env: string, filial = '') => {
    setIsAmbienteOpen(false);
    setAmbienteComFilial(null);
    if (env === selectedEnvironment && filial === (selectedFilial ?? '')) return;
    selectEnvironmentAndFilial(env, filial);
    navigate('/');
  };

  const mostrarFiliais = (env: string, item: HTMLButtonElement) => {
    const filiais = filiaisDoAmbiente(env);
    if (!filiais.length) {
      setAmbienteComFilial(null);
      return;
    }
    const menus = item.closest('.header-ambiente-menus');
    const topo = menus
      ? item.getBoundingClientRect().top - menus.getBoundingClientRect().top
      : 0;
    setFilialMenuTopo(topo);
    setAmbienteComFilial(env);
  };

  const getSystemFunctions = () => {
    const list = [
      {
        title: "Painel Geral",
        path: "Principal / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        ),
        action: () => navigate('/'),
        show: selectedEnvironment !== 'Financeiro' && selectedEnvironment !== 'Indicadores' && selectedEnvironment !== 'Compras' && selectedEnvironment !== 'Faturamento' && selectedEnvironment !== 'Suprimentos'
      },
      {
        title: "Home Admin",
        path: "Administração / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/admin'),
        show: isAdminEnvironment(selectedEnvironment)
      },
      {
        title: "Controle de Usuários",
        path: "Configuração / Segurança e Usuários",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        action: () => navigate('/admin/usuarios'),
        show: isAdminEnvironment(selectedEnvironment)
      },
      {
        title: "Camilo IA",
        path: "Administração / Camilo IA",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.8L3 20l1.2-3.2A7.7 7.7 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        ),
        action: () => navigate('/admin/camilo'),
        show: isAdminEnvironment(selectedEnvironment)
      },
      {
        title: "Home Financeiro",
        path: "Financeiro / Dashboard Geral",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/financeiro/home'),
        show: selectedEnvironment === 'Financeiro' && canAba('Financeiro', 'home')
      },
      {
        title: "Inclusão de Relatórios",
        path: "Financeiro / Fluxo de Caixa / Inclusão de Relatórios",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75l3 3m0 0l3-3m-3 3v-7.5M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
        action: () => navigate('/financeiro/reports'),
        show: selectedEnvironment === 'Financeiro' && canAba('Financeiro', 'inclusao-relatorios')
      },
      {
        title: "Saldos Bancários",
        path: "Financeiro / Fluxo de Caixa / Saldos Bancários",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-5m0 5H8.25m3.75 0h3.75M12 16h3.75m-7.5 0H12m-3.75 0V8.25M12 16V8.25m3.75 7.75V8.25M3 8.25h18M12 3L3 8.25h18L12 3z" />
          </svg>
        ),
        action: () => navigate('/financeiro/balances'),
        show: selectedEnvironment === 'Financeiro' && canAba('Financeiro', 'saldos-bancarios')
      },
      {
        title: "Ajustes de Caixa",
        path: "Financeiro / Fluxo de Caixa / Ajustes de Caixa",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
          </svg>
        ),
        action: () => navigate('/financeiro/adjustments'),
        show: selectedEnvironment === 'Financeiro' && canAba('Financeiro', 'ajustes-caixa')
      },
      {
        title: "Caixinha",
        path: "Financeiro / Caixinha",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
          </svg>
        ),
        action: () => navigate('/financeiro/caixinha'),
        show: selectedEnvironment === 'Financeiro' && canAba('Financeiro', 'caixinha')
      },
      {
        title: "Faturamento",
        path: "Financeiro / Fluxo de Caixa / Faturamento",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        ),
        action: () => navigate('/financeiro/billing'),
        show: selectedEnvironment === 'Financeiro' && canAba('Financeiro', 'faturamento')
      },
      {
        title: "Configurações gerais",
        path: "Logística / Configurações gerais",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10.343 3.94c.09-.542.56-.94 1.11-.94h1.093c.55 0 1.02.398 1.11.94l.149.894c.07.424.384.764.78.93.398.164.855.142 1.205-.108l.737-.527a1.125 1.125 0 011.45.12l.773.774c.39.389.44 1.002.12 1.45l-.527.737c-.25.35-.272.806-.107 1.204.165.397.505.71.93.78l.893.15c.543.09.94.56.94 1.109v1.094c0 .55-.397 1.02-.94 1.11l-.893.149c-.425.07-.765.383-.93.78-.165.398-.143.854.107 1.204l.527.738c.32.447.269 1.06-.12 1.45l-.774.773a1.125 1.125 0 01-1.449.12l-.738-.527c-.35-.25-.806-.272-1.203-.107-.397.165-.71.505-.781.93l-.149.894c-.09.542-.56.94-1.11.94h-1.094c-.55 0-1.019-.398-1.11-.94l-.148-.894c-.071-.424-.384-.764-.781-.93-.398-.164-.854-.142-1.204.108l-.738.527c-.447.32-1.06.269-1.45-.12l-.773-.774a1.125 1.125 0 01-.12-1.45l.527-.737c.25-.35.273-.806.108-1.204-.165-.397-.505-.71-.93-.78l-.894-.15c-.542-.09-.94-.56-.94-1.109v-1.094c0-.55.398-1.02.94-1.11l.894-.149c.424-.07.765-.383.93-.78.165-.398.143-.854-.107-1.204l-.527-.738a1.125 1.125 0 01.12-1.45l.773-.773a1.125 1.125 0 011.45-.12l.737.527c.35.25.807.272 1.204.107.397-.165.71-.505.78-.93l.15-.894z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        action: () => navigate('/logistica/configuracoes'),
        show: selectedEnvironment === 'Logística' && canAba('Logística', 'configuracoes')
      },
      {
        title: "Home Faturamento",
        path: "Faturamento / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/faturamento'),
        show: selectedEnvironment === 'Faturamento' && canAba('Faturamento', 'home')
      },
      {
        title: "Envio NF Cliente",
        path: "Faturamento / Envio de documentos / Envio NF Cliente",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        ),
        action: () => navigate('/faturamento/protocolos'),
        show: selectedEnvironment === 'Faturamento' && canAba('Faturamento', 'envio-nf-cliente')
      },
      {
        title: "Cadastro cliente",
        path: "Faturamento / Cadastros / Cadastro cliente",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        ),
        action: () => navigate('/faturamento/cadastros/clientes'),
        show: selectedEnvironment === 'Faturamento' && canAba('Faturamento', 'cadastro-clientes')
      },
      {
        title: "Controle de NDs",
        path: "Faturamento / Controle de NDs",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 14l2 2 4-4M7 3h7l5 5v13a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1z" />
          </svg>
        ),
        action: () => navigate('/faturamento/controle-nds'),
        show: selectedEnvironment === 'Faturamento' && canAba('Faturamento', 'controle-nds')
      },
      {
        title: "Home Indicadores",
        path: "Indicadores / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/indicadores'),
        show: selectedEnvironment === 'Indicadores'
      },
      {
        title: "Fluxo de Caixa",
        path: "Indicadores / Financeiro / Fluxo de Caixa",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5L7.5 3m0 0L12 7.5M7.5 3v13.5m13.5 0L16.5 21m0 0L12 16.5m4.5 4.5V7.5" />
          </svg>
        ),
        action: () => navigate('/indicadores/fluxo-de-caixa'),
        show: selectedEnvironment === 'Indicadores' && allowedIndicadores.has('fluxo-caixa')
      },
      {
        title: "Meta de faturamento",
        path: "Indicadores / Logística / Meta de faturamento",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        ),
        action: () => navigate('/indicadores/logistica/meta-faturamento'),
        show: selectedEnvironment === 'Indicadores' && allowedIndicadores.has('meta-faturamento')
      },
      {
        title: "Movimentação de RH",
        path: "Indicadores / Recursos Humanos / Movimentação de RH",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
          </svg>
        ),
        action: () => navigate('/indicadores/rh/movimentacao'),
        show: selectedEnvironment === 'Indicadores' && allowedIndicadores.has('movimentacao-rh')
      },
      {
        title: "Satisfação dos Clientes",
        path: "Indicadores / Gestão da qualidade / Satisfação dos Clientes",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z" />
          </svg>
        ),
        action: () => navigate('/indicadores/gestao-qualidade/satisfacao-clientes'),
        show: selectedEnvironment === 'Indicadores' && allowedIndicadores.has('satisfacao-clientes')
      },
      {
        title: "Olho vivo na estrada",
        path: "Indicadores / Frota / Olho vivo na estrada",
        icon: <i className="bi bi-eye search-item-icon" aria-hidden="true" />,
        action: () => navigate('/indicadores/frota/olho-vivo'),
        show: selectedEnvironment === 'Indicadores' && allowedIndicadores.has('olho-vivo')
      },
      {
        title: "Home Compras",
        path: "Compras / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/compras'),
        show: selectedEnvironment === 'Compras' && canAba('Compras', 'home')
      },
      {
        title: "Controle papelaria",
        path: "Suprimentos / Estoques / Controle papelaria",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-14L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        ),
        action: () => navigate('/suprimentos/controle-estoque'),
        show: selectedEnvironment === 'Suprimentos' && canAba('Suprimentos', 'controle-estoque')
      },
      {
        title: "Controle Uniformes",
        path: "Suprimentos / Estoques / Controle Uniformes",
        icon: <UniformeIcon className="search-item-icon" />,
        action: () => navigate('/suprimentos/controle-uniformes'),
        show: selectedEnvironment === 'Suprimentos' && canAba('Suprimentos', 'controle-uniformes')
      },
      {
        title: "Cadastro consumidores",
        path: "Suprimentos / Cadastros / Cadastro consumidores",
        icon: <i className="bi bi-people search-item-icon" aria-hidden="true" />,
        action: () => navigate('/suprimentos/cadastros/consumidores'),
        show: selectedEnvironment === 'Suprimentos' && canAba('Suprimentos', 'cadastro-consumidores')
      },
      {
        title: "Cadastro de medidas",
        path: "Suprimentos / Cadastros / Cadastro de medidas",
        icon: <i className="bi bi-rulers search-item-icon" aria-hidden="true" />,
        action: () => navigate('/suprimentos/cadastros/medidas'),
        show: selectedEnvironment === 'Suprimentos' && canAba('Suprimentos', 'cadastro-medidas')
      },
      {
        title: "Cadastro fornecedores",
        path: "Suprimentos / Cadastros / Cadastro fornecedores",
        icon: <i className="bi bi-shop search-item-icon" aria-hidden="true" />,
        action: () => navigate('/suprimentos/cadastros/fornecedores'),
        show: selectedEnvironment === 'Suprimentos' && canAba('Suprimentos', 'cadastro-fornecedores')
      },
      {
        title: "Home RH",
        path: "RH / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/rh'),
        show: selectedEnvironment === 'RH' && canAba('RH', 'home')
      },
      {
        title: "Movimentações",
        path: "RH / Movimentações",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21L3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
          </svg>
        ),
        action: () => navigate('/rh/movimentacoes'),
        show: selectedEnvironment === 'RH' && canAba('RH', 'movimentacoes')
      },
      {
        title: "Quadro de Funcionários",
        path: "RH / Quadro de Funcionários",
        icon: <i className="bi bi-people search-item-icon" aria-hidden="true" />,
        action: () => navigate('/rh/quadro-funcionarios'),
        show: selectedEnvironment === 'RH' && canAba('RH', 'quadro-funcionarios')
      },
      {
        title: "Matriz",
        path: "RH / Matriz",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
          </svg>
        ),
        action: () => navigate('/rh/documentos'),
        show: selectedEnvironment === 'RH' && canAba('RH', 'documentos')
      },
      {
        title: "Home SGQ",
        path: "Gestão da Qualidade (SGQ) / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/sgq'),
        show: selectedEnvironment === 'SGQ' && canAba('SGQ', 'home')
      },
      {
        title: "Pesquisa de Satisfação",
        path: "Gestão da Qualidade (SGQ) / Pesquisa de Satisfação",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.35 3.836c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m8.9-4.414c.376.023.75.05 1.124.08 1.131.094 1.976 1.057 1.976 2.192V16.5A2.25 2.25 0 0118 18.75h-2.25m-7.5-10.5H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V18.75m-7.5-10.5h6.375c.621 0 1.125.504 1.125 1.125v9.375m-8.25-3l1.5 1.5 3-3.75" />
          </svg>
        ),
        action: () => navigate('/sgq/pesquisa-satisfacao'),
        show: selectedEnvironment === 'SGQ' && canAba('SGQ', 'pesquisa-satisfacao')
      },
      {
        title: "SIPOC",
        path: "Gestão da Qualidade (SGQ) / SIPOC",
        icon: <i className="bi bi-diagram-2 search-item-icon" aria-hidden="true" />,
        action: () => navigate('/sgq/sipoc'),
        show: selectedEnvironment === 'SGQ' && canAba('SGQ', 'sipoc')
      },
      {
        title: "Documentos",
        path: "Gestão da Qualidade (SGQ) / Matriz de conhecimento / Documentos",
        icon: <i className="bi bi-file-earmark-text search-item-icon" aria-hidden="true" />,
        action: () => navigate('/sgq/matriz/documentos'),
        show: selectedEnvironment === 'SGQ' && canAba('SGQ', 'matriz')
      },
      {
        title: "Ecossistema SGQ",
        path: "Gestão da Qualidade (SGQ) / Matriz de conhecimento / Ecossistema SGQ",
        icon: <i className="bi bi-diagram-3 search-item-icon" aria-hidden="true" />,
        action: () => navigate('/sgq/matriz/ecossistema'),
        show: selectedEnvironment === 'SGQ' && canAba('SGQ', 'matriz-ecossistema')
      },
      ...SGQ_AUDITORIAS_MENU.map((item) => ({
        title: item.label,
        path: `Gestão da Qualidade (SGQ) / Auditorias / ${item.label}`,
        icon: <i className={`bi bi-${SGQ_AUDITORIAS_ICONS[item.key]} search-item-icon`} aria-hidden="true" />,
        action: () => navigate(item.path),
        show: selectedEnvironment === 'SGQ' && canAba('SGQ', item.key),
      })),
      {
        title: "Home Marketing",
        path: "Marketing / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/marketing'),
        show: selectedEnvironment === 'Marketing' && canAba('Marketing', 'home')
      },
      {
        title: "Calendário editorial",
        path: "Marketing / Calendário editorial",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <rect x="3" y="4" width="18" height="18" rx="2" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
        ),
        action: () => navigate('/marketing/calendario-editorial'),
        show: selectedEnvironment === 'Marketing' && canAba('Marketing', 'calendario-editorial')
      },
      {
        title: "Home Logística",
        path: "Logística / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/logistica'),
        show: selectedEnvironment === 'Logística' && canAba('Logística', 'home')
      },
      {
        title: "Home Frota",
        path: "Frota / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/frota'),
        show: selectedEnvironment === 'Frota' && canAba('Frota', 'home')
      },
      {
        title: "Olho vivo na estrada",
        path: "Frota / Questionários / Olho vivo na estrada",
        icon: <i className="bi bi-eye search-item-icon" aria-hidden="true" />,
        action: () => navigate('/frota/questionarios/olho-vivo'),
        show: selectedEnvironment === 'Frota' && canAba('Frota', 'olho-vivo')
      },
      {
        title: "Ocorrências",
        path: "Frota / Gestão de desempenho / Ocorrências",
        icon: <i className="bi bi-exclamation-triangle search-item-icon" aria-hidden="true" />,
        action: () => navigate('/frota/gestao-desempenho/ocorrencias'),
        show: selectedEnvironment === 'Frota' && canAba('Frota', 'gestao-desempenho-ocorrencias')
      },
      {
        title: "Critérios",
        path: "Frota / Gestão de desempenho / Critérios",
        icon: <i className="bi bi-list-check search-item-icon" aria-hidden="true" />,
        action: () => navigate('/frota/gestao-desempenho/criterios'),
        show: selectedEnvironment === 'Frota' && canAba('Frota', 'gestao-desempenho-criterios')
      },
      {
        title: "Parâmetros",
        path: "Frota / Gestão de desempenho / Parâmetros",
        icon: <i className="bi bi-sliders search-item-icon" aria-hidden="true" />,
        action: () => navigate('/frota/gestao-desempenho/parametros'),
        show: selectedEnvironment === 'Frota' && canAba('Frota', 'gestao-desempenho-parametros')
      },
      {
        title: "Usuários",
        path: "Frota / TccConex motoristas / Usuários",
        icon: <i className="bi bi-people search-item-icon" aria-hidden="true" />,
        action: () => navigate('/frota/tccconex-motoristas/usuarios'),
        show: selectedEnvironment === 'Frota' && canAba('Frota', 'tccconex-motoristas-usuarios')
      },
      {
        title: "Home Comercial",
        path: "Comercial / Home",
        icon: (
          <svg className="search-item-icon" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
          </svg>
        ),
        action: () => navigate('/comercial'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'home')
      },
      {
        title: "Clientes",
        path: "Comercial / Cadastros / Clientes",
        icon: <i className="bi bi-people search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/cadastros/clientes'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-clientes')
      },
      {
        title: "Tabela frete",
        path: "Comercial / Cadastros / Tabela frete",
        icon: <i className="bi bi-table search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/cadastros/tabela-frete'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-tabela-frete')
      },
      {
        title: "Generalidades",
        path: "Comercial / Cadastros / Generalidades",
        icon: <i className="bi bi-list-check search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/cadastros/generalidades'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-generalidades')
      },
      {
        title: "ICMS por UF",
        path: "Comercial / Cadastros / ICMS por UF",
        icon: <i className="bi bi-percent search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/cadastros/icms-ufs'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-icms-ufs')
      },
      {
        title: "Parâmetros",
        path: "Comercial / Cadastros / Parâmetros",
        icon: <i className="bi bi-sliders2 search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/parametros/prazos'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-parametros')
      },
      {
        title: "Personalizar",
        path: "Comercial / Personalizar",
        icon: <i className="bi bi-brush search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/parametros/logos'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-parametros')
      },
      {
        title: "Composição de produtos",
        path: "Comercial / Cadastros / Composição de produtos",
        icon: <i className="bi bi-box-seam search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/cadastros/produtos'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'cadastro-produtos')
      },
      {
        title: "Propostas comerciais",
        path: "Comercial / Propostas comerciais",
        icon: <i className="bi bi-file-earmark-text search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/propostas'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'propostas-comerciais')
      },
      {
        title: "Validação clientes",
        path: "Comercial / Validação clientes",
        icon: <i className="bi bi-person-check search-item-icon" aria-hidden="true" />,
        action: () => navigate('/comercial/validacao-clientes'),
        show: selectedEnvironment === 'Comercial' && canAba('Comercial', 'validacao-clientes')
      },
      {
        title: "Home Suprimentos",
        path: "Suprimentos / Home",
        icon: <i className="bi bi-box-seam search-item-icon" aria-hidden="true" />,
        action: () => navigate('/suprimentos'),
        show: selectedEnvironment === 'Suprimentos' && canAba('Suprimentos', 'home')
      },
      {
        title: "Chat",
        path: "CamiloIA / Chat",
        icon: <i className="bi bi-chat-dots search-item-icon" aria-hidden="true" />,
        action: () => navigate('/agente-camilo'),
        show: selectedEnvironment === AGENTE_CAMILO_ENVIRONMENT && canAba(AGENTE_CAMILO_ENVIRONMENT, 'home')
      },
    ];

    return list.filter(f => f.show);
  };

  const filteredPalette = getSystemFunctions().filter(f => 
    f.title.toLowerCase().includes(paletteQuery.toLowerCase()) ||
    f.path.toLowerCase().includes(paletteQuery.toLowerCase())
  );

  // Determine active route highlights
  const isRouteActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  const isChildRouteActive = (paths: string[]) => paths.some((path) => isRouteActive(path));

  const isParentNavActive = (childPaths: string[], submenuOpen = false) =>
    isChildRouteActive(childPaths) && (isSidebarCollapsed || !submenuOpen);

  const toggleIndGroup = (group: IndNavGroup) => {
    setIndOpenGroup((current) => (current === group ? null : group));
  };

  const FINANCEIRO_CASHFLOW_PATHS = [
    '/financeiro/reports',
    '/financeiro/balances',
    '/financeiro/adjustments',
    '/financeiro/billing',
  ];
  const IND_FINANCEIRO_PATHS = [
    '/indicadores/fluxo-de-caixa',
  ];
  const IND_LOGISTICA_PATHS = ['/indicadores/logistica/meta-faturamento'];
  const IND_RH_PATHS = ['/indicadores/rh/movimentacao'];
  const IND_SGQ_PATHS = ['/indicadores/gestao-qualidade/satisfacao-clientes'];
  const IND_FROTA_PATHS = ['/indicadores/frota/olho-vivo'];
  const FATURAMENTO_ENVIO_PATHS = ['/faturamento/protocolos'];
  const FATURAMENTO_CADASTROS_PATHS = ['/faturamento/cadastros/clientes'];
  const SUPRIMENTOS_ESTOQUES_PATHS = ['/suprimentos/controle-estoque', '/suprimentos/controle-uniformes'];
  const SUPRIMENTOS_CADASTROS_PATHS = ['/suprimentos/cadastros/consumidores', '/suprimentos/cadastros/medidas', '/suprimentos/cadastros/fornecedores'];
  const FROTA_QUESTIONARIOS_PATHS = ['/frota/questionarios/olho-vivo'];
  const FROTA_MOTORISTAS_PATHS = ['/frota/tccconex-motoristas/usuarios'];
  const FROTA_DESEMPENHO_PATHS = [
    '/frota/gestao-desempenho/ocorrencias',
    '/frota/gestao-desempenho/criterios',
    '/frota/gestao-desempenho/parametros',
  ];
  const COMERCIAL_CADASTROS_PATHS = [
    '/comercial/cadastros/clientes',
    '/comercial/cadastros/tabela-frete',
    '/comercial/cadastros/generalidades',
    '/comercial/cadastros/icms-ufs',
    '/comercial/cadastros/produtos',
    '/comercial/parametros/prazos',
  ];

  // Get Breadcrumb text based on active route and environment
  const getBreadcrumbText = () => {
    let env = selectedEnvironment || 'Geral';
    if (env === 'RH') {
      env = 'Recursos Humanos (RH)';
    }
    if (env === 'SGQ') {
      env = 'Gestão da Qualidade (SGQ)';
    }
    const path = location.pathname;

    if (path === '/') return `${env} / Painel Geral`;
    if (path.startsWith('/compras')) return `${env} / Home Compras`;
    if (path.startsWith('/suprimentos/controle-estoque')) return `${env} / Estoques / Controle papelaria`;
    if (path.startsWith('/suprimentos/controle-uniformes')) return `${env} / Estoques / Controle Uniformes`;
    if (path.startsWith('/suprimentos/cadastros/consumidores')) return `${env} / Cadastros / Cadastro consumidores`;
    if (path.startsWith('/suprimentos/cadastros/medidas')) return `${env} / Cadastros / Cadastro de medidas`;
    if (path.startsWith('/suprimentos/cadastros/fornecedores')) return `${env} / Cadastros / Cadastro fornecedores`;
    if (path.startsWith('/suprimentos')) return `${env} / Home`;
    if (path.startsWith('/rh/documentos')) return `${env} / Matriz`;
    if (path.startsWith('/rh/quadro-funcionarios')) return `${env} / Quadro de Funcionários`;
    if (path.startsWith('/rh/movimentacoes')) return `${env} / Movimentações`;
    if (path.startsWith('/rh')) return env;
    if (path.startsWith('/sgq/matriz/ecossistema')) return `${env} / Matriz de conhecimento / Ecossistema SGQ`;
    if (path.startsWith('/sgq/matriz')) return `${env} / Matriz de conhecimento / Documentos`;
    if (path.startsWith('/sgq/pesquisa-satisfacao')) return `${env} / Pesquisa de Satisfação`;
    if (path.startsWith('/sgq/sipoc/')) return `${env} / SIPOC / Lousa`;
    if (path.startsWith('/sgq/sipoc')) return `${env} / SIPOC`;
    const auditoriaAtual = SGQ_AUDITORIAS_MENU.find((item) => path.startsWith(item.path));
    if (auditoriaAtual) return `${env} / Auditorias / ${auditoriaAtual.label}`;
    if (path.startsWith('/sgq')) return env;
    if (path.startsWith('/logistica/configuracoes')) return `${env} / Configurações gerais`;
    if (path.startsWith('/logistica')) return env;
    if (path.startsWith('/frota/questionarios/olho-vivo')) return `${env} / Questionários / Olho vivo na estrada`;
    if (path.startsWith('/frota/tccconex-motoristas/usuarios')) return `${env} / TccConex motoristas / Usuários`;
    if (path.startsWith('/frota/gestao-desempenho/ocorrencias')) return `${env} / Gestão de desempenho / Ocorrências`;
    if (path.startsWith('/frota/gestao-desempenho/criterios')) return `${env} / Gestão de desempenho / Critérios`;
    if (path.startsWith('/frota/gestao-desempenho/parametros')) return `${env} / Gestão de desempenho / Parâmetros`;
    if (path.startsWith('/frota')) return env;
    if (path.startsWith('/comercial/cadastros/clientes')) return `${env} / Cadastros / Clientes`;
    if (path.startsWith('/comercial/cadastros/tabela-frete')) return `${env} / Cadastros / Tabela frete`;
    if (path.startsWith('/comercial/cadastros/generalidades')) return `${env} / Cadastros / Generalidades`;
    if (path.startsWith('/comercial/cadastros/icms-ufs')) return `${env} / Cadastros / ICMS por UF`;
    if (path.startsWith('/comercial/cadastros/produtos')) return `${env} / Cadastros / Composição de produtos`;
    if (path.startsWith('/comercial/parametros/logos')) return `${env} / Personalizar`;
    if (path.startsWith('/comercial/parametros/prazos') || path.startsWith('/comercial/parametros') || path.startsWith('/comercial/cadastros/parametros')) {
      return `${env} / Cadastros / Parâmetros`;
    }
    if (path.startsWith('/comercial/propostas')) return `${env} / Propostas comerciais`;
    if (path.startsWith('/comercial/validacao-clientes')) return `${env} / Validação clientes`;
    if (path.startsWith('/comercial')) return env;
    if (path.startsWith('/agente-camilo')) return env;
    if (path.startsWith('/marketing/calendario-editorial')) return `${env} / Calendário editorial`;
    if (path.startsWith('/marketing/campanhas')) return `${env} / Calendário editorial`;
    if (path.startsWith('/marketing')) return env;
    if (path.startsWith('/admin/camilo')) return `Administração / Camilo IA`;
    if (path.startsWith('/admin/usuarios')) return `Administração / Controle Geral`;
    if (path.startsWith('/admin')) return `Administração / Home`;
    if (path.startsWith('/relatorios')) return `${env} / Inclusão de Relatórios`;
    if (path.startsWith('/financeiro/home')) return `${env} / Dashboard Financeiro`;

    if (path.startsWith('/financeiro/reports')) return `${env} / Fluxo de Caixa / Inclusão de Relatórios`;
    if (path.startsWith('/financeiro/balances')) return `${env} / Fluxo de Caixa / Saldos Bancários`;
    if (path.startsWith('/financeiro/adjustments')) return `${env} / Fluxo de Caixa / Ajustes de Caixa`;
    if (path.startsWith('/financeiro/caixinha')) return `${env} / Caixinha`;
    if (path.startsWith('/financeiro/billing')) return `${env} / Fluxo de Caixa / Faturamento`;
    if (path.startsWith('/faturamento/cadastros/clientes')) return `${env} / Cadastros / Cadastro cliente`;
    if (path.startsWith('/faturamento/protocolos')) return `${env} / Envio de documentos / Envio NF Cliente`;
    if (path.startsWith('/faturamento/controle-nds')) return `${env} / Controle de NDs`;
    if (path.startsWith('/faturamento')) return `${env} / Home`;
    if (path.startsWith('/indicadores/logistica/meta-faturamento')) return `${env} / Logística / Meta de faturamento`;
    if (path.startsWith('/indicadores/rh/movimentacao')) return `${env} / Recursos Humanos / Movimentação de RH`;
    if (path.startsWith('/indicadores/gestao-qualidade/satisfacao-clientes')) return `${env} / Gestão da qualidade / Satisfação dos Clientes`;
    if (path.startsWith('/indicadores/frota/olho-vivo')) return `${env} / Frota / Olho vivo na estrada`;
    if (path.startsWith('/indicadores/fluxo-de-caixa')) return `${env} / Financeiro / Fluxo de Caixa`;
    if (path.startsWith('/indicadores')) return `${env} / Home Indicadores`;
    
    return `${env} / Principal`;
  };

  return (
    <div className="app-container" id="app-container" style={{ display: 'flex' }}>
      {/* Sidebar */}
      <aside className={`sidebar${isSidebarCollapsed ? ' collapsed' : ''}${selectedEnvironment === AGENTE_CAMILO_ENVIRONMENT ? ' is-hidden' : ''}`} id="sidebar">
        <div className="sidebar-brand" onClick={handleChangeEnv} title="Alterar ERP / Sair">
          {selectedEnvironment === 'Indicadores' ? (
            <>
              <img src={logoIndicadoresExpanded} alt="Transcamila Luft Logistics" className="brand-logo logo-expanded logo-indicadores" />
              <img src={logoIndicadoresCollapsed} alt="Transcamila" className="brand-logo logo-collapsed logo-indicadores" />
            </>
          ) : (
            <>
              <img src={logoExpanded} alt="TccConex Logo" className="brand-logo logo-expanded" />
              <img src={logoCollapsed} alt="TccConex Logo Fechado" className="brand-logo logo-collapsed" />
            </>
          )}
        </div>

        <div className="sidebar-context">
          <button
            type="button"
            className="sidebar-search"
            onClick={() => { setPaletteQuery(''); setIsPaletteOpen(true); }}
          >
            <i className="bi bi-search" aria-hidden="true" />
            <span>Pesquisar</span>
          </button>
        </div>
        
        <nav className="sidebar-nav">
          {/* General Home/Dashboard — oculto nos ambientes com home própria */}
          {selectedEnvironment !== 'Financeiro' && selectedEnvironment !== 'Indicadores' && selectedEnvironment !== 'Compras' && selectedEnvironment !== 'RH' && selectedEnvironment !== 'Faturamento' && selectedEnvironment !== 'SGQ' && selectedEnvironment !== 'Marketing' && selectedEnvironment !== 'Logística' && selectedEnvironment !== 'Frota' && selectedEnvironment !== 'Comercial' && selectedEnvironment !== 'Suprimentos' && selectedEnvironment !== AGENTE_CAMILO_ENVIRONMENT && !isAdminEnvironment(selectedEnvironment) && (
            <Link 
              to="/" 
              className={`nav-btn ${isRouteActive('/') ? 'active' : ''}`} 
              data-tooltip="Painel Geral"
            >
              <div className="nav-btn-left">
                <NavIcon name="house" />
                <span className="nav-text">Painel Geral</span>
              </div>
            </Link>
          )}

          {/* Admin Workspace Group */}
          {isAdminEnvironment(selectedEnvironment) && (
            <div id="sidebar-admin-group" style={{ width: '100%' }}>
              {/* Home Admin */}
              <Link
                to="/admin"
                className={`nav-btn ${location.pathname === '/admin' || location.pathname === '/admin/' ? 'active' : ''}`}
                data-tooltip="Home Admin"
              >
                <div className="nav-btn-left">
                  <NavIcon name="house" />
                  <span className="nav-text">Home Admin</span>
                </div>
              </Link>

              {/* Gerenciar Usuários */}
              <Link
                to="/admin/usuarios"
                className={`nav-btn ${isRouteActive('/admin/usuarios') ? 'active' : ''}`}
                data-tooltip="Usuários"
              >
                <div className="nav-btn-left">
                  <NavIcon name="people" />
                  <span className="nav-text">Usuários</span>
                </div>
              </Link>

              <Link
                to="/admin/camilo"
                className={`nav-btn ${isRouteActive('/admin/camilo') ? 'active' : ''}`}
                data-tooltip="Camilo IA"
              >
                <div className="nav-btn-left">
                  <NavIcon name="chat-dots" />
                  <span className="nav-text">Camilo IA</span>
                </div>
              </Link>

            </div>
          )}

          {/* Indicadores Workspace */}
          {selectedEnvironment === 'Indicadores' && (
            <div id="sidebar-indicadores-group" style={{ width: '100%' }}>
              <Link
                to="/indicadores"
                className={`nav-btn ${location.pathname === '/indicadores' || location.pathname === '/indicadores/' ? 'active' : ''}`}
                data-tooltip="Home Indicadores"
              >
                <div className="nav-btn-left">
                  <NavIcon name="house" />
                  <span className="nav-text">Home Indicadores</span>
                </div>
              </Link>

              {allowedIndicadores.has('fluxo-caixa') && (
              <div className={`nav-group-wrapper${indOpenGroup === 'financeiro' ? ' submenu-open' : ''}`} id="btn-menu-indicadores-financeiro">
                <button
                  type="button"
                  className={`nav-btn ${isParentNavActive(IND_FINANCEIRO_PATHS, indOpenGroup === 'financeiro') ? 'active-parent' : ''}`}
                  onClick={() => toggleIndGroup('financeiro')}
                >
                  <div className="nav-btn-left">
                    <NavIcon name="coin" />
                    <span className="nav-text">Financeiro</span>
                  </div>
                  <ChevronSubmenu open={indOpenGroup === 'financeiro'} />
                </button>

                <div
                  className="submenu-container"
                  style={{
                    display: isSidebarCollapsed ? undefined : 'block',
                    maxHeight: isSidebarCollapsed ? undefined : (indOpenGroup === 'financeiro' ? '80px' : '0px'),
                    overflow: 'hidden',
                    transition: 'max-height 0.25s ease',
                  }}
                >
                  <Link
                    to="/indicadores/fluxo-de-caixa"
                    className={`nav-btn sub-nav-btn ${isRouteActive('/indicadores/fluxo-de-caixa') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="arrow-down-up" sub />
                      <span className="nav-text">Fluxo de caixa</span>
                    </div>
                  </Link>
                </div>
              </div>
              )}

              {allowedIndicadores.has('meta-faturamento') && (
              <div className={`nav-group-wrapper${indOpenGroup === 'logistica' ? ' submenu-open' : ''}`} id="btn-menu-indicadores-logistica">
                <button
                  type="button"
                  className={`nav-btn ${isParentNavActive(IND_LOGISTICA_PATHS, indOpenGroup === 'logistica') ? 'active-parent' : ''}`}
                  onClick={() => toggleIndGroup('logistica')}
                >
                  <div className="nav-btn-left">
                    <NavIcon name="truck" />
                    <span className="nav-text">Logística</span>
                  </div>
                  <ChevronSubmenu open={indOpenGroup === 'logistica'} />
                </button>

                <div
                  className="submenu-container"
                  style={{
                    display: isSidebarCollapsed ? undefined : 'block',
                    maxHeight: isSidebarCollapsed ? undefined : (indOpenGroup === 'logistica' ? '80px' : '0px'),
                    overflow: 'hidden',
                    transition: 'max-height 0.25s ease',
                  }}
                >
                  <Link
                    to="/indicadores/logistica/meta-faturamento"
                    className={`nav-btn sub-nav-btn ${isRouteActive('/indicadores/logistica/meta-faturamento') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="graph-up-arrow" sub />
                      <span className="nav-text">Meta de faturamento</span>
                    </div>
                  </Link>
                </div>
              </div>
              )}

              {allowedIndicadores.has('movimentacao-rh') && (
              <div className={`nav-group-wrapper${indOpenGroup === 'rh' ? ' submenu-open' : ''}`} id="btn-menu-indicadores-rh">
                <button
                  type="button"
                  className={`nav-btn ${isParentNavActive(IND_RH_PATHS, indOpenGroup === 'rh') ? 'active-parent' : ''}`}
                  onClick={() => toggleIndGroup('rh')}
                >
                  <div className="nav-btn-left">
                    <NavIcon name="people" />
                    <span className="nav-text">Recursos Humanos</span>
                  </div>
                  <ChevronSubmenu open={indOpenGroup === 'rh'} />
                </button>

                <div
                  className="submenu-container"
                  style={{
                    display: isSidebarCollapsed ? undefined : 'block',
                    maxHeight: isSidebarCollapsed ? undefined : (indOpenGroup === 'rh' ? '80px' : '0px'),
                    overflow: 'hidden',
                    transition: 'max-height 0.25s ease',
                  }}
                >
                  <Link
                    to="/indicadores/rh/movimentacao"
                    className={`nav-btn sub-nav-btn ${isRouteActive('/indicadores/rh/movimentacao') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="arrow-left-right" sub />
                      <span className="nav-text">Movimentação de RH</span>
                    </div>
                  </Link>
                </div>
              </div>
              )}

              {allowedIndicadores.has('satisfacao-clientes') && (
              <div className={`nav-group-wrapper${indOpenGroup === 'sgq' ? ' submenu-open' : ''}`} id="btn-menu-indicadores-sgq">
                <button
                  type="button"
                  className={`nav-btn ${isParentNavActive(IND_SGQ_PATHS, indOpenGroup === 'sgq') ? 'active-parent' : ''}`}
                  onClick={() => toggleIndGroup('sgq')}
                >
                  <div className="nav-btn-left">
                    <NavIcon name="clipboard-check" />
                    <span className="nav-text">Gestão da qualidade</span>
                  </div>
                  <ChevronSubmenu open={indOpenGroup === 'sgq'} />
                </button>

                <div
                  className="submenu-container"
                  style={{
                    display: isSidebarCollapsed ? undefined : 'block',
                    maxHeight: isSidebarCollapsed ? undefined : (indOpenGroup === 'sgq' ? '80px' : '0px'),
                    overflow: 'hidden',
                    transition: 'max-height 0.25s ease',
                  }}
                >
                  <Link
                    to="/indicadores/gestao-qualidade/satisfacao-clientes"
                    className={`nav-btn sub-nav-btn ${isRouteActive('/indicadores/gestao-qualidade/satisfacao-clientes') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="star" sub />
                      <span className="nav-text">Satisfação dos Clientes</span>
                    </div>
                  </Link>
                </div>
              </div>
              )}

              {allowedIndicadores.has('olho-vivo') && (
              <div className={`nav-group-wrapper${indOpenGroup === 'frota' ? ' submenu-open' : ''}`} id="btn-menu-indicadores-frota">
                <button
                  type="button"
                  className={`nav-btn ${isParentNavActive(IND_FROTA_PATHS, indOpenGroup === 'frota') ? 'active-parent' : ''}`}
                  onClick={() => toggleIndGroup('frota')}
                >
                  <div className="nav-btn-left">
                    <NavIcon name="truck" />
                    <span className="nav-text">Frota</span>
                  </div>
                  <ChevronSubmenu open={indOpenGroup === 'frota'} />
                </button>

                <div
                  className="submenu-container"
                  style={{
                    display: isSidebarCollapsed ? undefined : 'block',
                    maxHeight: isSidebarCollapsed ? undefined : (indOpenGroup === 'frota' ? '80px' : '0px'),
                    overflow: 'hidden',
                    transition: 'max-height 0.25s ease',
                  }}
                >
                  {allowedIndicadores.has('olho-vivo') && (
                  <Link
                    to="/indicadores/frota/olho-vivo"
                    className={`nav-btn sub-nav-btn ${isRouteActive('/indicadores/frota/olho-vivo') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="eye" sub />
                      <span className="nav-text">Olho vivo na estrada</span>
                    </div>
                  </Link>
                  )}
                </div>
              </div>
              )}
            </div>
          )}

          {/* Financeiro Workspace Group */}
          {selectedEnvironment === 'Financeiro' && (
            <div id="sidebar-financeiro-group" style={{ width: '100%' }}>
              {canAba('Financeiro', 'home') && (
              <Link 
                to="/financeiro/home" 
                className={`nav-btn ${isRouteActive('/financeiro/home') ? 'active' : ''}`} 
                data-tooltip="Home Financeiro"
              >
                <div className="nav-btn-left">
                  <NavIcon name="house" />
                  <span className="nav-text">Home Financeiro</span>
                </div>
              </Link>
              )}

              {canAba('Financeiro', 'calendario') && (
              <Link
                to="/financeiro/calendar"
                className={`nav-btn ${isRouteActive('/financeiro/calendar') ? 'active' : ''}`}
                data-tooltip="Calendário"
              >
                <div className="nav-btn-left">
                  <NavIcon name="calendar3" />
                  <span className="nav-text">Calendário</span>
                </div>
              </Link>
              )}

              {(canAba('Financeiro', 'inclusao-relatorios') || canAba('Financeiro', 'saldos-bancarios') || canAba('Financeiro', 'ajustes-caixa') || canAba('Financeiro', 'faturamento')) && (
              <div className={`nav-group-wrapper${isCashflowSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-financeiro-cashflow">
                <button 
                  type="button" 
                  className={`nav-btn ${isParentNavActive(FINANCEIRO_CASHFLOW_PATHS, isCashflowSubmenuOpen) ? 'active-parent' : ''}`}
                  onClick={() => setIsCashflowSubmenuOpen(!isCashflowSubmenuOpen)}
                >
                  <div className="nav-btn-left">
                    <NavIcon name="arrow-down-up" />
                    <span className="nav-text">Fluxo de caixa</span>
                  </div>
                  <ChevronSubmenu open={isCashflowSubmenuOpen} />
                </button>
                
                <div 
                  className="submenu-container" 
                  style={{ 
                    display: isSidebarCollapsed ? undefined : 'block',
                    maxHeight: isSidebarCollapsed ? undefined : (isCashflowSubmenuOpen ? '200px' : '0px'), 
                    overflow: 'hidden', 
                    transition: 'max-height 0.25s ease' 
                  }}
                >
                  {canAba('Financeiro', 'inclusao-relatorios') && (
                  <Link 
                    to="/financeiro/reports" 
                    className={`nav-btn sub-nav-btn ${isRouteActive('/financeiro/reports') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="file-earmark-arrow-down" sub />
                      <span className="nav-text">Inclusão de Relatórios</span>
                    </div>
                  </Link>
                  )}
                  {canAba('Financeiro', 'saldos-bancarios') && (
                  <Link 
                    to="/financeiro/balances" 
                    className={`nav-btn sub-nav-btn ${isRouteActive('/financeiro/balances') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="bank" sub />
                      <span className="nav-text">Saldos Bancários</span>
                    </div>
                  </Link>
                  )}
                  {canAba('Financeiro', 'ajustes-caixa') && (
                  <Link 
                    to="/financeiro/adjustments" 
                    className={`nav-btn sub-nav-btn ${isRouteActive('/financeiro/adjustments') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="sliders" sub />
                      <span className="nav-text">Ajustes de caixa</span>
                    </div>
                  </Link>
                  )}
                  {canAba('Financeiro', 'faturamento') && (
                  <Link 
                    to="/financeiro/billing" 
                    className={`nav-btn sub-nav-btn ${isRouteActive('/financeiro/billing') ? 'active' : ''}`}
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="receipt" sub />
                      <span className="nav-text">Faturamento</span>
                    </div>
                  </Link>
                  )}
                </div>
              </div>
              )}

              {canAba('Financeiro', 'caixinha') && (
              <Link
                to="/financeiro/caixinha"
                className={`nav-btn ${isRouteActive('/financeiro/caixinha') ? 'active' : ''}`}
                data-tooltip="Caixinha"
              >
                <div className="nav-btn-left">
                  <NavIcon name="cash-stack" />
                  <span className="nav-text">Caixinha</span>
                </div>
              </Link>
              )}

              </div>
            )}

            {selectedEnvironment === 'Faturamento' && (
              <div id="sidebar-faturamento-group" style={{ width: '100%' }}>
                {canAba('Faturamento', 'home') && (
                <Link
                  to="/faturamento"
                  className={`nav-btn ${location.pathname === '/faturamento' || location.pathname === '/faturamento/' ? 'active' : ''}`}
                  data-tooltip="Home Faturamento"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home Faturamento</span>
                  </div>
                </Link>
                )}

                {canAba('Faturamento', 'envio-nf-cliente') && (
                <div className={`nav-group-wrapper${isEnvioDocumentosSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-faturamento-envio-documentos">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(FATURAMENTO_ENVIO_PATHS, isEnvioDocumentosSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsEnvioDocumentosSubmenuOpen(!isEnvioDocumentosSubmenuOpen)}
                    data-tooltip="Envio de documentos"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="folder2-open" />
                      <span className="nav-text">Envio de documentos</span>
                    </div>
                    <ChevronSubmenu open={isEnvioDocumentosSubmenuOpen} />
                  </button>

                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isEnvioDocumentosSubmenuOpen ? '80px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    <Link
                      to="/faturamento/protocolos"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/faturamento/protocolos') ? 'active' : ''}`}
                      data-tooltip="Envio NF Cliente"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="file-earmark-text" sub />
                        <span className="nav-text">Envio NF Cliente</span>
                      </div>
                    </Link>
                  </div>
                </div>
                )}

                {canAba('Faturamento', 'cadastro-clientes') && (
                <div className={`nav-group-wrapper${isCadastrosFaturamentoSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-faturamento-cadastros">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(FATURAMENTO_CADASTROS_PATHS, isCadastrosFaturamentoSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsCadastrosFaturamentoSubmenuOpen(!isCadastrosFaturamentoSubmenuOpen)}
                    data-tooltip="Cadastros"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="journal-text" />
                      <span className="nav-text">Cadastros</span>
                    </div>
                    <ChevronSubmenu open={isCadastrosFaturamentoSubmenuOpen} />
                  </button>

                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isCadastrosFaturamentoSubmenuOpen ? '80px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    <Link
                      to="/faturamento/cadastros/clientes"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/faturamento/cadastros/clientes') ? 'active' : ''}`}
                      data-tooltip="Cadastro cliente"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="people" sub />
                        <span className="nav-text">Cadastro cliente</span>
                      </div>
                    </Link>
                  </div>
                </div>
                )}

                {canAba('Faturamento', 'controle-nds') && (
                <Link
                  to="/faturamento/controle-nds"
                  className={`nav-btn ${isRouteActive('/faturamento/controle-nds') ? 'active' : ''}`}
                  data-tooltip="Controle de NDs"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="receipt" />
                    <span className="nav-text">Controle de NDs</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {/* Compras Workspace Group */}
            {selectedEnvironment === 'Compras' && (
              <div id="sidebar-compras-group" style={{ width: '100%' }}>
                {canAba('Compras', 'home') && (
                <Link 
                  to="/compras" 
                  className={`nav-btn ${location.pathname === '/compras' ? 'active' : ''}`} 
                  data-tooltip="Home Compras"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home Compras</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {selectedEnvironment === 'RH' && (
              <div id="sidebar-rh-group" style={{ width: '100%' }}>
                {canAba('RH', 'home') && (
                <Link 
                  to="/rh" 
                  className={`nav-btn ${location.pathname === '/rh' || location.pathname === '/rh/' ? 'active' : ''}`} 
                  data-tooltip="Home RH"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home RH</span>
                  </div>
                </Link>
                )}
                {canAba('RH', 'movimentacoes') && (
                <Link
                  to="/rh/movimentacoes"
                  className={`nav-btn ${isRouteActive('/rh/movimentacoes') ? 'active' : ''}`}
                  data-tooltip="Movimentações"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="arrow-left-right" />
                    <span className="nav-text">Movimentações</span>
                  </div>
                </Link>
                )}
                {canAba('RH', 'quadro-funcionarios') && (
                <Link
                  to="/rh/quadro-funcionarios"
                  className={`nav-btn ${isRouteActive('/rh/quadro-funcionarios') ? 'active' : ''}`}
                  data-tooltip="Quadro de Funcionários"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="people" />
                    <span className="nav-text">Quadro de Funcionários</span>
                  </div>
                </Link>
                )}
                {canAba('RH', 'documentos') && (
                <Link
                  to="/rh/documentos"
                  className={`nav-btn ${isRouteActive('/rh/documentos') ? 'active' : ''}`}
                  data-tooltip="Matriz"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="file-earmark-text" />
                    <span className="nav-text">Matriz</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {selectedEnvironment === 'SGQ' && (
              <div id="sidebar-sgq-group" style={{ width: '100%' }}>
                {canAba('SGQ', 'home') && (
                <Link
                  to="/sgq"
                  className={`nav-btn ${location.pathname === '/sgq' || location.pathname === '/sgq/' ? 'active' : ''}`}
                  data-tooltip="Home SGQ"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home SGQ</span>
                  </div>
                </Link>
                )}
                {canAba('SGQ', 'pesquisa-satisfacao') && (
                <Link
                  to="/sgq/pesquisa-satisfacao"
                  className={`nav-btn ${isRouteActive('/sgq/pesquisa-satisfacao') ? 'active' : ''}`}
                  data-tooltip="Pesquisa de satisfação"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="clipboard-check" />
                    <span className="nav-text">Pesquisa de satisfação</span>
                  </div>
                </Link>
                )}
                {(canAba('SGQ', 'matriz') || canAba('SGQ', 'matriz-ecossistema')) && (
                <div className={`nav-group-wrapper${isMatrizSgqSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-sgq-matriz">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(['/sgq/matriz/documentos', '/sgq/matriz/ecossistema'], isMatrizSgqSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsMatrizSgqSubmenuOpen(!isMatrizSgqSubmenuOpen)}
                    data-tooltip="Matriz de conhecimento"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="diagram-3" />
                      <span className="nav-text">Matriz de conhecimento</span>
                    </div>
                    <ChevronSubmenu open={isMatrizSgqSubmenuOpen} />
                  </button>
                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isMatrizSgqSubmenuOpen ? '140px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    {canAba('SGQ', 'matriz') && (
                    <Link
                      to="/sgq/matriz/documentos"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/sgq/matriz/documentos') ? 'active' : ''}`}
                      data-tooltip="Documentos"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="file-earmark-text" sub />
                        <span className="nav-text">Documentos</span>
                      </div>
                    </Link>
                    )}
                    {canAba('SGQ', 'matriz-ecossistema') && (
                    <Link
                      to="/sgq/matriz/ecossistema"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/sgq/matriz/ecossistema') ? 'active' : ''}`}
                      data-tooltip="Ecossistema SGQ"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="share" sub />
                        <span className="nav-text">Ecossistema SGQ</span>
                      </div>
                    </Link>
                    )}
                  </div>
                </div>
                )}
                {SGQ_AUDITORIAS_MENU.some((item) => canAba('SGQ', item.key)) && (
                <div className={`nav-group-wrapper${isAuditoriasSgqSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-sgq-auditorias">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(SGQ_AUDITORIAS_PATHS, isAuditoriasSgqSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsAuditoriasSgqSubmenuOpen(!isAuditoriasSgqSubmenuOpen)}
                    data-tooltip="Auditorias"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="clipboard2-check" />
                      <span className="nav-text">Auditorias</span>
                    </div>
                    <ChevronSubmenu open={isAuditoriasSgqSubmenuOpen} />
                  </button>
                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isAuditoriasSgqSubmenuOpen ? '400px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    {SGQ_AUDITORIAS_MENU.map((item) => canAba('SGQ', item.key) && (
                      <Link
                        key={item.key}
                        to={item.path}
                        className={`nav-btn sub-nav-btn ${isRouteActive(item.path) ? 'active' : ''}`}
                        data-tooltip={item.label}
                      >
                        <div className="nav-btn-left">
                          <NavIcon name={SGQ_AUDITORIAS_ICONS[item.key]} sub />
                          <span className="nav-text">{item.label}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
                )}
                {canAba('SGQ', 'sipoc') && (
                <Link
                  to="/sgq/sipoc"
                  className={`nav-btn ${isRouteActive('/sgq/sipoc') ? 'active' : ''}`}
                  data-tooltip="SIPOC"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="diagram-2" />
                    <span className="nav-text">SIPOC</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {selectedEnvironment === 'Marketing' && (
              <div id="sidebar-marketing-group" style={{ width: '100%' }}>
                {canAba('Marketing', 'home') && (
                <Link
                  to="/marketing"
                  className={`nav-btn ${location.pathname === '/marketing' || location.pathname === '/marketing/' ? 'active' : ''}`}
                  data-tooltip="Home Marketing"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home Marketing</span>
                  </div>
                </Link>
                )}
                {canAba('Marketing', 'calendario-editorial') && (
                <Link
                  to="/marketing/calendario-editorial"
                  className={`nav-btn ${isRouteActive('/marketing/calendario-editorial') ? 'active' : ''}`}
                  data-tooltip="Calendário editorial"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="calendar3" />
                    <span className="nav-text">Calendário editorial</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {selectedEnvironment === 'Logística' && (
              <div id="sidebar-logistica-group" style={{ width: '100%' }}>
                {canAba('Logística', 'home') && (
                <Link
                  to="/logistica"
                  className={`nav-btn ${location.pathname === '/logistica' || location.pathname === '/logistica/' ? 'active' : ''}`}
                  data-tooltip="Home Logística"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home Logística</span>
                  </div>
                </Link>
                )}
                {canAba('Logística', 'configuracoes') && (
                <Link
                  to="/logistica/configuracoes"
                  className={`nav-btn ${isRouteActive('/logistica/configuracoes') ? 'active' : ''}`}
                  data-tooltip="Configurações gerais"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="gear" />
                    <span className="nav-text">Configurações gerais</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {selectedEnvironment === 'Frota' && (
              <div id="sidebar-frota-group" style={{ width: '100%' }}>
                {canAba('Frota', 'home') && (
                <Link
                  to="/frota"
                  className={`nav-btn ${location.pathname === '/frota' || location.pathname === '/frota/' ? 'active' : ''}`}
                  data-tooltip="Home Frota"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home Frota</span>
                  </div>
                </Link>
                )}
                {canAba('Frota', 'olho-vivo') && (
                <div className={`nav-group-wrapper${isQuestionariosFrotaSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-frota-questionarios">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(FROTA_QUESTIONARIOS_PATHS, isQuestionariosFrotaSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsQuestionariosFrotaSubmenuOpen(!isQuestionariosFrotaSubmenuOpen)}
                    data-tooltip="Questionários"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="clipboard2" />
                      <span className="nav-text">Questionários</span>
                    </div>
                    <ChevronSubmenu open={isQuestionariosFrotaSubmenuOpen} />
                  </button>

                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isQuestionariosFrotaSubmenuOpen ? '80px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    <Link
                      to="/frota/questionarios/olho-vivo"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/frota/questionarios/olho-vivo') ? 'active' : ''}`}
                      data-tooltip="Olho vivo na estrada"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="eye" sub />
                        <span className="nav-text">Olho vivo na estrada</span>
                      </div>
                    </Link>
                  </div>
                </div>
                )}
                {(canAba('Frota', 'gestao-desempenho-ocorrencias') || canAba('Frota', 'gestao-desempenho-criterios') || canAba('Frota', 'gestao-desempenho-parametros')) && (
                <div className={`nav-group-wrapper${isDesempenhoFrotaSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-frota-desempenho">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(FROTA_DESEMPENHO_PATHS, isDesempenhoFrotaSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsDesempenhoFrotaSubmenuOpen(!isDesempenhoFrotaSubmenuOpen)}
                    data-tooltip="Gestão de desempenho"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="speedometer2" />
                      <span className="nav-text">Gestão de desempenho</span>
                    </div>
                    <ChevronSubmenu open={isDesempenhoFrotaSubmenuOpen} />
                  </button>

                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isDesempenhoFrotaSubmenuOpen ? '200px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    {canAba('Frota', 'gestao-desempenho-ocorrencias') && (
                    <Link
                      to="/frota/gestao-desempenho/ocorrencias"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/frota/gestao-desempenho/ocorrencias') ? 'active' : ''}`}
                      data-tooltip="Ocorrências"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="exclamation-triangle" sub />
                        <span className="nav-text">Ocorrências</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Frota', 'gestao-desempenho-criterios') && (
                    <Link
                      to="/frota/gestao-desempenho/criterios"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/frota/gestao-desempenho/criterios') ? 'active' : ''}`}
                      data-tooltip="Critérios"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="list-check" sub />
                        <span className="nav-text">Critérios</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Frota', 'gestao-desempenho-parametros') && (
                    <Link
                      to="/frota/gestao-desempenho/parametros"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/frota/gestao-desempenho/parametros') ? 'active' : ''}`}
                      data-tooltip="Parâmetros"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="sliders" sub />
                        <span className="nav-text">Parâmetros</span>
                      </div>
                    </Link>
                    )}
                  </div>
                </div>
                )}
                {canAba('Frota', 'tccconex-motoristas-usuarios') && (
                <div className={`nav-group-wrapper${isMotoristasFrotaSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-frota-motoristas">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(FROTA_MOTORISTAS_PATHS, isMotoristasFrotaSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsMotoristasFrotaSubmenuOpen(!isMotoristasFrotaSubmenuOpen)}
                    data-tooltip="TccConex motoristas"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="truck" />
                      <span className="nav-text">TccConex motoristas</span>
                    </div>
                    <ChevronSubmenu open={isMotoristasFrotaSubmenuOpen} />
                  </button>

                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isMotoristasFrotaSubmenuOpen ? '80px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    <Link
                      to="/frota/tccconex-motoristas/usuarios"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/frota/tccconex-motoristas/usuarios') ? 'active' : ''}`}
                      data-tooltip="Usuários"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="people" sub />
                        <span className="nav-text">Usuários</span>
                      </div>
                    </Link>
                  </div>
                </div>
                )}
              </div>
            )}

            {selectedEnvironment === 'Comercial' && (
              <div id="sidebar-comercial-group" style={{ width: '100%' }}>
                {canAba('Comercial', 'home') && (
                <Link
                  to="/comercial"
                  className={`nav-btn ${location.pathname === '/comercial' || location.pathname === '/comercial/' ? 'active' : ''}`}
                  data-tooltip="Home Comercial"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="briefcase" />
                    <span className="nav-text">Home Comercial</span>
                  </div>
                </Link>
                )}
                {canAba('Comercial', 'propostas-comerciais') && (
                <Link
                  to="/comercial/propostas"
                  className={`nav-btn ${isRouteActive('/comercial/propostas') ? 'active' : ''}`}
                  data-tooltip="Propostas comerciais"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="file-earmark-text" />
                    <span className="nav-text">Propostas comerciais</span>
                  </div>
                </Link>
                )}
                {canAba('Comercial', 'validacao-clientes') && (
                <Link
                  to="/comercial/validacao-clientes"
                  className={`nav-btn ${isRouteActive('/comercial/validacao-clientes') ? 'active' : ''}`}
                  data-tooltip="Validação clientes"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="person-check" />
                    <span className="nav-text">Validação clientes</span>
                  </div>
                </Link>
                )}
                {(canAba('Comercial', 'cadastro-clientes') || canAba('Comercial', 'cadastro-tabela-frete') || canAba('Comercial', 'cadastro-generalidades') || canAba('Comercial', 'cadastro-icms-ufs') || canAba('Comercial', 'cadastro-produtos') || canAba('Comercial', 'cadastro-parametros')) && (
                <div className={`nav-group-wrapper${isCadastrosComercialSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-comercial-cadastros">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(COMERCIAL_CADASTROS_PATHS, isCadastrosComercialSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsCadastrosComercialSubmenuOpen(!isCadastrosComercialSubmenuOpen)}
                    data-tooltip="Cadastros"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="journal-text" />
                      <span className="nav-text">Cadastros</span>
                    </div>
                    <ChevronSubmenu open={isCadastrosComercialSubmenuOpen} />
                  </button>
                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isCadastrosComercialSubmenuOpen ? '360px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    {canAba('Comercial', 'cadastro-clientes') && (
                    <Link
                      to="/comercial/cadastros/clientes"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/comercial/cadastros/clientes') ? 'active' : ''}`}
                      data-tooltip="Clientes"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="people" sub />
                        <span className="nav-text">Clientes</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Comercial', 'cadastro-tabela-frete') && (
                    <Link
                      to="/comercial/cadastros/tabela-frete"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/comercial/cadastros/tabela-frete') ? 'active' : ''}`}
                      data-tooltip="Tabela frete"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="table" sub />
                        <span className="nav-text">Tabela frete</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Comercial', 'cadastro-generalidades') && (
                    <Link
                      to="/comercial/cadastros/generalidades"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/comercial/cadastros/generalidades') ? 'active' : ''}`}
                      data-tooltip="Generalidades"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="list-check" sub />
                        <span className="nav-text">Generalidades</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Comercial', 'cadastro-icms-ufs') && (
                    <Link
                      to="/comercial/cadastros/icms-ufs"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/comercial/cadastros/icms-ufs') ? 'active' : ''}`}
                      data-tooltip="ICMS por UF"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="percent" sub />
                        <span className="nav-text">ICMS por UF</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Comercial', 'cadastro-produtos') && (
                    <Link
                      to="/comercial/cadastros/produtos"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/comercial/cadastros/produtos') ? 'active' : ''}`}
                      data-tooltip="Composição de produtos"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="box-seam" sub />
                        <span className="nav-text">Composição de produtos</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Comercial', 'cadastro-parametros') && (
                    <Link
                      to="/comercial/parametros/prazos"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/comercial/parametros/prazos') ? 'active' : ''}`}
                      data-tooltip="Parâmetros"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="sliders2" sub />
                        <span className="nav-text">Parâmetros</span>
                      </div>
                    </Link>
                    )}
                  </div>
                </div>
                )}
                {canAba('Comercial', 'cadastro-parametros') && (
                <Link
                  to="/comercial/parametros/logos"
                  className={`nav-btn ${isRouteActive('/comercial/parametros/logos') ? 'active' : ''}`}
                  data-tooltip="Personalizar"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="brush" />
                    <span className="nav-text">Personalizar</span>
                  </div>
                </Link>
                )}
              </div>
            )}

            {selectedEnvironment === 'Suprimentos' && (
              <div id="sidebar-suprimentos-group" style={{ width: '100%' }}>
                {canAba('Suprimentos', 'home') && (
                <Link
                  to="/suprimentos"
                  className={`nav-btn ${location.pathname === '/suprimentos' || location.pathname === '/suprimentos/' ? 'active' : ''}`}
                  data-tooltip="Home Suprimentos"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="house" />
                    <span className="nav-text">Home Suprimentos</span>
                  </div>
                </Link>
                )}
                {(canAba('Suprimentos', 'controle-estoque') || canAba('Suprimentos', 'controle-uniformes')) && (
                <div className={`nav-group-wrapper${isEstoquesSuprimentosSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-suprimentos-estoques">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(SUPRIMENTOS_ESTOQUES_PATHS, isEstoquesSuprimentosSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsEstoquesSuprimentosSubmenuOpen(!isEstoquesSuprimentosSubmenuOpen)}
                    data-tooltip="Estoques"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="box-seam" />
                      <span className="nav-text">Estoques</span>
                    </div>
                    <ChevronSubmenu open={isEstoquesSuprimentosSubmenuOpen} />
                  </button>
                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isEstoquesSuprimentosSubmenuOpen ? '160px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    {canAba('Suprimentos', 'controle-estoque') && (
                    <Link
                      to="/suprimentos/controle-estoque"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/suprimentos/controle-estoque') ? 'active' : ''}`}
                      data-tooltip="Controle papelaria"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="box" sub />
                        <span className="nav-text">Controle papelaria</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Suprimentos', 'controle-uniformes') && (
                    <Link
                      to="/suprimentos/controle-uniformes"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/suprimentos/controle-uniformes') ? 'active' : ''}`}
                      data-tooltip="Controle Uniformes"
                    >
                      <div className="nav-btn-left">
                        <UniformeIcon className="nav-icon nav-icon-sub" />
                        <span className="nav-text">Controle Uniformes</span>
                      </div>
                    </Link>
                    )}
                  </div>
                </div>
                )}
                {(canAba('Suprimentos', 'cadastro-consumidores') || canAba('Suprimentos', 'cadastro-medidas') || canAba('Suprimentos', 'cadastro-fornecedores')) && (
                <div className={`nav-group-wrapper${isCadastrosSuprimentosSubmenuOpen ? ' submenu-open' : ''}`} id="btn-menu-suprimentos-cadastros">
                  <button
                    type="button"
                    className={`nav-btn ${isParentNavActive(SUPRIMENTOS_CADASTROS_PATHS, isCadastrosSuprimentosSubmenuOpen) ? 'active-parent' : ''}`}
                    onClick={() => setIsCadastrosSuprimentosSubmenuOpen(!isCadastrosSuprimentosSubmenuOpen)}
                    data-tooltip="Cadastros"
                  >
                    <div className="nav-btn-left">
                      <NavIcon name="journal-text" />
                      <span className="nav-text">Cadastros</span>
                    </div>
                    <ChevronSubmenu open={isCadastrosSuprimentosSubmenuOpen} />
                  </button>
                  <div
                    className="submenu-container"
                    style={{
                      display: isSidebarCollapsed ? undefined : 'block',
                      maxHeight: isSidebarCollapsed ? undefined : (isCadastrosSuprimentosSubmenuOpen ? '200px' : '0px'),
                      overflow: 'hidden',
                      transition: 'max-height 0.25s ease',
                    }}
                  >
                    {canAba('Suprimentos', 'cadastro-consumidores') && (
                    <Link
                      to="/suprimentos/cadastros/consumidores"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/suprimentos/cadastros/consumidores') ? 'active' : ''}`}
                      data-tooltip="Cadastro consumidores"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="people" sub />
                        <span className="nav-text">Cadastro consumidores</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Suprimentos', 'cadastro-medidas') && (
                    <Link
                      to="/suprimentos/cadastros/medidas"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/suprimentos/cadastros/medidas') ? 'active' : ''}`}
                      data-tooltip="Cadastro de medidas"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="rulers" sub />
                        <span className="nav-text">Cadastro de medidas</span>
                      </div>
                    </Link>
                    )}
                    {canAba('Suprimentos', 'cadastro-fornecedores') && (
                    <Link
                      to="/suprimentos/cadastros/fornecedores"
                      className={`nav-btn sub-nav-btn ${isRouteActive('/suprimentos/cadastros/fornecedores') ? 'active' : ''}`}
                      data-tooltip="Cadastro fornecedores"
                    >
                      <div className="nav-btn-left">
                        <NavIcon name="shop" sub />
                        <span className="nav-text">Cadastro fornecedores</span>
                      </div>
                    </Link>
                    )}
                  </div>
                </div>
                )}
              </div>
            )}

            {selectedEnvironment === AGENTE_CAMILO_ENVIRONMENT && (
              <div id="sidebar-agente-camilo-group" style={{ width: '100%' }}>
                {canAba(AGENTE_CAMILO_ENVIRONMENT, 'home') && (
                <Link
                  to="/agente-camilo"
                  className={`nav-btn ${location.pathname === '/agente-camilo' || location.pathname === '/agente-camilo/' ? 'active' : ''}`}
                  data-tooltip="Chat"
                >
                  <div className="nav-btn-left">
                    <NavIcon name="chat-dots" />
                    <span className="nav-text">Chat</span>
                  </div>
                </Link>
                )}
              </div>
            )}
          </nav>
      </aside>

      {/* Main Wrapper */}
      <div className="main-wrapper">
        <header className="app-header">
          <div className="header-breadcrumb" id="header-breadcrumb" style={{ cursor: 'pointer' }} onClick={() => { setPaletteQuery(''); setIsPaletteOpen(true); }}>
            <span id="breadcrumb-text">{getBreadcrumbText()}</span>
            <svg className="breadcrumb-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginLeft: '2px' }}>
              <circle cx="11" cy="11" r="8"></circle>
              <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
            </svg>
          </div>
          <div className="header-right">
            {showSessionFilial && (
              <div className="header-filial" title="Filial da sessão">
                <i className="bi bi-building" aria-hidden="true" />
                <span>{selectedFilial}</span>
              </div>
            )}
            <NotificacoesBell />
            {ambientesDoUsuario.length > 1 && selectedEnvironment && (
              <div className={`header-ambiente${isAmbienteOpen ? ' is-open' : ''}`}>
                <button
                  type="button"
                  className="header-ambiente-btn"
                  aria-haspopup="listbox"
                  aria-expanded={isAmbienteOpen}
                  onClick={() => {
                    setIsUserDropdownOpen(false);
                    setAmbienteComFilial(null);
                    setIsAmbienteOpen((aberto) => !aberto);
                  }}
                >
                  <span>{rotuloAmbiente(selectedEnvironment)}</span>
                  <i className="bi bi-chevron-down" aria-hidden="true" />
                </button>
                {isAmbienteOpen && (
                  <div className="header-ambiente-menus">
                    {ambienteComFilial && (
                      <div className="header-ambiente-filiais" style={{ top: filialMenuTopo }} role="listbox" aria-label="Filiais">
                        {filiaisDoAmbiente(ambienteComFilial).map((filial) => (
                          <button
                            key={filial}
                            type="button"
                            role="option"
                            aria-selected={ambienteComFilial === selectedEnvironment && filial === selectedFilial}
                            className={`header-ambiente-item${ambienteComFilial === selectedEnvironment && filial === selectedFilial ? ' is-atual' : ''}`}
                            onClick={() => trocarAmbiente(ambienteComFilial, filial)}
                          >
                            {filial}
                          </button>
                        ))}
                      </div>
                    )}
                    <div className="header-ambiente-lista" role="listbox" aria-label="Ambientes">
                      {ambientesDoUsuario.map((env) => {
                        const pedeFilial = environmentRequiresFilial(env) && filiaisDoAmbiente(env).length > 0;
                        return (
                          <button
                            key={env}
                            type="button"
                            role="option"
                            aria-selected={env === selectedEnvironment}
                            aria-expanded={pedeFilial ? ambienteComFilial === env : undefined}
                            className={`header-ambiente-item${env === selectedEnvironment ? ' is-atual' : ''}${ambienteComFilial === env ? ' is-open' : ''}`}
                            onMouseEnter={(event) => mostrarFiliais(env, event.currentTarget)}
                            onClick={(event) => {
                              if (pedeFilial) mostrarFiliais(env, event.currentTarget);
                              else trocarAmbiente(env);
                            }}
                          >
                            {pedeFilial && <i className="bi bi-chevron-left" aria-hidden="true" />}
                            <span>{rotuloAmbiente(env)}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}
          <div 
            className="header-user" 
            id="btn-header-user" 
            onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
          >
            <UserAvatar
              name={user?.name ?? 'Usuário'}
              photo={user?.googlePicture}
              size="sm"
              className="header-user-avatar"
            />
            <div className="user-info">
              <span className="user-name" id="user-display-name">{user?.name}</span>
              <span className="user-role" id="user-display-role">{user?.roleId === '1' ? 'Administrador' : 'Operador'}</span>
            </div>
            
            {/* User Dropdown Menu */}
            <div className={`user-dropdown ${isUserDropdownOpen ? 'show' : ''}`} id="user-dropdown">
              <div className="dropdown-item" id="btn-dropdown-env" onClick={handleChangeEnv}>
                <i className="bi bi-box dropdown-item-icon" aria-hidden="true" />
                <span>Alterar módulo</span>
              </div>
              <div className="dropdown-item" id="btn-dropdown-logout" onClick={logout}>
                <i className="bi bi-box-arrow-right dropdown-item-icon" aria-hidden="true" />
                <span>Logout</span>
              </div>
            </div>
          </div>
          </div>
        </header>
        
        {/* Main Content Area */}
        <main className="content">
          <Outlet />
        </main>
      </div>

      {/* MODAL DE BUSCA COMANDO PALETTE (BUSCA RÁPIDA) */}
      {isPaletteOpen && (
        <div 
          className="search-backdrop" 
          id="search-modal" 
          style={{ display: 'flex' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPaletteOpen(false);
          }}
        >
          <div className="search-modal-card">
            <div className="search-input-wrapper">
              <svg className="search-modal-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
              <input 
                type="text" 
                placeholder="Pesquisar funções do sistema..." 
                autoComplete="off"
                value={paletteQuery}
                onChange={(e) => setPaletteQuery(e.target.value)}
                autoFocus
              />
              <span className="search-close-key" onClick={() => setIsPaletteOpen(false)}>ESC</span>
            </div>
            <div className="search-results">
              {filteredPalette.length === 0 ? (
                <div className="search-no-results">Nenhuma função encontrada para "{paletteQuery}"</div>
              ) : (
                filteredPalette.map((f, index) => (
                  <div 
                    key={index} 
                    className="search-item"
                    onClick={() => {
                      f.action();
                      setIsPaletteOpen(false);
                    }}
                  >
                    <div className="search-item-left">
                      {f.icon}
                      <div>
                        <div className="search-item-title">{f.title}</div>
                        <div className="search-item-path">{f.path}</div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;