import React, { useState } from 'react';
import { FiadoRecord, SellerCommission, Customer } from '../../types';
import { Handshake, Percent, MessageSquare, CheckCircle2, DollarSign, Plus, X } from 'lucide-react';

interface FiadosComissoesModuleProps {
  fiados: FiadoRecord[];
  commissions: SellerCommission[];
  customers: Customer[];
  sellers?: any[];
  onPayFiado?: (id: string, amount: number) => void;
  onPayCommission?: (id: string) => void;
  onUpdateFiado?: (fiado: FiadoRecord) => void;
  onUpdateCommission?: (commission: SellerCommission) => void;
}

export const FiadosComissoesModule: React.FC<FiadosComissoesModuleProps> = ({
  fiados,
  commissions,
  customers,
  onPayFiado,
  onPayCommission,
  onUpdateFiado,
  onUpdateCommission,
}) => {
  const [activeTab, setActiveTab] = useState<'fiados' | 'comissoes'>('fiados');

  const handleSendWhatsAppReminder = (fiado: FiadoRecord) => {
    const text = `*LEMBRETE DE CONTA / FIADO - NEXUS ERP*\nOlá ${fiado.customerName}, lembramos da nota ${fiado.saleNumber} referente ao valor restante de R$ ${fiado.remainingAmount.toFixed(2)} com vencimento em ${new Date(fiado.dueDate).toLocaleDateString('pt-BR')}.\n\nVocê pode pagar via Pix utilizando nossa chave CNPJ: 12.345.678/0001-95.\nObrigado pela preferência!`;

    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  const handlePayPartial = (fiado: FiadoRecord) => {
    const val = prompt(
      `Digite o valor do pagamento para a dívida de ${fiado.customerName} (Restante: R$ ${fiado.remainingAmount.toFixed(2)}):`,
      String(fiado.remainingAmount)
    );
    if (val !== null) {
      const num = parseFloat(val);
      if (num > 0) {
        if (onPayFiado) onPayFiado(fiado.id, num);
        else if (onUpdateFiado) {
          const rem = Math.max(0, fiado.remainingAmount - num);
          onUpdateFiado({ ...fiado, remainingAmount: rem, status: rem === 0 ? 'pago' : 'parcial' });
        }
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <Handshake className="w-6 h-6 text-amber-600" />
            <h2 className="text-lg font-black text-slate-900">
              Gestão de Fiados, Crediário & Comissões
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Controle de saldo devedor por cliente, limites de crédito e comissionamento de funcionários.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('fiados')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'fiados'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            🤝 Controle de Fiados ({fiados.length})
          </button>
          <button
            onClick={() => setActiveTab('comissoes')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'comissoes'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            % Comissões de Equipe ({commissions.length})
          </button>
        </div>
      </div>

      {activeTab === 'fiados' ? (
        /* TAB 1: CONTROLE DE FIADOS */
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm text-slate-900">
              Contas a Receber no Crediário / Fiado
            </h3>
            <span className="text-xs font-bold text-rose-700 bg-rose-50 px-3 py-1 rounded-lg border border-rose-200">
              Total em Aberto: R${' '}
              {fiados
                .filter((f) => f.status !== 'quitado')
                .reduce((acc, f) => acc + f.remainingAmount, 0)
                .toFixed(2)}
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                  <th className="py-2.5 px-3">Cliente</th>
                  <th className="py-2.5 px-3">Venda / Data</th>
                  <th className="py-2.5 px-3">Valor Original</th>
                  <th className="py-2.5 px-3">Saldo Restante</th>
                  <th className="py-2.5 px-3">Vencimento</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {fiados.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{f.customerName}</span>
                      <span className="text-[10px] text-slate-500">{f.customerPhone}</span>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-mono font-bold text-slate-800 block">{f.saleNumber}</span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(f.date).toLocaleDateString('pt-BR')}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-700">
                      R$ {f.originalAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-rose-700 text-sm">
                      R$ {f.remainingAmount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      {new Date(f.dueDate).toLocaleDateString('pt-BR')}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          f.status === 'quitado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {f.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {f.status !== 'quitado' && (
                          <button
                            onClick={() => handlePayPartial(f)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[10px] uppercase transition"
                          >
                            Dar Baixa
                          </button>
                        )}
                        <button
                          onClick={() => handleSendWhatsAppReminder(f)}
                          className="px-2.5 py-1 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 rounded-lg font-bold text-[10px] flex items-center gap-1 transition"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Cobrar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* TAB 2: COMISSÕES DE VENDEDORES E TÉCNICOS */
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900">
            Comissionamento por Vendedor / Técnico Mecânico
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                  <th className="py-2.5 px-3">Colaborador</th>
                  <th className="py-2.5 px-3">Cargo / Função</th>
                  <th className="py-2.5 px-3">Total em Vendas/Serviços</th>
                  <th className="py-2.5 px-3">Comissão Calculada</th>
                  <th className="py-2.5 px-3">Período</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                  <th className="py-2.5 px-3 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {commissions.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3 px-3 font-bold text-slate-900">{c.sellerName}</td>
                    <td className="py-3 px-3 text-slate-600 font-semibold">{c.role}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">
                      R$ {c.totalSalesValue.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 font-extrabold text-emerald-700 text-sm">
                      R$ {c.totalCommissionValue.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-mono">{c.periodLabel}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                          c.status === 'pago'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {c.status !== 'pago' && (
                        <button
                          onClick={() => {
                            if (onPayCommission) onPayCommission(c.id);
                            else if (onUpdateCommission) onUpdateCommission({ ...c, status: 'pago' });
                          }}
                          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-[10px] uppercase transition"
                        >
                          Pagar Comissão
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
