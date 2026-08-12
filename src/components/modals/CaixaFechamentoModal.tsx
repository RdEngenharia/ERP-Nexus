import React, { useState } from 'react';
import { CashRegisterSession, PaymentMethod } from '../../types';
import { Lock, Calculator, DollarSign, AlertCircle, CheckCircle2, Printer, X } from 'lucide-react';

interface CaixaFechamentoModalProps {
  session: CashRegisterSession;
  onConfirmClose: (finalBalance: number, totalsEntered: Record<PaymentMethod, number>) => void;
  onClose: () => void;
}

export const CaixaFechamentoModal: React.FC<CaixaFechamentoModalProps> = ({
  session,
  onConfirmClose,
  onClose,
}) => {
  const [cashEntered, setCashEntered] = useState<number>(0);
  const [creditEntered, setCreditEntered] = useState<number>(session.totalsByMethod.cartao_credito || 0);
  const [debitEntered, setDebitEntered] = useState<number>(session.totalsByMethod.cartao_debito || 0);
  const [pixEntered, setPixEntered] = useState<number>(session.totalsByMethod.pix || 0);
  const [fiadoEntered, setFiadoEntered] = useState<number>(session.totalsByMethod.fiado || 0);
  const [isConferenced, setIsConferenced] = useState(false);

  // Expected calculations
  const sangriasTotal = session.transactions
    .filter((t) => t.type === 'sangria')
    .reduce((acc, t) => acc + t.amount, 0);
  const suprimentosTotal = session.transactions
    .filter((t) => t.type === 'suprimento')
    .reduce((acc, t) => acc + t.amount, 0);

  const expectedCashInDrawer =
    session.initialBalance + (session.totalsByMethod.dinheiro || 0) + suprimentosTotal - sangriasTotal;

  const totalEnteredInCash = cashEntered;
  const cashDifference = totalEnteredInCash - expectedCashInDrawer;

  const handleFinish = () => {
    setIsConferenced(true);
  };

  const handleConfirmFinal = () => {
    onConfirmClose(cashEntered, {
      dinheiro: cashEntered,
      cartao_credito: creditEntered,
      cartao_debito: debitEntered,
      pix: pixEntered,
      fiado: fiadoEntered,
      boleto: session.totalsByMethod.boleto || 0,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Lock className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-bold text-sm">Fechamento de Caixa Conferido</h2>
              <p className="text-[11px] text-slate-400">
                Conferência cega e apuração de sangrias/suprimentos
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {/* Summary Box */}
          <div className="grid grid-cols-3 gap-3 text-center bg-slate-50 p-3 rounded-lg border border-slate-200">
            <div>
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Fundo Inicial</span>
              <span className="font-semibold text-slate-900">R$ {session.initialBalance.toFixed(2)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Suprimentos</span>
              <span className="font-semibold text-emerald-700">+ R$ {suprimentosTotal.toFixed(2)}</span>
            </div>
            <div>
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Sangrias</span>
              <span className="font-semibold text-rose-700">- R$ {sangriasTotal.toFixed(2)}</span>
            </div>
          </div>

          {!isConferenced ? (
            /* Step 1: Counting form */
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Calculator className="w-4 h-4 text-indigo-600" /> Contagem Física no Gaveteiro
                </span>
                <span className="text-[11px] text-slate-500">Informe os valores contados</span>
              </div>

              <div className="space-y-3 bg-slate-50/50 p-4 rounded-xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Dinheiro Físico na Gaveta (R$)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-slate-400 text-xs font-bold">R$</span>
                    <input
                      type="number"
                      step="0.01"
                      value={cashEntered}
                      onChange={(e) => setCashEntered(parseFloat(e.target.value) || 0)}
                      className="w-full pl-9 pr-3 py-2 text-sm font-bold border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Cartão Crédito (TEF/Comprovantes)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={creditEntered}
                      onChange={(e) => setCreditEntered(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Cartão Débito
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={debitEntered}
                      onChange={(e) => setDebitEntered(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Pix Confirmados
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={pixEntered}
                      onChange={(e) => setPixEntered(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Fiados Assinados (Notas)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={fiadoEntered}
                      onChange={(e) => setFiadoEntered(parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-1.5 text-xs font-semibold border border-slate-300 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={handleFinish}
                className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                <Calculator className="w-4 h-4" /> Processar Conferência Cega
              </button>
            </div>
          ) : (
            /* Step 2: Difference analysis and confirmation */
            <div className="space-y-4">
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3 text-xs">
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-600">Dinheiro Esperado no Sistema:</span>
                  <span className="font-bold text-slate-900">R$ {expectedCashInDrawer.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center border-b border-slate-200 pb-2">
                  <span className="text-slate-600">Dinheiro Contado pelo Operador:</span>
                  <span className="font-bold text-indigo-700">R$ {cashEntered.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center pt-1 text-sm">
                  <span className="font-bold text-slate-800">Diferença apurada:</span>
                  <span
                    className={`font-extrabold ${
                      cashDifference === 0
                        ? 'text-emerald-600'
                        : cashDifference > 0
                        ? 'text-blue-600'
                        : 'text-rose-600'
                    }`}
                  >
                    {cashDifference === 0
                      ? 'R$ 0,00 (Caixa Perfeito!)'
                      : cashDifference > 0
                      ? `+ R$ ${cashDifference.toFixed(2)} (Sobra)`
                      : `- R$ ${Math.abs(cashDifference).toFixed(2)} (Falta)`}
                  </span>
                </div>
              </div>

              {cashDifference !== 0 && (
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-900 rounded-lg text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    A diferença será registrada no log de fechamento do sistema para auditoria do gerente.
                  </span>
                </div>
              )}

              <div className="flex items-center gap-2 pt-2">
                <button
                  onClick={() => setIsConferenced(false)}
                  className="w-1/3 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-semibold text-xs rounded-xl"
                >
                  Recontar
                </button>
                <button
                  onClick={handleConfirmFinal}
                  className="w-2/3 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-md transition flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Confirmar & Fechar Caixa
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
