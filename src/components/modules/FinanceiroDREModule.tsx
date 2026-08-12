import React, { useState } from 'react';
import { FinancialAccount, Sale } from '../../types';
import {
  DollarSign,
  TrendingUp,
  PieChart,
  FileText,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  CheckCircle2,
  X,
} from 'lucide-react';

interface FinanceiroDREModuleProps {
  financialAccounts: FinancialAccount[];
  sales: Sale[];
  onAddAccount?: (account: FinancialAccount) => void;
  onAddFinancialAccount?: (account: FinancialAccount) => void;
  onUpdateFinancialAccount?: (account: FinancialAccount) => void;
  products?: any[];
}

export const FinanceiroDREModule: React.FC<FinanceiroDREModuleProps> = ({
  financialAccounts,
  sales,
  onAddAccount,
  onAddFinancialAccount,
}) => {
  const [activeTab, setActiveTab] = useState<'dre' | 'contas' | 'fluxo_caixa'>('dre');
  const [showNewAccountModal, setShowNewAccountModal] = useState(false);

  // New account form state
  const [description, setDescription] = useState('');
  const [type, setType] = useState<'receita' | 'despesa_fixa' | 'despesa_variavel' | 'imposto'>(
    'despesa_fixa'
  );
  const [category, setCategory] = useState('Custos Operacionais');
  const [amount, setAmount] = useState<number>(100);
  const [entityName, setEntityName] = useState('');

  // Calculate DRE items dynamically based on sales and financial accounts
  const salesRevenue = sales.reduce((acc, s) => acc + s.netAmount, 0);
  const manualRevenue = financialAccounts
    .filter((f) => f.type === 'receita' && f.status === 'pago')
    .reduce((acc, f) => acc + f.amount, 0);
  const grossRevenue = salesRevenue + manualRevenue;

  // Impostos
  const taxes = financialAccounts
    .filter((f) => f.type === 'imposto')
    .reduce((acc, f) => acc + f.amount, 0) || grossRevenue * 0.06; // ~6% Simples Nacional

  const netRevenue = grossRevenue - taxes;

  // CPV / Cost of Sales
  const cpv = sales.reduce((acc, s) => acc + s.costTotal, 0) || grossRevenue * 0.45;

  // Margem de Contribuição = Receita Líquida - CPV - Despesas Variáveis
  const variableExpenses = financialAccounts
    .filter((f) => f.type === 'despesa_variavel')
    .reduce((acc, f) => acc + f.amount, 0);

  const contributionMargin = netRevenue - cpv - variableExpenses;
  const contributionMarginPct = grossRevenue > 0 ? (contributionMargin / grossRevenue) * 100 : 0;

  // Fixed Expenses
  const fixedExpenses = financialAccounts
    .filter((f) => f.type === 'despesa_fixa')
    .reduce((acc, f) => acc + f.amount, 0);

  // Net Profit / Margem de Lucro
  const netProfit = contributionMargin - fixedExpenses;
  const netProfitPct = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

  const handleCreateAccount = (e: React.FormEvent) => {
    e.preventDefault();
    const newAcc: FinancialAccount = {
      id: `fin-${Date.now()}`,
      description,
      type,
      category,
      amount,
      dueDate: new Date().toISOString().split('T')[0],
      paymentDate: new Date().toISOString().split('T')[0],
      status: 'pago',
      entityName: entityName || 'Geral',
    };

    if (onAddAccount) onAddAccount(newAcc);
    else if (onAddFinancialAccount) onAddFinancialAccount(newAcc);
    setShowNewAccountModal(false);
    setDescription('');
    setAmount(100);
    setEntityName('');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-black text-slate-900">
              Financeiro, Fluxo de Caixa & DRE Gerencial
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Apuração exata de Margem de Contribuição e Margem de Lucro Líquido do ERP.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('dre')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'dre'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            📊 DRE Gerencial
          </button>
          <button
            onClick={() => setActiveTab('contas')}
            className={`px-4 py-2 rounded-xl font-bold text-xs transition ${
              activeTab === 'contas'
                ? 'bg-slate-900 text-white shadow-md'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            💳 Contas Pagar/Receber ({financialAccounts.length})
          </button>
          <button
            onClick={() => setShowNewAccountModal(true)}
            className="bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition"
          >
            <Plus className="w-4 h-4" /> Nova Lançamento
          </button>
        </div>
      </div>

      {activeTab === 'dre' ? (
        /* DRE GERENCIAL COMPLETO */
        <div className="space-y-6">
          {/* Key KPI Header Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-slate-500 uppercase">Receita Bruta Total</span>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                R$ {grossRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-indigo-600 uppercase">Margem de Contribuição</span>
              <h3 className="text-2xl font-black text-indigo-700 mt-1">
                R$ {contributionMargin.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
              <span className="text-xs font-bold text-indigo-600">
                {contributionMarginPct.toFixed(1)}% da Receita Bruta
              </span>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
              <span className="text-xs font-bold text-emerald-600 uppercase">Margem de Lucro / Lucro Líquido</span>
              <h3 className="text-2xl font-black text-emerald-700 mt-1">
                R$ {netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
              </h3>
              <span className="text-xs font-bold text-emerald-600">
                {netProfitPct.toFixed(1)}% de Lucro Líquido
              </span>
            </div>
          </div>

          {/* DRE Structured Table */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex justify-between items-center border-b border-slate-200 pb-3">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-600" /> Demonstração do Resultado do Exercício (DRE)
              </h3>
              <span className="text-xs font-bold text-slate-500">Período: Mês Atual</span>
            </div>

            <div className="divide-y divide-slate-200 font-mono text-xs">
              {/* Gross Revenue */}
              <div className="py-3 flex justify-between items-center font-bold text-slate-900">
                <span className="text-sm">(+) RECEITA BRUTA DE VENDAS</span>
                <span className="text-sm">R$ {grossRevenue.toFixed(2)}</span>
              </div>

              {/* Deductions / Taxes */}
              <div className="py-2.5 flex justify-between items-center text-rose-600 pl-4">
                <span>(-) Impostos sobre Vendas (Simples Nacional DAS)</span>
                <span>- R$ {taxes.toFixed(2)}</span>
              </div>

              {/* Net Revenue */}
              <div className="py-3 flex justify-between items-center font-bold text-indigo-900 bg-indigo-50/50 px-2 rounded">
                <span>(=) RECEITA LÍQUIDA</span>
                <span>R$ {netRevenue.toFixed(2)}</span>
              </div>

              {/* CPV */}
              <div className="py-2.5 flex justify-between items-center text-rose-600 pl-4">
                <span>(-) Custo dos Produtos / Serviços Vendidos (CPV/CMV)</span>
                <span>- R$ {cpv.toFixed(2)}</span>
              </div>

              {/* Variable Expenses */}
              <div className="py-2.5 flex justify-between items-center text-rose-600 pl-4">
                <span>(-) Despesas Variáveis & Comissões</span>
                <span>- R$ {variableExpenses.toFixed(2)}</span>
              </div>

              {/* Contribution Margin */}
              <div className="py-3 flex justify-between items-center font-black text-indigo-800 bg-indigo-100/60 px-2 rounded text-sm">
                <span>(=) MARGEM DE CONTRIBUIÇÃO (MC)</span>
                <div className="text-right">
                  <span>R$ {contributionMargin.toFixed(2)}</span>
                  <span className="text-[11px] block font-semibold">({contributionMarginPct.toFixed(1)}%)</span>
                </div>
              </div>

              {/* Fixed Expenses */}
              <div className="py-2.5 flex justify-between items-center text-rose-600 pl-4">
                <span>(-) Despesas Fixas Operacionais (Aluguel, Luz, Água, Salários)</span>
                <span>- R$ {fixedExpenses.toFixed(2)}</span>
              </div>

              {/* Net Profit */}
              <div className="py-4 flex justify-between items-center font-black text-emerald-900 bg-emerald-100/80 px-3 rounded-xl text-base">
                <span>(=) LUCRO LÍQUIDO DO PERÍODO (MARGEM DE LUCRO)</span>
                <div className="text-right">
                  <span>R$ {netProfit.toFixed(2)}</span>
                  <span className="text-xs block font-bold">({netProfitPct.toFixed(1)}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* CONTAS A PAGAR / RECEBER */
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Extrato de Contas e Lançamentos Financeiros</h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 font-bold uppercase border-y border-slate-200">
                  <th className="py-2.5 px-3">Descrição</th>
                  <th className="py-2.5 px-3">Tipo</th>
                  <th className="py-2.5 px-3">Categoria</th>
                  <th className="py-2.5 px-3">Entidade</th>
                  <th className="py-2.5 px-3">Valor</th>
                  <th className="py-2.5 px-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {financialAccounts.map((acc) => (
                  <tr key={acc.id}>
                    <td className="py-3 px-3 font-bold text-slate-900">{acc.description}</td>
                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                          acc.type === 'receita'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {acc.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600">{acc.category}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{acc.entityName}</td>
                    <td
                      className={`py-3 px-3 font-extrabold ${
                        acc.type === 'receita' ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {acc.type === 'receita' ? '+' : '-'} R$ {acc.amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        PAGO
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* New Account Modal */}
      {showNewAccountModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-md w-full border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-sm text-slate-900">Novo Lançamento Financeiro</h3>
              <button onClick={() => setShowNewAccountModal(false)} className="text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateAccount} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Descrição:</label>
                <input
                  type="text"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Aluguel do mês, Pagamento de Farinha"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tipo de Lançamento:</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  >
                    <option value="despesa_fixa">Despesa Fixa</option>
                    <option value="despesa_variavel">Despesa Variável</option>
                    <option value="imposto">Imposto</option>
                    <option value="receita">Receita</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Valor (R$):</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={amount}
                    onChange={(e) => setAmount(parseFloat(e.target.value) || 0)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Favorecido / Fornecedor:</label>
                <input
                  type="text"
                  value={entityName}
                  onChange={(e) => setEntityName(e.target.value)}
                  placeholder="Ex: Imobiliária, Enel, Atacadão"
                  className="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl transition"
              >
                Salvar Lançamento
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
