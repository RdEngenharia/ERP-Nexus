import React from 'react';
import { Sale, Product, CashRegisterSession, SegmentPreset } from '../../types';
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  PackageX,
  Zap,
  Printer,
  QrCode,
  FileText,
  CheckCircle,
  ArrowUpRight,
  ShieldCheck,
  AlertTriangle,
} from 'lucide-react';

interface DashboardModuleProps {
  sales: Sale[];
  products: Product[];
  caixaSession: CashRegisterSession;
  segment: SegmentPreset;
  onNavigate: (tab: string) => void;
  onPrintNFCe: (sale: Sale) => void;
}

export const DashboardModule: React.FC<DashboardModuleProps> = ({
  sales,
  products,
  caixaSession,
  segment,
  onNavigate,
  onPrintNFCe,
}) => {
  // Key Stats
  const todaySales = sales.filter(
    (s) => new Date(s.date).toDateString() === new Date().toDateString()
  );
  const totalTodayAmount = todaySales.reduce((acc, s) => acc + s.netAmount, 0);
  const totalTodayCost = todaySales.reduce((acc, s) => acc + s.costTotal, 0);
  const todayProfit = totalTodayAmount - totalTodayCost;

  const lowStockProducts = products.filter((p) => p.stock <= p.minStock);

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner / Quick Access */}
      <div className="bg-gradient-to-r from-sky-100 via-sky-50 to-indigo-100 text-slate-900 p-6 rounded-2xl shadow-xs border border-sky-200/80 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-sky-800 bg-sky-200/60 px-2.5 py-1 rounded-md border border-sky-300/50">
            Painel Executivo
          </span>
          <h2 className="text-xl font-black mt-2 text-slate-900">
            Painel do ERP - {getSegmentTitle(segment)}
          </h2>
          <p className="text-xs text-slate-600 mt-1 max-w-xl">
            Estoque em tempo real, caixa conferido, emissor de NFC-e e DRE gerencial ativos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => onNavigate('pdv')}
            className="bg-sky-600 hover:bg-sky-500 text-white px-4 py-2.5 rounded-xl font-black text-xs uppercase tracking-wide flex items-center gap-2 shadow-xs transition"
          >
            <Zap className="w-4 h-4" /> Abrir PDV Rápido (F2)
          </button>
          <button
            onClick={() => onNavigate('boletos')}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
          >
            <QrCode className="w-4 h-4 text-amber-300" /> Boletos/Pix
          </button>
          <button
            onClick={() => onNavigate('financeiro_dre')}
            className="bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 px-3.5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow-xs"
          >
            <FileText className="w-4 h-4 text-emerald-600" /> Ver DRE
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Vendas do Dia */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Vendas Hoje (PDV)
              </span>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                R$ {totalTodayAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-slate-600">
            <span className="font-bold text-emerald-700 flex items-center">
              <ArrowUpRight className="w-3.5 h-3.5" /> {todaySales.length} pedidos
            </span>
            <span>no caixa hoje</span>
          </div>
        </div>

        {/* Card 2: Margem Bruta Estimada */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Lucro Bruto do Dia
              </span>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">
                R$ {todayProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
            </div>
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-500">
            Margem de lucro média de{' '}
            <span className="font-bold text-indigo-700">
              {totalTodayAmount > 0
                ? ((todayProfit / totalTodayAmount) * 100).toFixed(1)
                : '0'}
              %
            </span>
          </div>
        </div>

        {/* Card 3: Status Caixa */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition">
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Status do Caixa
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-1 flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></span>
                Caixa Aberto
              </h3>
            </div>
            <div className="p-3 bg-amber-50 text-amber-600 rounded-xl">
              <ShoppingCart className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 text-xs text-slate-600">
            Operador: <span className="font-bold text-slate-800">{caixaSession.openedBy}</span>
          </div>
        </div>

        {/* Card 4: Alertas de Estoque Baixo */}
        <div
          onClick={() => onNavigate('estoque')}
          className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex justify-between items-start">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                Estoque Crítico
              </span>
              <h3 className="text-2xl font-black text-rose-600 mt-1">
                {lowStockProducts.length} itens
              </h3>
            </div>
            <div className="p-3 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition">
              <PackageX className="w-6 h-6" />
            </div>
          </div>
          <div className="mt-3 text-xs text-rose-700 font-bold flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" /> Ver sugestão de compras automáticas →
          </div>
        </div>
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Column 1 & 2: Vendas Recentes & Emissão Fiscal */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> Vendas Recentes & Notas NFC-e
              </h3>
              <p className="text-xs text-slate-500">Últimas transações finalizadas no caixa</p>
            </div>
            <button
              onClick={() => onNavigate('pdv')}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              Ir para PDV →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                  <th className="py-2.5 px-3">Nº Venda</th>
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Total</th>
                  <th className="py-2.5 px-3">Pagamento</th>
                  <th className="py-2.5 px-3 text-center">NFC-e SEFAZ</th>
                  <th className="py-2.5 px-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3 font-mono font-bold text-slate-900">{sale.number}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {sale.customerName || 'Consumidor Balcão'}
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-700">
                      R$ {sale.netAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 uppercase text-[11px] font-semibold text-slate-600">
                      {sale.paymentMethod}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle className="w-3 h-3 text-emerald-600" /> Autorizada
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onPrintNFCe(sale)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] flex items-center gap-1 ml-auto transition"
                      >
                        <Printer className="w-3.5 h-3.5 text-slate-600" /> Imprimir Cupom
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Column 3: Alertas de Reposição & Atalhos do Segmento */}
        <div className="bg-sky-50/90 text-slate-900 rounded-2xl p-6 border border-sky-200 shadow-xs space-y-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-sky-700 bg-sky-200/60 px-2 py-0.5 rounded border border-sky-300/40">
              Automação de Estoque
            </span>
            <h3 className="text-sm font-black text-slate-900 mt-2">Produtos em Ponto de Pedido</h3>
            <p className="text-xs text-slate-500 mt-0.5">Sugestão de compra calculada automaticamente</p>
          </div>

          <div className="space-y-3">
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                Estoque 100% normal. Nenhum item abaixo do mínimo.
              </p>
            ) : (
              lowStockProducts.map((prod) => (
                <div
                  key={prod.id}
                  className="bg-white p-3 rounded-xl border border-sky-200 shadow-xs flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900 block">{prod.name}</span>
                    <span className="text-[10px] text-slate-500">
                      Estoque: <b className="text-rose-600">{prod.stock} {prod.unit}</b> (Mínimo: {prod.minStock})
                    </span>
                  </div>
                  <button
                    onClick={() => onNavigate('estoque')}
                    className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1 rounded-lg text-[10px] uppercase tracking-wider transition shadow-xs"
                  >
                    Repor
                  </button>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-sky-200 text-[11px] text-slate-600 space-y-2">
            <div className="flex justify-between">
              <span>Segmento Atual:</span>
              <span className="font-bold text-slate-900 capitalize">{segment}</span>
            </div>
            <div className="flex justify-between">
              <span>NFC-e Emissor:</span>
              <span className="font-bold text-emerald-600">Habilitado Todos os Estados</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function getSegmentTitle(segment: SegmentPreset) {
  switch (segment) {
    case 'padaria':
      return 'Panificadora & Conveniência';
    case 'oficina':
      return 'Oficina Mecânica & Auto Center';
    case 'supermercado':
      return 'Supermercado & Varejo';
    default:
      return 'Comércio Geral & Serviços';
  }
}
