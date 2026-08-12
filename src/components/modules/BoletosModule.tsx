import React, { useState } from 'react';
import { Boleto, BankCredential, Customer } from '../../types';
import {
  QrCode,
  Building2,
  Plus,
  CheckCircle2,
  Printer,
  X,
  CreditCard,
  RefreshCw,
  Search,
} from 'lucide-react';

interface BoletosModuleProps {
  boletos: Boleto[];
  bankCredentials: BankCredential[];
  customers: Customer[];
  onAddBoleto?: (boleto: Boleto) => void;
  onPayBoleto?: (id: string) => void;
  onUpdateBoleto?: (boleto: Boleto) => void;
  onPrintBoleto?: (boleto: Boleto) => void;
}

export const BoletosModule: React.FC<BoletosModuleProps> = ({
  boletos,
  bankCredentials,
  customers,
  onAddBoleto,
  onPayBoleto,
  onUpdateBoleto,
  onPrintBoleto,
}) => {
  const [showNewBoletoModal, setShowNewBoletoModal] = useState(false);
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [boletoValue, setBoletoValue] = useState<number>(150);
  const [dueDate, setDueDate] = useState<string>(
    new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0]
  );

  const activeBank = bankCredentials.find((b) => b.active) || bankCredentials[0];

  const handleGenerateBoleto = (e: React.FormEvent) => {
    e.preventDefault();
    const cust = customers.find((c) => c.id === selectedCustomerId);
    if (!cust) return;

    const newBol: Boleto = {
      id: `bol-${Date.now()}`,
      customerName: cust.name,
      customerDoc: cust.document,
      value: boletoValue,
      dueDate,
      barCode: `34191.09008 01234.567809 45890.200004 8 ${Math.floor(10000000 + Math.random() * 90000000)}`,
      digitableLine: `34191.09008 01234.567809 45890.200004 8 ${Math.floor(10000000 + Math.random() * 90000000)}`,
      pixQrCode: `00020126580014BR.GOV.BCB.PIX0136123e4567-e89b-12d3-a456-426614174000520400005303986${boletoValue.toFixed(2)}5802BR5925NEXUS ERP6009SAO PAULO62070503***6304A1B2`,
      bankName: activeBank?.bankName || 'Banco Itaú',
      status: 'pendente',
      createdAt: new Date().toISOString(),
    };

    if (onAddBoleto) onAddBoleto(newBol);
    setShowNewBoletoModal(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
            <QrCode className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-slate-900">
              Emissor de Boletos & Cobranças Pix Digital
            </h2>
            <p className="text-xs text-slate-500">
              Emissão com registro automático, código de barras e Pix híbrido com baixa em tempo real.
            </p>
          </div>
        </div>

        <button
          onClick={() => setShowNewBoletoModal(true)}
          className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 shadow-md transition"
        >
          <Plus className="w-4 h-4" /> Gerar Novo Boleto / Pix
        </button>
      </div>

      {/* Bank Credentials Section */}
      <div className="bg-sky-50/90 text-slate-900 p-5 rounded-2xl border border-sky-200 shadow-xs space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-sky-700" /> Credenciais Bancárias & API Mercado Pago
          </h3>
          <span className="text-[10px] font-extrabold px-2.5 py-1 rounded bg-emerald-100 text-emerald-800 border border-emerald-200">
            INTEGRAÇÃO ATIVA
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          {bankCredentials.map((bank) => (
            <div
              key={bank.id}
              className={`p-3 rounded-xl border flex justify-between items-center ${
                bank.active
                  ? 'bg-white border-sky-300 shadow-xs'
                  : 'bg-slate-100 border-slate-200 opacity-70'
              }`}
            >
              <div>
                <span className="font-bold text-slate-900 block">{bank.bankName}</span>
                <span className="text-[10px] text-slate-600 block">
                  Agência: {bank.agency} | Conta: {bank.account} | Carteira: {bank.wallet}
                </span>
                <span className="text-[10px] text-sky-800 font-bold block">Chave Pix: {bank.pixKey}</span>
              </div>
              <span
                className={`text-[9px] font-bold px-2 py-0.5 rounded ${
                  bank.active ? 'bg-sky-600 text-white' : 'bg-slate-200 text-slate-600'
                }`}
              >
                {bank.active ? 'PRINCIPAL' : 'INATIVO'}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Boletos List Table */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-sm text-slate-900">Boletos Emitidos & Cobranças Ativas</h3>
          <span className="text-xs text-slate-500">
            Clique em <b>Simular Baixa Automática</b> para testar o recebimento via Webhook em tempo real.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                <th className="py-2.5 px-3">Sacado (Cliente)</th>
                <th className="py-2.5 px-3">CPF/CNPJ</th>
                <th className="py-2.5 px-3">Vencimento</th>
                <th className="py-2.5 px-3">Valor</th>
                <th className="py-2.5 px-3 text-center">Status</th>
                <th className="py-2.5 px-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {boletos.map((bol) => (
                <tr key={bol.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-3 font-bold text-slate-900">{bol.customerName}</td>
                  <td className="py-3 px-3 text-slate-500 font-mono">{bol.customerDoc}</td>
                  <td className="py-3 px-3 text-slate-700">
                    {new Date(bol.dueDate).toLocaleDateString('pt-BR')}
                  </td>
                  <td className="py-3 px-3 font-bold text-slate-900">
                    R$ {bol.value.toFixed(2)}
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        bol.status === 'pago'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {bol.status === 'pago' ? 'PAGO / BAIXADO' : 'PENDENTE'}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {bol.status !== 'pago' && (
                        <button
                          onClick={() => { if (onPayBoleto) onPayBoleto(bol.id); }}
                          className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg font-bold text-[10px] uppercase tracking-wider transition shadow-xs"
                          title="Simula a notificação Webhook de pagamento recebido"
                        >
                          Simular Baixa Automática
                        </button>
                      )}
                      <button
                        onClick={() => onPrintBoleto(bol)}
                        className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg font-bold text-[11px] flex items-center gap-1"
                      >
                        <Printer className="w-3.5 h-3.5" /> Visualizar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* New Boleto Modal */}
      {showNewBoletoModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Emissão de Boleto + Pix Híbrido</h3>
              <button onClick={() => setShowNewBoletoModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGenerateBoleto} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Selecione o Sacado (Cliente):
                </label>
                <select
                  required
                  value={selectedCustomerId}
                  onChange={(e) => setSelectedCustomerId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                >
                  <option value="">-- Escolher Cliente Cadastrado --</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.document})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Valor do Boleto (R$):</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={boletoValue}
                  onChange={(e) => setBoletoValue(parseFloat(e.target.value) || 0)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold text-emerald-700 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Data de Vencimento:</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold text-slate-800"
                />
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-1">
                <span className="block text-[10px] text-slate-500 font-bold uppercase">Banco Emissor Ativo</span>
                <span className="font-bold text-slate-900">{activeBank?.bankName}</span>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition shadow-md"
              >
                Gerar Boleto Híbrido com Pix QR
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
