import React from 'react';
import { PermissionKey, SegmentPreset, User } from '../../types';
import {
  LayoutDashboard,
  Zap,
  Package,
  Utensils,
  Wrench,
  FileCode,
  QrCode,
  DollarSign,
  Handshake,
  Users,
  Store,
  ShieldCheck,
  Terminal,
  ChevronRight,
  Smartphone,
} from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  segment: SegmentPreset;
  currentUser: User;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeTab,
  onTabChange,
  segment,
  currentUser,
}) => {
  const hasPermission = (permission: PermissionKey) => {
    if (currentUser.isMaster) return true;
    return currentUser.permissions.includes(permission);
  };

  const navItems = [
    {
      id: 'dashboard',
      label: 'Visão Geral',
      icon: <LayoutDashboard className="w-5 h-5 text-sky-600" />,
      permission: null,
    },
    {
      id: 'pdv',
      label: 'PDV Rápido & Fiscal',
      icon: <Zap className="w-5 h-5 text-amber-500" />,
      permission: 'pdv_vendas' as PermissionKey,
      badge: 'NFC-e',
    },
    {
      id: 'estoque',
      label: 'Estoque & Sugestão',
      icon: <Package className="w-5 h-5 text-emerald-600" />,
      permission: 'estoque_gerenciar' as PermissionKey,
      badge: 'Auto',
    },
    {
      id: 'comandas_os',
      label: segment === 'oficina' ? 'Ordens de Serviço (O.S)' : 'Comandas & Mesas',
      icon:
        segment === 'oficina' ? (
          <Wrench className="w-5 h-5 text-indigo-600" />
        ) : (
          <Utensils className="w-5 h-5 text-amber-500" />
        ),
      permission: 'comandas_os' as PermissionKey,
    },
    {
      id: 'financeiro_dre',
      label: 'Financeiro & DRE',
      icon: <DollarSign className="w-5 h-5 text-emerald-600" />,
      permission: 'financeiro_dre' as PermissionKey,
    },
    {
      id: 'boletos',
      label: 'Boletos & Pix Digital',
      icon: <QrCode className="w-5 h-5 text-sky-600" />,
      permission: 'boletos_emissao' as PermissionKey,
    },
    {
      id: 'fiscal',
      label: 'Fiscal & Certificado A1',
      icon: <FileCode className="w-5 h-5 text-indigo-600" />,
      permission: 'fiscal_nfce' as PermissionKey,
    },
    {
      id: 'fiados_comissoes',
      label: 'Fiados & Comissões',
      icon: <Handshake className="w-5 h-5 text-amber-600" />,
      permission: 'fiados_comissoes' as PermissionKey,
    },
    {
      id: 'cadastros',
      label: 'Cadastros Gerais',
      icon: <Users className="w-5 h-5 text-slate-600" />,
      permission: null,
    },
    {
      id: 'vitrine',
      label: 'Vitrine WhatsApp',
      icon: <Store className="w-5 h-5 text-emerald-600" />,
      permission: 'vitrine_whatsapp' as PermissionKey,
    },
    {
      id: 'android_arch',
      label: 'Arquitetura Android Studio',
      icon: <Smartphone className="w-5 h-5 text-amber-600" />,
      permission: null,
      badge: 'Kotlin',
    },
    {
      id: 'usuarios',
      label: 'Usuários e Permissões',
      icon: <ShieldCheck className="w-5 h-5 text-sky-600" />,
      permission: 'usuarios_permissoes' as PermissionKey,
      badge: 'RBAC',
    },
    {
      id: 'dev_panel',
      label: 'Diagnóstico DEV',
      icon: <Terminal className="w-5 h-5 text-amber-600" />,
      permission: 'dev_logs' as PermissionKey,
    },
  ];

  return (
    <aside className="w-64 bg-slate-50 border-r border-slate-200/80 text-slate-700 flex flex-col shrink-0 min-h-[calc(100vh-53px)] select-none">
      <div className="p-3.5 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
        Módulos ERP & Android
      </div>

      <nav className="flex-1 px-2.5 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          if (item.permission && !hasPermission(item.permission)) return null;

          const isActive = activeTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-sky-600 text-white shadow-xs border border-sky-600 font-bold'
                  : 'hover:bg-slate-200/70 text-slate-700 hover:text-slate-900'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`shrink-0 ${isActive ? '[&>svg]:text-white' : ''}`}>{item.icon}</div>
                <span className="truncate">{item.label}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {item.badge && (
                  <span
                    className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded ${
                      isActive
                        ? 'bg-amber-300 text-slate-950'
                        : 'bg-slate-200/80 text-slate-600 border border-slate-300/60'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
                {isActive && <ChevronRight className="w-3.5 h-3.5 text-amber-300" />}
              </div>
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="p-3 bg-slate-100/90 border-t border-slate-200 text-[10px] text-slate-500 space-y-1">
        <div className="flex justify-between items-center font-mono">
          <span>NEXUS ENGINE v2.5</span>
          <span className="text-emerald-600 font-bold">ONLINE</span>
        </div>
        <p className="text-slate-500 truncate">SaaS Multi-Segmento B2B & Android POS</p>
      </div>
    </aside>
  );
};
