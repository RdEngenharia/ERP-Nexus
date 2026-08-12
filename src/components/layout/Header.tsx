import React from 'react';
import { SegmentPreset, User, SystemConfig } from '../../types';
import {
  Building2,
  Store,
  Wrench,
  ShoppingCart,
  Zap,
  Terminal,
  UserCheck,
  ChevronDown,
  ShieldAlert,
} from 'lucide-react';

interface HeaderProps {
  systemConfig: SystemConfig;
  activeUser: User;
  onSegmentChange: (segment: SegmentPreset) => void;
  onOpenDevPanel: () => void;
  activeModule: string;
}

export const Header: React.FC<HeaderProps> = ({
  systemConfig,
  activeUser,
  onSegmentChange,
  onOpenDevPanel,
  activeModule,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 text-slate-800 px-4 py-2.5 flex items-center justify-between shadow-xs">
      {/* Fixed Persistent Logo & Company Name */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2.5 bg-slate-100/90 hover:bg-slate-200/80 px-3 py-1.5 rounded-xl border border-slate-200 transition">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-600 to-indigo-600 flex items-center justify-center font-extrabold text-white shadow-xs shrink-0">
            N
          </div>
          <div className="hidden sm:block text-left">
            <h1 className="font-extrabold text-xs tracking-wide text-slate-900 leading-tight">
              NEXUS ERP
            </h1>
            <p className="text-[10px] text-slate-500 font-semibold truncate max-w-[180px]">
              {systemConfig.tradeName || 'Multi-Segmento Pro'}
            </p>
          </div>
        </div>

        {/* Preset Selector */}
        <div className="relative group">
          <button className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200/80 text-slate-800 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold transition">
            {getSegmentIcon(systemConfig.segment)}
            <span className="capitalize text-slate-800">{getSegmentLabel(systemConfig.segment)}</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>

          {/* Dropdown presets */}
          <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 hidden group-hover:block z-50">
            <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Mudar Segmento do ERP
            </div>
            <button
              onClick={() => onSegmentChange('padaria')}
              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-slate-100 ${
                systemConfig.segment === 'padaria' ? 'text-amber-600 font-bold bg-amber-50/50' : 'text-slate-700'
              }`}
            >
              <Store className="w-4 h-4 text-amber-500" /> Padaria & Lanchonete
            </button>
            <button
              onClick={() => onSegmentChange('oficina')}
              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-slate-100 ${
                systemConfig.segment === 'oficina' ? 'text-indigo-600 font-bold bg-indigo-50/50' : 'text-slate-700'
              }`}
            >
              <Wrench className="w-4 h-4 text-indigo-500" /> Oficina Mecânica
            </button>
            <button
              onClick={() => onSegmentChange('supermercado')}
              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-slate-100 ${
                systemConfig.segment === 'supermercado' ? 'text-emerald-600 font-bold bg-emerald-50/50' : 'text-slate-700'
              }`}
            >
              <ShoppingCart className="w-4 h-4 text-emerald-500" /> Supermercado
            </button>
            <button
              onClick={() => onSegmentChange('geral')}
              className={`w-full text-left px-3 py-2 text-xs flex items-center gap-2 hover:bg-slate-100 ${
                systemConfig.segment === 'geral' ? 'text-sky-600 font-bold bg-sky-50/50' : 'text-slate-700'
              }`}
            >
              <Building2 className="w-4 h-4 text-sky-500" /> Comércio Geral
            </button>
          </div>
        </div>
      </div>

      {/* Right side user & DEV button */}
      <div className="flex items-center gap-3">
        {/* Active User Badge */}
        <div className="hidden md:flex items-center gap-2 bg-slate-100/90 px-3 py-1.5 rounded-xl border border-slate-200">
          <UserCheck className="w-4 h-4 text-emerald-600" />
          <div className="text-left text-xs">
            <span className="font-bold text-slate-800 block">{activeUser.name}</span>
            <span className="text-[10px] text-slate-500 block">{activeUser.roleLabel}</span>
          </div>
        </div>

        {/* DEV Button */}
        <button
          onClick={onOpenDevPanel}
          className="bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200/80 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
          title="Painel de Diagnósticos e Logs Técnicos (Botão DEV)"
        >
          <Terminal className="w-4 h-4 text-amber-600" />
          <span className="hidden sm:inline">BOTÃO DEV</span>
        </button>
      </div>
    </header>
  );
};

function getSegmentIcon(segment: SegmentPreset) {
  switch (segment) {
    case 'padaria':
      return <Store className="w-4 h-4 text-amber-400" />;
    case 'oficina':
      return <Wrench className="w-4 h-4 text-indigo-400" />;
    case 'supermercado':
      return <ShoppingCart className="w-4 h-4 text-emerald-400" />;
    default:
      return <Building2 className="w-4 h-4 text-sky-400" />;
  }
}

function getSegmentLabel(segment: SegmentPreset) {
  switch (segment) {
    case 'padaria':
      return 'Padaria / Lanchonete';
    case 'oficina':
      return 'Oficina Mecânica';
    case 'supermercado':
      return 'Supermercado';
    default:
      return 'Comércio Geral';
  }
}
